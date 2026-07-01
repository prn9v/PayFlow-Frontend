import axios from 'axios';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Response interceptor — redirect to /login on 401
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== 'undefined') {
        const protectedRoutes = [
          '/dashboard',
          '/payments',
          '/refunds',
          '/wallet',
          '/settlements',
          '/api-keys',
          '/profile',
          '/settings',
          '/onboarding',
          '/admin',
          '/customer',
        ];
        const isProtectedRoute = protectedRoutes.some((route) =>
          window.location.pathname.startsWith(route)
        );
        if (isProtectedRoute) {
          window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
