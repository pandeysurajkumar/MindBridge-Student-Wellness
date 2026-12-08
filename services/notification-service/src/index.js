const cron = require('node-cron'), { createClient } = require('redis');
const { pool, w, auth, internal, makeApp, finish, INTERNAL_KEY } = require('./common');
const PROD = process.env.PRODUCTIVITY_URL || 'http://productivity-service:4003', WELL = process.env.WELLNESS_URL || 'http://wellness-service:4002', AUTH = process.env.AUTH_URL || 'http://auth-service:4001';
const H = { 'x-internal-key': INTERNAL_KEY };
let redis = null;
if (process.env.REDIS_URL) { redis = createClient({ url: process.env.REDIS_URL }); redis.on('error', () => {}); redis.connect().catch(() => { redis = null; }); }
const get = async url => { const r = await fetch(url, { headers: H }); if (!r.ok) throw new Error(url + ' ' + r.status); return r.json(); };
const fmt = t => { const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
async function generate(wl, cadences = ['TOMORROW', 'WEEKLY', 'MONTHLY'], date) {
  const [p, ws] = await Promise.all([get(`${PROD}/internal/stats/${wl}${date ? '?date=' + date : ''}`), get(`${WELL}/internal/summary/${wl}`)]);
  const mk = {
    TOMORROW: () => ['Tomorrow at a glance', (p.tomorrowBlocks.length ? 'Schedule: ' + p.tomorrowBlocks.slice(0, 3).map(b => `${b.title} at ${fmt(b.start_time)}`).join(', ') + '. ' : 'Nothing scheduled yet. ') + (p.pending.length ? 'Top priorities: ' + p.pending.map(t => t.title).join(', ') + '.' : 'All tasks complete. Nicely done.')],
    WEEKLY: () => ['Your week in review', `Active ${p.week.activeDays} of 7 days (${Math.round(p.week.activeDays / 7 * 100)}%), ${p.week.tasksDone} tasks completed, current streak ${p.streak.current} days. ` + (ws.avgMood7 ? `Average mood ${ws.avgMood7}/5.` : 'Log a daily thought to see your mood trend.')],
    MONTHLY: () => ['Monthly consistency', `Active on ${p.month.activeDays} of the last 30 days. Longest streak: ${p.streak.longest} days. ` + (p.streak.longest >= 7 ? 'Badge: 7-Day Streak. ' : '') + (p.month.activeDays >= 15 ? 'Badge: Half-Month Habit.' : '')]
  };
  for (const c of cadences) {
    const [title, body] = mk[c]();
    await pool.query("DELETE FROM notifications WHERE wellness_uuid=$1 AND cadence=$2 AND created_at::date=CURRENT_DATE", [wl, c]);
    await pool.query('INSERT INTO notifications(wellness_uuid,cadence,title,message_body) VALUES($1,$2,$3,$4)', [wl, c, title, body.trim()]);
  }
  if (redis) redis.del('rec:' + wl).catch(() => {});
}
async function runAll(cadence) {
  // Redis lock prevents duplicate runs when several replicas share the same schedule.
  if (redis && !(await redis.set('lock:' + cadence, '1', { NX: true, EX: 300 }).catch(() => 'OK'))) return;
  for (const wl of await get(AUTH + '/internal/users')) await generate(wl, [cadence]).catch(e => console.error(e.message));
}
cron.schedule('0 20 * * *', () => runAll('TOMORROW'));
cron.schedule('0 18 * * 0', () => runAll('WEEKLY'));
cron.schedule('0 9 1 * *', () => runAll('MONTHLY'));
async function recommend(wl) {
  if (redis) { const c = await redis.get('rec:' + wl).catch(() => null); if (c) return JSON.parse(c); }
  const ws = await get(`${WELL}/internal/summary/${wl}`).catch(() => ({}));
  let tags = { HIGH: ['calm', 'anxiety', 'high'], MODERATE: ['calm', 'anxiety', 'moderate'], MILD: ['calm', 'sleep', 'focus', 'mild'], MINIMAL: ['habit', 'focus', 'minimal'] }[ws.severity] || ['calm', 'focus'];
  if (ws.latestMood && ws.latestMood <= 2) tags = [...new Set([...tags, 'low', 'calm'])];
  const r = await pool.query('SELECT *, (SELECT count(*) FROM unnest(mood_tags) t WHERE t = ANY($1)) AS score FROM resources ORDER BY score DESC, id', [tags]);
  const out = { severity: ws.severity || null, latestMood: ws.latestMood || null, items: r.rows.map(({ score, ...x }) => ({ ...x, matched: +score > 0 })) };
  if (redis) redis.set('rec:' + wl, JSON.stringify(out), { EX: 60 }).catch(() => {});
  return out;
}
const app = makeApp('notification-service');
app.get('/notifications', auth, w(async (q, s) => s.json((await pool.query('SELECT * FROM notifications WHERE wellness_uuid=$1 AND ($2::text IS NULL OR cadence=$2) ORDER BY created_at DESC LIMIT 60', [q.wl, q.query.cadence || null])).rows)));
app.post('/notifications/:id/read', auth, w(async (q, s) => { await pool.query('UPDATE notifications SET is_read=true WHERE id=$1 AND wellness_uuid=$2', [q.params.id, q.wl]); s.json({ ok: true }); }));
app.post('/generate-now', auth, w(async (q, s) => { await generate(q.wl, undefined, /^\d{4}-\d{2}-\d{2}$/.test(q.headers['x-client-date'] || '') ? q.headers['x-client-date'] : undefined); s.status(201).json({ ok: true }); }));
app.get('/recommendations', auth, w(async (q, s) => s.json(await recommend(q.wl))));
finish(app, 'notification-service');
