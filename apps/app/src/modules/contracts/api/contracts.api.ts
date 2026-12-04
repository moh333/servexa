import { client } from '@servexa/shared';
import type {
  Contract,
  ContractDeviceSummary,
  ContractDevicesResponse,
  ContractResponse,
} from '../types';

export async function getContract(id: number): Promise<Contract> {
  const response = await client.get<ContractResponse>(`/contracts/${id}`);
  return response.data.data;
}

export async function listContractDevices(
  contractId: number,
): Promise<ContractDeviceSummary[]> {
  const response = await client.get<ContractDevicesResponse>(
    `/contracts/${contractId}/devices`,
  );
  return response.data.data;
}
