export type ImportRowStatus = 'valid' | 'duplicate' | 'invalid' | 'conflict' | 'skipped';

export type EntityAction = 'new' | 'existing' | 'conflict' | 'duplicate' | null;

export interface CustomerRef {
  id: number;
  name: string | null;
  code: string | null;
}

export interface ImportRow {
  row_number: number;
  status: ImportRowStatus;
  customer: {
    action: EntityAction;
    id: number | null;
    name: string | null;
    code: string | null;
    candidates: CustomerRef[];
    created?: boolean;
  };
  device: {
    action: EntityAction;
    id: number | null;
    serial_number: string | null;
    model: string | null;
    owner: CustomerRef | null;
    created?: boolean;
  };
  contract: {
    action: EntityAction;
    id: number | null;
    reference: string | null;
    coverage_type: string | null;
    coverage_type_label: string | null;
    certificate_number: string | null;
    starts_at: string | null;
    ends_at: string | null;
    created?: boolean;
  };
  values: {
    phone: string | null;
    address: string | null;
    governorate: string | null;
    city: string | null;
    notes: string | null;
    coverage: string | null;
  };
  errors: string[];
  /** By position beside errors: the existing contract an error names, to link to. */
  error_contracts?: Array<{ id: number; reference: string } | null>;
  warnings: string[];
}

export interface ImportSummary {
  rows_total: number;
  rows_valid: number;
  rows_importable: number;
  rows_duplicate: number;
  rows_invalid: number;
  rows_conflict: number;
  rows_skipped: number;
  customers_new: number;
  customers_existing: number;
  devices_new: number;
  devices_existing: number;
  contracts_new: number;
  contracts_duplicate: number;
  customers_created?: number;
  devices_created?: number;
  contracts_created?: number;
}

export interface ImportAnalysis {
  analysis_id: string;
  filename: string;
  period_month: string;
  expires_at: string;
  summary: ImportSummary;
  unknown_columns: string[];
  rows: ImportRow[];
}

export interface RowOverride {
  row_number: number;
  skip?: boolean;
  customer_id?: number;
}

export interface RevertBlocker {
  reason: 'dependency' | 'visits' | 'edited';
  entity: 'customer' | 'device' | 'contract';
  id: number;
  label: string;
  import: { id: number; filename: string } | null;
  message: string;
}

export interface ImportRecord {
  id: number;
  filename: string;
  period_month: string;
  status: 'committed' | 'reverted';
  status_label: string;
  uploaded_by: { id: number; name: string | null };
  created_at: string | null;
  reverted_at: string | null;
  reverted_by?: { id: number; name: string | null } | null;
  summary: ImportSummary;
  unknown_columns: string[];
  created_ids: { customers: number[]; devices: number[]; contracts: number[] };
  can_revert: boolean;
  revert_blockers?: RevertBlocker[];
  rows?: ImportRow[];
}

export interface PaginatedImports {
  data: ImportRecord[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
}

/** The extra fields a rejected request carries, beside the message. */
export interface ImportRejection {
  missing_columns?: string[];
  /** The same columns as field keys, e.g. serial_number. */
  missing_fields?: string[];
  unknown_columns?: string[];
  conflict_rows?: number[];
  failed_row?: { row_number: number; reason: string };
  blockers?: RevertBlocker[];
}
