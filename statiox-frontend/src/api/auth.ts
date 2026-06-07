import api from './client';
import type { AuthResponse, UserProfile } from '../types';

export const login = (data: { email: string; password: string }) =>
  api.post<AuthResponse>('/api/auth/login', data).then((r) => r.data);

export const register = (data: {
  fullName: string;
  email: string;
  password: string;
  roleId: number;
  superiorEmail: string;
}) => api.post<AuthResponse>('/api/auth/register', data).then((r) => r.data);

export const changePassword = (data: { currentPassword: string; newPassword: string }) =>
  api.put('/api/auth/change-password', data).then((r) => r.data);

export const getProfile = () =>
  api.get<UserProfile>('/api/auth/profile').then((r) => r.data);
