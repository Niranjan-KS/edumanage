import axios from 'axios';
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});
client.interceptors.request.use(config => {
  const token = localStorage.getItem('edumanage_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
client.interceptors.response.use(
  r => r,
  e => {
    if (e.response?.status === 401 && !e.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('edumanage_token');
      localStorage.removeItem('edumanage_user');
      window.dispatchEvent(new Event('auth:expired'));
    }
    return Promise.reject(e);
  },
);
export default client;
