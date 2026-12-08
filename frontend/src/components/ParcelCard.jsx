const colors = { booked: 'blue', 'in-transit': 'orange', 'out-for-delivery': 'purple', delivered: 'green', cancelled: 'grey' };

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel, busy }) {
  return <article className="parcel">
    <div className="row"><span className={'pill ' + colors[status]}>{status}</span>{serviceType === 'express' && <strong className="express">EXPRESS</strong>}</div>
    <h2>{destinationCity}</h2><p className="tracking">{trackingId}</p>
    <dl className="details"><div><dt>Weight</dt><dd>{weightKg} kg</dd></div><div><dt>Service</dt><dd>{serviceType}</dd></div><div><dt>Charge</dt><dd>₹{charge}</dd></div></dl>
    {status === 'booked' && <button className="secondary" disabled={busy} onClick={() => onCancel(trackingId)}>{busy ? 'Cancelling…' : 'Cancel'}</button>}
  </article>;
}
