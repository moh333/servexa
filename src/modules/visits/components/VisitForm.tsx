import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  Calendar,
  ClipboardCheck,
  Cpu,
  FileText,
  Layers,
  Package,
  PenTool,
  Search,
  UserCheck,
  Wrench,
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
import { searchVisitDevices } from '../api/visits.api';
import type {
  Visit,
  VisitDeviceSummary,
  VisitEngineerSummary,
  VisitPayload,
  VisitStatus,
  VisitType,
} from '../types';
import '../visits.css';

const TYPE_VALUES: readonly VisitType[] = [
  'preventive',
  'corrective',
  'installation',
  'warranty_followup',
];

const STATUS_VALUES: readonly VisitStatus[] = [
  'scheduled',
  'in_progress',
  'completed',
  'skipped',
];

const KNOWN_VISIT_FIELDS = new Set([
  'device_id',
  'engineer_id',
  'type',
  'title',
  'scheduled_at',
  'status',
  'findings',
  'actions_taken',
  'parts_used',
  'customer_signature',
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

export interface VisitFormProps {
  initialVisit?: Visit | null;
  engineers: VisitEngineerSummary[];
  saving: boolean;
  apiError: ParsedApiError | null;
  onSubmit: (payload: VisitPayload) => Promise<void>;
  onCancel: () => void;
}

export function VisitForm({
  initialVisit,
  engineers,
  saving,
  apiError,
  onSubmit,
  onCancel,
}: VisitFormProps) {
  const { t } = useLocale();
  const { user } = useAuthContext();
  const { isAdmin } = useRole();
  const findingsId = useId();
  const actionsTakenId = useId();
  const partsUsedId = useId();
  const notesId = useId();

  const [selectedDevice, setSelectedDevice] =
    useState<VisitDeviceSummary | null>(() => initialVisit?.device ?? null);
  const [deviceId, setDeviceId] = useState<number>(
    () => initialVisit?.device_id ?? 0,
  );
  const [pickingDevice, setPickingDevice] = useState<boolean>(
    () => !initialVisit?.device_id,
  );
  const [deviceQuery, setDeviceQuery] = useState<string>('');
  const [deviceResults, setDeviceResults] = useState<VisitDeviceSummary[]>([]);
  const [searchingDevices, setSearchingDevices] = useState<boolean>(
    () => !initialVisit?.device_id,
  );

  const debouncedDeviceQuery = useDebounce(deviceQuery, 300);

  const [engineerId, setEngineerId] = useState<string>(() => {
    if (initialVisit?.engineer_id) {
      return String(initialVisit.engineer_id);
    }
    if (user?.id) {
      return String(user.id);
    }
    return engineers[0] ? String(engineers[0].id) : '';
  });

  const [title, setTitle] = useState<string>(() => initialVisit?.title ?? '');
  const [type, setType] = useState<VisitType>(
    () => initialVisit?.type ?? 'preventive',
  );
  const [status, setStatus] = useState<VisitStatus>(
    () => initialVisit?.status ?? 'scheduled',
  );
  const [scheduledAt, setScheduledAt] = useState<string>(() =>
    toLocalDateTimeInputValue(initialVisit?.scheduled_at),
  );
  const [findings, setFindings] = useState<string>(
    () => initialVisit?.findings ?? '',
  );
  const [actionsTaken, setActionsTaken] = useState<string>(
    () => initialVisit?.actions_taken ?? '',
  );
  const [partsUsed, setPartsUsed] = useState<string>(
    () => initialVisit?.parts_used ?? '',
  );
  const [customerSignature, setCustomerSignature] = useState<string>(
    () => initialVisit?.customer_signature ?? '',
  );
  const [notes, setNotes] = useState<string>(() => initialVisit?.notes ?? '');

  useEffect(() => {
    if (!pickingDevice) {
      return;
    }

    let active = true;

    searchVisitDevices(debouncedDeviceQuery)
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
      if (!KNOWN_VISIT_FIELDS.has(key) && Array.isArray(messages)) {
        for (const msg of messages) {
          if (msg) {
            unmatchedErrors.push(msg);
          }
        }
      }
    }
  }

  const handleSelectDevice = (device: VisitDeviceSummary) => {
    setSelectedDevice(device);
    setDeviceId(device.id);
    setPickingDevice(false);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const resolvedEngineerId = isAdmin
      ? Number(engineerId || user?.id || 0)
      : (user?.id ?? 0);

    await onSubmit({
      device_id: deviceId,
      engineer_id: resolvedEngineerId,
      type,
      title: title.trim() ? title.trim() : null,
      scheduled_at: scheduledAt,
      status,
      findings: findings.trim() ? findings.trim() : null,
      actions_taken: actionsTaken.trim() ? actionsTaken.trim() : null,
      parts_used: partsUsed.trim() ? partsUsed.trim() : null,
      customer_signature: customerSignature.trim()
        ? customerSignature.trim()
        : null,
      notes: notes.trim() ? notes.trim() : null,
    });
  };

  const deviceErr = fieldError('device_id');
  const findingsErr = fieldError('findings');
  const actionsTakenErr = fieldError('actions_taken');
  const partsUsedErr = fieldError('parts_used');
  const notesErr = fieldError('notes');

  return (
    <Card>
      <form className="visit-form" onSubmit={handleSubmit} noValidate>
        {apiError?.message || unmatchedErrors.length > 0 ? (
          <div className="visit-error-alert" role="alert">
            <AlertCircle
              size={20}
              strokeWidth={1.75}
              className="visit-error-alert__icon"
            />
            <div className="visit-error-alert__content">
              {apiError?.message ? (
                <p className="visit-error-alert__title">{apiError.message}</p>
              ) : null}
              {unmatchedErrors.length > 0 ? (
                <ul className="visit-error-alert__list">
                  {unmatchedErrors.map((msg, idx) => (
                    <li key={`${idx}-${msg}`}>{msg}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        <Input
          label={t.visits.fields.title}
          placeholder={t.visits.fields.titlePlaceholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          leadingIcon={<ClipboardCheck size={20} strokeWidth={1.75} />}
          error={fieldError('title')}
          disabled={saving}
        />

        {/* Device Async Search Picker */}
        <div className="visit-device-picker">
          {!pickingDevice && selectedDevice ? (
            <div className="ui-field">
              <span className="ui-field__label">{t.visits.fields.device}</span>
              <div
                className={`visit-device-selected ${deviceErr ? 'visit-device-selected--error' : ''}`.trim()}
              >
                <div className="visit-device-selected__info">
                  <span
                    className="visit-device-selected__icon"
                    aria-hidden="true"
                  >
                    <Cpu size={20} strokeWidth={1.75} />
                  </span>
                  <div className="visit-device-selected__meta">
                    <span className="visit-device-selected__name">
                      {selectedDevice.name}
                    </span>
                    <span className="visit-device-selected__serial">
                      {selectedDevice.serial_number}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  className="visit-device-selected__change"
                  onClick={() => {
                    setSearchingDevices(true);
                    setPickingDevice(true);
                  }}
                  disabled={saving}
                >
                  {t.visits.fields.changeDevice}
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
                label={t.visits.fields.device}
                type="search"
                placeholder={t.visits.fields.deviceSearchPlaceholder}
                helperText={t.visits.fields.selectDevicePrompt}
                value={deviceQuery}
                onChange={(e) => setDeviceQuery(e.target.value)}
                leadingIcon={<Search size={20} strokeWidth={1.75} />}
                error={deviceErr}
                disabled={saving}
              />

              <div
                className="visit-device-results"
                role="listbox"
                aria-label={t.visits.fields.device}
              >
                {searchingDevices ? (
                  <div className="visit-device-empty">
                    <Spinner size="sm" label={t.dashboard.loading} />
                  </div>
                ) : deviceResults.length === 0 ? (
                  <div className="visit-device-empty">
                    {t.visits.fields.noDevicesFound}
                  </div>
                ) : (
                  deviceResults.map((dev) => (
                    <button
                      key={dev.id}
                      type="button"
                      role="option"
                      aria-selected={deviceId === dev.id}
                      className="visit-device-option"
                      onClick={() => handleSelectDevice(dev)}
                      disabled={saving}
                    >
                      <span className="visit-device-option__name">
                        {dev.name}
                      </span>
                      <span className="visit-device-option__serial">
                        {dev.serial_number}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          )}
        </div>

        {/* Engineer Select — Admins only; for engineers fixed to themselves */}
        {isAdmin ? (
          <Select
            label={t.visits.fields.engineer}
            value={engineerId}
            onChange={(e) => setEngineerId(e.target.value)}
            leadingIcon={<UserCheck size={20} strokeWidth={1.75} />}
            error={fieldError('engineer_id')}
            disabled={saving}
            required
          >
            <option value="">{t.visits.fields.selectEngineer}</option>
            {engineers.map((person) => (
              <option key={person.id} value={String(person.id)}>
                {person.name} ({person.role_label})
              </option>
            ))}
          </Select>
        ) : null}

        <Select
          label={t.visits.fields.type}
          value={type}
          onChange={(e) => setType(e.target.value as VisitType)}
          leadingIcon={<Layers size={20} strokeWidth={1.75} />}
          error={fieldError('type')}
          disabled={saving}
        >
          {TYPE_VALUES.map((tp) => (
            <option key={tp} value={tp}>
              {t.visits.types[tp]}
            </option>
          ))}
        </Select>

        <Select
          label={t.visits.fields.status}
          value={status}
          onChange={(e) => setStatus(e.target.value as VisitStatus)}
          leadingIcon={<Activity size={20} strokeWidth={1.75} />}
          error={fieldError('status')}
          disabled={saving}
        >
          {STATUS_VALUES.map((st) => (
            <option key={st} value={st}>
              {t.visits.statuses[st]}
            </option>
          ))}
        </Select>

        <Input
          label={t.visits.fields.scheduledAt}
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
          <label htmlFor={findingsId} className="ui-field__label">
            {t.visits.fields.findings}
          </label>
          <div
            className={`visit-textarea-wrapper ${findingsErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <ClipboardCheck size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={findingsId}
              className="visit-textarea"
              placeholder={t.visits.fields.findingsPlaceholder}
              value={findings}
              onChange={(e) => setFindings(e.target.value)}
              disabled={saving}
              aria-invalid={Boolean(findingsErr) || undefined}
            />
          </div>
          {findingsErr ? (
            <span className="ui-field__error" role="alert">
              {findingsErr}
            </span>
          ) : null}
        </div>

        <div className="ui-field">
          <label htmlFor={actionsTakenId} className="ui-field__label">
            {t.visits.fields.actionsTaken}
          </label>
          <div
            className={`visit-textarea-wrapper ${actionsTakenErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <Wrench size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={actionsTakenId}
              className="visit-textarea"
              placeholder={t.visits.fields.actionsTakenPlaceholder}
              value={actionsTaken}
              onChange={(e) => setActionsTaken(e.target.value)}
              disabled={saving}
              aria-invalid={Boolean(actionsTakenErr) || undefined}
            />
          </div>
          {actionsTakenErr ? (
            <span className="ui-field__error" role="alert">
              {actionsTakenErr}
            </span>
          ) : null}
        </div>

        <div className="ui-field">
          <label htmlFor={partsUsedId} className="ui-field__label">
            {t.visits.fields.partsUsed}
          </label>
          <div
            className={`visit-textarea-wrapper ${partsUsedErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <Package size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={partsUsedId}
              className="visit-textarea"
              placeholder={t.visits.fields.partsUsedPlaceholder}
              value={partsUsed}
              onChange={(e) => setPartsUsed(e.target.value)}
              disabled={saving}
              aria-invalid={Boolean(partsUsedErr) || undefined}
            />
          </div>
          {partsUsedErr ? (
            <span className="ui-field__error" role="alert">
              {partsUsedErr}
            </span>
          ) : null}
        </div>

        <Input
          label={t.visits.fields.customerSignature}
          placeholder={t.visits.fields.customerSignaturePlaceholder}
          value={customerSignature}
          onChange={(e) => setCustomerSignature(e.target.value)}
          leadingIcon={<PenTool size={20} strokeWidth={1.75} />}
          error={fieldError('customer_signature')}
          disabled={saving}
        />

        <div className="ui-field">
          <label htmlFor={notesId} className="ui-field__label">
            {t.visits.fields.notes}
          </label>
          <div
            className={`visit-textarea-wrapper ${notesErr ? 'visit-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="visit-textarea__icon" aria-hidden="true">
              <FileText size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={notesId}
              className="visit-textarea"
              placeholder={t.visits.fields.notesPlaceholder}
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

        <div className="visit-form__actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={saving}
          >
            {saving ? t.visits.actions.saving : t.visits.actions.save}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onCancel}
            disabled={saving}
          >
            {t.visits.actions.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
