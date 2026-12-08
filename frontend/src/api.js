const B = '/api';
const day = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
export const getSession = () => { try { return JSON.parse(localStorage.getItem('mb_session')); } catch { return null; } };
export const setSession = s => localStorage.setItem('mb_session', JSON.stringify(s));
export const clearSession = () => localStorage.removeItem('mb_session');
export const ymd = day;
export async function api(path, { method = 'GET', body } = {}) {
  const go = () => fetch(B + path, { method, headers: { 'Content-Type': 'application/json', 'x-client-date': day(), ...(getSession() ? { Authorization: 'Bearer ' + getSession().accessToken } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let r = await go();
  const s = getSession();
  if (r.status === 401 && s && !path.startsWith('/auth/')) {
    const rr = await fetch(B + '/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: s.refreshToken }) });
    if (rr.ok) { setSession(await rr.json()); r = await go(); } else { clearSession(); location.href = '/login'; }
  }
  if (r.status === 204) return null;
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
}
