import { useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  Spinner,
  ThemeToggle,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { CustomerForm as CustomerFormComponent } from '../components/CustomerForm';
import { useCustomer } from '../hooks/useCustomer';
import { useCustomerMutations } from '../hooks/useCustomerMutations';
import type { CustomerPayload } from '../types';
import '../../devices/devices.css';

export function CustomerFormScreen() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const customerId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, t } = useLocale();

  const {
    customer,
    loading: loadingCustomer,
    error: customerError,
    reload,
  } = useCustomer(customerId);

  const { saving, mutationError, create, update } = useCustomerMutations();

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleCancel = () => {
    if (isEdit && customerId) {
      navigate(`/customers/${customerId}`);
    } else {
      navigate('/customers');
    }
  };

  const handleSubmit = async (payload: CustomerPayload) => {
    try {
      if (isEdit && customerId) {
        const updated = await update(customerId, payload);
        navigate(`/customers/${updated.id}`, { replace: true });
      } else {
        const created = await create(payload);
        navigate(`/customers/${created.id}`, { replace: true });
      }
    } catch {
      // 422 field validation errors are stored in mutationError and displayed per field
    }
  };

  const isLoading = isEdit && loadingCustomer;

  return (
    <div className="devices-screen">
      <header className="devices-topbar">
        <div className="devices-topbar__row">
          <div className="devices-topbar__title-group">
            <Button
              variant="ghost"
              onClick={handleCancel}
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
            {isEdit ? t.customers.editCustomer : t.customers.addCustomer}
          </h1>
        </div>
      </header>

      <main className="devices-body">
        {isLoading ? (
          <Card className="devices-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : isEdit && (customerError || !customer) ? (
          <Card className="devices-empty" role="alert">
            <span
              className="devices-empty__icon devices-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">
              {customerError ?? t.errors.customerLoadFailed}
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
          <CustomerFormComponent
            key={customer ? `edit-${customer.id}` : 'create'}
            initialCustomer={customer}
            saving={saving}
            apiError={mutationError}
            onSubmit={handleSubmit}
            onCancel={handleCancel}
          />
        )}
      </main>
    </div>
  );
}
