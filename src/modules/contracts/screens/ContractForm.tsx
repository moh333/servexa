import { useEffect, useState } from 'react';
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
import { listCustomersDropdown } from '../../devices/api/devices.api';
import type { CustomerOption } from '../../devices/types';
import { ContractForm as ContractFormComponent } from '../components/ContractForm';
import { useContract } from '../hooks/useContract';
import { useContractMutations } from '../hooks/useContractMutations';
import type { ContractPayload } from '../types';
import '../contracts.css';
import '../../devices/devices.css';

export function ContractFormScreen() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const contractId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();

  const {
    contract,
    loading: loadingContract,
    error: contractError,
    reload,
  } = useContract(contractId);

  const {
    saving,
    mutationError,
    create,
    update,
    attachDevices,
    detachDevice,
  } = useContractMutations();

  const [customers, setCustomers] = useState<CustomerOption[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    listCustomersDropdown()
      .then((items) => {
        if (active) {
          setCustomers(items);
        }
      })
      .catch(() => {
        // Handled by form submit validation if empty
      })
      .finally(() => {
        if (active) {
          setLoadingCustomers(false);
        }
      });

    return () => {
      active = false;
    };
  }, [locale]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleCancel = () => {
    if (isEdit && contractId) {
      navigate(`/contracts/${contractId}`);
    } else {
      navigate('/contracts');
    }
  };

  const handleSubmit = async (payload: ContractPayload) => {
    try {
      if (isEdit && contractId && contract) {
        const { device_ids: nextDeviceIds, ...updateData } = payload;
        const updated = await update(contractId, updateData);

        if (Array.isArray(nextDeviceIds)) {
          const prevIds = new Set(contract.device_ids ?? []);
          const nextIds = new Set(nextDeviceIds);

          const toAttach = nextDeviceIds.filter((dId) => !prevIds.has(dId));
          const toDetach = (contract.device_ids ?? []).filter(
            (dId) => !nextIds.has(dId),
          );

          for (const dId of toDetach) {
            await detachDevice(contractId, dId);
          }
          if (toAttach.length > 0) {
            await attachDevices(contractId, toAttach);
          }
        }

        navigate(`/contracts/${updated.id}`, { replace: true });
      } else {
        const created = await create(payload);
        navigate(`/contracts/${created.id}`, { replace: true });
      }
    } catch {
      // 422 field validation errors (including device_ids) are stored in mutationError and displayed per field
    }
  };

  const isLoading = loadingCustomers || (isEdit && loadingContract);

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
              {t.contracts.actions.back}
            </Button>
          </div>
          <div className="devices-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="devices-topbar__row">
          <h1 className="devices-topbar__title">
            {isEdit ? t.contracts.editContract : t.contracts.addContract}
          </h1>
        </div>
      </header>

      <main className="devices-body">
        {isLoading ? (
          <Card className="devices-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : isEdit && (contractError || !contract) ? (
          <Card className="devices-empty" role="alert">
            <span
              className="devices-empty__icon devices-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">
              {contractError ?? t.errors.contractLoadFailed}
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
          <ContractFormComponent
            key={contract ? `edit-${contract.id}` : 'create'}
            initialContract={contract}
            customers={customers}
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
