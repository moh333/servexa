import { client } from '../../../shared/lib/client';
import type {
  PaginatedWarrantyDevicesResponse,
  WarrantySegment,
  WarrantySummaryCounts,
  WarrantySummaryResponse,
} from '../types';

export interface ListWarrantiesParams {
  warranty: WarrantySegment;
  page?: number;
}

export async function listWarrantyDevices({
  warranty,
  page = 1,
}: ListWarrantiesParams): Promise<PaginatedWarrantyDevicesResponse> {
  const params: Record<string, string | number> = {
    warranty,
    order_by: 'warranty_ends_at',
    orderBy: 'warranty_ends_at',
    direction: 'asc',
  };

  if (page > 1) {
    params.page = page;
  }

  const response = await client.get<PaginatedWarrantyDevicesResponse>(
    '/devices',
    { params },
  );

  return response.data;
}

export async function getWarrantySummary(): Promise<WarrantySummaryCounts> {
  const response = await client.get<WarrantySummaryResponse>(
    '/devices/warranty-summary',
  );
  return response.data.data;
}
