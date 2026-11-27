import { Calendar, UserCheck } from 'lucide-react';
import { Input, Select } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useRole } from '../../../shared/lib/useRole';
import type {
  TaskAssigneeSummary,
  TaskStatus,
  TaskType,
} from '../types';
import '../tasks.css';

const STATUS_VALUES: readonly TaskStatus[] = [
  'pending',
  'in_progress',
  'done',
  'skipped',
];

const TYPE_VALUES: readonly TaskType[] = [
  'preventive',
  'corrective',
  'warranty_followup',
];

export interface TaskFiltersProps {
  status: TaskStatus | '';
  type: TaskType | '';
  scheduledFrom: string;
  scheduledTo: string;
  assignedTo: string;
  assignees: TaskAssigneeSummary[];
  onStatusChange: (value: TaskStatus | '') => void;
  onTypeChange: (value: TaskType | '') => void;
  onScheduledFromChange: (value: string) => void;
  onScheduledToChange: (value: string) => void;
  onAssignedToChange: (value: string) => void;
  onClearAll: () => void;
}

export function TaskFilters({
  status,
  type,
  scheduledFrom,
  scheduledTo,
  assignedTo,
  assignees,
  onStatusChange,
  onTypeChange,
  onScheduledFromChange,
  onScheduledToChange,
  onAssignedToChange,
  onClearAll,
}: TaskFiltersProps) {
  const { t } = useLocale();
  const { isAdmin } = useRole();

  const hasActiveFilter = Boolean(
    status ||
      type ||
      scheduledFrom ||
      scheduledTo ||
      (isAdmin && assignedTo),
  );

  return (
    <section className="task-filters" aria-label={t.tasks.title}>
      <div
        className="task-filter-chips-row"
        role="group"
        aria-label={t.tasks.filterStatus}
      >
        <button
          type="button"
          className={`task-filter-chip ${status === '' ? 'task-filter-chip--active' : ''}`.trim()}
          onClick={() => onStatusChange('')}
          aria-pressed={status === ''}
        >
          <span>{t.tasks.allStatuses}</span>
        </button>
        {STATUS_VALUES.map((st) => {
          const isActive = status === st;
          return (
            <button
              key={st}
              type="button"
              className={`task-filter-chip ${isActive ? 'task-filter-chip--active' : ''}`.trim()}
              onClick={() => onStatusChange(isActive ? '' : st)}
              aria-pressed={isActive}
            >
              <span>{t.tasks.statuses[st]}</span>
            </button>
          );
        })}
      </div>

      <div
        className="task-filter-chips-row"
        role="group"
        aria-label={t.tasks.filterType}
      >
        <button
          type="button"
          className={`task-filter-chip ${type === '' ? 'task-filter-chip--active' : ''}`.trim()}
          onClick={() => onTypeChange('')}
          aria-pressed={type === ''}
        >
          <span>{t.tasks.allTypes}</span>
        </button>
        {TYPE_VALUES.map((tp) => {
          const isActive = type === tp;
          return (
            <button
              key={tp}
              type="button"
              className={`task-filter-chip ${isActive ? 'task-filter-chip--active' : ''}`.trim()}
              onClick={() => onTypeChange(isActive ? '' : tp)}
              aria-pressed={isActive}
            >
              <span>{t.tasks.types[tp]}</span>
            </button>
          );
        })}
      </div>

      <div className="task-filters__dates">
        <Input
          label={t.tasks.filterScheduledFrom}
          type="date"
          value={scheduledFrom}
          onChange={(e) => onScheduledFromChange(e.target.value)}
          leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
          dir="ltr"
        />
        <Input
          label={t.tasks.filterScheduledTo}
          type="date"
          value={scheduledTo}
          onChange={(e) => onScheduledToChange(e.target.value)}
          leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
          dir="ltr"
        />
      </div>

      {isAdmin ? (
        <Select
          label={t.tasks.filterAssignee}
          value={assignedTo}
          onChange={(e) => onAssignedToChange(e.target.value)}
          leadingIcon={<UserCheck size={20} strokeWidth={1.75} />}
        >
          <option value="">{t.tasks.allAssignees}</option>
          {assignees.map((person) => (
            <option key={person.id} value={String(person.id)}>
              {person.name} ({person.role_label})
            </option>
          ))}
        </Select>
      ) : null}

      {hasActiveFilter ? (
        <div className="task-filters__footer">
          <button
            type="button"
            className="task-filter-clear"
            onClick={onClearAll}
          >
            {t.tasks.clearFilters}
          </button>
        </div>
      ) : null}
    </section>
  );
}
