const { pool, w, auth, internal, bad, clientDay, makeApp, finish } = require('./common');
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
const COLORS = ['#B9D0E8', '#6B9AC4', '#F3D9B5', '#CFC9E6'];
function calc(log, day, prevLongest) {
  let i = log[day] > 0 ? 0 : 1, cur = 0;
  while (log[addDays(day, -i)] > 0) { cur++; i++; }
  const ks = Object.keys(log).filter(k => log[k] > 0).sort(); let run = 0, lg = 0;
  ks.forEach((k, j) => { run = j && addDays(ks[j - 1], 1) === k ? run + 1 : 1; lg = Math.max(lg, run); });
  return { cur, longest: Math.max(lg, prevLongest, cur) };
}
async function streakRow(wl) {
  await pool.query('INSERT INTO streaks(wellness_uuid,activity_log) VALUES($1,$2) ON CONFLICT DO NOTHING', [wl, '{}']);
  return (await pool.query('SELECT * FROM streaks WHERE wellness_uuid=$1', [wl])).rows[0];
}
async function bump(wl, day, delta) {
  const st = await streakRow(wl), log = st.activity_log;
  log[day] = Math.max(0, (log[day] || 0) + delta);
  const { cur, longest } = calc(log, day, st.longest_streak);
  const last = Object.keys(log).filter(k => log[k] > 0).sort().pop() || null;
  await pool.query('UPDATE streaks SET current_streak=$2,longest_streak=$3,last_completed_date=$4,activity_log=$5 WHERE wellness_uuid=$1', [wl, cur, longest, last, JSON.stringify(log)]);
}
const app = makeApp('productivity-service');
app.get('/tasks', auth, w(async (q, s) => s.json((await pool.query('SELECT * FROM tasks WHERE wellness_uuid=$1 ORDER BY is_completed, id', [q.wl])).rows)));
app.post('/tasks', auth, w(async (q, s) => {
  const { title, category = 'Personal', due_date } = q.body || {};
  if (!title || !title.trim()) throw bad('title required');
  if (!['Study', 'Wellness', 'Health', 'Personal'].includes(category)) throw bad('invalid category');
  s.status(201).json((await pool.query('INSERT INTO tasks(wellness_uuid,title,category,due_date) VALUES($1,$2,$3,COALESCE($4,CURRENT_DATE)) RETURNING *', [q.wl, title.trim().slice(0, 200), category, due_date || null])).rows[0]);
}));
app.patch('/tasks/:id', auth, w(async (q, s) => {
  const t = (await pool.query('SELECT * FROM tasks WHERE id=$1 AND wellness_uuid=$2', [q.params.id, q.wl])).rows[0];
  if (!t) return s.status(404).json({ error: 'Task not found' });
  const { is_completed, title } = q.body || {}, day = clientDay(q);
  if (typeof is_completed === 'boolean' && is_completed !== t.is_completed) {
    if (is_completed) await bump(q.wl, day, 1);
    else if (t.completed_at && t.completed_at.toISOString().slice(0, 10) === day) await bump(q.wl, day, -1);
  }
  const r = await pool.query('UPDATE tasks SET is_completed=COALESCE($3,is_completed), completed_at=CASE WHEN $3 IS TRUE AND NOT is_completed THEN now() WHEN $3 IS FALSE THEN NULL ELSE completed_at END, title=COALESCE($4,title) WHERE id=$1 AND wellness_uuid=$2 RETURNING *', [q.params.id, q.wl, typeof is_completed === 'boolean' ? is_completed : null, title || null]);
  s.json(r.rows[0]);
}));
app.delete('/tasks/:id', auth, w(async (q, s) => { await pool.query('DELETE FROM tasks WHERE id=$1 AND wellness_uuid=$2', [q.params.id, q.wl]); s.status(204).end(); }));
app.get('/streak', auth, w(async (q, s) => {
  const st = await streakRow(q.wl), day = clientDay(q), c = calc(st.activity_log, day, st.longest_streak);
  s.json({ current_streak: c.cur, longest_streak: c.longest, last_completed_date: st.last_completed_date, activity_log: st.activity_log });
}));
const slotSql = "id,day_of_week,to_char(start_time,'HH24:MI') start_time,to_char(end_time,'HH24:MI') end_time,title,category_color";
app.get('/timetable', auth, w(async (q, s) => s.json((await pool.query(`SELECT ${slotSql} FROM timetable_slots WHERE wellness_uuid=$1 ORDER BY day_of_week,start_time`, [q.wl])).rows)));
app.post('/timetable', auth, w(async (q, s) => {
  const { day_of_week, start_time, end_time, title, category_color } = q.body || {};
  if (!(day_of_week >= 0 && day_of_week <= 6) || !/^\d{2}:\d{2}$/.test(start_time || '') || !/^\d{2}:\d{2}$/.test(end_time || '') || end_time <= start_time) throw bad('invalid day or time range');
  s.status(201).json((await pool.query(`INSERT INTO timetable_slots(wellness_uuid,day_of_week,start_time,end_time,title,category_color) VALUES($1,$2,$3,$4,$5,$6) RETURNING ${slotSql}`, [q.wl, day_of_week, start_time, end_time, (title || 'Block').slice(0, 100), COLORS.includes(category_color) ? category_color : COLORS[0]])).rows[0]);
}));
app.delete('/timetable/:id', auth, w(async (q, s) => { await pool.query('DELETE FROM timetable_slots WHERE id=$1 AND wellness_uuid=$2', [q.params.id, q.wl]); s.status(204).end(); }));
app.post('/timetable/sample', auth, w(async (q, s) => {
  await pool.query('DELETE FROM timetable_slots WHERE wellness_uuid=$1', [q.wl]);
  await pool.query(`INSERT INTO timetable_slots(wellness_uuid,day_of_week,start_time,end_time,title,category_color) SELECT $1,d,x.a::time,x.b::time,x.t,x.c FROM generate_series(0,5) d,(VALUES('09:00','11:00','Lecture Block','#B9D0E8'),('12:00','13:00','Lunch Break','#F3D9B5'),('14:00','16:00','Deep Study','#6B9AC4'),('18:00','19:00','Walk / Stretch','#CFC9E6')) x(a,b,t,c)`, [q.wl]);
  s.status(201).json({ ok: true });
}));
// Internal: aggregated stats for the notification service.
app.get('/internal/stats/:wl', internal, w(async (q, s) => {
  const wl = q.params.wl, day = q.query.date || new Date().toISOString().slice(0, 10);
  const dow = (new Date(day + 'T00:00:00Z').getUTCDay() + 6) % 7, tmr = (dow + 1) % 7;
  const blocks = (await pool.query(`SELECT ${slotSql} FROM timetable_slots WHERE wellness_uuid=$1 AND day_of_week=$2 ORDER BY start_time`, [wl, tmr])).rows;
  const pending = (await pool.query('SELECT title,category FROM tasks WHERE wellness_uuid=$1 AND NOT is_completed ORDER BY id LIMIT 3', [wl])).rows;
  const st = await streakRow(wl), log = st.activity_log, c = calc(log, day, st.longest_streak);
  const active = n => Array.from({ length: n }, (_, i) => log[addDays(day, -i)] > 0).filter(Boolean).length;
  const done7 = Array.from({ length: 7 }, (_, i) => log[addDays(day, -i)] || 0).reduce((a, b) => a + b, 0);
  s.json({ tomorrowBlocks: blocks, pending, week: { activeDays: active(7), tasksDone: done7 }, month: { activeDays: active(30) }, streak: { current: c.cur, longest: c.longest } });
}));
finish(app, 'productivity-service');
