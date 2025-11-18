import apiClient from '../client';

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    unit: string | null;
    status: 'active' | 'suspended';
    roles: string[];
    created_at: string;
    updated_at: string;
  };
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
  unit?: string;
}

export const authService = {
  // Login - Token-based authentication
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiClient.post('/login', credentials);
    
    // Extract token and user from nested response
    const data = response.data.data || response.data;
    
    return {
      token: data.token,
      user: data.user
    };
  },

  // Logout
  async logout(): Promise<void> {
    await apiClient.post('/logout');
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  },

  // Get current user
  async getCurrentUser(): Promise<LoginResponse['user']> {
    const response = await apiClient.get('/auth/profile');
    const data = response.data.data || response.data;
    return data;
  },

  // Register (if needed)
  async register(data: RegisterData): Promise<LoginResponse> {
    const response = await apiClient.post('/register', data);
    const responseData = response.data.data || response.data;
    return {
      token: responseData.token,
      user: responseData.user
    };
  },
};
