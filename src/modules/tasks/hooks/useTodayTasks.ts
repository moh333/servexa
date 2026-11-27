import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { listTodayTasks } from '../api/tasks.api';
import type { Task } from '../types';

export interface UseTodayTasksResult {
  tasks: Task[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useTodayTasks(enabled: boolean = true): UseTodayTasksResult {
  const { locale, t } = useLocale();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    listTodayTasks()
      .then((items) => {
        if (active) {
          setTasks(items);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(apiError(err, t.errors.tasksLoadFailed).message);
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
  }, [enabled, locale, refreshTick, t.errors.tasksLoadFailed]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    tasks,
    loading,
    error,
    refresh,
  };
}
