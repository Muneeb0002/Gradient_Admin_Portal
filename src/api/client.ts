import axios from 'axios';

export const TOKEN_KEY = 'admin_jwt_token';
export const ADMIN_EMAIL_KEY = 'admin_email';
export const ADMIN_USER_KEY = 'admin_user';

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000',
  headers: {
    'Content-Type': 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  const isLoginRequest = config.url?.includes('/api/users/login');
  // SSR crash se bachne ke liye check
  if (typeof window !== 'undefined' && !isLoginRequest) {
    const token =
      localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    if (
      token &&
      token !== 'dev-bypass-token' &&
      token !== 'session-authenticated'
    ) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(ADMIN_EMAIL_KEY);
        localStorage.removeItem(ADMIN_USER_KEY);
        sessionStorage.removeItem(TOKEN_KEY);
        sessionStorage.removeItem(ADMIN_EMAIL_KEY);
        sessionStorage.removeItem(ADMIN_USER_KEY);
        
        // Loop se bachne ke liye strict check aur query parameter lagana behtar hai
        const currentPath = window.location.pathname;
        if (currentPath !== '/login' && currentPath !== '/auth/login') {
          window.location.href = '/login?expired=true';
        }
      }
    }
    return Promise.reject(error);
  }
);
