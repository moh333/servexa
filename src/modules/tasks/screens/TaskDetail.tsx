import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Cpu,
  Edit3,
  Home,
  MoreHorizontal,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  Card,
  LanguageToggle,
  Spinner,
  StatusBadge,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useRole } from '../../../shared/lib/useRole';
import {
  formatScheduledTime,
  isTaskOverdue,
} from '../components/TaskCard';
import { TaskTypeBadge } from '../components/TaskTypeBadge';
import { TransitionButtons } from '../components/TransitionButtons';
import { useTask } from '../hooks/useTask';
import { useTaskMutations } from '../hooks/useTaskMutations';
import type { TaskStatus } from '../types';
import '../tasks.css';

export function TaskDetail() {
  const { id } = useParams<{ id: string }>();
  const taskId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();
  const { isViewer } = useRole();

  const { task, loading, error, setTask, reload } = useTask(taskId);
  const {
    deleting,
    transitioningTo,
    mutationError,
    remove,
    transition,
  } = useTaskMutations();
  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleTransition = async (nextStatus: TaskStatus) => {
    if (!task) {
      return;
    }
    try {
      const updated = await transition(task.id, nextStatus);
      setTask(updated);
    } catch {
      // mutationError is captured by useTaskMutations and rendered in TransitionButtons
    }
  };

  const handleConfirmDelete = async () => {
    if (!task) {
      return;
    }
    try {
      await remove(task.id);
      navigate('/tasks', { replace: true });
    } catch {
      // mutationError is captured by useTaskMutations
    }
  };

  const navItems: BottomNavProps['items'] = [
    {
      key: 'home',
      label: t.nav.home,
      icon: <Home size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/'),
    },
    {
      key: 'tasks',
      label: t.nav.tasks,
      icon: <ClipboardCheck size={24} strokeWidth={1.75} />,
      active: true,
      onSelect: () => navigate('/tasks'),
    },
    {
      key: 'devices',
      label: t.nav.devices,
      icon: <Cpu size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/devices'),
    },
    {
      key: 'warranties',
      label: t.nav.warranties,
      icon: <ShieldAlert size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/warranties'),
    },
    {
      key: 'more',
      label: t.nav.more,
      icon: <MoreHorizontal size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/more'),
    },
  ];

  const overdue = task ? isTaskOverdue(task) : false;

  return (
    <div className="tasks-screen">
      <header className="tasks-topbar">
        <div className="tasks-topbar__row">
          <div className="tasks-topbar__title-group">
            <Button
              variant="ghost"
              onClick={() => navigate('/tasks')}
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
          <h1 className="tasks-topbar__title">{t.tasks.taskDetails}</h1>
        </div>
      </header>

      <main className="tasks-body">
        {loading ? (
          <Card className="tasks-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : error || !task ? (
          <Card className="tasks-empty" role="alert">
            <span
              className="tasks-empty__icon tasks-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="tasks-empty__title">
              {error ?? t.errors.taskLoadFailed}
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
          <Card>
            <div className="task-detail-header">
              <div className="task-detail-header__badges">
                <StatusBadge status={task.status} label={task.status_label} />
                <TaskTypeBadge type={task.type} label={task.type_label} />
              </div>
              <h2 className="task-detail-header__title">{task.title}</h2>
            </div>

            <div className="task-detail-list">
              <div className="task-detail-row">
                <span className="task-detail-row__label">
                  {t.tasks.fields.device}
                </span>
                <span className="task-detail-row__value">
                  {task.device ? (
                    <Link
                      to={`/devices/${task.device.id}`}
                      className="task-detail-device-link"
                    >
                      <Cpu size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>{task.device.name}</span>
                    </Link>
                  ) : (
                    t.tasks.fields.notSpecified
                  )}
                </span>
              </div>

              <div className="task-detail-row">
                <span className="task-detail-row__label">
                  {t.tasks.fields.assignee}
                </span>
                <span className="task-detail-row__value">
                  {task.assignee?.name ??
                    task.assignee_name ??
                    t.tasks.fields.notSpecified}
                </span>
              </div>

              <div className="task-detail-row">
                <span className="task-detail-row__label">
                  {t.tasks.fields.type}
                </span>
                <span className="task-detail-row__value">
                  {task.type_label}
                </span>
              </div>

              <div className="task-detail-row">
                <span className="task-detail-row__label">
                  {t.tasks.fields.status}
                </span>
                <span className="task-detail-row__value">
                  {task.status_label}
                </span>
              </div>

              <div className="task-detail-row">
                <span className="task-detail-row__label">
                  {t.tasks.fields.scheduledAt}
                </span>
                <span
                  className={`task-detail-row__value task-detail-row__value--ltr ${overdue ? 'task-detail-row__value--overdue' : ''}`.trim()}
                >
                  {formatScheduledTime(task.scheduled_at, locale) ||
                    t.tasks.fields.notSpecified}
                </span>
              </div>

              <div className="task-detail-row">
                <span className="task-detail-row__label">
                  {t.tasks.fields.completedAt}
                </span>
                <span className="task-detail-row__value task-detail-row__value--ltr">
                  {task.completed_at
                    ? formatScheduledTime(task.completed_at, locale)
                    : t.tasks.fields.notSpecified}
                </span>
              </div>

              <div className="task-detail-notes">
                <span className="task-detail-row__label">
                  {t.tasks.fields.notes}
                </span>
                <p className="task-detail-notes__text">
                  {task.notes || t.tasks.fields.notSpecified}
                </p>
              </div>
            </div>

            {!isViewer ? (
              <TransitionButtons
                currentStatus={task.status}
                transitioningTo={transitioningTo}
                error={mutationError}
                onTransition={handleTransition}
              />
            ) : null}

            {!isViewer ? (
              <div className="task-detail-actions">
                {confirmingDelete ? (
                  <div className="task-delete-confirm" role="alertdialog">
                    <h3 className="task-delete-confirm__title">
                      {t.tasks.actions.confirmDeleteTitle}
                    </h3>
                    <p className="task-delete-confirm__message">
                      {t.tasks.actions.confirmDeleteMessage}
                    </p>
                    <div className="task-detail-actions__row">
                      <Button
                        variant="primary"
                        loading={deleting}
                        onClick={handleConfirmDelete}
                      >
                        {deleting
                          ? t.tasks.actions.deleting
                          : t.tasks.actions.confirmDeleteButton}
                      </Button>
                      <Button
                        variant="secondary"
                        disabled={deleting}
                        onClick={() => setConfirmingDelete(false)}
                      >
                        {t.tasks.actions.cancel}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="task-detail-actions__row">
                    <Button
                      variant="primary"
                      icon={<Edit3 size={16} strokeWidth={1.75} />}
                      onClick={() => navigate(`/tasks/${task.id}/edit`)}
                    >
                      {t.tasks.actions.edit}
                    </Button>
                    <Button
                      variant="secondary"
                      icon={<Trash2 size={16} strokeWidth={1.75} />}
                      onClick={() => setConfirmingDelete(true)}
                    >
                      {t.tasks.actions.delete}
                    </Button>
                  </div>
                )}
              </div>
            ) : null}
          </Card>
        )}
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
