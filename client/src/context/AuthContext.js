import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';
const AuthContext = createContext(null);
export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(() => {
    try { return JSON.parse(localStorage.getItem('pf_user')); } catch { return null; }
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const token = localStorage.getItem('pf_token');
    if (!token) { setLoading(false); return; }
    authAPI.me()
      .then(({ data }) => setUser(data))
      .catch(() => { localStorage.removeItem('pf_token'); localStorage.removeItem('pf_user'); })
      .finally(() => setLoading(false));
  }, []);
  const login = useCallback(async (email, password) => {
    const { data } = await authAPI.login({ email, password });
    localStorage.setItem('pf_token', data.token);
    localStorage.setItem('pf_user',  JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);
  const register = useCallback(async (formData) => {
    const { data } = await authAPI.register(formData);
    localStorage.setItem('pf_token', data.token);
    localStorage.setItem('pf_user',  JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  }, []);
  const logout = useCallback(() => {
    localStorage.removeItem('pf_token');
    localStorage.removeItem('pf_user');
    setUser(null);
  }, []);
  const updateUser = useCallback((updated) => {
    setUser(updated);
    localStorage.setItem('pf_user', JSON.stringify(updated));
  }, []);
  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateUser }}>
      {children}
    </AuthContext.Provider>
  );
};
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
