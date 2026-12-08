import { useState, useEffect, useCallback } from 'react';
import { Flame, X, Lock } from 'lucide-react';
import { api, ymd } from './api.js';
export const MOODS = ['😞', '😕', '😐', '🙂', '😄'];
export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const TYPES = { Class: '#B9D0E8', Study: '#6B9AC4', Break: '#F3D9B5', 'Self-Care': '#CFC9E6' };
export const fmt = t => { const [h, m] = t.split(':').map(Number); return (h % 12 || 12) + (m ? ':' + String(m).padStart(2, '0') : '') + (h < 12 ? ' AM' : ' PM'); };
export function useLoad(fn, deps = []) {
  const [data, setData] = useState(null), [err, setErr] = useState('');
  const load = useCallback(() => fn().then(setData).catch(e => setErr(e.message)), deps); // eslint-disable-line
  useEffect(() => { load(); }, [load]);
  return [data, load, err, setData];
}
export function Breathe({ secs = 60, size = 170 }) {
  const [t, setT] = useState(0), [run, setRun] = useState(false);
  useEffect(() => { if (!run) return; const i = setInterval(() => setT(x => { if (x + 1 >= secs) { setRun(false); return 0; } return x + 1; }), 1000); return () => clearInterval(i); }, [run, secs]);
  const p = Math.floor((t % 16) / 4), label = ['Inhale', 'Hold', 'Exhale', 'Hold'][p], scale = run ? (p < 2 ? 1 : 0.6) : 0.75, left = secs - t;
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-full bg-lav text-white font-bold flex items-center justify-center transition-transform duration-[4000ms] ease-in-out opacity-90" style={{ width: size, height: size, transform: `scale(${scale})` }}>{run ? label : 'Ready'}</div>
      <div className="text-sm text-muted">{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')} remaining · 4-4-4-4</div>
      <button className="btn" onClick={() => { setT(0); setRun(!run); }}>{run ? 'Stop' : 'Start'}</button>
    </div>);
}
export function SOS({ close }) {
  return (
    <div className="fixed inset-0 z-50 bg-ink/50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full max-h-full overflow-auto">
        <div className="flex justify-between"><h2 className="text-xl font-bold">You're not alone</h2><button onClick={close} aria-label="Close"><X /></button></div>
        <p className="text-sm text-muted mt-2">Tele MANAS (free, 24/7): <b className="text-ink">14416</b> or <b className="text-ink">1800-891-4416</b>. Your campus counseling centre can also help; check your student portal for walk-in hours.</p>
        <div className="my-4"><Breathe secs={60} size={130} /></div>
        <p className="text-xs text-muted">This is not a diagnosis or a replacement for professional care. If you are in immediate danger, call your local emergency number.</p>
      </div>
    </div>);
}
export const StreakBadge = ({ n }) => <span className="rounded-full px-3 py-1 text-sm font-bold bg-amber/15 text-[#B8742A] inline-flex items-center gap-1"><Flame size={14} /> {n}-day streak</span>;
export function Heat({ log = {} }) {
  const col = n => !n ? '#EDEAE2' : n < 2 ? '#B7CFC7' : n < 3 ? '#86AC9F' : '#4D7C6F';
  const cells = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (29 - i)); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  return <div className="grid grid-cols-10 gap-1">{cells.map(k => <div key={k} title={`${k}: ${log[k] || 0}`} className="aspect-square rounded-md" style={{ background: col(log[k]) }} />)}</div>;
}
export function Quick({ onSaved }) {
  const [m, setM] = useState(3), [t, setT] = useState(''), [err, setErr] = useState('');
  const save = async () => { if (!t.trim()) return; try { await api('/wellness/journals', { method: 'POST', body: { entry_type: 'DAILY_THOUGHT', mood_score: m, content: t } }); setT(''); setErr(''); onSaved && onSaved(); } catch (e) { setErr(e.message); } };
  return (<div>
    <div className="flex gap-2 my-2">{MOODS.map((e, i) => <button key={i} className={'text-2xl rounded-xl p-1 ' + (m === i + 1 ? 'bg-lav/20' : '')} onClick={() => setM(i + 1)}>{e}</button>)}</div>
    <input className="inp font-serif" placeholder="One line: gratitude or brain-dump…" value={t} onChange={e => setT(e.target.value)} onKeyDown={e => e.key === 'Enter' && save()} />
    {err && <div className="text-sm text-amber mt-1">{err}</div>}
    <button className="btn mt-2" onClick={save}>Save to journal</button>
  </div>);
}
export function Drawer({ close, onChange }) {
  const [tab, setTab] = useState('TOMORROW'), [list, load] = useLoad(() => api('/notify/notifications'), []);
  const gen = async () => { await api('/notify/generate-now', { method: 'POST' }); await load(); onChange && onChange(); };
  const read = async n => { if (!n.is_read) { await api('/notify/notifications/' + n.id + '/read', { method: 'POST' }); load(); onChange && onChange(); } };
  const items = (list || []).filter(n => n.cadence === tab);
  return (
    <div className="fixed inset-0 z-40 bg-ink/40" onClick={close}>
      <div className="card absolute top-0 right-0 w-full max-w-sm rounded-t-none max-h-full overflow-auto" onClick={e => e.stopPropagation()}>
        <div className="flex gap-2 mb-3 items-center">{['TOMORROW', 'WEEKLY', 'MONTHLY'].map(x => <button key={x} className={'chip ' + (tab === x ? 'on' : '')} onClick={() => setTab(x)}>{x[0] + x.slice(1).toLowerCase()}</button>)}<button className="ml-auto" onClick={close} aria-label="Close"><X /></button></div>
        <button className="btn2 mb-3 w-full" onClick={gen}>Generate now</button>
        {items.map(n => <div key={n.id} onClick={() => read(n)} className={'rounded-xl p-3 mb-2 cursor-pointer ' + (n.is_read ? 'bg-beige' : 'bg-lav/15 border border-lav/40')}><div className="font-bold text-sm">{n.title}</div><div className="text-sm text-muted">{n.message_body}</div><div className="text-xs text-muted mt-1">{new Date(n.created_at).toLocaleDateString()}</div></div>)}
        {list && !items.length && <p className="text-sm text-muted">Nothing here yet. Try “Generate now”.</p>}
      </div>
    </div>);
}
export const Encrypted = () => <span className="text-xs rounded-full px-2 py-1 bg-lav/20 text-[#5B5190] inline-flex items-center gap-1"><Lock size={12} /> Encrypted at rest (AES-256)</span>;
export { ymd };
