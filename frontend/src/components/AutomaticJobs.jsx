import { useEffect, useState } from 'react';
import { Bell, RefreshCw } from 'lucide-react';
import api from '../services/api';
import useAuth from '../hooks/useAuth';

export default function AutomaticJobs({ compact = false }) {
  const { token, user } = useAuth();
  const [feed, setFeed] = useState(null);
  const [error, setError] = useState('');
  const [open, setOpen] = useState(!compact);
  const [seen, setSeen] = useState([]);
  const [busy, setBusy] = useState(false);
  const key = `careerpilot-seen-${user?.id || user?.email}`;
  const headers = { Authorization: `Bearer ${token}` };
  const id = j => j.external_id || j.application_url;
  useEffect(() => {
    try { setSeen(JSON.parse(localStorage.getItem(key) || '[]')); } catch { setSeen([]); }
  }, [key]);
  useEffect(() => {
    if (!token) return;
    let active = true;
    const load = async () => {
      try { const {data} = await api.get('/job-feed/', {headers}); if (active) {setFeed(data); setError('');} }
      catch { if (active) setError('Unable to load automatic jobs.'); }
    };
    load();
    api.post('/job-feed/refresh', {}, {headers}).catch(() => {});
    const timer = setInterval(load, 15000);
    return () => {active = false; clearInterval(timer);};
  }, [token]);
  const jobs = feed?.jobs || [];
  const unread = jobs.filter(j => !seen.includes(id(j))).length;
  async function refresh() {
    setBusy(true);
    try { await api.post('/job-feed/refresh?force=true', {}, {headers}); setError('Refresh requested. Provider cooldown may apply; results update automatically.'); }
    catch {setError('Refresh failed.');} finally {setBusy(false);}
  }
  function markRead() {
    const next = [...new Set([...seen, ...jobs.map(id)])].slice(-2000);
    setSeen(next); try {localStorage.setItem(key, JSON.stringify(next));} catch { /* browser storage unavailable */ }
  }
  return <section className="relative rounded-xl border border-slate-700 bg-slate-900 text-white p-4 space-y-3">
    <button type="button" onClick={() => setOpen(!open)} className="flex items-center gap-2 font-semibold"><Bell size={20}/> {compact ? 'Job alerts' : 'Automatic job recommendations'} · {unread} new</button>
    {open && <div className="space-y-3">
      {!feed && !error && <p>Loading recommendations…</p>}
      {feed && !feed.configured && <p className="text-amber-300">Job provider not connected. Add Adzuna credentials to the backend .env and restart.</p>}
      {feed?.configured && <p className="text-sm text-slate-300">Status: {feed.status} · Last successful update: {feed.updated_at ? new Date(feed.updated_at).toLocaleString() : 'Not yet'} </p>}
      {error && <p role="status">{error}</p>}
      <div className="flex gap-3"><button disabled={busy || !feed?.configured} onClick={refresh} className="border rounded px-3 py-2 flex gap-2"><RefreshCw size={16}/> Refresh</button><button onClick={markRead} className="border rounded px-3 py-2">Mark all read</button></div>
      {feed?.configured && !jobs.length && <p>No matching cached jobs yet. Check provider status or wait for refresh.</p>}
      <div className="grid gap-3 max-h-[65vh] overflow-auto">{jobs.map(j => <article key={id(j)} className="border border-slate-700 rounded-lg p-3 space-y-2"><h3 className="font-bold">{j.title}</h3><p>{j.company} · {j.location}</p><p className="text-xs text-slate-300">{j.match_reason}</p><p className="text-xs">Source: {j.source} · {j.published_at || 'Date unknown'}</p><a className="inline-block bg-blue-600 rounded px-3 py-2" href={j.application_url} target="_blank" rel="noopener noreferrer">View vacancy / Apply</a></article>)}</div>
      <p className="text-xs text-slate-400">External listings are not independently verified. Provider links may redirect. Confirm eligibility and availability before applying.</p>
    </div>}
  </section>;
}
