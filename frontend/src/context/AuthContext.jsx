import { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [org, setOrg] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      fetchProfile();
    } else {
      setLoading(false);
    }
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get('/auth/me');
      setOrg(res.data.organization);
    } catch (err) {
      localStorage.removeItem('token');
      setOrg(null);
    } finally {
      setLoading(false);
    }
  };

  const login = (token, organization) => {
    localStorage.setItem('token', token);
    setOrg(organization);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setOrg(null);
  };

  return (
    <AuthContext.Provider value={{ org, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
