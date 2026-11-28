import { client } from '../../../shared/lib/client';
import type {
  PaginatedVisitsResponse,
  TodayVisitsResponse,
  TransitionVisitPayload,
  Visit,
  VisitDeviceSummary,
  VisitEngineerSummary,
  VisitPayload,
  VisitResponse,
  VisitStatus,
  VisitType,
} from '../types';

export interface ListVisitsParams {
  status?: VisitStatus | '';
  type?: VisitType | '';
  device_id?: number | string;
  customer_id?: number | string;
  contract_id?: number | string;
  scheduled_from?: string;
  scheduled_to?: string;
  engineer_id?: number | string;
  page?: number;
}

interface SearchDevicesResponse {
  data: VisitDeviceSummary[];
}

export async function listVisits(
  params: ListVisitsParams = {},
): Promise<PaginatedVisitsResponse> {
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
  if (params.customer_id) {
    query.customer_id = params.customer_id;
  }
  if (params.contract_id) {
    query.contract_id = params.contract_id;
  }
  if (params.scheduled_from) {
    query.scheduled_from = params.scheduled_from;
  }
  if (params.scheduled_to) {
    query.scheduled_to = params.scheduled_to;
  }
  if (params.engineer_id) {
    query.engineer_id = params.engineer_id;
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
  }

  const response = await client.get<PaginatedVisitsResponse>('/visits', {
    params: query,
  });

  return response.data;
}

export async function listTodayVisits(): Promise<Visit[]> {
  const response = await client.get<TodayVisitsResponse>('/visits/today');
  return response.data.data;
}

export async function getVisit(id: number): Promise<Visit> {
  const response = await client.get<VisitResponse>(`/visits/${id}`);
  return response.data.data;
}

export async function createVisit(payload: VisitPayload): Promise<Visit> {
  const response = await client.post<VisitResponse>('/visits', payload);
  return response.data.data;
}

export async function updateVisit(
  id: number,
  payload: Partial<VisitPayload>,
): Promise<Visit> {
  const response = await client.put<VisitResponse>(`/visits/${id}`, payload);
  return response.data.data;
}

export async function deleteVisit(id: number): Promise<void> {
  await client.delete(`/visits/${id}`);
}

export async function transitionVisit(
  id: number,
  statusOrPayload: VisitStatus | TransitionVisitPayload,
): Promise<Visit> {
  const body: TransitionVisitPayload =
    typeof statusOrPayload === 'string'
      ? { status: statusOrPayload }
      : statusOrPayload;

  const response = await client.post<VisitResponse>(
    `/visits/${id}/transition`,
    body,
  );
  return response.data.data;
}

export async function searchVisitDevices(
  search: string,
): Promise<VisitDeviceSummary[]> {
  const query: Record<string, string> = {};
  if (search.trim()) {
    query.search = search.trim();
  }
  const response = await client.get<SearchDevicesResponse>('/devices', {
    params: query,
  });
  return response.data.data;
}

export async function listKnownEngineers(
  currentUser: VisitEngineerSummary | null,
): Promise<VisitEngineerSummary[]> {
  const byId = new Map<number, VisitEngineerSummary>();
  if (currentUser) {
    byId.set(currentUser.id, currentUser);
  }

  try {
    const response = await listVisits({ page: 1 });
    for (const visit of response.data) {
      if (visit.engineer && !byId.has(visit.engineer.id)) {
        byId.set(visit.engineer.id, visit.engineer);
      }
    }
  } catch {
    // Fallback to current user if visit listing fails
  }

  return Array.from(byId.values());
}
