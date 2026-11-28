import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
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
  Card,
  LanguageToggle,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { getTenant } from '../../../shared/lib/storage';
import '../more.css';

export function Profile() {
  const { user, logout } = useAuth();
  const { dir, t } = useLocale();
  const navigate = useNavigate();

  const [confirmingSignOut, setConfirmingSignOut] = useState<boolean>(false);
  const [signingOut, setSigningOut] = useState<boolean>(false);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;
  const organizationCode = getTenant();

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
    }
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
          <h1 className="more-topbar__title">{t.more.profile}</h1>
        </div>
      </header>

      <main className="more-body">
        <Card>
          <div className="profile-header">
            <Avatar name={user?.name ?? ''} size="lg" />
            <h2 className="profile-header__name">
              {user?.name || t.more.profileFields.notSpecified}
            </h2>
            {user?.role_label ? (
              <span className="profile-header__role">{user.role_label}</span>
            ) : null}
          </div>

          <div className="profile-fields">
            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.profileFields.name}
              </span>
              <span className="profile-field-row__value">
                {user?.name || t.more.profileFields.notSpecified}
              </span>
            </div>

            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.profileFields.email}
              </span>
              <span className="profile-field-row__value profile-field-row__value--ltr">
                {user?.email || t.more.profileFields.notSpecified}
              </span>
            </div>

            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.profileFields.role}
              </span>
              <span className="profile-field-row__value">
                {user?.role_label || t.more.profileFields.notSpecified}
              </span>
            </div>

            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.profileFields.phone}
              </span>
              <span className="profile-field-row__value profile-field-row__value--ltr">
                {user?.phone || t.more.profileFields.notSpecified}
              </span>
            </div>

            <div className="profile-field-row">
              <span className="profile-field-row__label">
                {t.more.profileFields.organizationCode}
              </span>
              <span className="profile-field-row__value profile-field-row__value--ltr">
                {organizationCode || t.more.profileFields.notSpecified}
              </span>
            </div>
          </div>
        </Card>

        {confirmingSignOut ? (
          <div className="more-confirm-box" role="alertdialog">
            <h3 className="more-confirm-box__title">
              {t.more.signOutConfirmTitle}
            </h3>
            <p className="more-confirm-box__message">
              {t.more.signOutConfirmMessage}
            </p>
            <div className="more-confirm-box__actions">
              <Button
                variant="primary"
                loading={signingOut}
                onClick={handleConfirmSignOut}
              >
                {signingOut
                  ? t.more.signingOut
                  : t.more.signOutConfirmButton}
              </Button>
              <Button
                variant="secondary"
                disabled={signingOut}
                onClick={() => setConfirmingSignOut(false)}
              >
                {t.more.cancel}
              </Button>
            </div>
          </div>
        ) : (
          <Button
            variant="secondary"
            fullWidth
            icon={<LogOut size={16} strokeWidth={1.75} />}
            onClick={() => setConfirmingSignOut(true)}
          >
            {t.more.signOut}
          </Button>
        )}
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
