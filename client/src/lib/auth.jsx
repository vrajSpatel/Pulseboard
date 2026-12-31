import { createContext, useContext, useEffect, useState } from 'react';
import { api } from './api';

const AuthContext = createContext({ user: null });

export function AuthProvider({ children }) {
  const [user, setUser] = useState();

  useEffect(() => {
    api('/auth/me').then(setUser, () => setUser(null));
  }, []);

  if (user === undefined) return null;
  return <AuthContext value={{ user, setUser, isPm: user?.role === 'pm' }}>{children}</AuthContext>;
}

export const useAuth = () => useContext(AuthContext);
