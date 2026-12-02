import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardCheck,
  Cpu,
  FileText,
  Home,
  MoreHorizontal,
  Plus,
  RefreshCw,
  ShieldAlert,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  COVERAGE_TYPES,
  Card,
  LanguageToggle,
  Logo,
  ThemeToggle,
  type BottomNavProps,
  type CoverageType,
} from '@servexa/shared';
import { useLocale } from '@servexa/shared';
import { useDebounce } from '@servexa/shared';
import { ContractCard } from '../components/ContractCard';
import { ContractFilters } from '../components/ContractFilters';
import { useContracts } from '../hooks/useContracts';
import type { Contract, ContractStatus } from '../types';
import '../contracts.css';
import '../../devices/devices.css';

const SKELETON_KEYS = ['ctsk-1', 'ctsk-2', 'ctsk-3', 'ctsk-4'] as const;

export function ContractsList() {
  const { t } = useLocale();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [searchInput, setSearchInput] = useState<string>(
    () => searchParams.get('search') ?? '',
  );
  const [customerId, setCustomerId] = useState<string>(
    () => searchParams.get('customer_id') ?? '',
  );
  const [status, setStatus] = useState<ContractStatus | ''>(() => {
    const paramStatus = searchParams.get('status');
    return paramStatus === 'active' ||
      paramStatus === 'expired' ||
      paramStatus === 'cancelled'
      ? paramStatus
      : '';
  });
  const [coverageType, setCoverageType] = useState<CoverageType | ''>(() => {
    const paramCoverageType = searchParams.get('coverage_type');
    return COVERAGE_TYPES.find((type) => type === paramCoverageType) ?? '';
  });
  const [expiringWithin, setExpiringWithin] = useState<string>(
    () => searchParams.get('expiring_within') ?? '',
  );

  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    contracts,
    customers,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refresh,
  } = useContracts({
    customer_id: customerId,
    status,
    coverage_type: coverageType,
    expiring_within: expiringWithin,
    search: debouncedSearch,
  });

  const handleClearAll = () => {
    setSearchInput('');
    setCustomerId('');
    setStatus('');
    setCoverageType('');
    setExpiringWithin('');
  };

  const handleSelectContract = (contract: Contract) => {
    navigate(`/contracts/${contract.id}`);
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
            <Logo height={28} loading="lazy" />
          </div>
          <div className="devices-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="devices-topbar__row">
          <h1 className="devices-topbar__title">{t.contracts.title}</h1>
        </div>
      </header>

      <main className="devices-body">
        <ContractFilters
          search={searchInput}
          customerId={customerId}
          status={status}
          coverageType={coverageType}
          expiringWithin={expiringWithin}
          customers={customers}
          onSearchChange={setSearchInput}
          onCustomerChange={setCustomerId}
          onStatusChange={setStatus}
          onCoverageTypeChange={setCoverageType}
          onExpiringWithinChange={setExpiringWithin}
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
            <span
              className="devices-empty__icon devices-empty__icon--danger"
              aria-hidden="true"
            >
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
        ) : contracts.length === 0 ? (
          <Card className="devices-empty">
            <span className="devices-empty__icon" aria-hidden="true">
              <FileText size={24} strokeWidth={1.75} />
            </span>
            <h2 className="devices-empty__title">{t.contracts.emptyTitle}</h2>
            <p className="devices-empty__description">
              {t.contracts.emptyDescription}
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/contracts/new')}
              icon={<Plus size={16} strokeWidth={1.75} />}
            >
              {t.contracts.addContract}
            </Button>
          </Card>
        ) : (
          <div className="devices-list">
            {contracts.map((contract) => (
              <ContractCard
                key={contract.id}
                contract={contract}
                onSelect={handleSelectContract}
              />
            ))}

            {hasMore ? (
              <Button
                variant="secondary"
                fullWidth
                loading={loadingMore}
                onClick={loadMore}
              >
                {loadingMore ? t.contracts.loadingMore : t.contracts.loadMore}
              </Button>
            ) : null}
          </div>
        )}
      </main>

      {!loading && !error && contracts.length > 0 ? (
        <div className="devices-fab-wrap">
          <div className="devices-fab-inner">
            <button
              type="button"
              className="devices-fab"
              onClick={() => navigate('/contracts/new')}
              aria-label={t.contracts.addContract}
            >
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.contracts.addContract}</span>
            </button>
          </div>
        </div>
      ) : null}

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
