import { client, type CoverageType } from '@servexa/shared';
import type {
  Contract,
  ContractDeviceSummary,
  ContractDevicesResponse,
  ContractPayload,
  ContractResponse,
  ContractStatus,
  PaginatedContractsResponse,
} from '../types';

export interface ListContractsParams {
  customer_id?: number | string;
  status?: ContractStatus | '';
  coverage_type?: CoverageType | '';
  expiring_within?: number | string;
  search?: string;
  page?: number;
}

interface SearchDevicesResponse {
  data: ContractDeviceSummary[];
}

export async function listContracts(
  params: ListContractsParams = {},
): Promise<PaginatedContractsResponse> {
  const query: Record<string, string | number> = {};

  if (params.customer_id) {
    query.customer_id = params.customer_id;
  }
  if (params.status) {
    query.status = params.status;
  }
  if (params.coverage_type) {
    query.coverage_type = params.coverage_type;
  }
  if (
    params.expiring_within !== undefined &&
    params.expiring_within !== ''
  ) {
    query.expiring_within = params.expiring_within;
  }
  if (params.search && params.search.trim()) {
    query.search = params.search.trim();
  }
  if (params.page && params.page > 1) {
    query.page = params.page;
  }

  const response = await client.get<PaginatedContractsResponse>('/contracts', {
    params: query,
  });

  return response.data;
}

export async function getContract(id: number): Promise<Contract> {
  const response = await client.get<ContractResponse>(`/contracts/${id}`);
  return response.data.data;
}

export async function createContract(
  payload: ContractPayload,
): Promise<Contract> {
  const response = await client.post<ContractResponse>('/contracts', payload);
  return response.data.data;
}

export async function updateContract(
  id: number,
  payload: Partial<ContractPayload>,
): Promise<Contract> {
  const response = await client.put<ContractResponse>(
    `/contracts/${id}`,
    payload,
  );
  return response.data.data;
}

export async function deleteContract(id: number): Promise<void> {
  await client.delete(`/contracts/${id}`);
}

export async function listContractDevices(
  contractId: number,
): Promise<ContractDeviceSummary[]> {
  const response = await client.get<ContractDevicesResponse>(
    `/contracts/${contractId}/devices`,
  );
  return response.data.data;
}

export async function attachContractDevices(
  contractId: number,
  deviceIds: number[],
): Promise<ContractDeviceSummary[]> {
  const response = await client.post<ContractDevicesResponse>(
    `/contracts/${contractId}/devices`,
    { device_ids: deviceIds },
  );
  return response.data.data;
}

export async function detachContractDevice(
  contractId: number,
  deviceId: number,
): Promise<void> {
  await client.delete(`/contracts/${contractId}/devices/${deviceId}`);
}

export async function searchContractDevices(
  search: string = '',
  customerId?: number | string,
): Promise<ContractDeviceSummary[]> {
  const query: Record<string, string | number> = {};
  if (search.trim()) {
    query.search = search.trim();
  }
  if (customerId) {
    query.customer_id = customerId;
  }
  const response = await client.get<SearchDevicesResponse>('/devices', {
    params: query,
  });
  return response.data.data;
}
