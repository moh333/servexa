import { useCallback, useState } from 'react';
import { apiError, type ParsedApiError } from '../../../shared/lib/client';
import {
  createTask,
  deleteTask,
  transitionTask,
  updateTask,
} from '../api/tasks.api';
import type { Task, TaskPayload, TaskStatus } from '../types';

export interface UseTaskMutationsResult {
  saving: boolean;
  deleting: boolean;
  transitioningTo: TaskStatus | null;
  mutationError: ParsedApiError | null;
  clearMutationError: () => void;
  create: (payload: TaskPayload) => Promise<Task>;
  update: (id: number, payload: Partial<TaskPayload>) => Promise<Task>;
  remove: (id: number) => Promise<void>;
  transition: (id: number, status: TaskStatus) => Promise<Task>;
}

export function useTaskMutations(): UseTaskMutationsResult {
  const [saving, setSaving] = useState<boolean>(false);
  const [deleting, setDeleting] = useState<boolean>(false);
  const [transitioningTo, setTransitioningTo] = useState<TaskStatus | null>(
    null,
  );
  const [mutationError, setMutationError] = useState<ParsedApiError | null>(
    null,
  );

  const clearMutationError = useCallback(() => {
    setMutationError(null);
  }, []);

  const create = useCallback(async (payload: TaskPayload): Promise<Task> => {
    setSaving(true);
    setMutationError(null);
    try {
      return await createTask(payload);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const update = useCallback(
    async (id: number, payload: Partial<TaskPayload>): Promise<Task> => {
      setSaving(true);
      setMutationError(null);
      try {
        return await updateTask(id, payload);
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
      await deleteTask(id);
    } catch (err: unknown) {
      const parsed = apiError(err);
      setMutationError(parsed);
      throw err;
    } finally {
      setDeleting(false);
    }
  }, []);

  const transition = useCallback(
    async (id: number, status: TaskStatus): Promise<Task> => {
      setTransitioningTo(status);
      setMutationError(null);
      try {
        return await transitionTask(id, status);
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
