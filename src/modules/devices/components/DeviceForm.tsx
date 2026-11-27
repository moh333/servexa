import { useId, useState, type FormEvent } from 'react';
import { AlertCircle } from 'lucide-react';
import { Button, Card, Input } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { ParsedApiError } from '../../../shared/lib/client';
import type {
  Device,
  DeviceCategory,
  DevicePayload,
  DeviceStatus,
  FacilityOption,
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

export interface DeviceFormProps {
  initialDevice?: Device | null;
  facilities: FacilityOption[];
  saving: boolean;
  apiError: ParsedApiError | null;
  onSubmit: (payload: DevicePayload) => Promise<void>;
  onCancel: () => void;
}

export function DeviceForm({
  initialDevice,
  facilities,
  saving,
  apiError,
  onSubmit,
  onCancel,
}: DeviceFormProps) {
  const { t } = useLocale();
  const baseId = useId();

  const [facilityId, setFacilityId] = useState<string>(() =>
    initialDevice?.facility_id
      ? String(initialDevice.facility_id)
      : facilities[0]
        ? String(facilities[0].id)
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
  const [warrantyEndsAt, setWarrantyEndsAt] = useState<string>(
    () => initialDevice?.warranty_ends_at ?? '',
  );

  const fieldError = (key: string): string | undefined => {
    const list = apiError?.errors?.[key];
    return Array.isArray(list) && list.length > 0 ? list[0] : undefined;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const resolvedFacilityId = facilityId
      ? Number(facilityId)
      : facilities[0]?.id ?? 0;

    await onSubmit({
      facility_id: resolvedFacilityId,
      name: name.trim(),
      serial_number: serialNumber.trim(),
      model: model.trim() ? model.trim() : null,
      manufacturer: manufacturer.trim() ? manufacturer.trim() : null,
      category,
      status,
      installed_at: installedAt || null,
      warranty_ends_at: warrantyEndsAt || null,
    });
  };

  const facilitySelectId = `${baseId}-facility`;
  const categorySelectId = `${baseId}-category`;
  const statusSelectId = `${baseId}-status`;

  const facilityErr = fieldError('facility_id');
  const categoryErr = fieldError('category');
  const statusErr = fieldError('status');

  return (
    <Card>
      <form className="device-form" onSubmit={handleSubmit} noValidate>
        {apiError?.message ? (
          <div className="device-error-alert" role="alert">
            <AlertCircle
              size={18}
              style={{ flexShrink: 0, marginBlockStart: 2 }}
            />
            <span>{apiError.message}</span>
          </div>
        ) : null}

        <div className="ui-field">
          <label htmlFor={facilitySelectId} className="ui-field__label">
            {t.devices.fields.facility}
          </label>
          <select
            id={facilitySelectId}
            className={`device-form-select ${facilityErr ? 'device-form-select--error' : ''}`.trim()}
            value={facilityId}
            onChange={(e) => setFacilityId(e.target.value)}
            disabled={saving}
            aria-invalid={Boolean(facilityErr) || undefined}
          >
            <option value="">{t.devices.fields.selectFacility}</option>
            {facilities.map((fac) => (
              <option key={fac.id} value={String(fac.id)}>
                {fac.name} ({fac.city})
              </option>
            ))}
          </select>
          {facilityErr ? (
            <span className="ui-field__error" role="alert">
              {facilityErr}
            </span>
          ) : null}
        </div>

        <Input
          label={t.devices.fields.name}
          placeholder={t.devices.fields.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={fieldError('name')}
          disabled={saving}
          required
        />

        <Input
          label={t.devices.fields.serialNumber}
          placeholder={t.devices.fields.serialNumberPlaceholder}
          value={serialNumber}
          onChange={(e) => setSerialNumber(e.target.value)}
          error={fieldError('serial_number')}
          dir="ltr"
          disabled={saving}
          required
        />

        <div className="ui-field">
          <label htmlFor={categorySelectId} className="ui-field__label">
            {t.devices.fields.category}
          </label>
          <select
            id={categorySelectId}
            className={`device-form-select ${categoryErr ? 'device-form-select--error' : ''}`.trim()}
            value={category}
            onChange={(e) => setCategory(e.target.value as DeviceCategory)}
            disabled={saving}
            aria-invalid={Boolean(categoryErr) || undefined}
          >
            {CATEGORY_VALUES.map((cat) => (
              <option key={cat} value={cat}>
                {t.devices.categories[cat]}
              </option>
            ))}
          </select>
          {categoryErr ? (
            <span className="ui-field__error" role="alert">
              {categoryErr}
            </span>
          ) : null}
        </div>

        <div className="ui-field">
          <label htmlFor={statusSelectId} className="ui-field__label">
            {t.devices.fields.status}
          </label>
          <select
            id={statusSelectId}
            className={`device-form-select ${statusErr ? 'device-form-select--error' : ''}`.trim()}
            value={status}
            onChange={(e) => setStatus(e.target.value as DeviceStatus)}
            disabled={saving}
            aria-invalid={Boolean(statusErr) || undefined}
          >
            {STATUS_VALUES.map((st) => (
              <option key={st} value={st}>
                {t.devices.statuses[st]}
              </option>
            ))}
          </select>
          {statusErr ? (
            <span className="ui-field__error" role="alert">
              {statusErr}
            </span>
          ) : null}
        </div>

        <Input
          label={t.devices.fields.model}
          placeholder={t.devices.fields.modelPlaceholder}
          value={model}
          onChange={(e) => setModel(e.target.value)}
          error={fieldError('model')}
          disabled={saving}
        />

        <Input
          label={t.devices.fields.manufacturer}
          placeholder={t.devices.fields.manufacturerPlaceholder}
          value={manufacturer}
          onChange={(e) => setManufacturer(e.target.value)}
          error={fieldError('manufacturer')}
          disabled={saving}
        />

        <Input
          label={t.devices.fields.installedAt}
          type="date"
          value={installedAt}
          onChange={(e) => setInstalledAt(e.target.value)}
          error={fieldError('installed_at')}
          dir="ltr"
          disabled={saving}
        />

        <Input
          label={t.devices.fields.warrantyEndsAt}
          type="date"
          value={warrantyEndsAt}
          onChange={(e) => setWarrantyEndsAt(e.target.value)}
          error={fieldError('warranty_ends_at')}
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
