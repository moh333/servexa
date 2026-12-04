import { client, type CoverageType } from '@servexa/shared';
import type {
  AvailableCustomerDevice,
  AvailableCustomerDevicesResponse,
  Contract,
  ContractCoveredDevice,
  ContractDevicesResponse,
  ContractPayload,
  ContractResponse,
  ContractStatusValue,
  PaginatedContractsResponse,
} from '../types';

export type ContractOrderBy = 'ends_at' | 'starts_at' | 'reference' | 'created_at';

export type ContractSortDirection = 'asc' | 'desc';

export interface ListContractsParams {
  customer_id?: number | '';
  status?: ContractStatusValue | '';
  coverage_type?: CoverageType | '';
  expiring_within?: number | null;
  /** Expired contracts that nothing replaced. */
  unrenewed?: boolean;
  search?: string;
  page?: number;
  /** Only what this import created. */
  import_id?: number | null;
  orderBy?: ContractOrderBy;
  direction?: ContractSortDirection;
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
    params.expiring_within !== null &&
    params.expiring_within !== undefined &&
    params.expiring_within >= 0
  ) {
    query.expiring_within = params.expiring_within;
  }
  if (params.unrenewed) {
    query.unrenewed = 1;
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
): Promise<ContractCoveredDevice[]> {
  const response = await client.get<ContractDevicesResponse>(
    `/contracts/${contractId}/devices`,
  );
  return response.data.data;
}

export async function attachContractDevices(
  contractId: number,
  deviceIds: number[],
): Promise<ContractCoveredDevice[]> {
  const response = await client.post<ContractDevicesResponse>(
    `/contracts/${contractId}/devices`,
    {
      device_ids: deviceIds,
    },
  );
  return response.data.data;
}

export async function detachContractDevice(
  contractId: number,
  deviceId: number,
): Promise<void> {
  await client.delete(`/contracts/${contractId}/devices/${deviceId}`);
}

/**
 * Customer devices no non-cancelled contract overlaps between the two dates
 * (inclusive), i.e. the ones a contract over those dates can take.
 */
export async function listAvailableCustomerDevices(
  customerId: number,
  startsAt: string,
  endsAt: string,
): Promise<AvailableCustomerDevice[]> {
  const response = await client.get<AvailableCustomerDevicesResponse>(
    '/devices',
    {
      params: {
        customer_id: customerId,
        available_between: `${startsAt},${endsAt}`,
      },
    },
  );
  return response.data.data;
}
