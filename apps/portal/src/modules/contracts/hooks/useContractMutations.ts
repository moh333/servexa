import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '@servexa/shared';
import {
  attachContractDevices,
  createContract,
  deleteContract,
  detachContractDevice,
  updateContract,
} from '../api/contracts.api';
import type {
  Contract,
  ContractCoveredDevice,
  ContractDateConflict,
  ContractPayload,
} from '../types';

/** The API's error, plus the contracts in the way when dates overlap. */
export interface ContractMutationError extends ParsedApiError {
  conflicts: ContractDateConflict[];
}

function mutationErrorOf(err: unknown): ContractMutationError {
  const data = (err as { response?: { data?: { conflicts?: unknown } } } | null)?.response?.data;
  const conflicts = Array.isArray(data?.conflicts) ? (data.conflicts as ContractDateConflict[]) : [];
  return { ...apiError(err), conflicts };
}

export interface UseContractMutationsResult {
  saving: boolean;
  acting: boolean;
  mutationError: ContractMutationError | null;
  clearMutationError: () => void;
  create: (payload: ContractPayload) => Promise<Contract>;
  update: (id: number, payload: Partial<ContractPayload>) => Promise<Contract>;
  remove: (id: number) => Promise<void>;
  attachDevices: (
    contractId: number,
    deviceIds: number[],
  ) => Promise<ContractCoveredDevice[]>;
  detachDevice: (contractId: number, deviceId: number) => Promise<void>;
}

export function useContractMutations(): UseContractMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [acting, setActing] = useState<boolean>(false);
  const [mutationError, setMutationError] = useState<ContractMutationError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(
    async (payload: ContractPayload): Promise<Contract> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await createContract(payload);
      } catch (err: unknown) {
        const parsed = mutationErrorOf(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const update = useCallback(
    async (
      id: number,
      payload: Partial<ContractPayload>,
    ): Promise<Contract> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateContract(id, payload);
      } catch (err: unknown) {
        const parsed = mutationErrorOf(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const remove = useCallback(async (id: number): Promise<void> => {
    setActing(true);
    setMutationError(null);
    try {
      await deleteContract(id);
    } catch (err: unknown) {
      const parsed = mutationErrorOf(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setActing(false);
    }
  }, []);

  const attachDevices = useCallback(
    async (
      contractId: number,
      deviceIds: number[],
    ): Promise<ContractCoveredDevice[]> => {
      setActing(true);
      setMutationError(null);
      try {
        return await attachContractDevices(contractId, deviceIds);
      } catch (err: unknown) {
        const parsed = mutationErrorOf(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setActing(false);
      }
    },
    [],
  );

  const detachDevice = useCallback(
    async (contractId: number, deviceId: number): Promise<void> => {
      setActing(true);
      setMutationError(null);
      try {
        await detachContractDevice(contractId, deviceId);
      } catch (err: unknown) {
        const parsed = mutationErrorOf(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setActing(false);
      }
    },
    [],
  );

  return {
    saving,
    acting,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
    attachDevices,
    detachDevice,
  };
}
