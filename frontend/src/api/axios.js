import axios from 'axios';

// Automatically use the correct host
// - On PC browser: localhost:5000
// - On phone/other device: use the same IP as the frontend server
const getBaseURL = () => {
  const envURL = process.env.REACT_APP_API_URL;
  if (envURL && !envURL.includes('localhost')) return envURL;

  // Use window.location.hostname so phone uses PC's IP automatically
  const host = window.location.hostname;
  return `http://${host}:5000/api`;
};

const api = axios.create({
  baseURL: getBaseURL(),
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Handle 401 globally
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export default api;
