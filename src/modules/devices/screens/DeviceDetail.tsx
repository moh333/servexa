import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Cpu,
  Edit3,
  FileText,
  Home,
  MoreHorizontal,
  RefreshCw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  Card,
  LanguageToggle,
  Spinner,
  StatusBadge,
  ThemeToggle,
  WarrantyBadge,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useDevice } from '../hooks/useDevice';
import { useDeviceMutations } from '../hooks/useDeviceMutations';
import '../devices.css';

export function DeviceDetail() {
  const { id } = useParams<{ id: string }>();
  const deviceId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, t } = useLocale();

  const { device, loading, error, reload } = useDevice(deviceId);
  const { deleting, mutationError, remove } = useDeviceMutations();
  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleConfirmDelete = async () => {
    if (!device) {
      return;
    }
    try {
      await remove(device.id);
      navigate('/devices', { replace: true });
    } catch {
      // mutationError is captured by useDeviceMutations
    }
  };

  const navItems: BottomNavProps['items'] = [
    {
      key: 'home',
      label: t.nav.home,
      icon: <Home size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/'),
    },
    {
      key: 'visits',
      label: t.nav.visits,
      icon: <ClipboardCheck size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/visits'),
    },
    {
      key: 'devices',
      label: t.nav.devices,
      icon: <Cpu size={24} strokeWidth={1.75} />,
      active: true,
      onSelect: () => navigate('/devices'),
    },
    {
      key: 'warranties',
      label: t.nav.warranties,
      icon: <ShieldAlert size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/warranties'),
    },
    {
      key: 'more',
      label: t.nav.more,
      icon: <MoreHorizontal size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/more'),
    },
  ];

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
                    <Link
                      to={`/customers/${device.customer.id}`}
                      className="device-detail-link"
                    >
                      <span>
                        {device.customer.name} ({device.customer.city})
                      </span>
                    </Link>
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
                        {device.active_contract.reference} ({device.active_contract.coverage_basis})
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

            {mutationError ? (
              <div
                className="device-error-alert"
                role="alert"
                style={{ marginBlockStart: 'var(--space-4)' }}
              >
                <span>{mutationError.message}</span>
              </div>
            ) : null}

            <div className="device-detail-actions">
              {confirmingDelete ? (
                <div className="device-delete-confirm" role="alertdialog">
                  <h3 className="device-delete-confirm__title">
                    {t.devices.actions.confirmDeleteTitle}
                  </h3>
                  <p className="device-delete-confirm__message">
                    {t.devices.actions.confirmDeleteMessage}
                  </p>
                  <div className="device-detail-actions__row">
                    <Button
                      variant="primary"
                      loading={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting
                        ? t.devices.actions.deleting
                        : t.devices.actions.confirmDeleteButton}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={deleting}
                      onClick={() => setConfirmingDelete(false)}
                    >
                      {t.devices.actions.cancel}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="device-detail-actions__row">
                  <Button
                    variant="primary"
                    icon={<Edit3 size={16} strokeWidth={1.75} />}
                    onClick={() => navigate(`/devices/${device.id}/edit`)}
                  >
                    {t.devices.actions.edit}
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<Trash2 size={16} strokeWidth={1.75} />}
                    onClick={() => setConfirmingDelete(true)}
                  >
                    {t.devices.actions.delete}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        )}
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
