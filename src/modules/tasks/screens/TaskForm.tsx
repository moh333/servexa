import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  Spinner,
  ThemeToggle,
} from '../../../shared/components/ui';
import { useAuthContext } from '../../../shared/context/AuthContext';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useRole } from '../../../shared/lib/useRole';
import { listKnownAssignees } from '../api/tasks.api';
import { TaskForm as TaskFormComponent } from '../components/TaskForm';
import { useTask } from '../hooks/useTask';
import { useTaskMutations } from '../hooks/useTaskMutations';
import type { TaskAssigneeSummary, TaskPayload } from '../types';
import '../tasks.css';

export function TaskFormScreen() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const taskId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();
  const { user } = useAuthContext();
  const { isAdmin } = useRole();

  const {
    task,
    loading: loadingTask,
    error: taskError,
    reload,
  } = useTask(taskId);

  const { saving, mutationError, create, update } = useTaskMutations();
  const [assignees, setAssignees] = useState<TaskAssigneeSummary[]>([]);
  const [loadingAssignees, setLoadingAssignees] =
    useState<boolean>(isAdmin);

  useEffect(() => {
    if (!isAdmin) {
      return;
    }

    let active = true;

    const currentUserSummary: TaskAssigneeSummary | null = user
      ? {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          role_label: user.role_label,
        }
      : null;

    listKnownAssignees(currentUserSummary)
      .then((list) => {
        if (active) {
          setAssignees(list);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingAssignees(false);
        }
      });

    return () => {
      active = false;
    };
  }, [isAdmin, user, locale]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleCancel = () => {
    if (isEdit && taskId) {
      navigate(`/tasks/${taskId}`);
    } else {
      navigate('/tasks');
    }
  };

  const handleSubmit = async (payload: TaskPayload) => {
    try {
      if (isEdit && taskId) {
        const updated = await update(taskId, payload);
        navigate(`/tasks/${updated.id}`, { replace: true });
      } else {
        const created = await create(payload);
        navigate(`/tasks/${created.id}`, { replace: true });
      }
    } catch {
      // 422 field validation errors are stored in mutationError and displayed per field
    }
  };

  const isLoading = (isAdmin && loadingAssignees) || (isEdit && loadingTask);

  const mergedAssignees = [...assignees];
  if (
    task?.assignee &&
    !mergedAssignees.some((person) => person.id === task.assignee?.id)
  ) {
    mergedAssignees.push(task.assignee);
  }

  return (
    <div className="tasks-screen">
      <header className="tasks-topbar">
        <div className="tasks-topbar__row">
          <div className="tasks-topbar__title-group">
            <Button
              variant="ghost"
              onClick={handleCancel}
              icon={<BackIcon size={16} strokeWidth={1.75} />}
            >
              {t.tasks.actions.back}
            </Button>
          </div>
          <div className="tasks-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="tasks-topbar__row">
          <h1 className="tasks-topbar__title">
            {isEdit ? t.tasks.editTask : t.tasks.addTask}
          </h1>
        </div>
      </header>

      <main className="tasks-body">
        {isLoading ? (
          <Card className="tasks-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : isEdit && (taskError || !task) ? (
          <Card className="tasks-empty" role="alert">
            <span
              className="tasks-empty__icon tasks-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="tasks-empty__title">
              {taskError ?? t.errors.taskLoadFailed}
            </p>
            <Button
              variant="secondary"
              onClick={reload}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : (
          <TaskFormComponent
            key={task ? `edit-task-${task.id}` : 'create-task'}
            initialTask={task}
            assignees={mergedAssignees}
            saving={saving}
            apiError={mutationError}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}
      </main>
    </div>
  );
}
