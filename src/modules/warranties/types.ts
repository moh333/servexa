import type { ApiMeta } from '../../shared/lib/client';

export type WarrantySegment = 'expired' | 'expiring' | 'active';

export type WarrantyUrgencyTone = 'danger' | 'warning' | 'neutral';

export interface WarrantyCustomerSummary {
  id: number;
  code?: string | null;
  name: string;
  city: string;
  governorate?: string | null;
}

export interface WarrantyActiveContract {
  id: number;
  reference: string;
  coverage_basis: string;
  starts_at: string;
  ends_at: string;
  coverage_notes?: string | null;
  status: string;
  status_label: string;
}

export interface WarrantyDevice {
  id: number;
  customer_id: number;
  customer: WarrantyCustomerSummary | null;
  active_contract: WarrantyActiveContract | null;
  serial_number: string;
  name: string;
  model: string | null;
  manufacturer: string | null;
  category: string;
  category_label: string;
  installed_at: string | null;
  warranty_ends_at: string | null;
  warranty_days_remaining: number | null;
  status: string;
  status_label: string;
}

export interface WarrantyPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  locale?: 'ar' | 'en';
}

export interface PaginatedWarrantyDevicesResponse {
  data: WarrantyDevice[];
  meta: WarrantyPaginationMeta;
}

export interface WarrantySummaryCounts {
  expired: number;
  expiring_30: number;
  active: number;
}

export interface WarrantySummaryResponse {
  data: WarrantySummaryCounts;
  meta?: ApiMeta;
}
