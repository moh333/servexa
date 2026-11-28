import type { ApiMeta } from '../../shared/lib/client';

export interface DashboardLabels {
  today_visits: string;
  contracts_expiring_within_30_days: string;
  devices_under_active_contract: string;
  open_corrective_visits: string;
}

export interface DashboardData {
  today_visits: number;
  contracts_expiring_within_30_days: number;
  devices_under_active_contract: number;
  open_corrective_visits: number;
  labels: DashboardLabels;
}

export interface DashboardResponse {
  data: DashboardData;
  meta?: ApiMeta;
}
