import { client } from '@servexa/shared';
import type {
  Device,
  DeviceCategoryValue,
  DeviceContractHistoryItem,
  DevicePayload,
  DeviceResponse,
  DeviceStatusValue,
  DeviceVisit,
  DeviceWarrantyFilter,
  DeviceWarrantySummary,
  PaginatedDevicesResponse,
} from '../types';

export type DeviceOrderBy = 'warranty_ends_at' | 'name' | 'created_at';

export type DeviceSortDirection = 'asc' | 'desc';

export interface ListDevicesParams {
  customer_id?: number | '';
  category?: DeviceCategoryValue | '';
  status?: DeviceStatusValue | '';
  warranty?: DeviceWarrantyFilter | '';
  search?: string;
  page?: number;
  /** Only what this import created. */
  import_id?: number | null;
  orderBy?: DeviceOrderBy;
  direction?: DeviceSortDirection;
}

export async function listDevices(
  params: ListDevicesParams = {},
): Promise<PaginatedDevicesResponse> {
  const query: Record<string, string | number> = {};

  if (params.customer_id) {
    query.customer_id = params.customer_id;
  }
  if (params.category) {
    query.category = params.category;
  }
  if (params.status) {
    query.status = params.status;
  }
  if (params.warranty) {
    query.warranty = params.warranty;
  }
  if (params.search && params.search.trim()) {
    query.search = params.search.trim();
  }
  if (params.import_id) {
    query.import = params.import_id;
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

  const response = await client.get<PaginatedDevicesResponse>('/devices', {
    params: query,
  });
  return response.data;
}

export async function getDevice(id: number): Promise<Device> {
  const response = await client.get<DeviceResponse>(`/devices/${id}`);
  return response.data.data;
}

export async function createDevice(payload: DevicePayload): Promise<Device> {
  const response = await client.post<DeviceResponse>('/devices', payload);
  return response.data.data;
}

export async function updateDevice(
  id: number,
  payload: Partial<DevicePayload>,
): Promise<Device> {
  const response = await client.put<DeviceResponse>(`/devices/${id}`, payload);
  return response.data.data;
}

export async function deleteDevice(id: number): Promise<void> {
  await client.delete(`/devices/${id}`);
}

export async function getDeviceContractHistory(
  id: number,
): Promise<DeviceContractHistoryItem[]> {
  const response = await client.get<{ data: DeviceContractHistoryItem[] }>(
    `/devices/${id}/contracts`,
  );
  return response.data.data;
}

export async function getWarrantySummary(): Promise<DeviceWarrantySummary> {
  return (await getWarrantySummaryWithWindow()).summary;
}

/** The summary plus the alert window its expiring count used. */
export async function getWarrantySummaryWithWindow(): Promise<{
  summary: DeviceWarrantySummary;
  alertDays: number | null;
}> {
  const response = await client.get<{
    data: DeviceWarrantySummary;
    meta?: { contract_alert_days?: number };
  }>('/devices/warranty-summary');
  return {
    summary: response.data.data,
    alertDays: response.data.meta?.contract_alert_days ?? null,
  };
}

export async function listDeviceVisits(id: number): Promise<DeviceVisit[]> {
  const response = await client.get<{ data: DeviceVisit[] }>('/visits', {
    params: { device_id: id },
  });
  return response.data.data;
}
