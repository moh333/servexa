import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { getTask } from '../api/tasks.api';
import type { Task } from '../types';

export interface UseTaskResult {
  task: Task | null;
  loading: boolean;
  error: string | null;
  setTask: (task: Task) => void;
  reload: () => void;
}

export function useTask(taskId: number | null): UseTaskResult {
  const { locale, t } = useLocale();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState<boolean>(Boolean(taskId));
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState<number>(0);

  useEffect(() => {
    if (!taskId || Number.isNaN(taskId)) {
      return;
    }

    let active = true;

    getTask(taskId)
      .then((fetched) => {
        if (active) {
          setTask(fetched);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.taskLoadFailed).message);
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
  }, [taskId, locale, reloadTick, t.errors.taskLoadFailed]);

  const reload = useCallback(() => {
    if (!taskId) {
      return;
    }
    setLoading(true);
    setError(null);
    setReloadTick((prev) => prev + 1);
  }, [taskId]);

  return { task, loading, error, setTask, reload };
}
