import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Building2,
  Globe,
  Hash,
  MapPin,
  Navigation,
  Phone,
} from 'lucide-react';
import { Button, Card, Input } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { ParsedApiError } from '../../../shared/lib/client';
import type { Customer, CustomerPayload } from '../types';
import '../../devices/devices.css';

const KNOWN_FORM_FIELDS = new Set([
  'code',
  'name',
  'city',
  'governorate',
  'address',
  'phone',
]);

export interface CustomerFormProps {
  initialCustomer?: Customer | null;
  saving: boolean;
  apiError: ParsedApiError | null;
  onSubmit: (payload: CustomerPayload) => Promise<void>;
  onCancel: () => void;
}

export function CustomerForm({
  initialCustomer,
  saving,
  apiError,
  onSubmit,
  onCancel,
}: CustomerFormProps) {
  const { t } = useLocale();

  const [code, setCode] = useState<string>(() => initialCustomer?.code ?? '');
  const [name, setName] = useState<string>(() => initialCustomer?.name ?? '');
  const [city, setCity] = useState<string>(() => initialCustomer?.city ?? '');
  const [governorate, setGovernorate] = useState<string>(
    () => initialCustomer?.governorate ?? '',
  );
  const [address, setAddress] = useState<string>(
    () => initialCustomer?.address ?? '',
  );
  const [phone, setPhone] = useState<string>(
    () => initialCustomer?.phone ?? '',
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

    await onSubmit({
      code: code.trim() ? code.trim() : null,
      name: name.trim(),
      city: city.trim(),
      governorate: governorate.trim() ? governorate.trim() : null,
      address: address.trim() ? address.trim() : null,
      phone: phone.trim() ? phone.trim() : null,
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

        <Input
          label={t.customers.fields.name}
          placeholder={t.customers.fields.namePlaceholder}
          value={name}
          onChange={(e) => setName(e.target.value)}
          leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
          error={fieldError('name')}
          disabled={saving}
          required
        />

        <Input
          label={t.customers.fields.code}
          placeholder={t.customers.fields.codePlaceholder}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          leadingIcon={<Hash size={20} strokeWidth={1.75} />}
          error={fieldError('code')}
          dir="ltr"
          disabled={saving}
        />

        <Input
          label={t.customers.fields.city}
          placeholder={t.customers.fields.cityPlaceholder}
          value={city}
          onChange={(e) => setCity(e.target.value)}
          leadingIcon={<MapPin size={20} strokeWidth={1.75} />}
          error={fieldError('city')}
          disabled={saving}
          required
        />

        <Input
          label={t.customers.fields.governorate}
          placeholder={t.customers.fields.governoratePlaceholder}
          value={governorate}
          onChange={(e) => setGovernorate(e.target.value)}
          leadingIcon={<Globe size={20} strokeWidth={1.75} />}
          error={fieldError('governorate')}
          disabled={saving}
        />

        <Input
          label={t.customers.fields.address}
          placeholder={t.customers.fields.addressPlaceholder}
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          leadingIcon={<Navigation size={20} strokeWidth={1.75} />}
          error={fieldError('address')}
          disabled={saving}
        />

        <Input
          label={t.customers.fields.phone}
          placeholder={t.customers.fields.phonePlaceholder}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          leadingIcon={<Phone size={20} strokeWidth={1.75} />}
          error={fieldError('phone')}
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
            {saving ? t.customers.actions.saving : t.customers.actions.save}
          </Button>
          <Button
            type="button"
            variant="secondary"
            fullWidth
            onClick={onCancel}
            disabled={saving}
          >
            {t.customers.actions.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
