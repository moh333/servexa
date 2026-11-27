import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardCheck,
  Cpu,
  Home,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  Card,
  LanguageToggle,
  Logo,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useRole } from '../../../shared/lib/useRole';
import { TaskCard } from '../components/TaskCard';
import { TaskFilters } from '../components/TaskFilters';
import { useTasks } from '../hooks/useTasks';
import { useTodayTasks } from '../hooks/useTodayTasks';
import type { Task, TaskStatus, TaskType } from '../types';
import '../tasks.css';

const SKELETON_KEYS = ['tsk-1', 'tsk-2', 'tsk-3', 'tsk-4'] as const;

type TasksTab = 'today' | 'all';

export function TasksList() {
  const { t } = useLocale();
  const { isViewer } = useRole();
  const navigate = useNavigate();

  // Default view is today
  const [activeTab, setActiveTab] = useState<TasksTab>('today');

  const [status, setStatus] = useState<TaskStatus | ''>('');
  const [type, setType] = useState<TaskType | ''>('');
  const [scheduledFrom, setScheduledFrom] = useState<string>('');
  const [scheduledTo, setScheduledTo] = useState<string>('');
  const [assignedTo, setAssignedTo] = useState<string>('');

  const todayQuery = useTodayTasks(activeTab === 'today');
  const allQuery = useTasks({
    status,
    type,
    scheduled_from: scheduledFrom,
    scheduled_to: scheduledTo,
    assigned_to: assignedTo,
    enabled: activeTab === 'all',
  });

  const handleClearFilters = () => {
    setStatus('');
    setType('');
    setScheduledFrom('');
    setScheduledTo('');
    setAssignedTo('');
  };

  const handleSelectTask = (task: Task) => {
    navigate(`/tasks/${task.id}`);
  };

  const isToday = activeTab === 'today';
  const currentTasks = isToday ? todayQuery.tasks : allQuery.tasks;
  const currentLoading = isToday ? todayQuery.loading : allQuery.loading;
  const currentError = isToday ? todayQuery.error : allQuery.error;
  const currentRefresh = isToday ? todayQuery.refresh : allQuery.refresh;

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

  return (
    <div className="tasks-screen">
      <header className="tasks-topbar">
        <div className="tasks-topbar__row">
          <div className="tasks-topbar__title-group">
            <Logo height={28} loading="lazy" />
          </div>
          <div className="tasks-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <div className="tasks-topbar__row">
          <h1 className="tasks-topbar__title">{t.tasks.title}</h1>
        </div>

        <div className="tasks-tabs" role="tablist" aria-label={t.tasks.title}>
          <button
            type="button"
            role="tab"
            aria-selected={isToday}
            className={`tasks-tab ${isToday ? 'tasks-tab--active' : ''}`.trim()}
            onClick={() => setActiveTab('today')}
          >
            <span>{t.tasks.tabToday}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isToday}
            className={`tasks-tab ${!isToday ? 'tasks-tab--active' : ''}`.trim()}
            onClick={() => setActiveTab('all')}
          >
            <span>{t.tasks.tabAll}</span>
          </button>
        </div>
      </header>

      <main className="tasks-body">
        {!isToday ? (
          <TaskFilters
            status={status}
            type={type}
            scheduledFrom={scheduledFrom}
            scheduledTo={scheduledTo}
            assignedTo={assignedTo}
            assignees={allQuery.assignees}
            onStatusChange={setStatus}
            onTypeChange={setType}
            onScheduledFromChange={setScheduledFrom}
            onScheduledToChange={setScheduledTo}
            onAssignedToChange={setAssignedTo}
            onClearAll={handleClearFilters}
          />
        ) : null}

        {currentLoading ? (
          <div
            className="tasks-list"
            aria-busy="true"
            aria-label={t.dashboard.loading}
          >
            {SKELETON_KEYS.map((key) => (
              <div key={key} className="task-skeleton">
                <div className="task-skeleton__row">
                  <div className="task-skeleton__line task-skeleton__title" />
                  <div className="task-skeleton__line task-skeleton__badge" />
                </div>
                <div className="task-skeleton__line task-skeleton__sub" />
              </div>
            ))}
          </div>
        ) : currentError ? (
          <Card className="tasks-empty" role="alert">
            <span
              className="tasks-empty__icon tasks-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="tasks-empty__title">{currentError}</p>
            <Button
              variant="secondary"
              onClick={currentRefresh}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : currentTasks.length === 0 ? (
          <Card className="tasks-empty">
            <span className="tasks-empty__icon" aria-hidden="true">
              <ClipboardCheck size={24} strokeWidth={1.75} />
            </span>
            <h2 className="tasks-empty__title">
              {isToday ? t.tasks.emptyTodayTitle : t.tasks.emptyAllTitle}
            </h2>
            <p className="tasks-empty__description">
              {isToday
                ? t.tasks.emptyTodayDescription
                : t.tasks.emptyAllDescription}
            </p>
            {!isViewer ? (
              <Button
                variant="primary"
                onClick={() => navigate('/tasks/new')}
                icon={<Plus size={16} strokeWidth={1.75} />}
              >
                {t.tasks.addTask}
              </Button>
            ) : null}
          </Card>
        ) : (
          <div className="tasks-list">
            {currentTasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onSelect={handleSelectTask}
              />
            ))}

            {!isToday && allQuery.hasMore ? (
              <Button
                variant="secondary"
                fullWidth
                loading={allQuery.loadingMore}
                onClick={allQuery.loadMore}
              >
                {allQuery.loadingMore
                  ? t.tasks.loadingMore
                  : t.tasks.loadMore}
              </Button>
            ) : null}
          </div>
        )}
      </main>

      {!isViewer && !currentLoading && !currentError && currentTasks.length > 0 ? (
        <div className="tasks-fab-wrap">
          <div className="tasks-fab-inner">
            <button
              type="button"
              className="tasks-fab"
              onClick={() => navigate('/tasks/new')}
              aria-label={t.tasks.addTask}
            >
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.tasks.addTask}</span>
            </button>
          </div>
        </div>
      ) : null}

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
