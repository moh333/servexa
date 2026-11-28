import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { getContract, listContractDevices } from '../api/contracts.api';
import type { Contract, ContractDeviceSummary } from '../types';

export interface UseContractResult {
  contract: Contract | null;
  devices: ContractDeviceSummary[];
  loading: boolean;
  error: string | null;
  setDevices: (devices: ContractDeviceSummary[]) => void;
  reload: () => void;
}

export function useContract(contractId: number | null): UseContractResult {
  const { locale, t } = useLocale();
  const [contract, setContract] = useState<Contract | null>(null);
  const [devices, setDevices] = useState<ContractDeviceSummary[]>([]);
  const [loading, setLoading] = useState<boolean>(Boolean(contractId));
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    if (!contractId || Number.isNaN(contractId)) {
      return;
    }

    let active = true;

    Promise.all([getContract(contractId), listContractDevices(contractId)])
      .then(([fetchedContract, fetchedDevices]) => {
        if (active) {
          setContract(fetchedContract);
          setDevices(fetchedDevices);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.contractLoadFailed).message);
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
  }, [contractId, locale, reloadTick, t.errors.contractLoadFailed]);

  const reload = useCallback(() => {
    if (!contractId) {
      return;
    }
    setLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, [contractId]);

  return { contract, devices, loading, error, setDevices, reload };
}
