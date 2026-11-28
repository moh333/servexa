import { useState, type FormEvent } from 'react';
import {
  Activity,
  AlertCircle,
  Box,
  Building2,
  Calendar,
  Cpu,
  Factory,
  Hash,
  Layers,
} from 'lucide-react';
import { Button, Card, Input, Select } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { ParsedApiError } from '../../../shared/lib/client';
import type {
  CustomerOption,
  Device,
  DeviceCategory,
  DevicePayload,
  DeviceStatus,
} from '../types';
import '../devices.css';

const CATEGORY_VALUES: readonly DeviceCategory[] = [
  'ct_scan',
  'ultrasound',
  'xray',
  'mri',
  'other',
];

const STATUS_VALUES: readonly DeviceStatus[] = [
  'active',
  'under_maintenance',
  'retired',
];

const KNOWN_FORM_FIELDS = new Set([
  'customer_id',
  'name',
  'serial_number',
  'category',
  'status',
  'model',
  'manufacturer',
  'installed_at',
]);

export interface DeviceFormProps {
  initialDevice?: Device | null;
  customers: CustomerOption[];
  saving: boolean;
  apiError: ParsedApiError | null;
  onSubmit: (payload: DevicePayload) => Promise<void>;
  onCancel: () => void;
}

export function DeviceForm({
  initialDevice,
  customers,
  saving,
  apiError,
  onSubmit,
  onCancel,
}: DeviceFormProps) {
  const { t } = useLocale();

  const [customerId, setCustomerId] = useState<string>(() =>
    initialDevice?.customer_id
      ? String(initialDevice.customer_id)
      : customers[0]
        ? String(customers[0].id)
        : '',
  );
  const [name, setName] = useState<string>(() => initialDevice?.name ?? '');
  const [serialNumber, setSerialNumber] = useState<string>(
    () => initialDevice?.serial_number ?? '',
  );
  const [model, setModel] = useState<string>(() => initialDevice?.model ?? '');
  const [manufacturer, setManufacturer] = useState<string>(
    () => initialDevice?.manufacturer ?? '',
  );
  const [category, setCategory] = useState<DeviceCategory>(
    () => initialDevice?.category ?? 'ct_scan',
  );
  const [status, setStatus] = useState<DeviceStatus>(
    () => initialDevice?.status ?? 'active',
  );
  const [installedAt, setInstalledAt] = useState<string>(
    () => initialDevice?.installed_at ?? '',
  );

  const fieldError = (key: string): string | undefined => {
    const list = apiError?.errors?.[key];
    return Array.isArray(list) && list.length > 0 ? list.join(' ') : undefined;
  };

  const unmatchedErrors: string[] = [];
  if (apiError?.errors) {
    for (const [key, messages] of Object.entries(apiError.errors)) {
      if (!KNOWN_FORM_FIELDS.has(key) && Array.isArray(messages)) {
        for (const msg of messages) {
          if (msg) {
            unmatchedErrors.push(msg);
          }
        }
      }
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const resolvedCustomerId = customerId
      ? Number(customerId)
      : customers[0]?.id ?? 0;

    await onSubmit({
      customer_id: resolvedCustomerId,
      name: name.trim(),
      serial_number: serialNumber.trim(),
      model: model.trim() ? model.trim() : null,
      manufacturer: manufacturer.trim() ? manufacturer.trim() : null,
      category,
      status,
      installed_at: installedAt || null,
    });
  };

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
          label={t.devices.fields.customer}
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
          error={fieldError('customer_id')}
          disabled={saving}
          required
        >
          <option value="">{t.devices.fields.selectCustomer}</option>
          {customers.map((cust) => (
            <option key={cust.id} value={String(cust.id)}>
              {cust.name} ({cust.city})
            </option>
          ))}
        </Select>

        <Input
          label={t.devices.fields.name}
          placeholder={t.devices.fields.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          leadingIcon={<Cpu size={20} strokeWidth={1.75} />}
          error={fieldError('name')}
          disabled={saving}
          required
        />

        <Input
          label={t.devices.fields.serialNumber}
          placeholder={t.devices.fields.serialNumberPlaceholder}
          value={serialNumber}
          onChange={(e) => setSerialNumber(e.target.value)}
          leadingIcon={<Hash size={20} strokeWidth={1.75} />}
          error={fieldError('serial_number')}
          dir="ltr"
          disabled={saving}
          required
        />

        <Select
          label={t.devices.fields.category}
          value={category}
          onChange={(e) => setCategory(e.target.value as DeviceCategory)}
          leadingIcon={<Layers size={20} strokeWidth={1.75} />}
          error={fieldError('category')}
          disabled={saving}
        >
          {CATEGORY_VALUES.map((cat) => (
            <option key={cat} value={cat}>
              {t.devices.categories[cat]}
            </option>
          ))}
        </Select>

        <Select
          label={t.devices.fields.status}
          value={status}
          onChange={(e) => setStatus(e.target.value as DeviceStatus)}
          leadingIcon={<Activity size={20} strokeWidth={1.75} />}
          error={fieldError('status')}
          disabled={saving}
        >
          {STATUS_VALUES.map((st) => (
            <option key={st} value={st}>
              {t.devices.statuses[st]}
            </option>
          ))}
        </Select>

        <Input
          label={t.devices.fields.model}
          placeholder={t.devices.fields.modelPlaceholder}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          leadingIcon={<Box size={20} strokeWidth={1.75} />}
          error={fieldError('model')}
          disabled={saving}
        />

        <Input
          label={t.devices.fields.manufacturer}
          placeholder={t.devices.fields.manufacturerPlaceholder}
          value={manufacturer}
          onChange={(e) => setManufacturer(e.target.value)}
          leadingIcon={<Factory size={20} strokeWidth={1.75} />}
          error={fieldError('manufacturer')}
          disabled={saving}
        />

        <Input
          label={t.devices.fields.installedAt}
          type="date"
          value={installedAt}
          onChange={(e) => setInstalledAt(e.target.value)}
          leadingIcon={<Calendar size={20} strokeWidth={1.75} />}
          error={fieldError('installed_at')}
          dir="ltr"
          disabled={saving}
        />

        <div className="device-form__actions">
          <Button
            type="submit"
            variant="primary"
            fullWidth
            loading={saving}
          >
            {saving ? t.devices.actions.saving : t.devices.actions.save}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onCancel}
            disabled={saving}
          >
            {t.devices.actions.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
