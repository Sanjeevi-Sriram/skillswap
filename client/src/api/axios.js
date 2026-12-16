// One pre-configured axios instance for the whole app.
import axios from 'axios';

const api = axios.create({ baseURL: '/api' }); // Vite proxy sends this to http://localhost:5000/api

// Request interceptor: attach the JWT to every request automatically.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn any server error into a readable message.
export const errMsg = (err) => err?.response?.data?.message || err.message || 'Something went wrong';

export default api;
