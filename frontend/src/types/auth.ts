export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  status: string;
  avatar_url: string | null;
  unit?: string | {
    id: number;
    name: string;
  } | null;
  roles: string[];
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  data: {
    user: User;
    token: string;
  };
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  activeRole: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUser: (user: User) => void;
  switchRole: (role: string) => void;
}
