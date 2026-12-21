import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { API_BASE } from '../config/api';

interface User {
  id: number;
  brokerAccountNumber: string;
  alias: string;
  name: string | null;
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (brokerAccountNumber: string, password: string) => Promise<void>;
  register: (brokerAccountNumber: string, password: string, name?: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('ptrack_token');
    if (stored) {
      setToken(stored);
      // Verify token dengan /api/auth/me
      fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${stored}` },
      })
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (data?.ok) setUser(data.user);
          else {
            localStorage.removeItem('ptrack_token');
            setToken(null);
          }
        })
        .catch(() => {
          localStorage.removeItem('ptrack_token');
          setToken(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (brokerAccountNumber: string, password: string) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brokerAccountNumber, password }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login gagal');
    localStorage.setItem('ptrack_token', data.token);
    setToken(data.token);
    setUser(data.user);
  };

  const register = async (brokerAccountNumber: string, password: string, name?: string) => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brokerAccountNumber, password, name }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Registrasi gagal');
  };

  const logout = () => {
    localStorage.removeItem('ptrack_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
