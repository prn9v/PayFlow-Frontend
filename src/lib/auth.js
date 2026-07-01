import api from './axios';

export async function getCurrentUser() {
  try {
    const response = await api.get('/api/auth/me');
    return response.data;
  } catch (error) {
    return null;
  }
}

export async function loginUser(email, password) {
  const response = await api.post('/api/auth/login', { email, password });
  return response.data;
}

export async function registerUser(data) {
  const response = await api.post('/api/auth/register', data);
  return response.data;
}

export async function verifyEmail(email, otp) {
  const response = await api.post('/api/auth/verify-email', { email, otp });
  return response.data;
}

export async function resendOtp(email) {
  const response = await api.post('/api/auth/resend-otp', { email });
  return response.data;
}

export async function logoutUser() {
  const response = await api.post('/api/auth/logout');
  return response.data;
}
