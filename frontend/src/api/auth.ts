import apiClient from './client';
import type { LoginRequest, LoginResponse } from '../types/auth';

export const authApi = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<any>('/login', credentials);
    // Extract data from nested response structure
    const data = response.data.data || response.data;
    return {
      data: {
        user: data.user,
        token: data.token
      }
    };
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/logout');
  },

  getProfile: async () => {
    const response = await apiClient.get('/auth/profile');
    const data = response.data.data || response.data;
    return { data };
  },
};
