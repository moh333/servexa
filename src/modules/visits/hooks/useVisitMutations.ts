import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '../../../shared/lib/client';
import {
  createVisit,
  deleteVisit,
  transitionVisit,
  updateVisit,
} from '../api/visits.api';
import type {
  TransitionVisitPayload,
  Visit,
  VisitPayload,
  VisitStatus,
} from '../types';

export interface UseVisitMutationsResult {
  saving: boolean;
  deleting: boolean;
  transitioningTo: VisitStatus | null;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: VisitPayload) => Promise<Visit>;
  update: (id: number, payload: Partial<VisitPayload>) => Promise<Visit>;
  remove: (id: number) => Promise<void>;
  transition: (
    id: number,
    statusOrPayload: VisitStatus | TransitionVisitPayload,
  ) => Promise<Visit>;
}

export function useVisitMutations(): UseVisitMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [transitioningTo, setTransitioningTo] = useState<VisitStatus | null>(
    null,
  );
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(async (payload: VisitPayload): Promise<Visit> => {
    setSaving(true);
    setMutationError(null);
    try {
      return await createVisit(payload);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const update = useCallback(
    async (id: number, payload: Partial<VisitPayload>): Promise<Visit> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateVisit(id, payload);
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
      await deleteVisit(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setDeleting(false);
    }
  }, []);

  const transition = useCallback(
    async (
      id: number,
      statusOrPayload: VisitStatus | TransitionVisitPayload,
    ): Promise<Visit> => {
      const targetStatus =
        typeof statusOrPayload === 'string'
          ? statusOrPayload
          : statusOrPayload.status;
      setTransitioningTo(targetStatus);
      setMutationError(null);
      try {
        return await transitionVisit(id, statusOrPayload);
      } catch (err: unknown) {
        const parsed = apiError(err);
        setMutationError(parsed);
        throw err;
      } finally {
        setTransitioningTo(null);
      }
    },
    [],
  );

  return {
    saving,
    deleting,
    transitioningTo,
    mutationError,
    clearMutationError,
    create,
    update,
    remove,
    transition,
  };
}
