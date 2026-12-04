import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import {
  Button,
  Card,
  LanguageToggle,
  Logo,
  ThemeToggle,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { useLocale } from '@servexa/shared';
import { useDebounce } from '@servexa/shared';
import { DeviceCard } from '../components/DeviceCard';
import { DeviceFilters } from '../components/DeviceFilters';
import { EmptyState } from '../components/EmptyState';
import { useDevices } from '../hooks/useDevices';
import type { Device, DeviceCategory, DeviceStatus } from '../types';
import '../devices.css';

const SKELETON_KEYS = ['dsk-1', 'dsk-2', 'dsk-3', 'dsk-4'] as const;

export function DevicesList() {
  const { t } = useLocale();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState<string>('');
  const [customerId, setCustomerId] = useState<string>('');
  const [category, setCategory] = useState<DeviceCategory | ''>('');
  const [status, setStatus] = useState<DeviceStatus | ''>('');

  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    devices,
    customers,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refresh,
  } = useDevices({
    customer_id: customerId,
    category,
    status,
    search: debouncedSearch,
  });

  const handleClearAll = () => {
    setSearchInput('');
    setCustomerId('');
    setCategory('');
    setStatus('');
  };

  const handleSelectDevice = (device: Device) => {
    navigate(`/devices/${device.id}`);
  };

  return (
    <div className="devices-screen">
      <header className="devices-topbar">
        <div className="devices-topbar__row">
          <div className="devices-topbar__title-group">
            <Logo height={28} loading="lazy" />
          </div>
          <div className="devices-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="devices-topbar__row">
          <h1 className="devices-topbar__title">{t.devices.title}</h1>
        </div>
      </header>

      <main className="devices-body">
        <DeviceFilters
          search={searchInput}
          customerId={customerId}
          category={category}
          status={status}
          customers={customers}
          onSearchChange={setSearchInput}
          onCustomerChange={setCustomerId}
          onCategoryChange={setCategory}
          onStatusChange={setStatus}
          onClearAll={handleClearAll}
        />

        {loading ? (
          <div
            className="devices-list"
            aria-busy="true"
            aria-label={t.dashboard.loading}
          >
            {SKELETON_KEYS.map((key) => (
              <div key={key} className="device-skeleton">
                <div className="device-skeleton__row">
                  <div className="device-skeleton__line device-skeleton__title" />
                  <div className="device-skeleton__line device-skeleton__badge" />
                </div>
                <div className="device-skeleton__line device-skeleton__sub" />
              </div>
            ))}
          </div>
        ) : error ? (
          <Card className="devices-empty" role="alert">
            <span className="devices-empty__icon devices-empty__icon--danger" aria-hidden="true">
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="devices-empty__title">{error}</p>
            <Button
              variant="secondary"
              onClick={refresh}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : devices.length === 0 ? (
          <EmptyState
            title={t.devices.emptyTitle}
            description={t.devices.emptyDescription}
          />
        ) : (
          <div className="devices-list">
            {devices.map((device) => (
              <DeviceCard
                key={device.id}
                device={device}
                onSelect={handleSelectDevice}
              />
            ))}

            {hasMore ? (
              <Button
                variant="secondary"
                fullWidth
                loading={loadingMore}
                onClick={loadMore}
              >
                {loadingMore ? t.devices.loadingMore : t.devices.loadMore}
              </Button>
            ) : null}
          </div>
        )}
      </main>

      <AppNav active="devices" />
    </div>
  );
}
