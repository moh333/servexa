import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardCheck,
  Cpu,
  Home,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  Card,
  LanguageToggle,
  Logo,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useDebounce } from '../../../shared/lib/useDebounce';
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
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState<string>('');
  const [facilityId, setFacilityId] = useState<string>('');
  const [category, setCategory] = useState<DeviceCategory | ''>('');
  const [status, setStatus] = useState<DeviceStatus | ''>('');

  const debouncedSearch = useDebounce(searchInput, 300);
  const warrantyExpiringOnly = searchParams.get('warranty') === 'expiring';

  const {
    devices,
    facilities,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refresh,
  } = useDevices({
    facility_id: facilityId,
    category,
    status,
    search: debouncedSearch,
    warrantyExpiringOnly,
  });

  const handleClearWarrantyFilter = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('warranty');
    setSearchParams(next, { replace: true });
  };

  const handleClearAll = () => {
    setSearchInput('');
    setFacilityId('');
    setCategory('');
    setStatus('');
    if (warrantyExpiringOnly) {
      handleClearWarrantyFilter();
    }
  };

  const handleSelectDevice = (device: Device) => {
    navigate(`/devices/${device.id}`);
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
      key: 'tasks',
      label: t.nav.tasks,
      icon: <ClipboardCheck size={24} strokeWidth={1.75} />,
      active: false,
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
      onSelect: () => navigate('/devices?warranty=expiring'),
    },
    {
      key: 'more',
      label: t.nav.more,
      icon: <MoreHorizontal size={24} strokeWidth={1.75} />,
      active: false,
    },
  ];

  return (
    <div className="devices-screen">
      <header className="devices-topbar">
        <div className="devices-topbar__row">
          <div className="devices-topbar__title-group">
            <Logo height={30} loading="lazy" />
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
          facilityId={facilityId}
          category={category}
          status={status}
          warrantyExpiringOnly={warrantyExpiringOnly}
          facilities={facilities}
          onSearchChange={setSearchInput}
          onFacilityChange={setFacilityId}
          onCategoryChange={setCategory}
          onStatusChange={setStatus}
          onClearWarrantyFilter={handleClearWarrantyFilter}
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
            action={
              <Button
                variant="primary"
                onClick={() => navigate('/devices/new')}
                icon={<Plus size={16} strokeWidth={1.75} />}
              >
                {t.devices.addDevice}
              </Button>
            }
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

      <div className="devices-fab-wrap">
        <div className="devices-fab-inner">
          <button
            type="button"
            className="devices-fab"
            onClick={() => navigate('/devices/new')}
            aria-label={t.devices.addDevice}
          >
            <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{t.devices.addDevice}</span>
          </button>
        </div>
      </div>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
