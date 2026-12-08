import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { api, ymd, setSession } from './api.js';
import { MOODS, DAYS, TYPES, fmt, useLoad, Breathe, StreakBadge, Heat, Quick, Encrypted } from './ui.jsx';

export function Landing({ openSos }) {
  return (<div>
    <div className="sticky top-0 z-30 flex items-center gap-3 px-5 py-3 border-b border-line bg-sand flex-wrap">
      <b className="text-lg text-sage">🌿 MindBridge</b>
      {['how|How It Works', 'features|Features', 'privacy|Privacy'].map(x => <a key={x} className="text-sm text-muted hidden md:inline" href={'#' + x.split('|')[0]}>{x.split('|')[1]}</a>)}
      <span className="ml-auto" /><Link to="/login" className="text-sm font-semibold">Log In</Link><Link to="/login?tab=up" className="btn">Get Started</Link><button className="sos" onClick={openSos}>Need Urgent Help?</button>
    </div>
    <div className="max-w-5xl mx-auto px-5 py-12 grid md:grid-cols-2 gap-8 items-center">
      <div><h1 className="text-4xl font-bold leading-tight">Your private space to organize your day and check in with your mind</h1>
        <p className="text-muted mt-3">Tasks, timetable, journaling and a gentle self-check, built around pseudonymous handles and encrypted journals.</p>
        <Link to="/login?tab=up" className="btn inline-block mt-5">Start Your Free Check-In</Link></div>
      <div className="card grid gap-3 justify-items-center"><StreakBadge n={7} /><Breathe secs={30} size={120} /></div>
    </div>
    <div id="features" className="max-w-5xl mx-auto px-5 grid md:grid-cols-3 gap-4">
      {[['Track & Build Consistency', 'Daily tasks with a streak flame and 30-day heatmap.'], ['Reflect & Unwind', 'Serif journaling, mood trends and guided breathing.'], ['Check In Privately', 'A 10-question self-check. Never a diagnosis.']].map(x => <div key={x[0]} className="card"><h3 className="font-bold">{x[0]}</h3><p className="text-sm text-muted mt-1">{x[1]}</p></div>)}
    </div>
    <div id="privacy" className="max-w-5xl mx-auto px-5 py-8"><div id="how" className="card bg-beige"><h3 className="font-bold">How Your Privacy Works</h3>
      <p className="text-sm text-muted mt-1">You get a handle like QuietRiver42. Wellness data is stored under a separate random ID, so the wellness database never holds your email. Journal text is encrypted with AES-256 before it reaches the database.</p></div></div>
  </div>);
}

export function Auth({ onLogin }) {
  const nav = useNavigate(), [tab, setTab] = useState(new URLSearchParams(location.search).get('tab') === 'up' ? 'up' : 'in');
  const [email, setEmail] = useState(''), [pw, setPw] = useState(''), [hd, setHd] = useState(''), [err, setErr] = useState(''), [busy, setBusy] = useState(false);
  useState(() => { api('/auth/pseudonym').then(r => setHd(r.pseudonym)).catch(() => { }); });
  const go = async (path, body) => { setBusy(true); setErr(''); try { const s = await api(path, { method: 'POST', body }); setSession(s); onLogin(s.user); nav('/dashboard'); } catch (e) { setErr(e.message); } setBusy(false); };
  return (<div className="grid md:grid-cols-2 min-h-screen">
    <div className="p-8 flex items-center justify-center"><div className="w-full max-w-sm grid gap-3">
      <Link to="/" className="font-bold text-sage">🌿 MindBridge</Link>
      <div className="flex gap-2">{[['in', 'Log In'], ['up', 'Sign Up']].map(x => <button key={x[0]} className={'chip ' + (tab === x[0] ? 'on' : '')} onClick={() => { setTab(x[0]); setErr(''); }}>{x[1]}</button>)}</div>
      <input className="inp" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
      <input className="inp" type="password" placeholder="Password (8+ characters)" value={pw} onChange={e => setPw(e.target.value)} />
      {tab === 'up' && <div className="flex items-center gap-2"><b>{hd}</b><button className="btn2" onClick={() => api('/auth/pseudonym').then(r => setHd(r.pseudonym))}>Shuffle Pseudonym</button></div>}
      {err && <div className="text-sm text-amber">{err}</div>}
      <button className="btn" disabled={busy} onClick={() => go(tab === 'in' ? '/auth/login' : '/auth/register', { email, password: pw, pseudonym: hd })}>{tab === 'in' ? 'Log In' : 'Create Account'}</button>
      <button className="btn2" disabled={busy} onClick={() => go('/auth/demo-login')}>Try Live Demo (One-Click Login)</button>
    </div></div>
    <div className="p-8 hidden md:flex flex-col justify-center bg-beige"><p className="font-serif text-2xl italic">“You can't stop the waves, but you can learn to surf.”</p><p className="text-muted mt-2">Jon Kabat-Zinn</p></div>
  </div>);
}

const toggle = async (t, reload) => { await api('/tasks/tasks/' + t.id, { method: 'PATCH', body: { is_completed: !t.is_completed } }); reload(); };
export function Dashboard({ user }) {
  const [tasks, lt] = useLoad(() => api('/tasks/tasks')), [st, ls] = useLoad(() => api('/tasks/streak')), [tt] = useLoad(() => api('/tasks/timetable')), [rec] = useLoad(() => api('/notify/recommendations'));
  const reload = () => { lt(); ls(); };
  const n = new Date(), dow = (n.getDay() + 6) % 7, hr = n.getHours();
  let next = null;
  if (tt) for (let k = 0; k < 7 && !next; k++) { const d = (dow + k) % 7, l = tt.filter(b => b.day_of_week === d && (k > 0 || parseInt(b.end_time) > hr)); if (l.length) next = { b: l[0], when: k === 0 ? 'Today' : k === 1 ? 'Tomorrow' : DAYS[d] }; }
  const top = rec && rec.items[0], log = (st && st.activity_log) || {};
  return (<div>
    <div className="flex flex-wrap items-center gap-3 mb-5"><h1 className="text-2xl font-bold">Welcome back, {user.pseudonym}</h1>{st && <StreakBadge n={st.current_streak} />}</div>
    <div className="grid md:grid-cols-2 gap-4">
      <div className="card"><h3 className="font-bold">Today's Schedule</h3>{next ? <div className="mt-3 rounded-xl p-3" style={{ background: next.b.category_color }}><div className="text-xs">{next.when} · {fmt(next.b.start_time)}–{fmt(next.b.end_time)}</div><div className="font-bold">{next.b.title}</div></div> : <p className="text-muted mt-3">No blocks yet. Add some in Timetable.</p>}</div>
      <div className="card"><h3 className="font-bold">Daily Tasks</h3><div className="mt-2">{(tasks || []).slice(0, 4).map(t => <label key={t.id} className="flex gap-2 py-1"><input type="checkbox" checked={t.is_completed} onChange={() => toggle(t, reload)} /><span className={t.is_completed ? 'line-through text-muted' : ''}>{t.title}</span></label>)}</div>
        <div className="flex gap-1 mt-3">{Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); const k = ymdOf(d); return <div key={k} className="flex-1 text-center text-lg">{log[k] > 0 ? '🔥' : '·'}</div>; })}</div></div>
      <div className="card"><h3 className="font-bold">Quick Daily Thought</h3><Quick /></div>
      <div className="card bg-beige"><h3 className="font-bold">Smart Suggestion</h3>{top ? <><p className="font-serif mt-2"><b>{top.title}</b> <span className="text-muted text-sm">· {top.author_or_duration}</span></p><p className="font-serif text-sm mt-1">{top.summary_or_steps}</p><Link to="/library" className="btn inline-block mt-3">Open Library</Link></> : <p className="text-muted mt-2">Loading…</p>}</div>
    </div></div>);
}
const ymdOf = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');

export function Tasks() {
  const [tasks, lt, , setT] = useLoad(() => api('/tasks/tasks')), [st, ls] = useLoad(() => api('/tasks/streak'));
  const [title, setTitle] = useState(''), [cat, setCat] = useState('Study'), [f, setF] = useState('all'), [err, setErr] = useState('');
  const reload = () => { lt(); ls(); };
  const add = async () => { if (!title.trim()) return; try { await api('/tasks/tasks', { method: 'POST', body: { title, category: cat } }); setTitle(''); reload(); } catch (e) { setErr(e.message); } };
  const L = (tasks || []).filter(x => f === 'all' || (f === 'done') === x.is_completed);
  return (<div><h1 className="text-2xl font-bold mb-4">Daily Tasks</h1><div className="grid md:grid-cols-3 gap-4">
    <div className="card md:col-span-2"><div className="flex gap-2 flex-wrap"><input className="inp flex-1" placeholder="New habit or task" value={title} onChange={e => setTitle(e.target.value)} onKeyDown={e => e.key === 'Enter' && add()} />
      <select className="inp w-auto" value={cat} onChange={e => setCat(e.target.value)}>{['Study', 'Wellness', 'Health', 'Personal'].map(c => <option key={c}>{c}</option>)}</select><button className="btn" onClick={add}>Add</button></div>
      {err && <div className="text-sm text-amber mt-1">{err}</div>}
      <div className="flex gap-2 my-3">{['all', 'pending', 'done'].map(x => <button key={x} className={'chip ' + (f === x ? 'on' : '')} onClick={() => setF(x === 'pending' ? 'pending' : x)}>{x}</button>)}</div>
      {L.map(x => <div key={x.id} className="flex items-center gap-3 py-2 border-b border-line"><input type="checkbox" checked={x.is_completed} onChange={() => toggle(x, reload)} /><span className={'flex-1 transition ' + (x.is_completed ? 'line-through text-muted' : '')}>{x.title}</span><span className="chip">{x.category}</span><button className="text-muted text-sm" onClick={async () => { await api('/tasks/tasks/' + x.id, { method: 'DELETE' }); reload(); }}>✕</button></div>)}
      {tasks && !L.length && <p className="text-muted">Nothing here yet.</p>}</div>
    <div className="card"><h3 className="font-bold mb-2">Streak</h3>{st && <><div className="flex gap-4 mb-3"><div><div className="text-3xl font-bold text-amber">{st.current_streak}</div><div className="text-xs text-muted">Current</div></div><div><div className="text-3xl font-bold text-sage">{st.longest_streak}</div><div className="text-xs text-muted">Longest</div></div></div><Heat log={st.activity_log} /></>}</div>
  </div></div>);
}

export function Journal() {
  const TG = ['Exams', 'Sleep', 'Focus', 'Hostel Life', 'Gratitude', 'Overthinking'];
  const [f, setF] = useState('ALL'), [list, ll] = useLoad(() => api('/wellness/journals')), [trend, lt] = useLoad(() => api('/wellness/mood-trend'));
  const [m, setM] = useState(3), [tx, setTx] = useState(''), [tg, setTg] = useState([]), [err, setErr] = useState('');
  const reload = () => { ll(); lt(); };
  const save = async () => { if (!tx.trim()) return; try { await api('/wellness/journals', { method: 'POST', body: { entry_type: 'LONG_FORM', mood_score: m, tags: tg, content: tx } }); setTx(''); setTg([]); reload(); } catch (e) { setErr(e.message); } };
  const L = (list || []).filter(e => f === 'ALL' || e.entry_type === f);
  return (<div><h1 className="text-2xl font-bold mb-4">Journal</h1><div className="grid lg:grid-cols-3 gap-4">
    <div className="lg:col-span-2 grid gap-4 content-start">
      <div className="card"><h3 className="font-bold">Daily Thought</h3><Quick onSaved={reload} /></div>
      <div className="card"><div className="flex justify-between flex-wrap gap-2"><h3 className="font-bold">Full Reflection</h3><Encrypted /></div>
        <div className="flex flex-wrap gap-2 my-3">{TG.map(x => <button key={x} className={'chip ' + (tg.includes(x) ? 'on' : '')} onClick={() => setTg(tg.includes(x) ? tg.filter(y => y !== x) : [...tg, x])}>{x}</button>)}</div>
        <textarea className="inp font-serif" rows="6" placeholder="Write freely…" value={tx} onChange={e => setTx(e.target.value)} />
        {err && <div className="text-sm text-amber">{err}</div>}
        <div className="flex gap-2 mt-2 items-center">{MOODS.map((e, i) => <button key={i} className={'text-xl ' + (m === i + 1 ? '' : 'opacity-40')} onClick={() => setM(i + 1)}>{e}</button>)}<button className="btn ml-auto" onClick={save}>Save entry</button></div></div></div>
    <div className="grid gap-4 content-start">
      <div className="card"><h3 className="font-bold mb-2">7-Day Mood Trend</h3><div style={{ height: 160 }}><ResponsiveContainer><LineChart data={(trend || []).map(x => ({ ...x, day: x.date.slice(5) }))}><CartesianGrid stroke="#E2E0D8" vertical={false} /><XAxis dataKey="day" fontSize={11} /><YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} fontSize={11} width={20} /><Tooltip /><Line type="monotone" dataKey="avg" stroke="#8E84B8" strokeWidth={3} dot={{ fill: '#4D7C6F' }} connectNulls /></LineChart></ResponsiveContainer></div></div>
      <div className="card"><div className="flex gap-2 mb-2">{[['ALL', 'all'], ['DAILY_THOUGHT', 'thoughts'], ['LONG_FORM', 'entries']].map(x => <button key={x[0]} className={'chip ' + (f === x[0] ? 'on' : '')} onClick={() => setF(x[0])}>{x[1]}</button>)}</div>
        {L.map(e => <div key={e.id} className="py-2 border-b border-line"><div className="text-xs text-muted">{new Date(e.created_at).toLocaleDateString()} · {MOODS[e.mood_score - 1]}{e.tags.length ? ' · ' + e.tags.join(', ') : ''}</div><div className="font-serif text-sm">{e.content}</div></div>)}</div>
    </div></div></div>);
}

function ics(blocks) {
  const pad = n => String(n).padStart(2, '0'), now = new Date(), out = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//MindBridge//EN'];
  blocks.forEach(b => {
    const d = new Date(now); d.setDate(d.getDate() + (((b.day_of_week + 1) % 7 - d.getDay() + 7) % 7));
    const ds = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()), t = x => x.replace(':', '') + '00';
    out.push('BEGIN:VEVENT', `UID:mb-${b.id}@mindbridge`, `DTSTAMP:${ds}T000000`, `DTSTART:${ds}T${t(b.start_time)}`, `DTEND:${ds}T${t(b.end_time)}`, 'RRULE:FREQ=WEEKLY', `SUMMARY:${b.title}`, 'END:VEVENT');
  });
  out.push('END:VCALENDAR');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([out.join('\r\n')], { type: 'text/calendar' })); a.download = 'mindbridge-schedule.ics'; a.click();
}
export function Timetable() {
  const [bl, load] = useLoad(() => api('/tasks/timetable')), [md, setMd] = useState(null), [err, setErr] = useState(''), H = 48;
  const hrs = Array.from({ length: 14 }, (_, i) => i + 8), p2 = n => String(n).padStart(2, '0');
  const open = (d, e) => { const r = e.currentTarget.getBoundingClientRect(), hr = 8 + Math.floor((e.clientY - r.top) / H); setMd({ day: d, s: hr, e: Math.min(hr + 1, 22), title: '', type: 'Class' }); };
  const save = async () => { try { await api('/tasks/timetable', { method: 'POST', body: { day_of_week: md.day, start_time: p2(md.s) + ':00', end_time: p2(md.e) + ':00', title: md.title || md.type, category_color: TYPES[md.type] } }); setMd(null); setErr(''); load(); } catch (e) { setErr(e.message); } };
  return (<div><div className="flex flex-wrap items-center gap-2 mb-4"><h1 className="text-2xl font-bold mr-auto">Timetable</h1>
    <button className="btn2" onClick={async () => { await api('/tasks/timetable/sample', { method: 'POST' }); load(); }}>Load Sample Student Week</button>
    <button className="btn2" onClick={() => bl && ics(bl)}>Export Schedule (.ics)</button></div>
    <div className="card overflow-x-auto"><div className="flex min-w-[640px]"><div className="w-[52px]">{hrs.map(i => <div key={i} className="text-xs text-muted" style={{ height: H }}>{fmt(p2(i) + ':00')}</div>)}</div>
      {DAYS.map((d, di) => <div key={d} className="flex-1"><div className="text-center text-sm font-bold mb-1">{d}</div>
        <div className="relative border-l border-line" style={{ height: H * 14, backgroundImage: `repeating-linear-gradient(#E2E0D8 0 1px,transparent 1px ${H}px)` }} onClick={e => open(di, e)}>
          {(bl || []).filter(b => b.day_of_week === di).map(b => { const s = parseInt(b.start_time) + parseInt(b.start_time.slice(3)) / 60, e = parseInt(b.end_time) + parseInt(b.end_time.slice(3)) / 60;
            return <div key={b.id} title="Click to remove" className="absolute left-0.5 right-0.5 rounded-lg p-1 text-xs overflow-hidden cursor-pointer" style={{ top: (s - 8) * H, height: (e - s) * H - 2, background: b.category_color, color: b.category_color === '#6B9AC4' ? '#fff' : '#1E293B' }} onClick={async ev => { ev.stopPropagation(); await api('/tasks/timetable/' + b.id, { method: 'DELETE' }); load(); }}><b>{b.title}</b></div>; })}
        </div></div>)}</div></div>
    <p className="text-xs text-muted mt-2">Tap a slot to add a block; tap a block to remove it.</p>
    {md && <div className="fixed inset-0 z-40 bg-ink/40 flex items-center justify-center p-4"><div className="card w-full max-w-sm grid gap-3"><h3 className="font-bold">{DAYS[md.day]} · Add block</h3>
      <input className="inp" placeholder="Title" value={md.title} onChange={e => setMd({ ...md, title: e.target.value })} />
      <select className="inp" value={md.type} onChange={e => setMd({ ...md, type: e.target.value })}>{Object.keys(TYPES).map(x => <option key={x}>{x}</option>)}</select>
      <div className="flex gap-2"><select className="inp" value={md.s} onChange={e => setMd({ ...md, s: +e.target.value })}>{hrs.map(i => <option key={i} value={i}>{fmt(p2(i) + ':00')}</option>)}</select><select className="inp" value={md.e} onChange={e => setMd({ ...md, e: +e.target.value })}>{[...hrs, 22].map(i => <option key={i} value={i}>{fmt(p2(i) + ':00')}</option>)}</select></div>
      {err && <div className="text-sm text-amber">{err}</div>}
      <div className="flex gap-2 justify-end"><button className="btn2" onClick={() => setMd(null)}>Cancel</button><button className="btn" onClick={save}>Add</button></div></div></div>}
  </div>);
}

export function CheckIn({ openSos }) {
  const [Q] = useLoad(() => api('/wellness/questionnaires/questions')), [a, setA] = useState([]), [res, setRes] = useState(null), [hist, lh] = useLoad(() => api('/wellness/questionnaires'));
  if (!Q) return <p className="text-muted">Loading…</p>;
  if (res) return (<div className="card max-w-xl"><h1 className="text-2xl font-bold">Your result</h1><div className="text-5xl font-bold my-3 text-sage">{res.total_score}<span className="text-lg text-muted">/30</span></div>
    <p className="font-bold">{res.severity_band[0] + res.severity_band.slice(1).toLowerCase()}</p><p className="text-sm text-muted mt-1">{Q.disclaimer}</p>
    {res.risk_flag && <div className="rounded-xl p-3 my-3 bg-amber/15 text-sm">You mentioned thoughts of not being here or hurting yourself. You deserve support right now. <button className="font-bold underline" onClick={openSos}>Open urgent help</button></div>}
    <div className="mt-3 text-sm">{(hist || []).map(c => <div key={c.id}>{new Date(c.submitted_at).toLocaleDateString()}: {c.total_score} ({c.severity_band.toLowerCase()})</div>)}</div>
    <Link to="/library" className="btn inline-block mt-4">See tailored recommendations</Link></div>);
  const i = a.length;
  return (<div className="max-w-xl"><h1 className="text-2xl font-bold mb-2">Self-Check</h1><p className="text-sm mb-3 rounded-xl p-3 bg-beige">{Q.disclaimer}</p>
    <div className="h-2 rounded-full bg-line mb-4"><div className="h-2 rounded-full bg-sage transition-all" style={{ width: i * 10 + '%' }} /></div>
    <div className="card"><div className="text-xs text-muted">Question {i + 1} of 10 · Over the last 2 weeks</div><h3 className="font-bold my-3">{Q.questions[i]}</h3>
      {Q.options.map((o, v) => <button key={v} className="block w-full text-left card !p-3 mb-2 hover:shadow" onClick={async () => { const n = [...a, v]; if (n.length === 10) { setRes(await api('/wellness/questionnaires', { method: 'POST', body: { responses: n } })); lh(); } else setA(n); }}>{o}</button>)}
      {i > 0 && <button className="text-sm text-muted" onClick={() => setA(a.slice(0, -1))}>← Back</button>}</div></div>);
}

export function Library() {
  const [rec] = useLoad(() => api('/notify/recommendations')), [f, setF] = useState('ALL'), [dur, setDur] = useState(2);
  if (!rec) return <p className="text-muted">Loading…</p>;
  const items = rec.items.filter(x => f === 'ALL' || x.type === f), matched = rec.items.filter(x => x.matched).slice(0, 3);
  return (<div><h1 className="text-2xl font-bold mb-4">Books & Meditations</h1>
    <div className="card bg-lav/20 mb-4"><b>Picked for you</b><p className="text-sm">{rec.severity ? `Based on your latest check-in (${rec.severity.toLowerCase()})` : 'Based on your recent mood'}: {matched.map(x => x.title).join(' · ')}</p></div>
    <div className="flex gap-2 mb-3">{[['ALL', 'all'], ['BOOK', 'books'], ['MEDITATION', 'meditations']].map(x => <button key={x[0]} className={'chip ' + (f === x[0] ? 'on' : '')} onClick={() => setF(x[0])}>{x[1]}</button>)}</div>
    <div className="grid md:grid-cols-3 gap-4"><div className="md:col-span-2 grid sm:grid-cols-2 gap-4 content-start">
      {items.map(x => <div key={x.id} className={'card ' + (x.matched ? 'ring-2 ring-lav/40' : '')}><h3 className="font-bold">{x.type === 'BOOK' ? '📖' : '🧘'} {x.title}</h3><div className="text-xs text-muted">{x.author_or_duration}</div><p className="font-serif text-sm mt-2">{x.summary_or_steps}</p>
        {x.type === 'MEDITATION' && <button className="btn2 mt-2" onClick={() => setDur(parseInt(x.author_or_duration) || 2)}>Use in timer</button>}</div>)}</div>
      <div className="card"><h3 className="font-bold mb-2">Breathing Timer ({dur} min)</h3><Breathe key={dur} secs={dur * 60} /></div></div></div>);
}
