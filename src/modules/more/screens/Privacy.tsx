import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Cpu,
  Home,
  MoreHorizontal,
  ShieldAlert,
} from 'lucide-react';
import {
  BottomNav,
  Button,
  Card,
  LanguageToggle,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import '../more.css';

export function Privacy() {
  const { dir, t } = useLocale();
  const navigate = useNavigate();

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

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
    <div className="more-screen">
      <header className="more-topbar">
        <div className="more-topbar__row">
          <div className="more-topbar__title-group">
            <Button
              variant="ghost"
              onClick={() => navigate('/more')}
              icon={<BackIcon size={16} strokeWidth={1.75} />}
            >
              {t.more.back}
            </Button>
          </div>
          <div className="more-topbar__controls">
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="more-topbar__row">
          <h1 className="more-topbar__title">{t.more.privacy}</h1>
        </div>
      </header>

      <main className="more-body">
        <Card className="more-prose">
          <h2 className="more-prose__heading">{t.more.privacyHeading}</h2>
          <p className="more-prose__body">{t.more.privacyBody}</p>
        </Card>
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
