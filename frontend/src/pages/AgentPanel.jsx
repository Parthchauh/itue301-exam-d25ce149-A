import { useState } from 'react';
import { api, statuses } from '../api';
import { useAuth } from '../AuthContext';

export default function AgentPanel() {
  const { token, logout } = useAuth();
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const { id, status } = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true); setResult(''); setError('');
    try {
      const updated = await api('/parcels/' + encodeURIComponent(id.trim()) + '/status', { token, method: 'PATCH', body: { status } });
      setResult(updated.trackingId + ' is now ' + updated.status + '.');
    } catch (err) { if (err.status === 401) logout(); else setError(err.message); }
    finally { setBusy(false); }
  }
  return <main><h1>Agent panel</h1><section className="panel booking"><h2>Update delivery status</h2>
    <form onSubmit={submit}><label>Parcel document ID<input name="id" required pattern="[a-fA-F0-9]{24}" /></label>
    <label>Next status<select name="status">{statuses.slice(1,4).map(s => <option key={s}>{s}</option>)}</select></label>
    <button disabled={busy}>Update status</button>{result && <p role="status">{result}</p>}{error && <p role="alert">{error}</p>}</form>
  </section></main>;
}
