import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authService } from '../services/authService';
import type { User } from '../types';
type AuthValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
};
const AuthContext = createContext<AuthValue | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('edumanage_user') || 'null');
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('edumanage_token')));
  useEffect(() => {
    const expire = () => {
      setUser(null);
      setLoading(false);
    };
    window.addEventListener('auth:expired', expire);
    if (localStorage.getItem('edumanage_token'))
      authService
        .me()
        .then(u => {
          setUser(u);
          localStorage.setItem('edumanage_user', JSON.stringify(u));
        })
        .catch(expire)
        .finally(() => setLoading(false));
    else setLoading(false);
    return () => window.removeEventListener('auth:expired', expire);
  }, []);
  const value = useMemo(
    () => ({
      user,
      loading,
      login: async (email: string, password: string) => {
        const data = await authService.login(email, password);
        localStorage.setItem('edumanage_token', data.token);
        localStorage.setItem('edumanage_user', JSON.stringify(data.user));
        setUser(data.user);
      },
      logout: () => {
        localStorage.removeItem('edumanage_token');
        localStorage.removeItem('edumanage_user');
        setUser(null);
      },
    }),
    [user, loading],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider');
  return value;
}
