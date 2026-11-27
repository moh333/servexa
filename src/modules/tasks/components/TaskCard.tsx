import { Clock, Cpu } from 'lucide-react';
import { StatusBadge } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { Task } from '../types';
import { TaskTypeBadge } from './TaskTypeBadge';
import '../tasks.css';

export interface TaskCardProps {
  task: Task;
  onSelect: (task: Task) => void;
}

// oxlint-disable-next-line react/only-export-components
export function isTaskOverdue(task: Task): boolean {
  if (task.status !== 'pending' || !task.scheduled_at) {
    return false;
  }
  const scheduledMs = Date.parse(task.scheduled_at);
  if (Number.isNaN(scheduledMs)) {
    return false;
  }
  return scheduledMs < Date.now();
}

// oxlint-disable-next-line react/only-export-components
export function formatScheduledTime(
  isoString: string | null | undefined,
  locale: 'ar' | 'en',
): string {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString;
  }
  try {
    return new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-GB', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
  } catch {
    return isoString;
  }
}

export function TaskCard({ task, onSelect }: TaskCardProps) {
  const { locale, t } = useLocale();
  const overdue = isTaskOverdue(task);
  const formattedTime = formatScheduledTime(task.scheduled_at, locale);

  return (
    <button
      type="button"
      className="task-card"
      onClick={() => onSelect(task)}
    >
      <div className="task-card__header">
        <div className="task-card__title-wrap">
          <span className="task-card__title">{task.title}</span>
          <span className="task-card__device">
            <Cpu size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>
              {task.device?.name ?? t.tasks.fields.notSpecified}
            </span>
          </span>
        </div>
        <StatusBadge status={task.status} label={task.status_label} />
      </div>

      <div className="task-card__meta">
        <div className="task-card__badges">
          <TaskTypeBadge type={task.type} label={task.type_label} />
        </div>

        <span
          className={`task-card__time ${overdue ? 'task-card__time--overdue' : ''}`.trim()}
        >
          <Clock size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{formattedTime}</span>
        </span>
      </div>
    </button>
  );
}
