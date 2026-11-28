import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '@servexa/shared';
import {
  activateUser,
  createUser,
  deactivateUser,
  deleteUser,
  resetUserPassword,
  updateUser,
} from '../api/users.api';
import type { StaffUser, StaffUserPayload } from '../types';

export interface UseUserMutationsResult {
  saving: boolean;
  acting: boolean;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: StaffUserPayload) => Promise<StaffUser>;
  update: (id: number, payload: Partial<StaffUserPayload>) => Promise<StaffUser>;
  remove: (id: number) => Promise<void>;
  activate: (id: number) => Promise<StaffUser>;
  deactivate: (id: number) => Promise<StaffUser>;
  resetPassword: (id: number) => Promise<StaffUser>;
}

export function useUserMutations(): UseUserMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [acting, setActing] = useState<boolean>(false);
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(
    async (payload: StaffUserPayload): Promise<StaffUser> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await createUser(payload);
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
      payload: Partial<StaffUserPayload>,
    ): Promise<StaffUser> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateUser(id, payload);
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
    setActing(true);
    setMutationError(null);
    try {
      await deleteUser(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setActing(false);
    }
  }, []);

  const activate = useCallback(async (id: number): Promise<StaffUser> => {
    setActing(true);
    setMutationError(null);
    try {
      return await activateUser(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setActing(false);
    }
  }, []);

  const deactivate = useCallback(async (id: number): Promise<StaffUser> => {
    setActing(true);
    setMutationError(null);
    try {
      return await deactivateUser(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setActing(false);
    }
  }, []);

  const resetPassword = useCallback(async (id: number): Promise<StaffUser> => {
    setActing(true);
    setMutationError(null);
    try {
      return await resetUserPassword(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setActing(false);
    }
  }, []);

  return {
    saving,
    acting,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
    activate,
    deactivate,
    resetPassword,
  };
}
