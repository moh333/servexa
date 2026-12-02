import { useEffect, useId, useMemo, useState, type FormEvent } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  Button,
  EntityPicker,
  StatusBadge,
  useLocale,
  type EntityPickerItem,
  type ParsedApiError,
} from '@servexa/shared';
import { listUncoveredCustomerDevices } from '../api/contracts.api';
import type { AvailableCustomerDevice } from '../types';
import '../contracts.css';

export interface ContractDevicePickerModalProps {
  open: boolean;
  customerId: number;
  acting: boolean;
  apiError: ParsedApiError | null;
  onAttach: (deviceIds: number[]) => Promise<void>;
  onClose: () => void;
}

export function ContractDevicePickerModal({
  open,
  customerId,
  acting,
  apiError,
  onAttach,
  onClose,
}: ContractDevicePickerModalProps) {
  const { t } = useLocale();
  const titleId = useId();

  const [availableDevices, setAvailableDevices] = useState<
    AvailableCustomerDevice[]
  >([]);
  const [loadingDevices, setLoadingDevices] = useState<boolean>(true);
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  useEffect(() => {
    if (!open || !Number.isFinite(customerId) || customerId <= 0) {
      return;
    }

    let active = true;

    listUncoveredCustomerDevices(customerId)
      .then((items) => {
        if (active) {
          setAvailableDevices(items);
        }
      })
      .catch(() => {
        if (active) {
          setAvailableDevices([]);
        }
      })
      .finally(() => {
        if (active) {
          setLoadingDevices(false);
        }
      });

    return () => {
      active = false;
    };
  }, [open, customerId]);

  const pickerItems: readonly EntityPickerItem[] = useMemo(
    () =>
      availableDevices.map((dev) => ({
        id: dev.id,
        title: dev.name,
        subtitle: dev.serial_number,
        badge: <StatusBadge status={dev.status} label={dev.status_label} />,
      })),
    [availableDevices],
  );

  if (!open) {
    return null;
  }

  const deviceIdsError = (): string | undefined => {
    if (!apiError?.errors) {
      return undefined;
    }
    const messages: string[] = [];
    for (const [key, list] of Object.entries(apiError.errors)) {
      if (
        (key === 'device_ids' || key.startsWith('device_ids.')) &&
        Array.isArray(list)
      ) {
        messages.push(...list);
      }
    }
    return messages.length > 0 ? messages.join(' ') : undefined;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      return;
    }
    await onAttach(selectedIds);
  };

  return (
    <div
      className="portal-modal-backdrop"
      onClick={() => {
        if (!acting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="portal-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="portal-modal__header">
          <h2 id={titleId} className="portal-modal__title">
            {t.portal.contracts.detail.pickerModalTitle}
          </h2>
          <button
            type="button"
            className="portal-modal__close"
            disabled={acting}
            onClick={onClose}
            aria-label={t.controls.closeSheet}
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </header>

        <form onSubmit={handleSubmit} noValidate className="portal-modal__form">
          <div className="portal-modal__body">
            {apiError?.message && !deviceIdsError() ? (
              <div className="portal-alert portal-alert--error" role="alert">
                <AlertCircle size={20} strokeWidth={1.75} />
                <span>{apiError.message}</span>
              </div>
            ) : null}

            <EntityPicker
              label={t.portal.contracts.detail.coveredDevicesTitle}
              helperText={t.portal.contracts.detail.pickerModalSubtitle}
              items={pickerItems}
              selectedIds={selectedIds}
              onChange={setSelectedIds}
              loading={loadingDevices}
              searchPlaceholder={
                t.portal.contracts.fields.deviceSearchPlaceholder
              }
              emptyMessage={t.portal.contracts.fields.noUncoveredDevices}
              error={deviceIdsError() ?? apiError?.message}
              disabled={acting}
            />
          </div>

          <footer className="portal-modal__footer">
            <Button
              type="button"
              variant="secondary"
              disabled={acting}
              onClick={onClose}
            >
              {t.portal.common.cancel}
            </Button>
            <Button
              type="submit"
              variant="primary"
              loading={acting}
              disabled={selectedIds.length === 0}
            >
              {acting
                ? t.portal.contracts.detail.attachingBtn
                : t.portal.contracts.detail.attachSelectedBtn}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
