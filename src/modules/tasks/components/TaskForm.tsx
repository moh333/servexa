import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  Calendar,
  ClipboardCheck,
  Cpu,
  FileText,
  Layers,
  Search,
  UserCheck,
} from 'lucide-react';
import {
  Button,
  Card,
  Input,
  Select,
  Spinner,
} from '../../../shared/components/ui';
import { useAuthContext } from '../../../shared/context/AuthContext';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { ParsedApiError } from '../../../shared/lib/client';
import { useDebounce } from '../../../shared/lib/useDebounce';
import { useRole } from '../../../shared/lib/useRole';
import { searchTaskDevices } from '../api/tasks.api';
import type {
  Task,
  TaskAssigneeSummary,
  TaskDeviceSummary,
  TaskPayload,
  TaskStatus,
  TaskType,
} from '../types';
import '../tasks.css';

const TYPE_VALUES: readonly TaskType[] = [
  'preventive',
  'corrective',
  'warranty_followup',
];

const STATUS_VALUES: readonly TaskStatus[] = [
  'pending',
  'in_progress',
  'done',
  'skipped',
];

const KNOWN_TASK_FIELDS = new Set([
  'device_id',
  'assigned_to',
  'type',
  'title',
  'scheduled_at',
  'status',
  'notes',
]);

function toLocalDateTimeInputValue(isoString?: string | null): string {
  if (!isoString) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return isoString.slice(0, 16);
  }
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 16);
}

export interface TaskFormProps {
  initialTask?: Task | null;
  assignees: TaskAssigneeSummary[];
  saving: boolean;
  apiError: ParsedApiError | null;
  onSubmit: (payload: TaskPayload) => Promise<void>;
  onCancel: () => void;
}

export function TaskForm({
  initialTask,
  assignees,
  saving,
  apiError,
  onSubmit,
  onCancel,
}: TaskFormProps) {
  const { t } = useLocale();
  const { user } = useAuthContext();
  const { isAdmin } = useRole();
  const notesId = useId();

  const [selectedDevice, setSelectedDevice] =
    useState<TaskDeviceSummary | null>(() => initialTask?.device ?? null);
  const [deviceId, setDeviceId] = useState<number>(
    () => initialTask?.device_id ?? 0,
  );
  const [pickingDevice, setPickingDevice] = useState<boolean>(
    () => !initialTask?.device_id,
  );
  const [deviceQuery, setDeviceQuery] = useState<string>('');
  const [deviceResults, setDeviceResults] = useState<TaskDeviceSummary[]>([]);
  const [searchingDevices, setSearchingDevices] = useState<boolean>(
    () => !initialTask?.device_id,
  );

  const debouncedDeviceQuery = useDebounce(deviceQuery, 300);

  const [assignedTo, setAssignedTo] = useState<string>(() => {
    if (initialTask?.assigned_to) {
      return String(initialTask.assigned_to);
    }
    if (user?.id) {
      return String(user.id);
    }
    return assignees[0] ? String(assignees[0].id) : '';
  });

  const [title, setTitle] = useState<string>(() => initialTask?.title ?? '');
  const [type, setType] = useState<TaskType>(
    () => initialTask?.type ?? 'preventive',
  );
  const [status, setStatus] = useState<TaskStatus>(
    () => initialTask?.status ?? 'pending',
  );
  const [scheduledAt, setScheduledAt] = useState<string>(() =>
    toLocalDateTimeInputValue(initialTask?.scheduled_at),
  );
  const [notes, setNotes] = useState<string>(() => initialTask?.notes ?? '');

  useEffect(() => {
    if (!pickingDevice) {
      return;
    }

    let active = true;

    searchTaskDevices(debouncedDeviceQuery)
      .then((results) => {
        if (active) {
          setDeviceResults(results);
        }
      })
      .catch(() => {
        if (active) {
          setDeviceResults([]);
        }
      })
      .finally(() => {
        if (active) {
          setSearchingDevices(false);
        }
      });

    return () => {
      active = false;
    };
  }, [pickingDevice, debouncedDeviceQuery]);

  const fieldError = (key: string): string | undefined => {
    const list = apiError?.errors?.[key];
    return Array.isArray(list) && list.length > 0 ? list.join(' ') : undefined;
  };

  const unmatchedErrors: string[] = [];
  if (apiError?.errors) {
    for (const [key, messages] of Object.entries(apiError.errors)) {
      if (!KNOWN_TASK_FIELDS.has(key) && Array.isArray(messages)) {
        for (const msg of messages) {
          if (msg) {
            unmatchedErrors.push(msg);
          }
        }
      }
    }
  }

  const handleSelectDevice = (device: TaskDeviceSummary) => {
    setSelectedDevice(device);
    setDeviceId(device.id);
    setPickingDevice(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const resolvedAssignedTo = isAdmin
      ? Number(assignedTo || user?.id || 0)
      : (user?.id ?? 0);

    await onSubmit({
      device_id: deviceId,
      assigned_to: resolvedAssignedTo,
      type,
      title: title.trim(),
      scheduled_at: scheduledAt,
      status,
      notes: notes.trim() ? notes.trim() : null,
    });
  };

  const deviceErr = fieldError('device_id');
  const notesErr = fieldError('notes');

  return (
    <Card>
      <form className="task-form" onSubmit={handleSubmit} noValidate>
        {apiError?.message || unmatchedErrors.length > 0 ? (
          <div className="task-error-alert" role="alert">
            <AlertCircle
              size={20}
              strokeWidth={1.75}
              className="task-error-alert__icon"
            />
            <div className="task-error-alert__content">
              {apiError?.message ? (
                <p className="task-error-alert__title">{apiError.message}</p>
              ) : null}
              {unmatchedErrors.length > 0 ? (
                <ul className="task-error-alert__list">
                  {unmatchedErrors.map((msg, idx) => (
                    <li key={`${idx}-${msg}`}>{msg}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        <Input
          label={t.tasks.fields.title}
          placeholder={t.tasks.fields.titlePlaceholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          leadingIcon={<ClipboardCheck size={20} strokeWidth={1.75} />}
          error={fieldError('title')}
          disabled={saving}
          required
        />

        {/* Device Async Search Picker */}
        <div className="task-device-picker">
          {!pickingDevice && selectedDevice ? (
            <div className="ui-field">
              <span className="ui-field__label">{t.tasks.fields.device}</span>
              <div
                className={`task-device-selected ${deviceErr ? 'task-device-selected--error' : ''}`.trim()}
              >
                <div className="task-device-selected__info">
                  <span
                    className="task-device-selected__icon"
                    aria-hidden="true"
                  >
                    <Cpu size={20} strokeWidth={1.75} />
                  </span>
                  <div className="task-device-selected__meta">
                    <span className="task-device-selected__name">
                      {selectedDevice.name}
                    </span>
                    <span className="task-device-selected__serial">
                      {selectedDevice.serial_number}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="task-device-selected__change"
                  onClick={() => {
                    setSearchingDevices(true);
                    setPickingDevice(true);
                  }}
                  disabled={saving}
                >
                  {t.tasks.fields.changeDevice}
                </button>
              </div>
              {deviceErr ? (
                <span className="ui-field__error" role="alert">
                  {deviceErr}
                </span>
              ) : null}
            </div>
          ) : (
            <>
              <Input
                label={t.tasks.fields.device}
                type="search"
                placeholder={t.tasks.fields.deviceSearchPlaceholder}
                helperText={t.tasks.fields.selectDevicePrompt}
                value={deviceQuery}
                onChange={(e) => setDeviceQuery(e.target.value)}
                leadingIcon={<Search size={20} strokeWidth={1.75} />}
                error={deviceErr}
                disabled={saving}
              />

              <div
                className="task-device-results"
                role="listbox"
                aria-label={t.tasks.fields.device}
              >
                {searchingDevices ? (
                  <div className="task-device-empty">
                    <Spinner size="sm" label={t.dashboard.loading} />
                  </div>
                ) : deviceResults.length === 0 ? (
                  <div className="task-device-empty">
                    {t.tasks.fields.noDevicesFound}
                  </div>
                ) : (
                  deviceResults.map((dev) => (
                    <button
                      key={dev.id}
                      type="button"
                      role="option"
                      aria-selected={deviceId === dev.id}
                      className="task-device-option"
                      onClick={() => handleSelectDevice(dev)}
                      disabled={saving}
                    >
                      <span className="task-device-option__name">
                        {dev.name}
                      </span>
                      <span className="task-device-option__serial">
                        {dev.serial_number}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Assignee Select — Admins only; for engineers fixed to themselves and not rendered */}
        {isAdmin ? (
          <Select
            label={t.tasks.fields.assignee}
            value={assignedTo}
            onChange={(e) => setAssignedTo(e.target.value)}
            leadingIcon={<UserCheck size={20} strokeWidth={1.75} />}
            error={fieldError('assigned_to')}
            disabled={saving}
            required
          >
            <option value="">{t.tasks.fields.selectAssignee}</option>
            {assignees.map((person) => (
              <option key={person.id} value={String(person.id)}>
                {person.name} ({person.role_label})
              </option>
            ))}
          </Select>
        ) : null}

        <Select
          label={t.tasks.fields.type}
          value={type}
          onChange={(e) => setType(e.target.value as TaskType)}
          leadingIcon={<Layers size={20} strokeWidth={1.75} />}
          error={fieldError('type')}
          disabled={saving}
        >
          {TYPE_VALUES.map((tp) => (
            <option key={tp} value={tp}>
              {t.tasks.types[tp]}
            </option>
          ))}
        </Select>

        <Select
          label={t.tasks.fields.status}
          value={status}
          onChange={(e) => setStatus(e.target.value as TaskStatus)}
          leadingIcon={<Activity size={20} strokeWidth={1.75} />}
          error={fieldError('status')}
          disabled={saving}
        >
          {STATUS_VALUES.map((st) => (
            <option key={st} value={st}>
              {t.tasks.statuses[st]}
            </option>
          ))}
        </Select>

        <Input
          label={t.tasks.fields.scheduledAt}
          type="datetime-local"
          value={scheduledAt}
          onChange={(e) => setScheduledAt(e.target.value)}
          leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
          error={fieldError('scheduled_at')}
          dir="ltr"
          disabled={saving}
          required
        />

        <div className="ui-field">
          <label htmlFor={notesId} className="ui-field__label">
            {t.tasks.fields.notes}
          </label>
          <div
            className={`task-textarea-wrapper ${notesErr ? 'task-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="task-textarea__icon" aria-hidden="true">
              <FileText size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={notesId}
              className="task-textarea"
              placeholder={t.tasks.fields.notesPlaceholder}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              disabled={saving}
              aria-invalid={Boolean(notesErr) || undefined}
            />
          </div>
          {notesErr ? (
            <span className="ui-field__error" role="alert">
              {notesErr}
            </span>
          ) : null}
        </div>

        <div className="task-form__actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={saving}
          >
            {saving ? t.tasks.actions.saving : t.tasks.actions.save}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onCancel}
            disabled={saving}
          >
            {t.tasks.actions.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
