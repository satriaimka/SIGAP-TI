import apiClient from '../client';

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  unit: string | null;
  status: 'active' | 'suspended';
  roles: string[];
  created_at: string;
  updated_at: string;
}

export interface CreateUserData {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  phone?: string;
  unit?: string;
  roles: string[];
}

export interface UpdateUserData {
  name?: string;
  email?: string;
  phone?: string;
  unit?: string;
  status?: 'active' | 'suspended';
  roles?: string[];
}

export interface UserListParams {
  page?: number;
  per_page?: number;
  search?: string;
  status?: 'active' | 'suspended' | 'all';
  role?: string;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

export interface UserListResponse {
  data: User[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface UserStats {
  total_users: number;
  active_users: number;
  suspended_users: number;
  multi_role_users: number;
}

export const userService = {
  // Get all users with filters and pagination
  async getUsers(params?: UserListParams): Promise<UserListResponse> {
    const response = await apiClient.get('/users', { params });
    return response.data;
  },

  // Get user statistics
  async getUserStats(): Promise<UserStats> {
    const response = await apiClient.get('/users/stats');
    return response.data;
  },

  // Get single user by ID
  async getUserById(id: number): Promise<User> {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  // Create new user
  async createUser(data: CreateUserData): Promise<User> {
    const response = await apiClient.post('/users', data);
    return response.data;
  },

  // Update user
  async updateUser(id: number, data: UpdateUserData): Promise<User> {
    const response = await apiClient.put(`/users/${id}`, data);
    return response.data;
  },

  // Delete user
  async deleteUser(id: number): Promise<void> {
    await apiClient.delete(`/users/${id}`);
  },

  // Suspend user
  async suspendUser(id: number): Promise<User> {
    const response = await apiClient.post(`/users/${id}/suspend`);
    return response.data;
  },

  // Activate user
  async activateUser(id: number): Promise<User> {
    const response = await apiClient.post(`/users/${id}/activate`);
    return response.data;
  },

  // Update user roles
  async updateUserRoles(id: number, roles: string[]): Promise<User> {
    const response = await apiClient.put(`/users/${id}/roles`, { roles });
    return response.data;
  },
};
