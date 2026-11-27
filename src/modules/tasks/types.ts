import type { ApiMeta } from '../../shared/lib/client';

export type TaskType = 'preventive' | 'corrective' | 'warranty_followup';

export type TaskStatus = 'pending' | 'in_progress' | 'done' | 'skipped';

export interface TaskDeviceSummary {
  id: number;
  name: string;
  serial_number: string;
  category: string;
  category_label: string;
  status: string;
  status_label: string;
}

export interface TaskAssigneeSummary {
  id: number;
  name: string;
  email: string;
  role: string;
  role_label: string;
}

export interface Task {
  id: number;
  device_id: number;
  device: TaskDeviceSummary | null;
  assigned_to: number;
  assignee_name?: string | null;
  assignee: TaskAssigneeSummary | null;
  type: TaskType;
  type_label: string;
  title: string;
  scheduled_at: string;
  completed_at: string | null;
  status: TaskStatus;
  status_label: string;
  notes: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface TaskPaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  locale?: 'ar' | 'en';
}

export interface PaginatedTasksResponse {
  data: Task[];
  meta: TaskPaginationMeta;
}

export interface TodayTasksResponse {
  data: Task[];
  meta?: ApiMeta;
}

export interface TaskResponse {
  data: Task;
  meta?: ApiMeta;
}

export interface TaskFiltersState {
  status: TaskStatus | '';
  type: TaskType | '';
  device_id: string;
  scheduled_from: string;
  scheduled_to: string;
  assigned_to: string;
}

export interface TaskPayload {
  device_id: number;
  assigned_to: number;
  type: TaskType;
  title: string;
  scheduled_at: string;
  completed_at?: string | null;
  status?: TaskStatus;
  notes: string | null;
}
