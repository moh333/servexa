import axios from 'axios';
import { apiError, client, viewerTimezone, type ParsedApiError } from '@servexa/shared';
import type {
  BoardColumn,
  BulkVisitPayload,
  EngineerOption,
  PaginatedVisitsResponse,
  ScheduleVisit,
  Visit,
  VisitAttachment,
  VisitPayload,
  VisitResponse,
  VisitStatusValue,
  VisitTypeValue,
} from '../types';

export type VisitOrderBy = 'scheduled_at' | 'created_at' | 'status';

export type VisitSortDirection = 'asc' | 'desc';

export interface ListVisitsParams {
  status?: VisitStatusValue | '';
  type?: VisitTypeValue | '';
  engineer_id?: number | '';
  customer_id?: number | '';
  scheduled_from?: string;
  scheduled_to?: string;
  page?: number;
  orderBy?: VisitOrderBy;
  direction?: VisitSortDirection;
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
  if (params.engineer_id) {
    query.engineer_id = params.engineer_id;
  }
  if (params.customer_id) {
    query.customer_id = params.customer_id;
  }
  if (params.scheduled_from) {
    query.scheduled_from = params.scheduled_from;
  }
  if (params.scheduled_to) {
    query.scheduled_to = params.scheduled_to;
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
  }
  if (params.orderBy) {
    query.orderBy = params.orderBy;
  }
  if (params.direction) {
    query.direction = params.direction;
  }

  const response = await client.get<PaginatedVisitsResponse>('/visits', {
    params: query,
  });
  return response.data;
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

export async function skipVisit(id: number): Promise<Visit> {
  const response = await client.post<VisitResponse>(
    `/visits/${id}/transition`,
    { status: 'skipped' },
  );
  return response.data.data;
}

/** A bulk 422 that names the device ids that made it fail. */
export class BulkScheduleError extends Error {
  readonly parsed: ParsedApiError;
  readonly invalidDeviceIds: number[];

  constructor(parsed: ParsedApiError, invalidDeviceIds: number[]) {
    super(parsed.message);
    this.name = 'BulkScheduleError';
    this.parsed = parsed;
    this.invalidDeviceIds = invalidDeviceIds;
  }
}

export async function bulkCreateVisits(
  payload: BulkVisitPayload,
): Promise<Visit[]> {
  try {
    const response = await client.post<{ data: Visit[] }>(
      '/visits/bulk',
      payload,
    );
    return response.data.data;
  } catch (err: unknown) {
    const invalid =
      axios.isAxiosError<{ invalid_device_ids?: unknown }>(err) &&
      Array.isArray(err.response?.data?.invalid_device_ids)
        ? err.response.data.invalid_device_ids.map(Number)
        : [];
    throw new BulkScheduleError(apiError(err), invalid);
  }
}

export async function getVisitCalendar(params: {
  from: string;
  to: string;
  engineer_id?: number | '';
}): Promise<ScheduleVisit[]> {
  const response = await client.get<{ data: ScheduleVisit[] }>(
    '/visits/calendar',
    {
      params: {
        from: params.from,
        to: params.to,
        ...(params.engineer_id ? { engineer_id: params.engineer_id } : {}),
        timezone: viewerTimezone(),
      },
    },
  );
  return response.data.data;
}

/**
 * @param timezone the day's timezone; defaults to the viewer's. Pass null to
 *   use the application's, as the dashboard does to match its own "today".
 */
export async function getVisitBoard(
  date: string,
  timezone: string | null | undefined = viewerTimezone(),
): Promise<BoardColumn[]> {
  const response = await client.get<{ data: BoardColumn[] }>('/visits/board', {
    params: timezone ? { date, timezone } : { date },
  });
  return response.data.data;
}

export async function listEngineers(): Promise<EngineerOption[]> {
  const response = await client.get<{ data: EngineerOption[] }>(
    '/visits/engineers',
  );
  return response.data.data;
}

export async function listVisitAttachments(
  visitId: number,
): Promise<VisitAttachment[]> {
  const response = await client.get<{ data: VisitAttachment[] }>(
    `/visits/${visitId}/attachments`,
  );
  return response.data.data;
}

/** Attachments are never public: fetch with the session's token as a blob. */
export async function fetchVisitAttachmentBlob(
  visitId: number,
  attachmentId: number,
  signal?: AbortSignal,
): Promise<Blob> {
  const response = await client.get<Blob>(
    `/visits/${visitId}/attachments/${attachmentId}/file`,
    { responseType: 'blob', signal },
  );
  return response.data;
}

export async function deleteVisitAttachment(
  visitId: number,
  attachmentId: number,
): Promise<void> {
  await client.delete(`/visits/${visitId}/attachments/${attachmentId}`);
}
