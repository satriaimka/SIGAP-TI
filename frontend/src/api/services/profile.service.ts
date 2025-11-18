import { apiClient } from '../client';

export interface UpdateProfileData {
  name: string;
  email: string;
  phone?: string;
  unit?: string;
}

export interface UpdatePasswordData {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}

export const profileService = {
  // Update profile
  async updateProfile(data: UpdateProfileData) {
    const response = await apiClient.patch('/auth/profile', data);
    return response.data;
  },

  // Update password
  async updatePassword(data: UpdatePasswordData) {
    const response = await apiClient.post('/auth/change-password', data);
    return response.data;
  },

  // Get profile (sama dengan auth/profile tapi untuk consistency)
  async getProfile() {
    const response = await apiClient.get('/auth/profile');
    return response.data.data || response.data;
  },
};
