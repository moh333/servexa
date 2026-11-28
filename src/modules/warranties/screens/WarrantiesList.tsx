import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ClipboardCheck,
  Cpu,
  Home,
  MoreHorizontal,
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
import { formatNumber, interpolate } from '../../../shared/lib/format';
import { WarrantyGroup } from '../components/WarrantyGroup';
import { WarrantyRow } from '../components/WarrantyRow';
import { WarrantySummaryBar } from '../components/WarrantySummaryBar';
import { useWarranties } from '../hooks/useWarranties';
import { useWarrantySummary } from '../hooks/useWarrantySummary';
import type { WarrantyDevice, WarrantySegment } from '../types';
import '../warranties.css';

const SKELETON_KEYS = ['wsk-1', 'wsk-2', 'wsk-3', 'wsk-4'] as const;
const EXPIRING_WINDOW_DAYS = 30;

export function WarrantiesList() {
  const { locale, t } = useLocale();
  const navigate = useNavigate();

  // The expiring segment is selected on entry
  const [segment, setSegment] = useState<WarrantySegment>('expiring');

  const summaryQuery = useWarrantySummary();
  const listQuery = useWarranties(segment);

  const handleSelectDevice = (device: WarrantyDevice) => {
    navigate(`/devices/${device.id}`);
  };

  const handleRetry = () => {
    summaryQuery.refresh();
    listQuery.refresh();
  };

  // Group by urgency within expiring and expired views; active view is a flat list sorted by date
  const expiredGroup = listQuery.devices.filter((d) => {
    const days = d.warranty_days_remaining;
    if (days !== null && days !== undefined) {
      return days < 0;
    }
    return segment === 'expired' && !d.active_contract && Boolean(d.warranty_ends_at);
  });
  const withinWeekGroup = listQuery.devices.filter((d) => {
    const days = d.warranty_days_remaining ?? 0;
    return days >= 0 && days <= 7;
  });
  const withinMonthGroup = listQuery.devices.filter((d) => {
    const days = d.warranty_days_remaining ?? 0;
    return days > 7 && days <= 30;
  });

  const formattedWindowDays = formatNumber(EXPIRING_WINDOW_DAYS, locale);

  const emptyTitle =
    segment === 'expiring'
      ? t.warranties.empty.expiringTitle
      : segment === 'expired'
        ? t.warranties.empty.expiredTitle
        : t.warranties.empty.activeTitle;

  const emptyDescription =
    segment === 'expiring'
      ? interpolate(t.warranties.empty.expiringDescription, {
          n: formattedWindowDays,
        })
      : segment === 'expired'
        ? t.warranties.empty.expiredDescription
        : t.warranties.empty.activeDescription;

  const withinMonthGroupTitle = interpolate(t.warranties.groups.withinMonth, {
    n: formattedWindowDays,
  });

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
      active: true,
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
    <div className="warranties-screen">
      <header className="warranties-topbar">
        <div className="warranties-topbar__row">
          <div className="warranties-topbar__title-group">
            <Logo height={28} loading="lazy" />
          </div>
          <div className="warranties-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>

        <div className="warranties-topbar__row">
          <h1 className="warranties-topbar__title">{t.warranties.title}</h1>
        </div>

        <WarrantySummaryBar
          selected={segment}
          summary={summaryQuery.summary}
          loading={summaryQuery.loading}
          onSelect={setSegment}
        />
      </header>

      <main className="warranties-body">
        {listQuery.loading ? (
          <div
            className="warranty-group__list"
            aria-busy="true"
            aria-label={t.dashboard.loading}
          >
            {SKELETON_KEYS.map((key) => (
              <div key={key} className="warranty-skeleton">
                <div className="warranty-skeleton__info">
                  <div className="warranty-skeleton__line warranty-skeleton__title" />
                  <div className="warranty-skeleton__line warranty-skeleton__sub" />
                </div>
                <div className="warranty-skeleton__line warranty-skeleton__figure" />
              </div>
            ))}
          </div>
        ) : listQuery.error ? (
          <Card className="warranties-empty" role="alert">
            <span
              className="warranties-empty__icon warranties-empty__icon--danger"
              aria-hidden="true"
            >
              <AlertTriangle size={24} strokeWidth={1.75} />
            </span>
            <p className="warranties-empty__title">{listQuery.error}</p>
            <Button
              variant="secondary"
              onClick={handleRetry}
              icon={<RefreshCw size={16} strokeWidth={1.75} />}
            >
              {t.dashboard.retry}
            </Button>
          </Card>
        ) : listQuery.devices.length === 0 ? (
          <Card className="warranties-empty">
            <span className="warranties-empty__icon" aria-hidden="true">
              <ShieldAlert size={24} strokeWidth={1.75} />
            </span>
            <h2 className="warranties-empty__title">{emptyTitle}</h2>
            <p className="warranties-empty__description">
              {emptyDescription}
            </p>
          </Card>
        ) : (
          <>
            {segment === 'active' ? (
              <div className="warranty-group__list">
                {listQuery.devices.map((device) => (
                  <WarrantyRow
                    key={device.id}
                    device={device}
                    onSelect={handleSelectDevice}
                  />
                ))}
              </div>
            ) : (
              <>
                <WarrantyGroup
                  title={t.warranties.groups.expired}
                  tone="danger"
                  devices={expiredGroup}
                  onSelectDevice={handleSelectDevice}
                />
                <WarrantyGroup
                  title={t.warranties.groups.withinWeek}
                  tone="warning"
                  devices={withinWeekGroup}
                  onSelectDevice={handleSelectDevice}
                />
                <WarrantyGroup
                  title={withinMonthGroupTitle}
                  tone="neutral"
                  devices={withinMonthGroup}
                  onSelectDevice={handleSelectDevice}
                />
              </>
            )}

            {listQuery.hasMore ? (
              <Button
                variant="secondary"
                fullWidth
                loading={listQuery.loadingMore}
                onClick={listQuery.loadMore}
              >
                {listQuery.loadingMore
                  ? t.warranties.loadingMore
                  : t.warranties.loadMore}
              </Button>
            ) : null}
          </>
        )}
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
