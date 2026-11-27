import type { ApiMeta } from '../../shared/lib/client';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  role_label: string;
  phone: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface LoginCredentials {
  tenant: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  data: {
    token: string;
    user: User;
  };
  meta?: ApiMeta;
}

export interface MeResponse {
  data: User;
  meta?: ApiMeta;
}

export interface LogoutResponse {
  message?: string;
  meta?: ApiMeta;
}
