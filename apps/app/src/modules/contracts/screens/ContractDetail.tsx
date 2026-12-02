import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  ClipboardCheck,
  Cpu,
  Edit3,
  Home,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import {
  BottomNav,
  BottomSheet,
  Button,
  Card,
  Input,
  LanguageToggle,
  Spinner,
  StatusBadge,
  ThemeToggle,
  WarrantyBadge,
  type BottomNavProps,
} from '@servexa/shared';
import { useLocale } from '@servexa/shared';
import { useDebounce } from '@servexa/shared';
import { searchContractDevices } from '../api/contracts.api';
import { useContract } from '../hooks/useContract';
import { useContractMutations } from '../hooks/useContractMutations';
import type { ContractDeviceSummary } from '../types';
import '../contracts.css';
import '../../devices/devices.css';

export function ContractDetail() {
  const { id } = useParams<{ id: string }>();
  const contractId = id ? Number(id) : null;
  const navigate = useNavigate();
  const { dir, t } = useLocale();

  const {
    contract,
    devices,
    loading,
    error,
    setDevices,
    reload,
  } = useContract(contractId);

  const {
    deleting,
    attaching,
    detachingDeviceId,
    mutationError,
    clearMutationError,
    remove,
    attachDevices,
    detachDevice,
  } = useContractMutations();

  const [confirmingDelete, setConfirmingDelete] = useState<boolean>(false);
  const [attachSheetOpen, setAttachSheetOpen] = useState<boolean>(false);
  const [deviceQuery, setDeviceQuery] = useState<string>('');
  const [availableDevices, setAvailableDevices] = useState<
    ContractDeviceSummary[]
  >([]);
  const [searchingDevices, setSearchingDevices] = useState<boolean>(false);
  const [selectedToAttach, setSelectedToAttach] = useState<number[]>([]);

  const debouncedDeviceQuery = useDebounce(deviceQuery, 300);

  useEffect(() => {
    if (!attachSheetOpen) {
      return;
    }

    let active = true;

    searchContractDevices(debouncedDeviceQuery, contract?.customer_id)
      .then((results) => {
        if (active) {
          setAvailableDevices(results);
        }
      })
      .catch(() => {
        if (active) {
          setAvailableDevices([]);
        }
      })
      .finally(() => {
        if (active) {
          setSearchingDevices(false);
        }
      });

    return () => {
      active = false;
    };
  }, [attachSheetOpen, debouncedDeviceQuery, contract?.customer_id]);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const handleOpenAttachSheet = () => {
    clearMutationError();
    setSelectedToAttach([]);
    setDeviceQuery('');
    setSearchingDevices(true);
    setAttachSheetOpen(true);
  };

  const toggleSelectToAttach = (deviceId: number) => {
    setSelectedToAttach((prev) =>
      prev.includes(deviceId)
        ? prev.filter((item) => item !== deviceId)
        : [...prev, deviceId],
    );
  };

  const handleConfirmAttach = async () => {
    if (!contract || selectedToAttach.length === 0) {
      return;
    }
    try {
      const updatedDevices = await attachDevices(
        contract.id,
        selectedToAttach,
      );
      setDevices(updatedDevices);
      setAttachSheetOpen(false);
    } catch {
      // mutationError is captured and surfaced under device_ids
    }
  };

  const handleDetachDevice = async (deviceId: number) => {
    if (!contract) {
      return;
    }
    try {
      await detachDevice(contract.id, deviceId);
      setDevices(devices.filter((d) => d.id !== deviceId));
    } catch {
      // mutationError is captured
    }
  };

  const handleConfirmDelete = async () => {
    if (!contract) {
      return;
    }
    try {
      await remove(contract.id);
      navigate('/contracts', { replace: true });
    } catch {
      // mutationError is captured
    }
  };

  const deviceIdsError =
    mutationError?.errors?.device_ids?.join(' ') ||
    (attachSheetOpen ? mutationError?.message : undefined);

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

  const coveredIds = new Set(devices.map((d) => d.id));

  return (
    <div className="devices-screen">
      <header className="devices-topbar">
        <div className="devices-topbar__row">
          <div className="devices-topbar__title-group">
            <Button
              variant="ghost"
              onClick={() => navigate('/contracts')}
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
            {t.contracts.contractDetails}
          </h1>
        </div>
      </header>

      <main className="devices-body">
        {loading ? (
          <Card className="devices-empty">
            <Spinner size="lg" label={t.dashboard.loading} />
          </Card>
        ) : error || !contract ? (
          <Card className="devices-empty" role="alert">
            <span
              className="devices-empty__icon devices-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">
              {error ?? t.errors.contractLoadFailed}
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
                  status={contract.status}
                  label={contract.status_label}
                />
                <WarrantyBadge
                  warrantyEndsAt={contract.ends_at}
                  warrantyDaysRemaining={contract.warranty_days_remaining}
                  showAlways
                />
              </div>
              <h2 className="device-detail-header__name">
                {contract.reference}
              </h2>
            </div>

            <div className="device-detail-list">
              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.contracts.fields.customer}
                </span>
                <span className="device-detail-row__value">
                  {contract.customer ? (
                    <Link
                      to={`/customers/${contract.customer.id}`}
                      className="device-detail-link"
                    >
                      <span>
                        {contract.customer.name} ({contract.customer.city})
                      </span>
                    </Link>
                  ) : (
                    t.contracts.fields.notSpecified
                  )}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.contracts.fields.coverageType}
                </span>
                <span className="device-detail-row__value">
                  {contract.coverage_type_label}
                </span>
              </div>

              {contract.coverage_type === 'certificate' ? (
                <div className="device-detail-row">
                  <span className="device-detail-row__label">
                    {t.contracts.fields.certificateNumber}
                  </span>
                  <span className="device-detail-row__value">
                    {contract.certificate_number}
                  </span>
                </div>
              ) : null}

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.contracts.fields.startsAt}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {contract.starts_at || t.contracts.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.contracts.fields.endsAt}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {contract.ends_at || t.contracts.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.contracts.fields.value}
                </span>
                <span className="device-detail-row__value device-detail-row__value--ltr">
                  {contract.value !== null && contract.value !== undefined
                    ? String(contract.value)
                    : t.contracts.fields.notSpecified}
                </span>
              </div>

              <div className="device-detail-row">
                <span className="device-detail-row__label">
                  {t.contracts.fields.coverageNotes}
                </span>
                <span className="device-detail-row__value">
                  {contract.coverage_notes || t.contracts.fields.notSpecified}
                </span>
              </div>
            </div>

            {/* Covered Devices Section */}
            <section
              className="contract-devices-section"
              aria-label={t.contracts.fields.devices}
            >
              <div className="contract-devices-section__header">
                <h3 className="contract-devices-section__title">
                  {t.contracts.fields.devices}
                </h3>
                <Button
                  type="button"
                  variant="secondary"
                  icon={<Plus size={16} strokeWidth={1.75} />}
                  onClick={handleOpenAttachSheet}
                >
                  {t.contracts.fields.attachDevices}
                </Button>
              </div>

              {devices.length === 0 ? (
                <p className="contract-device-empty">
                  {t.contracts.fields.noDevicesCovered}
                </p>
              ) : (
                <div className="contract-covered-list">
                  {devices.map((dev) => {
                    const isDetaching = detachingDeviceId === dev.id;
                    return (
                      <div key={dev.id} className="contract-covered-item">
                        <div className="contract-covered-item__info">
                          <Link
                            to={`/devices/${dev.id}`}
                            className="contract-covered-item__name"
                          >
                            {dev.name}
                          </Link>
                          <span className="contract-covered-item__serial">
                            {dev.serial_number}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          loading={isDetaching}
                          disabled={detachingDeviceId !== null}
                          icon={<X size={16} strokeWidth={1.75} />}
                          onClick={() => handleDetachDevice(dev.id)}
                        >
                          {isDetaching
                            ? t.contracts.fields.detachingDevice
                            : t.contracts.fields.detachDevice}
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            {!attachSheetOpen && mutationError ? (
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
                    {t.contracts.actions.confirmDeleteTitle}
                  </h3>
                  <p className="device-delete-confirm__message">
                    {t.contracts.actions.confirmDeleteMessage}
                  </p>
                  <div className="device-detail-actions__row">
                    <Button
                      variant="primary"
                      loading={deleting}
                      onClick={handleConfirmDelete}
                    >
                      {deleting
                        ? t.contracts.actions.deleting
                        : t.contracts.actions.confirmDeleteButton}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={deleting}
                      onClick={() => setConfirmingDelete(false)}
                    >
                      {t.contracts.actions.cancel}
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="device-detail-actions__row">
                  <Button
                    variant="primary"
                    icon={<Edit3 size={16} strokeWidth={1.75} />}
                    onClick={() => navigate(`/contracts/${contract.id}/edit`)}
                  >
                    {t.contracts.actions.edit}
                  </Button>
                  <Button
                    variant="secondary"
                    icon={<Trash2 size={16} strokeWidth={1.75} />}
                    onClick={() => setConfirmingDelete(true)}
                  >
                    {t.contracts.actions.delete}
                  </Button>
                </div>
              )}
            </div>
          </Card>
        )}
      </main>

      {/* Attach Devices Bottom Sheet */}
      <BottomSheet
        open={attachSheetOpen}
        title={t.contracts.fields.attachDevices}
        closeLabel={t.controls.closeSheet}
        onClose={() => setAttachSheetOpen(false)}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={attaching}
              onClick={() => setAttachSheetOpen(false)}
            >
              {t.contracts.actions.cancel}
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={attaching}
              disabled={selectedToAttach.length === 0}
              onClick={handleConfirmAttach}
            >
              {attaching
                ? t.contracts.fields.attachingDevices
                : t.contracts.fields.attachDevices}
            </Button>
          </>
        }
      >
        <div className="ui-field">
          <Input
            label={t.contracts.fields.devices}
            type="search"
            placeholder={t.contracts.fields.deviceSearchPlaceholder}
            value={deviceQuery}
            onChange={(e) => setDeviceQuery(e.target.value)}
            leadingIcon={<Search size={20} strokeWidth={1.75} />}
            error={deviceIdsError}
            disabled={attaching}
          />

          <div
            className={`contract-device-multiselect ${deviceIdsError ? 'contract-device-multiselect--error' : ''}`.trim()}
            role="group"
            aria-label={t.contracts.fields.devices}
          >
            {searchingDevices ? (
              <div className="contract-device-empty">
                <Spinner size="sm" label={t.dashboard.loading} />
              </div>
            ) : availableDevices.filter((d) => !coveredIds.has(d.id)).length ===
              0 ? (
              <div className="contract-device-empty">
                {t.contracts.fields.noDevicesFound}
              </div>
            ) : (
              availableDevices
                .filter((d) => !coveredIds.has(d.id))
                .map((dev) => {
                  const isSelected = selectedToAttach.includes(dev.id);
                  return (
                    <button
                      key={dev.id}
                      type="button"
                      aria-pressed={isSelected}
                      className={`contract-device-option ${isSelected ? 'contract-device-option--selected' : ''}`.trim()}
                      onClick={() => toggleSelectToAttach(dev.id)}
                      disabled={attaching}
                    >
                      <div className="contract-device-option__info">
                        <span className="contract-device-option__name">
                          {dev.name}
                        </span>
                        <span className="contract-device-option__serial">
                          {dev.serial_number}
                        </span>
                      </div>
                      <span
                        className={`contract-device-option__check ${isSelected ? 'contract-device-option__check--active' : ''}`.trim()}
                        aria-hidden="true"
                      >
                        {isSelected ? (
                          <Check size={16} strokeWidth={2} />
                        ) : null}
                      </span>
                    </button>
                  );
                })
            )}
          </div>
        </div>
      </BottomSheet>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
