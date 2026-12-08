import { Navigate } from 'react-router-dom';
import { useAuth } from '../AuthContext';

export default function ProtectedRoute({ role: required, children }) {
  const { token, role } = useAuth();
  if (!token) return <Navigate to="/" replace />;
  if (required && role !== required) return <Navigate to="/my-parcels" replace />;
  return children;
}
