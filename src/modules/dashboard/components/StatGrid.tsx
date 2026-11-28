import {
  AlertTriangle,
  ClipboardCheck,
  Cpu,
  RefreshCw,
  ShieldAlert,
  Wrench,
} from 'lucide-react';
import { Button, Card, StatCard } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { DashboardData } from '../types';
import '../dashboard.css';

const SKELETON_KEYS = ['sk-1', 'sk-2', 'sk-3', 'sk-4'] as const;

export interface StatGridProps {
  data: DashboardData | null;
  loading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpenTodayVisits: () => void;
  onOpenExpiringContracts: () => void;
  onOpenDevices: () => void;
  onOpenCorrectiveVisits: () => void;
}

export function StatGrid({
  data,
  loading,
  error,
  onRetry,
  onOpenTodayVisits,
  onOpenExpiringContracts,
  onOpenDevices,
  onOpenCorrectiveVisits,
}: StatGridProps) {
  const { t } = useLocale();

  if (loading) {
    return (
      <div
        className="dashboard-grid"
        aria-busy="true"
        aria-label={t.dashboard.loading}
      >
        {SKELETON_KEYS.map((key) => (
          <div key={key} className="skeleton-card">
            <div className="skeleton-block skeleton-icon" />
            <div className="skeleton-card__body">
              <div className="skeleton-block skeleton-value" />
              <div className="skeleton-block skeleton-label" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="dashboard-error" role="alert">
        <span className="dashboard-error__icon" aria-hidden="true">
          <AlertTriangle size={24} strokeWidth={1.75} />
        </span>
        <p className="dashboard-error__message">{error}</p>
        <Button
          variant="secondary"
          onClick={onRetry}
          icon={<RefreshCw size={16} strokeWidth={1.75} />}
        >
          {t.dashboard.retry}
        </Button>
      </Card>
    );
  }

  if (!data) {
    return null;
  }

  return (
    <div className="dashboard-grid">
      <StatCard
        accent="green"
        icon={<ClipboardCheck size={20} strokeWidth={1.75} />}
        value={data.today_visits}
        label={data.labels.today_visits}
        hint={
          data.today_visits === 0
            ? t.dashboard.zeroHints.today_visits
            : undefined
        }
        onClick={onOpenTodayVisits}
      />
      <StatCard
        accent="amber"
        icon={<ShieldAlert size={20} strokeWidth={1.75} />}
        value={data.contracts_expiring_within_30_days}
        label={data.labels.contracts_expiring_within_30_days}
        hint={
          data.contracts_expiring_within_30_days === 0
            ? t.dashboard.zeroHints.contracts_expiring_within_30_days
            : undefined
        }
        onClick={onOpenExpiringContracts}
      />
      <StatCard
        accent="teal"
        icon={<Cpu size={20} strokeWidth={1.75} />}
        value={data.devices_under_active_contract}
        label={data.labels.devices_under_active_contract}
        hint={
          data.devices_under_active_contract === 0
            ? t.dashboard.zeroHints.devices_under_active_contract
            : undefined
        }
        onClick={onOpenDevices}
      />
      <StatCard
        accent="orange"
        icon={<Wrench size={20} strokeWidth={1.75} />}
        value={data.open_corrective_visits}
        label={data.labels.open_corrective_visits}
        hint={
          data.open_corrective_visits === 0
            ? t.dashboard.zeroHints.open_corrective_visits
            : undefined
        }
        onClick={onOpenCorrectiveVisits}
      />
    </div>
  );
}
