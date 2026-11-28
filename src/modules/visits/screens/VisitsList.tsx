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
import { useRole } from '../../../shared/lib/useRole';
import { VisitCard } from '../components/VisitCard';
import { VisitFilters } from '../components/VisitFilters';
import { useTodayVisits } from '../hooks/useTodayVisits';
import { useVisits } from '../hooks/useVisits';
import type { Visit, VisitStatus, VisitType } from '../types';
import '../visits.css';

const SKELETON_KEYS = ['vsk-1', 'vsk-2', 'vsk-3', 'vsk-4'] as const;

type VisitsTab = 'today' | 'all';

export function VisitsList() {
  const { t } = useLocale();
  const { isViewer } = useRole();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialTypeParam = searchParams.get('type');
  const initialStatusParam = searchParams.get('status');
  const initialCustomerParam = searchParams.get('customer_id') ?? '';
  const initialDeviceParam = searchParams.get('device_id') ?? '';
  const initialContractParam = searchParams.get('contract_id') ?? '';

  const hasInitialFilter = Boolean(
    initialTypeParam ||
      initialStatusParam ||
      initialCustomerParam ||
      initialDeviceParam ||
      initialContractParam,
  );

  const [activeTab, setActiveTab] = useState<VisitsTab>(() =>
    hasInitialFilter ? 'all' : 'today',
  );

  const [status, setStatus] = useState<VisitStatus | ''>(() =>
    initialStatusParam === 'scheduled' ||
    initialStatusParam === 'in_progress' ||
    initialStatusParam === 'completed' ||
    initialStatusParam === 'skipped'
      ? initialStatusParam
      : '',
  );
  const [type, setType] = useState<VisitType | ''>(() =>
    initialTypeParam === 'preventive' ||
    initialTypeParam === 'corrective' ||
    initialTypeParam === 'installation' ||
    initialTypeParam === 'warranty_followup'
      ? initialTypeParam
      : '',
  );
  const [customerId, setCustomerId] = useState<string>(initialCustomerParam);
  const [deviceId, setDeviceId] = useState<string>(initialDeviceParam);
  const [contractId, setContractId] = useState<string>(initialContractParam);
  const [scheduledFrom, setScheduledFrom] = useState<string>('');
  const [scheduledTo, setScheduledTo] = useState<string>('');
  const [engineerId, setEngineerId] = useState<string>('');

  const todayQuery = useTodayVisits(activeTab === 'today');
  const allQuery = useVisits({
    status,
    type,
    customer_id: customerId,
    device_id: deviceId,
    contract_id: contractId,
    scheduled_from: scheduledFrom,
    scheduled_to: scheduledTo,
    engineer_id: engineerId,
    enabled: activeTab === 'all',
  });

  const handleClearFilters = () => {
    setStatus('');
    setType('');
    setCustomerId('');
    setDeviceId('');
    setContractId('');
    setScheduledFrom('');
    setScheduledTo('');
    setEngineerId('');
  };

  const handleSelectVisit = (visit: Visit) => {
    navigate(`/visits/${visit.id}`);
  };

  const isToday = activeTab === 'today';
  const currentVisits = isToday ? todayQuery.visits : allQuery.visits;
  const currentLoading = isToday ? todayQuery.loading : allQuery.loading;
  const currentError = isToday ? todayQuery.error : allQuery.error;
  const currentRefresh = isToday ? todayQuery.refresh : allQuery.refresh;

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
      active: true,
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
      active: false,
      onSelect: () => navigate('/more'),
    },
  ];

  return (
    <div className="visits-screen">
      <header className="visits-topbar">
        <div className="visits-topbar__row">
          <div className="visits-topbar__title-group">
            <Logo height={28} loading="lazy" />
          </div>
          <div className="visits-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <div className="visits-topbar__row">
          <h1 className="visits-topbar__title">{t.visits.title}</h1>
        </div>

        <div className="visits-tabs" role="tablist" aria-label={t.visits.title}>
          <button
            type="button"
            role="tab"
            aria-selected={isToday}
            className={`visits-tab ${isToday ? 'visits-tab--active' : ''}`.trim()}
            onClick={() => setActiveTab('today')}
          >
            <span>{t.visits.tabToday}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={!isToday}
            className={`visits-tab ${!isToday ? 'visits-tab--active' : ''}`.trim()}
            onClick={() => setActiveTab('all')}
          >
            <span>{t.visits.tabAll}</span>
          </button>
        </div>
      </header>

      <main className="visits-body">
        {!isToday ? (
          <VisitFilters
            status={status}
            type={type}
            customerId={customerId}
            scheduledFrom={scheduledFrom}
            scheduledTo={scheduledTo}
            engineerId={engineerId}
            engineers={allQuery.engineers}
            customers={allQuery.customers}
            onStatusChange={setStatus}
            onTypeChange={setType}
            onCustomerChange={setCustomerId}
            onScheduledFromChange={setScheduledFrom}
            onScheduledToChange={setScheduledTo}
            onEngineerChange={setEngineerId}
            onClearAll={handleClearFilters}
          />
        ) : null}

        {currentLoading ? (
          <div
            className="visits-list"
            aria-busy="true"
            aria-label={t.dashboard.loading}
          >
            {SKELETON_KEYS.map((key) => (
              <div key={key} className="visit-skeleton">
                <div className="visit-skeleton__row">
                  <div className="visit-skeleton__line visit-skeleton__title" />
                  <div className="visit-skeleton__line visit-skeleton__badge" />
                </div>
                <div className="visit-skeleton__line visit-skeleton__sub" />
              </div>
            ))}
          </div>
        ) : currentError ? (
          <Card className="visits-empty" role="alert">
            <span
              className="visits-empty__icon visits-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="visits-empty__title">{currentError}</p>
            <Button
              variant="secondary"
              onClick={currentRefresh}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : currentVisits.length === 0 ? (
          <Card className="visits-empty">
            <span className="visits-empty__icon" aria-hidden="true">
              <ClipboardCheck size={24} strokeWidth={1.75} />
            </span>
            <h2 className="visits-empty__title">
              {isToday ? t.visits.emptyTodayTitle : t.visits.emptyAllTitle}
            </h2>
            <p className="visits-empty__description">
              {isToday
                ? t.visits.emptyTodayDescription
                : t.visits.emptyAllDescription}
            </p>
            {!isViewer ? (
              <Button
                variant="primary"
                onClick={() => navigate('/visits/new')}
                icon={<Plus size={16} strokeWidth={1.75} />}
              >
                {t.visits.addVisit}
              </Button>
            ) : null}
          </Card>
        ) : (
          <div className="visits-list">
            {currentVisits.map((visit) => (
              <VisitCard
                key={visit.id}
                visit={visit}
                onSelect={handleSelectVisit}
              />
            ))}

            {!isToday && allQuery.hasMore ? (
              <Button
                variant="secondary"
                fullWidth
                loading={allQuery.loadingMore}
                onClick={allQuery.loadMore}
              >
                {allQuery.loadingMore
                  ? t.visits.loadingMore
                  : t.visits.loadMore}
              </Button>
            ) : null}
          </div>
        )}
      </main>

      {!isViewer &&
      !currentLoading &&
      !currentError &&
      currentVisits.length > 0 ? (
        <div className="visits-fab-wrap">
          <div className="visits-fab-inner">
            <button
              type="button"
              className="visits-fab"
              onClick={() => navigate('/visits/new')}
              aria-label={t.visits.addVisit}
            >
              <Plus size={20} strokeWidth={1.75} aria-hidden="true" />
              <span>{t.visits.addVisit}</span>
            </button>
          </div>
        </div>
      ) : null}

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
