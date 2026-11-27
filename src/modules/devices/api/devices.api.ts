import { client } from '../../../shared/lib/client';
import type {
  Device,
  DeviceCategory,
  DevicePayload,
  DeviceResponse,
  DeviceStatus,
  FacilitiesDropdownResponse,
  FacilityOption,
  PaginatedDevicesResponse,
} from '../types';

export interface ListDevicesParams {
  facility_id?: number | string;
  category?: DeviceCategory | '';
  status?: DeviceStatus | '';
  search?: string;
  page?: number;
}

export async function listDevices(
  params: ListDevicesParams = {},
): Promise<PaginatedDevicesResponse> {
  const query: Record<string, string | number> = {};

  if (params.facility_id) {
    query.facility_id = params.facility_id;
  }
  if (params.category) {
    query.category = params.category;
  }
  if (params.status) {
    query.status = params.status;
  }
  if (params.search && params.search.trim()) {
    query.search = params.search.trim();
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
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

export async function listFacilitiesDropdown(): Promise<FacilityOption[]> {
  const response = await client.get<FacilitiesDropdownResponse>(
    '/facilities/dropdown',
  );
  return response.data.data;
}
