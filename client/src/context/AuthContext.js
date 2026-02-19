import React, { createContext, useState, useContext, useEffect } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const AuthContext = createContext();

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tenantId, setTenantId] = useState(localStorage.getItem('tenantId'));

  useEffect(() => {
    const token = localStorage.getItem('token');
    const storedTenantId = localStorage.getItem('tenantId');
    
    if (token && storedTenantId) {
      setTenantId(storedTenantId);
      fetchUser(token, storedTenantId);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUser = async (token, tId) => {
    try {
      const response = await axios.get(`${API_BASE_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${token}`,
          'x-tenant-id': tId
        }
      });
      setUser(response.data.user);
    } catch (error) {
      localStorage.removeItem('token');
      localStorage.removeItem('tenantId');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password, tId) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      }, {
        headers: {
          'x-tenant-id': tId
        }
      });

      const { token, user } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('tenantId', tId);
      setToken(token);
      setTenantId(tId);
      setUser(user);
      toast.success('Login successful');
      return { success: true };
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
      return { success: false };
    }
  };

  const registerSchool = async (schoolData) => {
    try {
      const response = await axios.post(`${API_BASE_URL}/school/register`, schoolData);
      const { token, admin, school } = response.data;
      localStorage.setItem('token', token);
      localStorage.setItem('tenantId', school.tenantId);
      setToken(token);
      setTenantId(school.tenantId);
      setUser(admin);
      toast.success('School registered successfully');
      return { success: true, school };
    } catch (error) {
      toast.error(error.response?.data?.error || 'Registration failed');
      return { success: false };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('tenantId');
    setUser(null);
    setTenantId(null);
    axios.defaults.headers.common['Authorization'] = '';
    toast.success('Logged out successfully');
  };

  const setToken = (token) => {
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    const tId = localStorage.getItem('tenantId');
    if (token && tId) {
      setToken(token);
      axios.defaults.headers.common['x-tenant-id'] = tId;
    }
  }, [tenantId]);

  return (
    <AuthContext.Provider value={{
      user,
      tenantId,
      loading,
      login,
      registerSchool,
      logout,
      setTenantId
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
