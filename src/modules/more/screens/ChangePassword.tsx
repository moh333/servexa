import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Home,
  Lock,
  MoreHorizontal,
  ShieldAlert,
} from 'lucide-react';
import { changePasswordRequest } from '../../auth';
import {
  BottomNav,
  Button,
  Card,
  Input,
  LanguageToggle,
  ThemeToggle,
  type BottomNavProps,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { apiError, type ParsedApiError } from '../../../shared/lib/client';
import '../more.css';

const KNOWN_PASSWORD_FIELDS = new Set([
  'current_password',
  'password',
  'password_confirmation',
]);

export function ChangePassword() {
  const { dir, t } = useLocale();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState<string>('');
  const [newPassword, setNewPassword] = useState<string>('');
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const [clientConfirmError, setClientConfirmError] = useState<string | null>(
    null,
  );
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<ParsedApiError | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const BackIcon = dir === 'rtl' ? ArrowRight : ArrowLeft;

  const fieldError = (key: string): string | undefined => {
    const list = serverError?.errors?.[key];
    return Array.isArray(list) && list.length > 0 ? list.join(' ') : undefined;
  };

  const currentPasswordError = fieldError('current_password');
  const newPasswordError = fieldError('password');
  const confirmPasswordError =
    clientConfirmError ?? fieldError('password_confirmation');

  const hasFieldError =
    Boolean(currentPasswordError) ||
    Boolean(newPasswordError) ||
    Boolean(confirmPasswordError);

  const unmatchedErrors: string[] = [];
  if (serverError?.errors) {
    for (const [key, messages] of Object.entries(serverError.errors)) {
      if (!KNOWN_PASSWORD_FIELDS.has(key) && Array.isArray(messages)) {
        for (const msg of messages) {
          if (msg) {
            unmatchedErrors.push(msg);
          }
        }
      }
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setClientConfirmError(null);
    setServerError(null);

    if (newPassword !== confirmPassword) {
      setClientConfirmError(t.more.passwordFields.mismatchError);
      return;
    }

    setSubmitting(true);
    try {
      const msg = await changePasswordRequest({
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });
      setSuccessMessage(msg);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: unknown) {
      setServerError(apiError(err));
    } finally {
      setSubmitting(false);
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
          <h1 className="more-topbar__title">{t.more.changePassword}</h1>
        </div>
      </header>

      <main className="more-body">
        <Card>
          {successMessage ? (
            <div className="profile-edit-form">
              <div className="more-alert more-alert--success" role="status">
                <CheckCircle2
                  size={20}
                  strokeWidth={1.75}
                  className="more-alert__icon"
                />
                <span>{successMessage}</span>
              </div>

              <Button
                type="button"
                variant="primary"
                fullWidth
                onClick={() => navigate('/more')}
              >
                {t.more.passwordFields.done}
              </Button>
            </div>
          ) : (
            <form
              className="profile-edit-form"
              onSubmit={handleSubmit}
              noValidate
            >
              {(!hasFieldError && serverError?.message) ||
              unmatchedErrors.length > 0 ? (
                <div className="more-alert more-alert--error" role="alert">
                  <AlertCircle
                    size={20}
                    strokeWidth={1.75}
                    className="more-alert__icon"
                  />
                  <div className="more-alert__content">
                    {serverError?.message ? (
                      <p>{serverError.message}</p>
                    ) : null}
                    {unmatchedErrors.length > 0 ? (
                      <ul className="more-alert__list">
                        {unmatchedErrors.map((msg, idx) => (
                          <li key={`${idx}-${msg}`}>{msg}</li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <Input
                label={t.more.passwordFields.currentPassword}
                type="password"
                placeholder={t.more.passwordFields.currentPasswordPlaceholder}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                leadingIcon={<Lock size={20} strokeWidth={1.75} />}
                showPasswordLabel={t.auth.showPassword}
                hidePasswordLabel={t.auth.hidePassword}
                error={currentPasswordError}
                autoComplete="current-password"
                dir="ltr"
                disabled={submitting}
                required
              />

              <Input
                label={t.more.passwordFields.newPassword}
                type="password"
                placeholder={t.more.passwordFields.newPasswordPlaceholder}
                helperText={t.more.passwordFields.newPasswordHelper}
                value={newPassword}
                onChange={(e) => {
                  setNewPassword(e.target.value);
                  if (clientConfirmError) {
                    setClientConfirmError(null);
                  }
                }}
                leadingIcon={<Lock size={20} strokeWidth={1.75} />}
                showPasswordLabel={t.auth.showPassword}
                hidePasswordLabel={t.auth.hidePassword}
                error={newPasswordError}
                autoComplete="new-password"
                dir="ltr"
                disabled={submitting}
                required
              />

              <Input
                label={t.more.passwordFields.confirmPassword}
                type="password"
                placeholder={t.more.passwordFields.confirmPasswordPlaceholder}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  if (clientConfirmError) {
                    setClientConfirmError(null);
                  }
                }}
                leadingIcon={<Lock size={20} strokeWidth={1.75} />}
                showPasswordLabel={t.auth.showPassword}
                hidePasswordLabel={t.auth.hidePassword}
                error={confirmPasswordError}
                autoComplete="new-password"
                dir="ltr"
                disabled={submitting}
                required
              />

              <div className="profile-edit-actions">
                <Button
                  type="submit"
                  variant="primary"
                  loading={submitting}
                  disabled={submitting}
                >
                  {submitting
                    ? t.more.passwordFields.submitting
                    : t.more.passwordFields.submit}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={submitting}
                  onClick={() => navigate('/more')}
                >
                  {t.more.cancel}
                </Button>
              </div>
            </form>
          )}
        </Card>
      </main>

      <BottomNav items={navItems} ariaLabel={t.nav.ariaLabel} />
    </div>
  );
}
