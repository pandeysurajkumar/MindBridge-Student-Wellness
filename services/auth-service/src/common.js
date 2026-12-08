// Shared boilerplate: pool, JWT auth, internal-key guard, async wrapper, JSON errors, health.
const express = require('express'), cors = require('cors'), { Pool } = require('pg'), jwt = require('jsonwebtoken');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 10 });
const JWT_SECRET = process.env.JWT_SECRET, INTERNAL_KEY = process.env.INTERNAL_KEY;
const w = f => (q, s, n) => Promise.resolve(f(q, s, n)).catch(n);
const auth = (q, s, n) => {
  try { const p = jwt.verify((q.headers.authorization || '').replace('Bearer ', ''), JWT_SECRET); q.user = p; q.wl = p.wl; n(); }
  catch (e) { s.status(401).json({ error: 'Unauthorized' }); }
};
const internal = (q, s, n) => q.headers['x-internal-key'] === INTERNAL_KEY ? n() : s.status(403).json({ error: 'Forbidden' });
const bad = m => Object.assign(new Error(m), { status: 400 });
const clientDay = q => /^\d{4}-\d{2}-\d{2}$/.test(q.headers['x-client-date'] || '') ? q.headers['x-client-date'] : new Date().toISOString().slice(0, 10);
function makeApp(name) {
  const app = express(); app.use(cors(), express.json({ limit: '100kb' }));
  app.get('/health', w(async (q, s) => { await pool.query('SELECT 1'); s.json({ status: 'ok', service: name }); }));
  return app;
}
function finish(app, name) {
  app.use((q, s) => s.status(404).json({ error: 'Not found' }));
  app.use((e, q, s, n) => { if (!e.status) console.error(JSON.stringify({ service: name, error: e.message })); s.status(e.status || 500).json({ error: e.status ? e.message : 'Internal server error' }); });
  const port = process.env.PORT; app.listen(port, () => console.log(JSON.stringify({ service: name, msg: 'listening', port })));
}
module.exports = { pool, w, auth, internal, bad, clientDay, makeApp, finish, jwt, JWT_SECRET, INTERNAL_KEY };
