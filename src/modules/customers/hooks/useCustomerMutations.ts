import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '../../../shared/lib/client';
import {
  createCustomer,
  deleteCustomer,
  updateCustomer,
} from '../api/customers.api';
import type { Customer, CustomerPayload } from '../types';

export interface UseCustomerMutationsResult {
  saving: boolean;
  deleting: boolean;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: CustomerPayload) => Promise<Customer>;
  update: (id: number, payload: Partial<CustomerPayload>) => Promise<Customer>;
  remove: (id: number) => Promise<void>;
}

export function useCustomerMutations(): UseCustomerMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(
    async (payload: CustomerPayload): Promise<Customer> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await createCustomer(payload);
      } catch (err: unknown) {
        const parsed = apiError(err);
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
      payload: Partial<CustomerPayload>,
    ): Promise<Customer> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateCustomer(id, payload);
      } catch (err: unknown) {
        const parsed = apiError(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const remove = useCallback(async (id: number): Promise<void> => {
    setDeleting(true);
    setMutationError(null);
    try {
      await deleteCustomer(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setDeleting(false);
    }
  }, []);

  return {
    saving,
    deleting,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
  };
}
