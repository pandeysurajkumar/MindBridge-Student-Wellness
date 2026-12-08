const crypto = require('crypto'), bcrypt = require('bcryptjs');
const { pool, w, bad, internal, makeApp, finish, jwt, JWT_SECRET } = require('./common');
const REFRESH = process.env.JWT_REFRESH_SECRET || JWT_SECRET + ':refresh';
const ADJ = ['Calm', 'Quiet', 'Gentle', 'Bright', 'Steady', 'Soft', 'Still', 'Kind'], NOUN = ['Cedar', 'River', 'Willow', 'Meadow', 'Harbor', 'Pine', 'Lake', 'Sky'];
const pseudo = () => ADJ[Math.random() * ADJ.length | 0] + NOUN[Math.random() * NOUN.length | 0] + (10 + Math.random() * 89 | 0);
const issue = u => ({
  accessToken: jwt.sign({ sub: u.id, wl: u.wellness_uuid, ps: u.pseudonym }, JWT_SECRET, { expiresIn: '15m' }),
  refreshToken: jwt.sign({ sub: u.id, t: 'refresh' }, REFRESH, { expiresIn: '7d' }),
  user: { pseudonym: u.pseudonym, email: u.email }
});
const app = makeApp('auth-service');
app.get('/pseudonym', (q, s) => s.json({ pseudonym: pseudo() }));
app.post('/register', w(async (q, s) => {
  const { email, password, pseudonym } = q.body || {};
  if (!/^\S+@\S+\.\S+$/.test(email || '')) throw bad('Valid email required');
  if (!password || password.length < 8) throw bad('Password must be at least 8 characters');
  // wellness_uuid is a random, salted identifier: the only link other services ever see.
  const wl = crypto.createHmac('sha256', process.env.WELLNESS_SALT || 'salt').update(crypto.randomUUID()).digest('hex').replace(/^(.{8})(.{4}).(.{3}).(.{3})(.{12}).*$/, '$1-$2-4$3-8$4-$5');
  try {
    const r = await pool.query('INSERT INTO users(email,password_hash,pseudonym,wellness_uuid) VALUES($1,$2,$3,$4) RETURNING *',
      [email.toLowerCase(), await bcrypt.hash(password, 10), (pseudonym || pseudo()).slice(0, 30), wl]);
    s.status(201).json(issue(r.rows[0]));
  } catch (e) { if (e.code === '23505') throw bad('Account already exists'); throw e; }
}));
app.post('/login', w(async (q, s) => {
  const { email, password } = q.body || {};
  const r = await pool.query('SELECT * FROM users WHERE email=$1', [(email || '').toLowerCase()]);
  if (!r.rows[0] || !(await bcrypt.compare(password || '', r.rows[0].password_hash))) return s.status(401).json({ error: 'Incorrect email or password' });
  s.json(issue(r.rows[0]));
}));
app.post('/demo-login', w(async (q, s) => {
  const r = await pool.query("SELECT * FROM users WHERE email='demo@mindbridge.edu'");
  if (!r.rows[0]) return s.status(404).json({ error: 'Demo account not seeded' });
  s.json(issue(r.rows[0]));
}));
app.post('/refresh', w(async (q, s) => {
  try {
    const p = jwt.verify((q.body || {}).refreshToken || '', REFRESH);
    const r = await pool.query('SELECT * FROM users WHERE id=$1', [p.sub]);
    if (!r.rows[0]) throw new Error('x');
    s.json(issue(r.rows[0]));
  } catch (e) { s.status(401).json({ error: 'Invalid refresh token' }); }
}));
app.get('/internal/users', internal, w(async (q, s) => s.json((await pool.query('SELECT wellness_uuid FROM users')).rows.map(r => r.wellness_uuid))));
finish(app, 'auth-service');
