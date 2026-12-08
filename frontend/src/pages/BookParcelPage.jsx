import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { api } from '../api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [originHubId, setOrigin] = useState('');
  const [destinationCity, setDestination] = useState('');
  const [weight, setWeight] = useState('');
  const [serviceType, setService] = useState('standard');
  const [trackingId, setTrackingId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const weightKg = Number(weight);
  const validWeight = weightKg >= 0.1 && weightKg <= 30;
  const estimate = Math.round((50 + 20 * weightKg) * (serviceType === 'express' ? 1.5 : 1));
  useEffect(() => {
    const controller = new AbortController();
    api('/hubs', { signal: controller.signal }).then(setHubs).catch(err => {
      if (!controller.signal.aborted) setError(err.message);
    }).finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, []);
  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(''); setTrackingId('');
    try {
      const data = await api('/parcels', { token, method: 'POST', body: { originHubId, destinationCity, weightKg, serviceType } });
      setTrackingId(data.trackingId);
      setDestination(''); setWeight('');
    } catch (err) { if (err.status === 401) logout(); else setError(err.message); }
    finally { setBusy(false); }
  }
  return <main><h1>Book a parcel</h1><section className="panel booking"><form onSubmit={submit}>
    <label>Origin hub<select value={originHubId} onChange={e => setOrigin(e.target.value)} required disabled={loading}><option value="">{loading ? 'Loading hubs…' : 'Choose an origin hub'}</option>
    {hubs.map(h => <option key={h._id} value={h._id} disabled={!h.isOperational}>{h.name} · {h.city}{h.isOperational ? '' : ' (closed)'}</option>)}</select></label>
    <label>Destination city<input value={destinationCity} onChange={e => setDestination(e.target.value)} required /></label>
    <div className="twocol"><label>Weight (kg)<input type="number" min="0.1" max="30" step="any" value={weight} onChange={e => setWeight(e.target.value)} required /></label>
    <label>Service<select value={serviceType} onChange={e => setService(e.target.value)}><option value="standard">Standard</option><option value="express">Express</option></select></label></div>
    <output className="estimate">Estimated charge: {validWeight ? '₹' + estimate : '—'}</output>
    {error && <p role="alert">{error}</p>}<button disabled={busy || loading}>{busy ? 'Booking…' : 'Book parcel'}</button>
    {trackingId && <div className="success" role="status">Parcel booked. Tracking ID <strong>{trackingId}</strong><br/><Link to="/my-parcels">View my parcels</Link></div>}
  </form></section></main>;
}
