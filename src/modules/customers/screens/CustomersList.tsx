import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  Building2,
  ClipboardCheck,
  Cpu,
  Home,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  Card,
  Input,
  LanguageToggle,
  Logo,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { useDebounce } from '../../../shared/lib/useDebounce';
import { CustomerCard } from '../components/CustomerCard';
import { useCustomers } from '../hooks/useCustomers';
import type { Customer } from '../types';
import '../../devices/devices.css';

const SKELETON_KEYS = ['csk-1', 'csk-2', 'csk-3', 'csk-4'] as const;

export function CustomersList() {
  const { t } = useLocale();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState<string>('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const {
    customers,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    refresh,
  } = useCustomers({
    search: debouncedSearch,
  });

  const handleSelectCustomer = (customer: Customer) => {
    navigate(`/customers/${customer.id}`);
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
          <h1 className="devices-topbar__title">{t.customers.title}</h1>
        </div>
      </header>

      <main className="devices-body">
        <section className="device-filters" aria-label={t.customers.title}>
          <Input
            type="search"
            placeholder={t.customers.searchPlaceholder}
            aria-label={t.customers.searchPlaceholder}
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            leadingIcon={<Search size={20} strokeWidth={1.75} />}
          />
        </section>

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
        ) : customers.length === 0 ? (
          <Card className="devices-empty">
            <span className="devices-empty__icon" aria-hidden="true">
              <Building2 size={24} strokeWidth={1.75} />
            </span>
            <h2 className="devices-empty__title">{t.customers.emptyTitle}</h2>
            <p className="devices-empty__description">
              {t.customers.emptyDescription}
            </p>
            <Button
              variant="primary"
              onClick={() => navigate('/customers/new')}
              icon={<Plus size={16} strokeWidth={1.75} />}
            >
              {t.customers.addCustomer}
            </Button>
          </Card>
        ) : (
          <div className="devices-list">
            {customers.map((customer) => (
              <CustomerCard
                key={customer.id}
                customer={customer}
                onSelect={handleSelectCustomer}
              />
            ))}

            {hasMore ? (
              <Button
                variant="secondary"
                fullWidth
                loading={loadingMore}
                onClick={loadMore}
              >
                {loadingMore ? t.customers.loadingMore : t.customers.loadMore}
              </Button>
            ) : null}
          </div>
        )}
      </main>

      {!loading && !error && customers.length > 0 ? (
        <div className="devices-fab-wrap">
          <div className="devices-fab-inner">
            <button
              type="button"
              className="devices-fab"
              onClick={() => navigate('/customers/new')}
              aria-label={t.customers.addCustomer}
            >
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.customers.addCustomer}</span>
            </button>
          </div>
        </div>
      ) : null}

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
