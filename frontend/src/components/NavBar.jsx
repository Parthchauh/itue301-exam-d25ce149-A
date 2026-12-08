import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function NavBar() {
  const { token, role, logout } = useAuth();
  const { pathname } = useLocation();
  const links = role === 'agent' ? [['/agent', 'Agent panel']] : [['/my-parcels', 'My parcels'], ['/book', 'Book a parcel']];
  return <header><nav>
    <Link className="brand" to={token ? links[0][0] : '/'}><span aria-hidden="true" className="brandmark">↗</span> SwiftParcel</Link>
    {token && <div className="navlinks">{links.map(([url, label]) =>
      <Link aria-current={pathname === url ? 'page' : undefined} key={url} to={url}>{label}</Link>
    )}<button className="linkbutton" onClick={logout}>Sign out</button></div>}
  </nav></header>;
}
