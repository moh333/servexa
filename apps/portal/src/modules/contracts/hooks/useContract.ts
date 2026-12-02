import { useCallback, useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { getContract, listContractDevices } from '../api/contracts.api';
import type { Contract, ContractCoveredDevice } from '../types';

export interface UseContractResult {
  contract: Contract | null;
  coveredDevices: ContractCoveredDevice[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useContract(id: number): UseContractResult {
  const { locale, t } = useLocale();
  const [contract, setContract] = useState<Contract | null>(null);
  const [coveredDevices, setCoveredDevices] = useState<ContractCoveredDevice[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    if (!Number.isFinite(id) || id <= 0) {
      return;
    }

    let active = true;

    Promise.all([getContract(id), listContractDevices(id)])
      .then(([contractData, devicesData]) => {
        if (active) {
          setContract(contractData);
          setCoveredDevices(devicesData);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.portal.contracts.detailLoadFailed).message);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id, locale, refreshTick, t.portal.contracts.detailLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    contract,
    coveredDevices,
    loading,
    error,
    refresh,
  };
}
