import { useState } from 'react';
import { Calendar, SlidersHorizontal, UserCheck, X } from 'lucide-react';
import {
  BottomSheet,
  Button,
  Input,
  Select,
} from '../../../shared/components/ui';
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

function formatArabicCount(count: number): string {
  try {
    return new Intl.NumberFormat('ar-EG').format(count);
  } catch {
    return String(count);
  }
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
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);

  const [draftStatus, setDraftStatus] = useState<TaskStatus | ''>(status);
  const [draftType, setDraftType] = useState<TaskType | ''>(type);
  const [draftFrom, setDraftFrom] = useState<string>(scheduledFrom);
  const [draftTo, setDraftTo] = useState<string>(scheduledTo);
  const [draftAssignedTo, setDraftAssignedTo] = useState<string>(assignedTo);

  const handleOpenSheet = () => {
    setDraftStatus(status);
    setDraftType(type);
    setDraftFrom(scheduledFrom);
    setDraftTo(scheduledTo);
    setDraftAssignedTo(assignedTo);
    setSheetOpen(true);
  };

  const handleApplySheet = () => {
    onStatusChange(draftStatus);
    onTypeChange(draftType);
    onScheduledFromChange(draftFrom);
    onScheduledToChange(draftTo);
    if (isAdmin) {
      onAssignedToChange(draftAssignedTo);
    }
    setSheetOpen(false);
  };

  const handleResetSheet = () => {
    setDraftStatus('');
    setDraftType('');
    setDraftFrom('');
    setDraftTo('');
    setDraftAssignedTo('');
    onClearAll();
    setSheetOpen(false);
  };

  const activeAssignee =
    isAdmin && assignedTo
      ? assignees.find((a) => String(a.id) === assignedTo)
      : undefined;

  const activeCount =
    (status ? 1 : 0) +
    (type ? 1 : 0) +
    (scheduledFrom ? 1 : 0) +
    (scheduledTo ? 1 : 0) +
    (isAdmin && assignedTo ? 1 : 0);

  return (
    <section className="task-filters" aria-label={t.tasks.title}>
      <div className="ui-filter-bar">
        <button
          type="button"
          className={`ui-filter-trigger ${activeCount > 0 ? 'ui-filter-trigger--active' : ''}`.trim()}
          onClick={handleOpenSheet}
        >
          <SlidersHorizontal size={16} strokeWidth={1.75} aria-hidden="true" />
          <span>{t.controls.filterButton}</span>
          {activeCount > 0 ? (
            <span className="ui-filter-trigger__badge">
              {formatArabicCount(activeCount)}
            </span>
          ) : null}
        </button>

        {status ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onStatusChange('')}
          >
            <span>{t.tasks.statuses[status]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {type ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onTypeChange('')}
          >
            <span>{t.tasks.types[type]}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {scheduledFrom ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onScheduledFromChange('')}
          >
            <span>
              {t.tasks.filterScheduledFrom}: {scheduledFrom}
            </span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {scheduledTo ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onScheduledToChange('')}
          >
            <span>
              {t.tasks.filterScheduledTo}: {scheduledTo}
            </span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {activeAssignee ? (
          <button
            type="button"
            className="ui-filter-tag"
            onClick={() => onAssignedToChange('')}
          >
            <span>{activeAssignee.name}</span>
            <X size={14} strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}

        {activeCount > 0 ? (
          <button
            type="button"
            className="ui-filter-clear-btn"
            onClick={onClearAll}
          >
            {t.controls.clearShort}
          </button>
        ) : null}
      </div>

      <BottomSheet
        open={sheetOpen}
        title={t.controls.filterButton}
        closeLabel={t.controls.closeSheet}
        onClose={() => setSheetOpen(false)}
        footer={
          <>
            <Button
              type="button"
              variant="ghost"
              onClick={handleResetSheet}
            >
              {t.controls.resetFilters}
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={handleApplySheet}
            >
              {t.controls.applyFilters}
            </Button>
          </>
        }
      >
        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">
            {t.tasks.filterStatus}
          </span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.tasks.filterStatus}
          >
            <button
              type="button"
              className={`task-filter-chip ${draftStatus === '' ? 'task-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftStatus('')}
              aria-pressed={draftStatus === ''}
            >
              <span>{t.tasks.allStatuses}</span>
            </button>
            {STATUS_VALUES.map((st) => {
              const isActive = draftStatus === st;
              return (
                <button
                  key={st}
                  type="button"
                  className={`task-filter-chip ${isActive ? 'task-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftStatus(isActive ? '' : st)}
                  aria-pressed={isActive}
                >
                  <span>{t.tasks.statuses[st]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="ui-sheet-section">
          <span className="ui-sheet-section__label">{t.tasks.filterType}</span>
          <div
            className="ui-sheet-pills"
            role="group"
            aria-label={t.tasks.filterType}
          >
            <button
              type="button"
              className={`task-filter-chip ${draftType === '' ? 'task-filter-chip--active' : ''}`.trim()}
              onClick={() => setDraftType('')}
              aria-pressed={draftType === ''}
            >
              <span>{t.tasks.allTypes}</span>
            </button>
            {TYPE_VALUES.map((tp) => {
              const isActive = draftType === tp;
              return (
                <button
                  key={tp}
                  type="button"
                  className={`task-filter-chip ${isActive ? 'task-filter-chip--active' : ''}`.trim()}
                  onClick={() => setDraftType(isActive ? '' : tp)}
                  aria-pressed={isActive}
                >
                  <span>{t.tasks.types[tp]}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="task-filters__dates">
          <Input
            label={t.tasks.filterScheduledFrom}
            type="date"
            value={draftFrom}
            onChange={(e) => setDraftFrom(e.target.value)}
            leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
            dir="ltr"
          />
          <Input
            label={t.tasks.filterScheduledTo}
            type="date"
            value={draftTo}
            onChange={(e) => setDraftTo(e.target.value)}
            leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
            dir="ltr"
          />
        </div>

        {isAdmin ? (
          <Select
            label={t.tasks.filterAssignee}
            value={draftAssignedTo}
            onChange={(e) => setDraftAssignedTo(e.target.value)}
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
      </BottomSheet>
    </section>
  );
}
