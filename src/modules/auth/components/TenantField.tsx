import { Building2 } from 'lucide-react';
import { Input } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import '../auth.css';

export interface TenantFieldProps {
  storedTenant: string | null;
  editing: boolean;
  value: string;
  error?: string;
  disabled?: boolean;
  onChange: (value: string) => void;
  onClearStoredTenant: () => void;
}

export function TenantField({
  storedTenant,
  editing,
  value,
  error,
  disabled,
  onChange,
  onClearStoredTenant,
}: TenantFieldProps) {
  const { t } = useLocale();
  const showStoredChip = Boolean(storedTenant) && !editing;

  if (showStoredChip) {
    return (
      <div className="login-tenant-chip">
        <div className="login-tenant-chip__info">
          <span className="login-tenant-chip__icon" aria-hidden="true">
            <Building2 size={20} strokeWidth={1.75} />
          </span>
          <span>{t.auth.currentTenantLabel}</span>
          <span className="login-tenant-chip__code">{storedTenant}</span>
        </div>
        <button
          type="button"
          className="login-tenant-chip__change"
          onClick={onClearStoredTenant}
          disabled={disabled}
        >
          {t.auth.changeTenant}
        </button>
      </div>
    );
  }

  return (
    <Input
      label={t.auth.tenantCodeLabel}
      placeholder={t.auth.tenantCodePlaceholder}
      helperText={t.auth.tenantCodeHelper}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      leadingIcon={<Building2 size={20} strokeWidth={1.75} />}
      error={error}
      autoComplete="organization"
      dir="ltr"
      disabled={disabled}
    />
  );
}
