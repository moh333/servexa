import { useCallback, useEffect, useState } from 'react';
import { useAuthContext } from '../../../shared/context/AuthContext';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError } from '../../../shared/lib/client';
import { useRole } from '../../../shared/lib/useRole';
import { listTasks } from '../api/tasks.api';
import type {
  Task,
  TaskAssigneeSummary,
  TaskStatus,
  TaskType,
} from '../types';

export interface UseTasksParams {
  status: TaskStatus | '';
  type: TaskType | '';
  device_id?: string;
  scheduled_from: string;
  scheduled_to: string;
  assigned_to: string;
  enabled?: boolean;
}

export interface UseTasksResult {
  tasks: Task[];
  assignees: TaskAssigneeSummary[];
  loading: boolean;
  loadingMore: boolean;
  error: string | null;
  hasMore: boolean;
  loadMore: () => void;
  refresh: () => void;
}

export function useTasks({
  status,
  type,
  device_id = '',
  scheduled_from,
  scheduled_to,
  assigned_to,
  enabled = true,
}: UseTasksParams): UseTasksResult {
  const { locale, t } = useLocale();
  const { user } = useAuthContext();
  const { isAdmin } = useRole();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [assignees, setAssignees] = useState<TaskAssigneeSummary[]>([]);
  const [page, setPage] = useState<number>(1);
  const [lastPage, setLastPage] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(enabled);
  const [loadingMore, setLoadingMore] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [refreshTick, setRefreshTick] = useState<number>(0);

  const effectiveAssignedTo = isAdmin ? assigned_to : '';

  useEffect(() => {
    if (!enabled) {
      return;
    }

    let active = true;

    listTasks({
      status,
      type,
      device_id,
      scheduled_from,
      scheduled_to,
      assigned_to: effectiveAssignedTo,
      page: 1,
    })
      .then((res) => {
        if (active) {
          setTasks(res.data);
          setPage(res.meta.current_page);
          setLastPage(res.meta.last_page);
          setError(null);

          if (isAdmin) {
            setAssignees((prev) => {
              const map = new Map<number, TaskAssigneeSummary>();
              if (user) {
                map.set(user.id, {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                  role_label: user.role_label,
                });
              }
              for (const existing of prev) {
                map.set(existing.id, existing);
              }
              for (const item of res.data) {
                if (item.assignee) {
                  map.set(item.assignee.id, item.assignee);
                }
              }
              return Array.from(map.values());
            });
          }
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
  }, [
    enabled,
    status,
    type,
    device_id,
    scheduled_from,
    scheduled_to,
    effectiveAssignedTo,
    isAdmin,
    user,
    locale,
    refreshTick,
    t.errors.tasksLoadFailed,
  ]);

  const loadMore = useCallback(() => {
    if (!enabled || loading || loadingMore || page >= lastPage) {
      return;
    }

    const nextPage = page + 1;
    setLoadingMore(true);

    listTasks({
      status,
      type,
      device_id,
      scheduled_from,
      scheduled_to,
      assigned_to: effectiveAssignedTo,
      page: nextPage,
    })
      .then((res) => {
        setTasks((prev) => {
          const existingIds = new Set(prev.map((task) => task.id));
          const appended = res.data.filter(
            (task) => !existingIds.has(task.id),
          );
          return [...prev, ...appended];
        });
        setPage(res.meta.current_page);
        setLastPage(res.meta.last_page);
      })
      .catch((err: unknown) => {
        setError(apiError(err, t.errors.tasksLoadFailed).message);
      })
      .finally(() => {
        setLoadingMore(false);
      });
  }, [
    enabled,
    loading,
    loadingMore,
    page,
    lastPage,
    status,
    type,
    device_id,
    scheduled_from,
    scheduled_to,
    effectiveAssignedTo,
    t.errors.tasksLoadFailed,
  ]);

  const refresh = useCallback(() => {
    setLoading(true);
    setError(null);
    setRefreshTick((prev) => prev + 1);
  }, []);

  return {
    tasks,
    assignees,
    loading,
    loadingMore,
    error,
    hasMore: page < lastPage,
    loadMore,
    refresh,
  };
}
