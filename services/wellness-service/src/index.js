const crypto = require('crypto');
const { pool, w, auth, internal, bad, makeApp, finish } = require('./common');
const KEY = Buffer.from((process.env.JOURNAL_KEY || '').padEnd(64, '0').slice(0, 64), 'hex'); // 32 bytes -> AES-256
const enc = t => { const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv); const b = Buffer.concat([c.update(t, 'utf8'), c.final()]); return [iv, c.getAuthTag(), b].map(x => x.toString('base64')).join('.'); };
const dec = t => { try { const [iv, tag, b] = t.split('.').map(x => Buffer.from(x, 'base64')); const d = crypto.createDecipheriv('aes-256-gcm', KEY, iv); d.setAuthTag(tag); return Buffer.concat([d.update(b), d.final()]).toString('utf8'); } catch (e) { return '[unable to decrypt]'; } };
const QUESTIONS = ['Little interest or pleasure in doing things', 'Feeling down, low or hopeless', 'Trouble sleeping, or sleeping too much', 'Feeling tired or low on energy', 'Trouble concentrating on studies', 'Feeling nervous, anxious or on edge', 'Not being able to stop or control worrying', 'Feeling overwhelmed by deadlines or workload', 'Becoming easily irritated or restless', 'Thoughts that you would be better off not being here, or of hurting yourself'];
const SELF_HARM_INDEX = 9;
const band = s => s < 8 ? 'MINIMAL' : s < 15 ? 'MILD' : s < 22 ? 'MODERATE' : 'HIGH';
const app = makeApp('wellness-service');
app.get('/questionnaires/questions', (q, s) => s.json({ questions: QUESTIONS, options: ['Not at all', 'Several days', 'More than half the days', 'Nearly every day'], disclaimer: 'This self-check is for personal reflection only and is not a medical diagnosis.' }));
app.post('/questionnaires', auth, w(async (q, s) => {
  const r = (q.body || {}).responses;
  if (!Array.isArray(r) || r.length !== QUESTIONS.length || r.some(x => !Number.isInteger(x) || x < 0 || x > 3)) throw bad('responses must be 10 integers between 0 and 3');
  const total = r.reduce((a, b) => a + b, 0), risk = r[SELF_HARM_INDEX] > 0; // any self-harm item above 0 is flagged immediately
  const row = (await pool.query('INSERT INTO questionnaires(wellness_uuid,type,responses,total_score,severity_band,risk_flag) VALUES($1,$2,$3,$4,$5,$6) RETURNING *', [q.wl, 'COMBINED', JSON.stringify(r), total, band(total), risk])).rows[0];
  s.status(201).json(row);
}));
app.get('/questionnaires', auth, w(async (q, s) => s.json((await pool.query('SELECT id,total_score,severity_band,risk_flag,submitted_at FROM questionnaires WHERE wellness_uuid=$1 ORDER BY submitted_at DESC LIMIT 50', [q.wl])).rows)));
app.post('/journals', auth, w(async (q, s) => {
  const { entry_type = 'DAILY_THOUGHT', mood_score, tags = [], content } = q.body || {};
  if (!['DAILY_THOUGHT', 'LONG_FORM'].includes(entry_type)) throw bad('Invalid entry_type');
  if (!Number.isInteger(mood_score) || mood_score < 1 || mood_score > 5) throw bad('mood_score must be 1-5');
  if (!content || !String(content).trim()) throw bad('content required');
  const r = (await pool.query('INSERT INTO journals(wellness_uuid,entry_type,mood_score,tags,encrypted_content) VALUES($1,$2,$3,$4,$5) RETURNING id,entry_type,mood_score,tags,created_at', [q.wl, entry_type, mood_score, tags.slice(0, 8).map(String), enc(String(content).slice(0, 10000))])).rows[0];
  s.status(201).json({ ...r, content });
}));
app.get('/journals', auth, w(async (q, s) => {
  const t = q.query.type;
  const r = await pool.query('SELECT * FROM journals WHERE wellness_uuid=$1 AND ($2::text IS NULL OR entry_type=$2) ORDER BY created_at DESC LIMIT 200', [q.wl, t || null]);
  s.json(r.rows.map(({ encrypted_content, wellness_uuid, ...x }) => ({ ...x, content: dec(encrypted_content) })));
}));
app.get('/mood-trend', auth, w(async (q, s) => {
  const r = await pool.query("SELECT created_at::date::text d, round(avg(mood_score),2)::float a FROM journals WHERE wellness_uuid=$1 AND created_at > now()-interval '8 days' GROUP BY 1", [q.wl]);
  const m = Object.fromEntries(r.rows.map(x => [x.d, x.a])), out = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); const k = d.toISOString().slice(0, 10); out.push({ date: k, avg: m[k] ?? null }); }
  s.json(out);
}));
app.get('/internal/summary/:wl', internal, w(async (q, s) => {
  const c = (await pool.query('SELECT total_score,severity_band FROM questionnaires WHERE wellness_uuid=$1 ORDER BY submitted_at DESC LIMIT 1', [q.params.wl])).rows[0];
  const m = (await pool.query('SELECT mood_score FROM journals WHERE wellness_uuid=$1 ORDER BY created_at DESC LIMIT 1', [q.params.wl])).rows[0];
  const a = (await pool.query("SELECT round(avg(mood_score),1)::float a FROM journals WHERE wellness_uuid=$1 AND created_at>now()-interval '7 days'", [q.params.wl])).rows[0];
  s.json({ severity: c ? c.severity_band : null, score: c ? c.total_score : null, latestMood: m ? m.mood_score : null, avgMood7: a.a });
}));
async function seedDemo() {
  const wl = 'a1b2c3d4-0000-4000-8000-000000000042';
  if ((await pool.query('SELECT 1 FROM journals WHERE wellness_uuid=$1 LIMIT 1', [wl])).rowCount) return;
  const rows = [[4, 'LONG_FORM', 2, ['Exams', 'Overthinking'], 'Exam week is heavy. I keep overthinking every question I might get wrong.'], [3, 'DAILY_THOUGHT', 3, [], 'Grateful for a quiet library corner.'], [2, 'DAILY_THOUGHT', 4, [], 'Slept well and finished my notes!'], [1, 'LONG_FORM', 3, ['Hostel Life', 'Sleep'], 'The hostel was noisy, but a short walk helped me reset.']];
  for (const [d, t, m, tg, c] of rows) await pool.query("INSERT INTO journals(wellness_uuid,entry_type,mood_score,tags,encrypted_content,created_at) VALUES($1,$2,$3,$4,$5,now()-($6||' days')::interval)", [wl, t, m, tg, enc(c), String(d)]);
}
seedDemo().catch(e => console.error('seed failed', e.message)).finally(() => finish(app, 'wellness-service'));
