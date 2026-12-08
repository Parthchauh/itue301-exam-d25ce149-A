import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api, statuses } from '../api';
import ParcelCard from '../components/ParcelCard';

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [cancelling, setCancelling] = useState('');
  const [cancelError, setCancelError] = useState('');
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true); setError('');
    api('/parcels/my', { token, signal: controller.signal }).then(setParcels).catch(err => {
      if (controller.signal.aborted) return;
      if (err.status === 401) logout();
      else setError('Unable to load your parcels. Please try again.');
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [token, logout]);
  async function cancel(trackingId) {
    const parcel = parcels.find(item => item.trackingId === trackingId);
    setCancelling(trackingId); setCancelError('');
    try {
      const updated = await api('/parcels/' + parcel._id + '/cancel', { token, method: 'PATCH' });
      setParcels(list => list.map(item => item._id === updated._id ? updated : item));
    } catch (err) { if (err.status === 401) logout(); else setCancelError(err.message); }
    finally { setCancelling(''); }
  }
  const visible = parcels.filter(parcel => filter === 'all' || parcel.status === filter);
  return <main><div className="pagehead"><h1>My parcels</h1><Link className="button" to="/book">Book a parcel ↗</Link></div>
    <div className="toolbar"><label>Filter by status<select value={filter} onChange={e => setFilter(e.target.value)}><option value="all">All</option>{statuses.map(s => <option key={s}>{s}</option>)}</select></label>
    {!loading && !error && <span>{visible.length} {visible.length === 1 ? 'parcel' : 'parcels'}</span>}</div>
    {loading ? <p role="status">Loading parcels…</p> : error ? <p role="alert">{error}</p> : <>{cancelError && <p role="alert">{cancelError}</p>}
    <div className="grid">{visible.map(p => <ParcelCard key={p._id} {...p} onCancel={cancel} busy={cancelling === p.trackingId} />)}</div>
    {!visible.length && <p>{filter === 'all' ? 'Your bookings will appear here.' : 'No parcels with this status.'}</p>}</>}
  </main>;
}
