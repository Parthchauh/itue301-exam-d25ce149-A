import { createContext, useCallback, useContext, useState } from 'react';
import { api } from './api';

const AuthContext = createContext(null);
const key = 'swiftparcel.session';
function readSession() {
  try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession);
  const logout = useCallback(() => {
    sessionStorage.removeItem(key);
    setSession({});
  }, []);
  async function login(email, password) {
    const data = await api('/auth/login', { method: 'POST', body: { email, password } });
    sessionStorage.setItem(key, JSON.stringify(data));
    setSession(data);
    return data.customer;
  }
  return <AuthContext.Provider value={{ ...session, role: session.customer?.role, login, logout }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
