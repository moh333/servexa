import type { ApiMeta } from '../../shared/lib/client';

export interface DashboardLabels {
  open_service_requests: string;
  today_tasks: string;
  warranties_expiring_within_30_days: string;
  total_devices: string;
}

export interface DashboardData {
  open_service_requests: number;
  today_tasks: number;
  warranties_expiring_within_30_days: number;
  total_devices: number;
  labels: DashboardLabels;
}

export interface DashboardResponse {
  data: DashboardData;
  meta?: ApiMeta;
}
