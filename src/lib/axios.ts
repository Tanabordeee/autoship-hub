import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// ทำตัวเหมือน middleware ขา request
// Add a request interceptor to include the auth token in all requests
api.interceptors.request.use(
  (config) => {
    const userString = localStorage.getItem('pap_user');
    if (userString) {
      const user = JSON.parse(userString);
      if (user && user.token) {
        config.headers.Authorization = `Bearer ${user.token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ทำตัวเหมือน middleware ขา response
// Add a response interceptor to handle token expiration or other errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Handle unauthorized error (e.g., redirect to login or refresh token)
      localStorage.removeItem('pap_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
