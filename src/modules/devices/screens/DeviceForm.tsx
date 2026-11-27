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
import { listFacilitiesDropdown } from '../api/devices.api';
import { DeviceForm as DeviceFormComponent } from '../components/DeviceForm';
import { useDevice } from '../hooks/useDevice';
import { useDeviceMutations } from '../hooks/useDeviceMutations';
import type { DevicePayload, FacilityOption } from '../types';
import '../devices.css';

export function DeviceFormScreen() {
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);
  const deviceId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, locale, t } = useLocale();

  const {
    device,
    loading: loadingDevice,
    error: deviceError,
    reload,
  } = useDevice(deviceId);

  const { saving, mutationError, create, update } = useDeviceMutations();
  const [facilities, setFacilities] = useState<FacilityOption[]>([]);
  const [loadingFacilities, setLoadingFacilities] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    listFacilitiesDropdown()
      .then((items) => {
        if (active) {
          setFacilities(items);
        }
      })
      .catch(() => {
        // Handled by form submit validation if empty
      })
      .finally(() => {
        if (active) {
          setLoadingFacilities(false);
        }
      });

    return () => {
      active = false;
    };
  }, [locale]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleCancel = () => {
    if (isEdit && deviceId) {
      navigate(`/devices/${deviceId}`);
    } else {
      navigate('/devices');
    }
  };

  const handleSubmit = async (payload: DevicePayload) => {
    try {
      if (isEdit && deviceId) {
        const updated = await update(deviceId, payload);
        navigate(`/devices/${updated.id}`, { replace: true });
      } else {
        const created = await create(payload);
        navigate(`/devices/${created.id}`, { replace: true });
      }
    } catch {
      // 422 field validation errors are stored in mutationError and displayed per field
    }
  };

  const isLoading = loadingFacilities || (isEdit && loadingDevice);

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
              {t.devices.actions.back}
            </Button>
          </div>
          <div className="devices-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="devices-topbar__row">
          <h1 className="devices-topbar__title">
            {isEdit ? t.devices.editDevice : t.devices.addDevice}
          </h1>
        </div>
      </header>

      <main className="devices-body">
        {isLoading ? (
          <Card className="devices-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : isEdit && (deviceError || !device) ? (
          <Card className="devices-empty" role="alert">
            <span className="devices-empty__icon devices-empty__icon--danger" aria-hidden="true">
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">
              {deviceError ?? t.errors.deviceLoadFailed}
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
          <DeviceFormComponent
            key={device ? `edit-${device.id}` : 'create'}
            initialDevice={device}
            facilities={facilities}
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
