import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('token');
  const tenantId = localStorage.getItem('tenantId');
  
  return {
    Authorization: `Bearer ${token}`,
    'x-tenant-id': tenantId
  };
};

export const api = {
  get: async (endpoint) => {
    const response = await axios.get(`${API_BASE_URL}${endpoint}`, {
      headers: getHeaders()
    });
    return response.data;
  },
  
  post: async (endpoint, data) => {
    const response = await axios.post(`${API_BASE_URL}${endpoint}`, data, {
      headers: getHeaders()
    });
    return response.data;
  },
  
  put: async (endpoint, data) => {
    const response = await axios.put(`${API_BASE_URL}${endpoint}`, data, {
      headers: getHeaders()
    });
    return response.data;
  },
  
  delete: async (endpoint) => {
    const response = await axios.delete(`${API_BASE_URL}${endpoint}`, {
      headers: getHeaders()
    });
    return response.data;
  }
};
