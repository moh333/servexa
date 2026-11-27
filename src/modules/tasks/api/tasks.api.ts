import { client } from '../../../shared/lib/client';
import type {
  PaginatedTasksResponse,
  Task,
  TaskAssigneeSummary,
  TaskDeviceSummary,
  TaskPayload,
  TaskResponse,
  TaskStatus,
  TaskType,
  TodayTasksResponse,
} from '../types';

export interface ListTasksParams {
  status?: TaskStatus | '';
  type?: TaskType | '';
  device_id?: number | string;
  scheduled_from?: string;
  scheduled_to?: string;
  assigned_to?: number | string;
  page?: number;
}

interface SearchDevicesResponse {
  data: TaskDeviceSummary[];
}

export async function listTasks(
  params: ListTasksParams = {},
): Promise<PaginatedTasksResponse> {
  const query: Record<string, string | number> = {};

  if (params.status) {
    query.status = params.status;
  }
  if (params.type) {
    query.type = params.type;
  }
  if (params.device_id) {
    query.device_id = params.device_id;
  }
  if (params.scheduled_from) {
    query.scheduled_from = params.scheduled_from;
  }
  if (params.scheduled_to) {
    query.scheduled_to = params.scheduled_to;
  }
  if (params.assigned_to) {
    query.assigned_to = params.assigned_to;
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
  }

  const response = await client.get<PaginatedTasksResponse>('/tasks', {
    params: query,
  });

  return response.data;
}

export async function listTodayTasks(): Promise<Task[]> {
  const response = await client.get<TodayTasksResponse>('/tasks/today');
  return response.data.data;
}

export async function getTask(id: number): Promise<Task> {
  const response = await client.get<TaskResponse>(`/tasks/${id}`);
  return response.data.data;
}

export async function createTask(payload: TaskPayload): Promise<Task> {
  const response = await client.post<TaskResponse>('/tasks', payload);
  return response.data.data;
}

export async function updateTask(
  id: number,
  payload: Partial<TaskPayload>,
): Promise<Task> {
  const response = await client.put<TaskResponse>(`/tasks/${id}`, payload);
  return response.data.data;
}

export async function deleteTask(id: number): Promise<void> {
  await client.delete(`/tasks/${id}`);
}

export async function transitionTask(
  id: number,
  status: TaskStatus,
): Promise<Task> {
  const response = await client.post<TaskResponse>(
    `/tasks/${id}/transition`,
    { status },
  );
  return response.data.data;
}

export async function searchTaskDevices(
  search: string,
): Promise<TaskDeviceSummary[]> {
  const query: Record<string, string> = {};
  if (search.trim()) {
    query.search = search.trim();
  }
  const response = await client.get<SearchDevicesResponse>('/devices', {
    params: query,
  });
  return response.data.data;
}

export async function listKnownAssignees(
  currentUser: TaskAssigneeSummary | null,
): Promise<TaskAssigneeSummary[]> {
  const byId = new Map<number, TaskAssigneeSummary>();
  if (currentUser) {
    byId.set(currentUser.id, currentUser);
  }

  try {
    const response = await listTasks({ page: 1 });
    for (const task of response.data) {
      if (task.assignee && !byId.has(task.assignee.id)) {
        byId.set(task.assignee.id, task.assignee);
      }
    }
  } catch {
    // Fallback to current user if task listing fails
  }

  return Array.from(byId.values());
}
