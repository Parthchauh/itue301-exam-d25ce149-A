import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../AuthContext';

export default function LoginPage() {
  const { token, role, login } = useAuth();
  const navigate = useNavigate();
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (token) return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  async function submit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setBusy(true);
    setError('');
    try {
      if (register) await api('/auth/register', { method: 'POST', body: data });
      const user = await login(data.email, data.password);
      navigate(user.role === 'agent' ? '/agent' : '/my-parcels', { replace: true });
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  return <main className="login-layout"><div className="login-intro"><h1>Your parcel,<br/>from hub to door.</h1><p>Book a courier and follow each delivery from your SwiftParcel account.</p><div className="route-art" aria-hidden="true"><i>●</i><b/><i>↗</i></div></div>
    <section className="panel"><h2>{register ? 'Create an account' : 'Sign in'}</h2>
    <form onSubmit={submit}>
      {register && <><label>Name<input name="name" autoComplete="name" required /></label><label>Phone (optional)<input name="phone" type="tel" autoComplete="tel" /></label></>}
      <label>Email<input name="email" type="email" autoComplete="email" required /></label>
      <label>Password<input name="password" type="password" autoComplete={register ? 'new-password' : 'current-password'} required /></label>
      {error && <p role="alert">{error}</p>}
      <button disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'}</button>
      <button className="secondary" type="button" disabled={busy} onClick={() => { setRegister(!register); setError(''); }}>{register ? 'Use an existing account' : 'Create a customer account'}</button>
    </form></section></main>;
}
