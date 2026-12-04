import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  CalendarPlus,
  ArrowLeft,
  ArrowRight,
  FileText,
  RefreshCw,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  Spinner,
  StatusBadge,
  ThemeToggle,
  WarrantyBadge,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { formatCoverage, useLocale, useRole } from '@servexa/shared';
import { useDevice } from '../hooks/useDevice';
import '../devices.css';

export function DeviceDetail() {
  const { id } = useParams<{ id: string }>();
  const deviceId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, t } = useLocale();

  const { device, loading, error, reload } = useDevice(deviceId);
  const { can } = useRole();

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  return (
    <div className="devices-screen">
      <header className="devices-topbar">
        <div className="devices-topbar__row">
          <div className="devices-topbar__title-group">
            <Button
              variant="ghost"
              onClick={() => navigate('/devices')}
              icon={<BackIcon size={16} strokeWidth={1.75} />}
            >
              {t.devices.actions.back}
            </Button>
          </div>
          <div className="devices-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="devices-topbar__row">
          <h1 className="devices-topbar__title">{t.devices.deviceDetails}</h1>
        </div>
      </header>

      <main className="devices-body">
        {loading ? (
          <Card className="devices-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : error || !device ? (
          <Card className="devices-empty" role="alert">
            <span className="devices-empty__icon devices-empty__icon--danger" aria-hidden="true">
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">
              {error ?? t.errors.deviceLoadFailed}
            </p>
            <Button
              variant="secondary"
              onClick={reload}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : (
          <Card>
            <div className="device-detail-header">
              <div className="device-detail-header__badges">
                <StatusBadge
                  status={device.status}
                  label={device.status_label}
                />
                <WarrantyBadge
                  warrantyEndsAt={device.warranty_ends_at}
                  warrantyDaysRemaining={device.warranty_days_remaining}
                  showAlways
                />
              </div>
              <h2 className="device-detail-header__name">{device.name}</h2>
            </div>

            <div className="device-detail-list">
              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.serialNumber}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {device.serial_number}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.customer}
                </span>
                <span className="device-detail-row__value">
                  {device.customer ? (
                    <span>
                      {device.customer.name} ({device.customer.city})
                    </span>
                  ) : (
                    t.devices.fields.notSpecified
                  )}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.activeContract}
                </span>
                <span className="device-detail-row__value">
                  {device.active_contract ? (
                    <Link
                      to={`/contracts/${device.active_contract.id}`}
                      className="device-detail-link"
                    >
                      <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        {device.active_contract.reference} ({formatCoverage(device.active_contract)})
                      </span>
                    </Link>
                  ) : (
                    t.devices.fields.noActiveContract
                  )}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.category}
                </span>
                <span className="device-detail-row__value">
                  {device.category_label}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.model}
                </span>
                <span className="device-detail-row__value">
                  {device.model || t.devices.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.manufacturer}
                </span>
                <span className="device-detail-row__value">
                  {device.manufacturer || t.devices.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.installedAt}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {device.installed_at || t.devices.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.devices.fields.warrantyEndsAt}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {device.warranty_ends_at || t.devices.fields.notSpecified}
                </span>
              </div>
            </div>

            {can('schedule_visits') ? (
              <div className="device-detail-actions">
                <div className="device-detail-actions__row">
                  <Button
                    variant="primary"
                    icon={<CalendarPlus size={16} strokeWidth={1.75} />}
                    onClick={() => navigate(`/devices/${device.id}/schedule`)}
                  >
                    {t.field.schedule.action}
                  </Button>
                </div>
              </div>
            ) : null}
          </Card>
        )}
      </main>

      <AppNav active="devices" />
    </div>
  );
}
