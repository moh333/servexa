import type { ApiMeta } from '../../shared/lib/client';

export type DeviceCategory =
  | 'ct_scan'
  | 'ultrasound'
  | 'xray'
  | 'mri'
  | 'other';

export type DeviceStatus = 'active' | 'under_maintenance' | 'retired';

export interface FacilitySummary {
  id: number;
  name: string;
  city: string;
}

export interface FacilityOption {
  id: number;
  name: string;
  city: string;
  address?: string | null;
  phone?: string | null;
}

export interface Device {
  id: number;
  facility_id: number;
  facility: FacilitySummary | null;
  serial_number: string;
  name: string;
  model: string | null;
  manufacturer: string | null;
  category: DeviceCategory;
  category_label: string;
  installed_at: string | null;
  warranty_ends_at: string | null;
  warranty_days_remaining?: number | null;
  status: DeviceStatus;
  status_label: string;
  created_at?: string;
  updated_at?: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  locale?: 'ar' | 'en';
}

export interface PaginatedDevicesResponse {
  data: Device[];
  meta: PaginationMeta;
}

export interface DeviceResponse {
  data: Device;
  meta?: ApiMeta;
}

export interface FacilitiesDropdownResponse {
  data: FacilityOption[];
  meta?: ApiMeta;
}

export interface DeviceFiltersState {
  facility_id: string;
  category: DeviceCategory | '';
  status: DeviceStatus | '';
  search: string;
  warranty?: 'expiring' | '';
}

export interface DevicePayload {
  facility_id: number;
  serial_number: string;
  name: string;
  model: string | null;
  manufacturer: string | null;
  category: DeviceCategory;
  installed_at: string | null;
  warranty_ends_at: string | null;
  warranty_days_remaining?: number | null;
  status: DeviceStatus;
}
