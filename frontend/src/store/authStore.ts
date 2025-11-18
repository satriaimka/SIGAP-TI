import { create } from 'zustand';
import type { AuthState, User } from '../types/auth';
import { authApi } from '../api/auth';

export const useAuthStore = create<AuthState>((set) => ({
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  token: localStorage.getItem('auth_token'),
  isAuthenticated: !!localStorage.getItem('auth_token'),
  activeRole: localStorage.getItem('activeRole'),

  login: async (email: string, password: string) => {
    try {
      const response = await authApi.login({ email, password });
      const { user, token } = response.data;

      // Simpan ke localStorage
      localStorage.setItem('auth_token', token);
      localStorage.setItem('user', JSON.stringify(user));
      
      // Set default active role (prioritas: super_admin > admin_layanan > admin_penyedia > teknisi > pegawai)
      const defaultRole = user.roles.includes('super_admin') 
        ? 'super_admin'
        : user.roles.includes('admin_layanan')
        ? 'admin_layanan'
        : user.roles.includes('admin_penyedia')
        ? 'admin_penyedia'
        : user.roles.includes('teknisi')
        ? 'teknisi'
        : 'pegawai';
      
      localStorage.setItem('activeRole', defaultRole);

      // Update state
      set({
        user,
        token,
        isAuthenticated: true,
        activeRole: defaultRole,
      });
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    // Hapus dari localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    localStorage.removeItem('activeRole');

    // Reset state
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      activeRole: null,
    });

    // Call API logout
    authApi.logout().catch(() => {
      // Ignore error
    });
  },

  setUser: (user: User) => {
    localStorage.setItem('user', JSON.stringify(user));
    set({ user });
  },

  switchRole: (role: string) => {
    localStorage.setItem('activeRole', role);
    set({ activeRole: role });
  },
}));
