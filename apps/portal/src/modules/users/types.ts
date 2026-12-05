import type { ApiMeta } from '@servexa/shared';

/** A role key: one of the system roles or a custom role's slug. */
export type StaffRoleValue = string;

export interface StaffUser {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  /** Behind authentication; null without a photo. */
  avatar_url?: string | null;
  role: StaffRoleValue;
  role_id: number;
  role_label: string;
  abilities?: string[];
  is_active: boolean;
  employee_code: string | null;
  specialization: string | null;
  hired_at: string | null;
  password_changed_at: string | null;
  can_access_portal: boolean;
  can_access_app: boolean;
  generated_password?: string;
  created_at?: string;
  updated_at?: string;
}

export interface UsersPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  locale?: 'ar' | 'en';
}

export interface PaginatedUsersResponse {
  data: StaffUser[];
  meta: UsersPaginationMeta;
}

export interface StaffUserResponse {
  data: StaffUser;
  message?: string;
  meta?: ApiMeta;
}

export interface StaffUserPayload {
  name: string;
  email: string;
  phone: string | null;
  role_id: number;
  is_active: boolean;
  employee_code: string | null;
  specialization: string | null;
  hired_at: string | null;
}
