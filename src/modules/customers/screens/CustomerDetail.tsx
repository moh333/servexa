import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Cpu,
  Edit3,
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
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useCustomer } from '../hooks/useCustomer';
import { useCustomerMutations } from '../hooks/useCustomerMutations';
import '../../devices/devices.css';

export function CustomerDetail() {
  const { id } = useParams<{ id: string }>();
  const customerId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, t } = useLocale();

  const { customer, loading, error, reload } = useCustomer(customerId);
  const { deleting, mutationError, remove } = useCustomerMutations();
  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleConfirmDelete = async () => {
    if (!customer) {
      return;
    }
    try {
      await remove(customer.id);
      navigate('/customers', { replace: true });
    } catch {
      // mutationError is captured by useCustomerMutations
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
      active: false,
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
      active: true,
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
              onClick={() => navigate('/customers')}
              icon={<BackIcon size={16} strokeWidth={1.75} />}
            >
              {t.customers.actions.back}
            </Button>
          </div>
          <div className="devices-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="devices-topbar__row">
          <h1 className="devices-topbar__title">
            {t.customers.customerDetails}
          </h1>
        </div>
      </header>

      <main className="devices-body">
        {loading ? (
          <Card className="devices-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : error || !customer ? (
          <Card className="devices-empty" role="alert">
            <span
              className="devices-empty__icon devices-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">
              {error ?? t.errors.customerLoadFailed}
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
              <h2 className="device-detail-header__name">{customer.name}</h2>
            </div>

            <div className="device-detail-list">
              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.customers.fields.code}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {customer.code || t.customers.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.customers.fields.city}
                </span>
                <span className="device-detail-row__value">
                  {customer.city || t.customers.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.customers.fields.governorate}
                </span>
                <span className="device-detail-row__value">
                  {customer.governorate || t.customers.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.customers.fields.address}
                </span>
                <span className="device-detail-row__value">
                  {customer.address || t.customers.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.customers.fields.phone}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {customer.phone || t.customers.fields.notSpecified}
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
                    {t.customers.actions.confirmDeleteTitle}
                  </h3>
                  <p className="device-delete-confirm__message">
                    {t.customers.actions.confirmDeleteMessage}
                  </p>
                  <div className="device-detail-actions__row">
                    <Button
                      variant="primary"
                      loading={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting
                        ? t.customers.actions.deleting
                        : t.customers.actions.confirmDeleteButton}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={deleting}
                      onClick={() => setConfirmingDelete(false)}
                    >
                      {t.customers.actions.cancel}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="device-detail-actions__row">
                  <Button
                    variant="primary"
                    icon={<Edit3 size={16} strokeWidth={1.75} />}
                    onClick={() => navigate(`/customers/${customer.id}/edit`)}
                  >
                    {t.customers.actions.edit}
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<Trash2 size={16} strokeWidth={1.75} />}
                    onClick={() => setConfirmingDelete(true)}
                  >
                    {t.customers.actions.delete}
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
