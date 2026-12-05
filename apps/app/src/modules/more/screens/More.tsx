import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  History,
  Info,
  KeyRound,
  LogOut,
  Palette,
  Shield,
  Tag,
  User,
} from 'lucide-react';
import { useAuth } from '../../auth';
import {
  BottomSheet,
  Button,
  LanguageToggle,
  Logo,
  pushShortState,
  ThemeToggle,
  usePushStatus,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { HeaderBell } from '../../notifications';
import { useLocale } from '@servexa/shared';
import { useTheme } from '@servexa/shared';
import type { Locale } from '@servexa/shared';
import { APP_VERSION } from '@servexa/shared';
import type { ThemeMode } from '@servexa/shared';
import '../more.css';

export function More() {
  const { logout } = useAuth();
  const { dir, locale, setLocale, t } = useLocale();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();
  const pushStatus = usePushStatus();

  const [languageSheetOpen, setLanguageSheetOpen] = useState<boolean>(false);
  const [themeSheetOpen, setThemeSheetOpen] = useState<boolean>(false);
  const [signOutSheetOpen, setSignOutSheetOpen] = useState<boolean>(false);
  const [signingOut, setSigningOut] = useState<boolean>(false);

  const ChevronIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  const currentLanguageLabel =
    locale === 'ar'
      ? t.more.languageOptions.ar
      : t.more.languageOptions.en;

  const currentThemeLabel =
    theme === 'light'
      ? t.more.themeOptions.light
      : theme === 'dark'
        ? t.more.themeOptions.dark
        : t.more.themeOptions.system;

  const handleSelectLocale = (nextLocale: Locale) => {
    setLocale(nextLocale);
    setLanguageSheetOpen(false);
  };

  const handleSelectTheme = (nextTheme: ThemeMode) => {
    setTheme(nextTheme);
    setThemeSheetOpen(false);
  };

  const handleConfirmSignOut = async () => {
    setSigningOut(true);
    try {
      await logout();
    } finally {
      setSigningOut(false);
      setSignOutSheetOpen(false);
    }
  };

  return (
    <div className="more-screen">
      <header className="more-topbar">
        <div className="more-topbar__row">
          <div className="more-topbar__title-group">
            <Logo height={28} loading="lazy" />
          </div>
          <div className="more-topbar__controls">
            <HeaderBell />
            <ThemeToggle />
            <LanguageToggle />
          </div>
        </div>
        <div className="more-topbar__row">
          <h1 className="more-topbar__title">{t.more.title}</h1>
        </div>
      </header>

      <main className="more-body">
        {/* Account */}
        <section className="more-group" aria-label={t.more.groups.account}>
          <h2 className="more-group__title">{t.more.groups.account}</h2>
          <div className="more-group__card">
            <button
              type="button"
              className="more-row"
              onClick={() => navigate('/more/profile')}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <User size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.profile}</span>
              </span>
              <span className="more-row__trail">
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              className="more-row"
              onClick={() => navigate('/more/password')}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <KeyRound size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.changePassword}</span>
              </span>
              <span className="more-row__trail">
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              className="more-row more-row--danger"
              onClick={() => setSignOutSheetOpen(true)}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <LogOut size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.signOut}</span>
              </span>
            </button>
          </div>
        </section>

        {/* Preferences */}
        <section className="more-group" aria-label={t.more.groups.preferences}>
          <h2 className="more-group__title">{t.more.groups.preferences}</h2>
          <div className="more-group__card">
            <button
              type="button"
              className="more-row"
              onClick={() => navigate('/more/notifications')}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <Bell size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.notifications.settings.title}</span>
              </span>
              <span className="more-row__trail">
                <span className={pushStatus.muted ? 'more-row__state--off' : undefined}>{pushShortState(t, pushStatus)}</span>
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              className="more-row"
              onClick={() => setLanguageSheetOpen(true)}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <Globe size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.language}</span>
              </span>
              <span className="more-row__trail">
                <span>{currentLanguageLabel}</span>
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              className="more-row"
              onClick={() => setThemeSheetOpen(true)}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <Palette size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.theme}</span>
              </span>
              <span className="more-row__trail">
                <span>{currentThemeLabel}</span>
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>
          </div>
        </section>

        {/* The engineer's own past visits */}
        <section className="more-group" aria-label={t.field.history.title}>
          <div className="more-group__card">
            <button
              type="button"
              className="more-row"
              onClick={() => navigate('/more/visits')}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <History size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.field.history.title}</span>
              </span>
              <span className="more-row__trail">
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>
          </div>
        </section>

        {/* About */}
        <section className="more-group" aria-label={t.more.groups.about}>
          <h2 className="more-group__title">{t.more.groups.about}</h2>
          <div className="more-group__card">
            <button
              type="button"
              className="more-row"
              onClick={() => navigate('/more/about')}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <Info size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.about}</span>
              </span>
              <span className="more-row__trail">
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              className="more-row"
              onClick={() => navigate('/more/privacy')}
            >
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <Shield size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.privacy}</span>
              </span>
              <span className="more-row__trail">
                <ChevronIcon size={16} strokeWidth={1.75} aria-hidden="true" />
              </span>
            </button>

            <div className="more-row">
              <span className="more-row__lead">
                <span className="more-row__icon" aria-hidden="true">
                  <Tag size={20} strokeWidth={1.75} />
                </span>
                <span className="more-row__label">{t.more.version}</span>
              </span>
              <span className="more-row__trail more-row__value--ltr">
                {APP_VERSION}
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Language Bottom Sheet */}
      <BottomSheet
        open={languageSheetOpen}
        title={t.more.language}
        closeLabel={t.controls.closeSheet}
        onClose={() => setLanguageSheetOpen(false)}
      >
        <div className="more-option-list">
          {(['ar', 'en'] as const).map((code) => {
            const isActive = locale === code;
            return (
              <button
                key={code}
                type="button"
                className={`more-option-btn ${isActive ? 'more-option-btn--active' : ''}`.trim()}
                onClick={() => handleSelectLocale(code)}
                aria-pressed={isActive}
              >
                <span>{t.more.languageOptions[code]}</span>
                {isActive ? (
                  <Check size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Theme Bottom Sheet */}
      <BottomSheet
        open={themeSheetOpen}
        title={t.more.theme}
        closeLabel={t.controls.closeSheet}
        onClose={() => setThemeSheetOpen(false)}
      >
        <div className="more-option-list">
          {(['light', 'dark', 'system'] as const).map((mode) => {
            const isActive = theme === mode;
            return (
              <button
                key={mode}
                type="button"
                className={`more-option-btn ${isActive ? 'more-option-btn--active' : ''}`.trim()}
                onClick={() => handleSelectTheme(mode)}
                aria-pressed={isActive}
              >
                <span>{t.more.themeOptions[mode]}</span>
                {isActive ? (
                  <Check size={20} strokeWidth={1.75} aria-hidden="true" />
                ) : null}
              </button>
            );
          })}
        </div>
      </BottomSheet>

      {/* Sign Out Confirmation Bottom Sheet */}
      <BottomSheet
        open={signOutSheetOpen}
        title={t.more.signOutConfirmTitle}
        closeLabel={t.controls.closeSheet}
        onClose={() => setSignOutSheetOpen(false)}
        footer={
          <>
            <Button
              type="button"
              variant="secondary"
              disabled={signingOut}
              onClick={() => setSignOutSheetOpen(false)}
            >
              {t.more.cancel}
            </Button>
            <Button
              type="button"
              variant="primary"
              loading={signingOut}
              onClick={handleConfirmSignOut}
            >
              {signingOut
                ? t.more.signingOut
                : t.more.signOutConfirmButton}
            </Button>
          </>
        }
      >
        <p className="more-prose__body">{t.more.signOutConfirmMessage}</p>
      </BottomSheet>

      <AppNav active="more" />
    </div>
  );
}
