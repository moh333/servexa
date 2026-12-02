import { useEffect, useId, useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  Building2,
  Calendar,
  Check,
  DollarSign,
  FileText,
  Hash,
  Search,
  ShieldCheck,
} from 'lucide-react';
import {
  Button,
  COVERAGE_TYPES,
  Card,
  Input,
  Select,
  Spinner,
  type CoverageType,
} from '@servexa/shared';
import { useLocale } from '@servexa/shared';
import type { ParsedApiError } from '@servexa/shared';
import { useDebounce } from '@servexa/shared';
import type { CustomerOption } from '../../devices/types';
import { searchContractDevices } from '../api/contracts.api';
import type {
  Contract,
  ContractDeviceSummary,
  ContractPayload,
  ContractStatus,
} from '../types';
import '../contracts.css';
import '../../devices/devices.css';

const STATUS_VALUES: readonly ContractStatus[] = [
  'active',
  'expired',
  'cancelled',
];

const KNOWN_FORM_FIELDS = new Set([
  'customer_id',
  'reference',
  'coverage_type',
  'certificate_number',
  'starts_at',
  'ends_at',
  'value',
  'coverage_notes',
  'status',
  'device_ids',
]);

export interface ContractFormProps {
  initialContract?: Contract | null;
  customers: CustomerOption[];
  saving: boolean;
  apiError: ParsedApiError | null;
  onSubmit: (payload: ContractPayload) => Promise<void>;
  onCancel: () => void;
}

export function ContractForm({
  initialContract,
  customers,
  saving,
  apiError,
  onSubmit,
  onCancel,
}: ContractFormProps) {
  const { t } = useLocale();
  const notesId = useId();

  const [customerId, setCustomerId] = useState<string>(() =>
    initialContract?.customer_id
      ? String(initialContract.customer_id)
      : customers[0]
        ? String(customers[0].id)
        : '',
  );
  const [reference, setReference] = useState<string>(
    () => initialContract?.reference ?? '',
  );
  const [coverageType, setCoverageType] = useState<CoverageType | ''>(
    () => initialContract?.coverage_type ?? '',
  );
  const [certificateNumber, setCertificateNumber] = useState<string>(
    () => initialContract?.certificate_number ?? '',
  );

  const handleCoverageTypeChange = (nextType: CoverageType | '') => {
    setCoverageType(nextType);
    // The API rejects a certificate number on any other coverage type
    if (nextType !== 'certificate') {
      setCertificateNumber('');
    }
  };
  const [startsAt, setStartsAt] = useState<string>(
    () => initialContract?.starts_at ?? '',
  );
  const [endsAt, setEndsAt] = useState<string>(
    () => initialContract?.ends_at ?? '',
  );
  const [value, setValue] = useState<string>(() =>
    initialContract?.value !== null && initialContract?.value !== undefined
      ? String(initialContract.value)
      : '',
  );
  const [coverageNotes, setCoverageNotes] = useState<string>(
    () => initialContract?.coverage_notes ?? '',
  );
  const [status, setStatus] = useState<ContractStatus>(
    () => initialContract?.status ?? 'active',
  );
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<number[]>(
    () => initialContract?.device_ids ?? [],
  );

  const [deviceQuery, setDeviceQuery] = useState<string>('');
  const [deviceResults, setDeviceResults] = useState<ContractDeviceSummary[]>(
    [],
  );
  const [searchingDevices, setSearchingDevices] = useState<boolean>(true);
  const debouncedDeviceQuery = useDebounce(deviceQuery, 300);

  useEffect(() => {
    let active = true;

    searchContractDevices(debouncedDeviceQuery, customerId)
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
  }, [debouncedDeviceQuery, customerId]);

  const fieldError = (key: string): string | undefined => {
    const list = apiError?.errors?.[key];
    if (Array.isArray(list) && list.length > 0) {
      return list.join(' ');
    }
    if (key === 'device_ids' && apiError?.errors) {
      const wildcardErrors: string[] = [];
      for (const [errKey, messages] of Object.entries(apiError.errors)) {
        if (errKey.startsWith('device_ids.') && Array.isArray(messages)) {
          wildcardErrors.push(...messages);
        }
      }
      if (wildcardErrors.length > 0) {
        return wildcardErrors.join(' ');
      }
    }
    return undefined;
  };

  const unmatchedErrors: string[] = [];
  if (apiError?.errors) {
    for (const [key, messages] of Object.entries(apiError.errors)) {
      if (
        !KNOWN_FORM_FIELDS.has(key) &&
        !key.startsWith('device_ids.') &&
        Array.isArray(messages)
      ) {
        for (const msg of messages) {
          if (msg) {
            unmatchedErrors.push(msg);
          }
        }
      }
    }
  }

  const toggleDeviceId = (id: number) => {
    setSelectedDeviceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const resolvedCustomerId = customerId
      ? Number(customerId)
      : customers[0]?.id ?? 0;

    await onSubmit({
      customer_id: resolvedCustomerId,
      reference: reference.trim(),
      coverage_type: coverageType as CoverageType,
      certificate_number:
        coverageType === 'certificate' ? certificateNumber.trim() : null,
      starts_at: startsAt,
      ends_at: endsAt,
      value: value.trim() ? Number(value.trim()) : null,
      coverage_notes: coverageNotes.trim() ? coverageNotes.trim() : null,
      status,
      device_ids: selectedDeviceIds,
    });
  };

  const deviceIdsErr = fieldError('device_ids');
  const notesErr = fieldError('coverage_notes');

  return (
    <Card>
      <form className="device-form" onSubmit={handleSubmit} noValidate>
        {apiError?.message || unmatchedErrors.length > 0 ? (
          <div className="device-error-alert" role="alert">
            <AlertCircle
              size={20}
              strokeWidth={1.75}
              className="device-error-alert__icon"
            />
            <div className="device-error-alert__content">
              {apiError?.message ? (
                <p className="device-error-alert__title">{apiError.message}</p>
              ) : null}
              {unmatchedErrors.length > 0 ? (
                <ul className="device-error-alert__list">
                  {unmatchedErrors.map((msg, idx) => (
                    <li key={`${idx}-${msg}`}>{msg}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        <Select
          label={t.contracts.fields.customer}
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
          error={fieldError('customer_id')}
          disabled={saving}
          required
        >
          <option value="">{t.contracts.fields.selectCustomer}</option>
          {customers.map((cust) => (
            <option key={cust.id} value={String(cust.id)}>
              {cust.name} ({cust.city})
            </option>
          ))}
        </Select>

        <Input
          label={t.contracts.fields.reference}
          placeholder={t.contracts.fields.referencePlaceholder}
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          leadingIcon={<Hash size={20} strokeWidth={1.75} />}
          error={fieldError('reference')}
          dir="ltr"
          disabled={saving}
          required
        />

        <Select
          label={t.contracts.fields.coverageType}
          value={coverageType}
          onChange={(e) =>
            handleCoverageTypeChange(e.target.value as CoverageType | '')
          }
          leadingIcon={<ShieldCheck size={20} strokeWidth={1.75} />}
          error={fieldError('coverage_type')}
          disabled={saving}
          required
        >
          <option value="">{t.contracts.fields.selectCoverageType}</option>
          {COVERAGE_TYPES.map((type) => (
            <option key={type} value={type}>
              {t.contracts.coverageTypes[type]}
            </option>
          ))}
        </Select>

        {coverageType === 'certificate' ? (
          <Input
            label={t.contracts.fields.certificateNumber}
            placeholder={t.contracts.fields.certificateNumberPlaceholder}
            value={certificateNumber}
            onChange={(e) => setCertificateNumber(e.target.value)}
            leadingIcon={<FileText size={20} strokeWidth={1.75} />}
            error={fieldError('certificate_number')}
            dir="ltr"
            disabled={saving}
            required
          />
        ) : null}

        <Input
          label={t.contracts.fields.startsAt}
          type="date"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
          error={fieldError('starts_at')}
          dir="ltr"
          disabled={saving}
          required
        />

        <Input
          label={t.contracts.fields.endsAt}
          type="date"
          value={endsAt}
          onChange={(e) => setEndsAt(e.target.value)}
          leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
          error={fieldError('ends_at')}
          dir="ltr"
          disabled={saving}
          required
        />

        <Input
          label={t.contracts.fields.value}
          type="number"
          placeholder={t.contracts.fields.valuePlaceholder}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          leadingIcon={<DollarSign size={20} strokeWidth={1.75} />}
          error={fieldError('value')}
          dir="ltr"
          disabled={saving}
        />

        <Select
          label={t.contracts.fields.status}
          value={status}
          onChange={(e) => setStatus(e.target.value as ContractStatus)}
          leadingIcon={<Activity size={20} strokeWidth={1.75} />}
          error={fieldError('status')}
          disabled={saving}
        >
          {STATUS_VALUES.map((st) => (
            <option key={st} value={st}>
              {t.contracts.statuses[st]}
            </option>
          ))}
        </Select>

        <div className="ui-field">
          <label htmlFor={notesId} className="ui-field__label">
            {t.contracts.fields.coverageNotes}
          </label>
          <div
            className={`contract-textarea-wrapper ${notesErr ? 'contract-textarea-wrapper--error' : ''}`.trim()}
          >
            <span className="contract-textarea__icon" aria-hidden="true">
              <FileText size={20} strokeWidth={1.75} />
            </span>
            <textarea
              id={notesId}
              className="contract-textarea"
              placeholder={t.contracts.fields.coverageNotesPlaceholder}
              value={coverageNotes}
              onChange={(e) => setCoverageNotes(e.target.value)}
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

        {/* Device Multi-Select */}
        <div className="ui-field">
          <Input
            label={t.contracts.fields.devices}
            type="search"
            placeholder={t.contracts.fields.deviceSearchPlaceholder}
            value={deviceQuery}
            onChange={(e) => setDeviceQuery(e.target.value)}
            leadingIcon={<Search size={20} strokeWidth={1.75} />}
            error={deviceIdsErr}
            disabled={saving}
          />

          <div
            className={`contract-device-multiselect ${deviceIdsErr ? 'contract-device-multiselect--error' : ''}`.trim()}
            role="group"
            aria-label={t.contracts.fields.devices}
          >
            {searchingDevices ? (
              <div className="contract-device-empty">
                <Spinner size="sm" label={t.dashboard.loading} />
              </div>
            ) : deviceResults.length === 0 ? (
              <div className="contract-device-empty">
                {t.contracts.fields.noDevicesFound}
              </div>
            ) : (
              deviceResults.map((dev) => {
                const isSelected = selectedDeviceIds.includes(dev.id);
                return (
                  <button
                    key={dev.id}
                    type="button"
                    aria-pressed={isSelected}
                    className={`contract-device-option ${isSelected ? 'contract-device-option--selected' : ''}`.trim()}
                    onClick={() => toggleDeviceId(dev.id)}
                    disabled={saving}
                  >
                    <div className="contract-device-option__info">
                      <span className="contract-device-option__name">
                        {dev.name}
                      </span>
                      <span className="contract-device-option__serial">
                        {dev.serial_number}
                      </span>
                    </div>
                    <span
                      className={`contract-device-option__check ${isSelected ? 'contract-device-option__check--active' : ''}`.trim()}
                      aria-hidden="true"
                    >
                      {isSelected ? <Check size={16} strokeWidth={2} /> : null}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <div className="device-form__actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={saving}
          >
            {saving ? t.contracts.actions.saving : t.contracts.actions.save}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onCancel}
            disabled={saving}
          >
            {t.contracts.actions.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
