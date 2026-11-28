import type { ApiMeta } from '../../shared/lib/client';

export interface Customer {
  id: number;
  code: string | null;
  name: string;
  city: string;
  governorate: string | null;
  address: string | null;
  phone: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CustomerPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  locale?: 'ar' | 'en';
}

export interface PaginatedCustomersResponse {
  data: Customer[];
  meta: CustomerPaginationMeta;
}

export interface CustomerResponse {
  data: Customer;
  meta?: ApiMeta;
}

export interface CustomersDropdownResponse {
  data: Customer[];
  meta?: ApiMeta;
}

export interface CustomerPayload {
  code: string | null;
  name: string;
  city: string;
  governorate: string | null;
  address: string | null;
  phone: string | null;
}
