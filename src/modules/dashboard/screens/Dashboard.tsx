import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ClipboardCheck,
  Cpu,
  Home,
  LogOut,
  MoreHorizontal,
  ShieldAlert,
} from 'lucide-react';
import { useAuth } from '../../auth';
import {
  Avatar,
  BottomNav,
  Button,
  LanguageToggle,
  Logo,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { StatGrid } from '../components/StatGrid';
import { useDashboard } from '../hooks/useDashboard';
import '../dashboard.css';

export function Dashboard() {
  const { user, logout } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();
  const { data, loading, error, retry } = useDashboard();
  const [loggingOut, setLoggingOut] = useState<boolean>(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
    }
  };

  const navItems: BottomNavProps['items'] = [
    {
      key: 'home',
      label: t.nav.home,
      icon: <Home size={24} strokeWidth={1.75} />,
      active: true,
      onSelect: () => navigate('/'),
    },
    {
      key: 'tasks',
      label: t.nav.tasks,
      icon: <ClipboardCheck size={24} strokeWidth={1.75} />,
      active: false,
      onSelect: () => navigate('/tasks'),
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
    },
  ];

  return (
    <div className="dashboard-screen">
      <header className="dashboard-header">
        <div className="dashboard-header__top">
          <div className="dashboard-header__brand">
            <Logo height={32} loading="lazy" />
          </div>
          <div className="dashboard-header__actions">
            <ThemeToggle />
            <LanguageToggle />
            <Button
              variant="ghost"
              onClick={handleLogout}
              loading={loggingOut}
              icon={<LogOut size={16} strokeWidth={1.75} />}
              aria-label={t.auth.logout}
            >
              {t.auth.logout}
            </Button>
          </div>
        </div>

        <div className="dashboard-header__user-bar">
          <div className="dashboard-user">
            <Avatar name={user?.name ?? ''} size="md" />
            <div className="dashboard-user__meta">
              <h1 className="dashboard-user__greeting">
                {t.dashboard.greetingPrefix} {user?.name}
              </h1>
              {user?.role_label ? (
                <span className="dashboard-user__role">{user.role_label}</span>
              ) : null}
            </div>
          </div>
        </div>
      </header>

      <main className="dashboard-content">
        <h2 className="dashboard-section-title">{t.dashboard.sectionTitle}</h2>
        <StatGrid
          data={data}
          loading={loading}
          error={error}
          onRetry={retry}
          onOpenTasks={() => navigate('/tasks')}
          onOpenDevices={() => navigate('/devices')}
          onOpenExpiringWarranties={() => navigate('/warranties')}
        />
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
