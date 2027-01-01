import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../api/apiClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('ems_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    localStorage.removeItem('ems_token');
    localStorage.removeItem('ems_user');
    setUser(null);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('ems_token');
    if (!token) {
      setLoading(false);
      return;
    }
    api.get('/auth/me')
      .then((me) => {
        setUser(me);
        localStorage.setItem('ems_user', JSON.stringify(me));
      })
      .catch(() => logout())
      .finally(() => setLoading(false));
  }, [logout]);

  useEffect(() => {
    const handleUnauth = () => logout();
    window.addEventListener('ems:unauthorized', handleUnauth);
    return () => window.removeEventListener('ems:unauthorized', handleUnauth);
  }, [logout]);

  const login = async (username, password) => {
    const res = await api.post('/auth/login', { username, password });
    localStorage.setItem('ems_token', res.token);
    localStorage.setItem('ems_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('ems_token', res.token);
    localStorage.setItem('ems_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const hasRole = (...roles) => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  return (
    <AuthContext.Provider value={{ user, loading, isAuthenticated: !!user, login, register, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
