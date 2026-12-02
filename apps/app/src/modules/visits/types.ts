import type { CoverageType } from '@servexa/shared';
import type { ApiMeta } from '@servexa/shared';

export type VisitType =
  | 'preventive'
  | 'corrective'
  | 'installation'
  | 'warranty_followup';

export type VisitStatus = 'scheduled' | 'in_progress' | 'completed' | 'skipped';

export interface VisitDeviceSummary {
  id: number;
  customer_id?: number;
  name: string;
  serial_number: string;
  model?: string | null;
  category: string;
  category_label: string;
  status: string;
  status_label: string;
}

export interface VisitCustomerSummary {
  id: number;
  code: string | null;
  name: string;
  city: string;
  governorate?: string | null;
}

export interface VisitContractSummary {
  id: number;
  reference: string;
  coverage_type: CoverageType;
  coverage_type_label: string;
  certificate_number: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  status_label: string;
}

export interface VisitEngineerSummary {
  id: number;
  name: string;
  email: string;
  role: string;
  role_label: string;
}

export interface Visit {
  id: number;
  device_id: number;
  device: VisitDeviceSummary | null;
  customer?: VisitCustomerSummary | null;
  contract_id?: number | null;
  contract?: VisitContractSummary | null;
  engineer_id: number;
  engineer_name?: string | null;
  engineer: VisitEngineerSummary | null;
  type: VisitType;
  type_label: string;
  title: string | null;
  scheduled_at: string;
  completed_at: string | null;
  status: VisitStatus;
  status_label: string;
  findings: string | null;
  actions_taken: string | null;
  parts_used: string | null;
  customer_signature: string | null;
  notes: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface VisitPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  locale?: 'ar' | 'en';
}

export interface PaginatedVisitsResponse {
  data: Visit[];
  meta: VisitPaginationMeta;
}

export interface TodayVisitsResponse {
  data: Visit[];
  meta?: ApiMeta;
}

export interface VisitResponse {
  data: Visit;
  meta?: ApiMeta;
}

export interface VisitFiltersState {
  status: VisitStatus | '';
  type: VisitType | '';
  device_id: string;
  customer_id: string;
  contract_id: string;
  scheduled_from: string;
  scheduled_to: string;
  engineer_id: string;
}

export interface VisitPayload {
  device_id: number;
  contract_id?: number | null;
  engineer_id: number;
  type: VisitType;
  title: string | null;
  scheduled_at: string;
  completed_at?: string | null;
  status?: VisitStatus;
  findings?: string | null;
  actions_taken?: string | null;
  parts_used?: string | null;
  customer_signature?: string | null;
  notes: string | null;
}

export interface TransitionVisitPayload {
  status: VisitStatus;
  findings?: string | null;
  actions_taken?: string | null;
  parts_used?: string | null;
  customer_signature?: string | null;
  notes?: string | null;
}
