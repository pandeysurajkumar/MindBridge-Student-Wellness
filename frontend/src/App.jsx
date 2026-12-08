import { useState, useEffect } from 'react';
import { Routes, Route, NavLink, Navigate, useNavigate } from 'react-router-dom';
import { Home, ListChecks, CalendarDays, BookOpen, HeartPulse, Library as Lib, Bell, LifeBuoy } from 'lucide-react';
import { getSession, clearSession, api } from './api.js';
import { SOS, Drawer } from './ui.jsx';
import { Landing, Auth, Dashboard, Tasks, Journal, Timetable, CheckIn, Library } from './pages.jsx';
const NAV = [['/dashboard', Home, 'Dashboard'], ['/tasks', ListChecks, 'Tasks'], ['/timetable', CalendarDays, 'Timetable'], ['/journal', BookOpen, 'Journal'], ['/check-in', HeartPulse, 'Self-Check'], ['/library', Lib, 'Library']];
export default function App() {
  const [user, setUser] = useState(() => (getSession() || {}).user || null), [sos, setSos] = useState(false), [dr, setDr] = useState(false), [unread, setUnread] = useState(0), nav = useNavigate();
  const refresh = () => user && api('/notify/notifications').then(l => setUnread(l.filter(n => !n.is_read).length)).catch(() => { });
  useEffect(() => { refresh(); }, [user]); // eslint-disable-line
  const logout = () => { clearSession(); setUser(null); nav('/'); };
  const modals = <>{sos && <SOS close={() => setSos(false)} />}{dr && <Drawer close={() => setDr(false)} onChange={refresh} />}</>;
  if (!user) return (<><Routes><Route path="/" element={<Landing openSos={() => setSos(true)} />} /><Route path="/login" element={<Auth onLogin={setUser} />} /><Route path="*" element={<Navigate to="/" />} /></Routes>{modals}</>);
  return (<div className="flex min-h-screen">
    <aside className="hidden md:flex flex-col gap-1 p-4 w-56 shrink-0 bg-beige"><b className="text-lg mb-4 text-sage">🌿 MindBridge</b>
      {NAV.map(([to, I, l]) => <NavLink key={to} to={to} className={({ isActive }) => 'rounded-xl px-3 py-2 font-semibold flex items-center gap-2 ' + (isActive ? 'bg-white' : '')}><I size={18} />{l}</NavLink>)}
      <button className="text-left text-sm text-muted px-3 mt-auto" onClick={logout}>Log out</button></aside>
    <main className="flex-1 min-w-0 pb-20 md:pb-0">
      <div className="flex items-center justify-end gap-3 p-4"><button className="relative" onClick={() => setDr(true)} aria-label="Notifications"><Bell />{unread > 0 && <span className="absolute -top-1 -right-2 bg-amber text-white text-[10px] rounded-full px-1.5">{unread}</span>}</button><button className="sos" onClick={() => setSos(true)}><LifeBuoy size={14} /> Need Urgent Help?</button></div>
      <div className="px-4 md:px-8 pb-8"><Routes>
        <Route path="/dashboard" element={<Dashboard user={user} />} /><Route path="/tasks" element={<Tasks />} /><Route path="/timetable" element={<Timetable />} />
        <Route path="/journal" element={<Journal />} /><Route path="/check-in" element={<CheckIn openSos={() => setSos(true)} />} /><Route path="/library" element={<Library />} />
        <Route path="*" element={<Navigate to="/dashboard" />} /></Routes></div></main>
    <nav className="md:hidden fixed bottom-0 inset-x-0 flex justify-around py-2 border-t border-line bg-beige z-30">{NAV.map(([to, I]) => <NavLink key={to} to={to} className={({ isActive }) => 'p-2 rounded-xl ' + (isActive ? 'bg-white' : '')}><I /></NavLink>)}</nav>
    {modals}</div>);
}
