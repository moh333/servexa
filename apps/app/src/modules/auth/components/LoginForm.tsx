import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Card, Input } from '@servexa/shared';
import { useLocale } from '@servexa/shared';
import { apiError, type ParsedApiError } from '@servexa/shared';
import {
  clearTenant,
  getTenant,
  subscribeAuthEvents,
  tenantFromHost,
} from '@servexa/shared';
import { useAuth } from '../hooks/useAuth';
import { TenantField } from './TenantField';
import '../auth.css';

const KNOWN_LOGIN_FIELDS = new Set(['tenant', 'email', 'password']);

export function LoginForm() {
  const { login } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string } | null;
  const redirectTo =
    state?.from && state.from !== '/login' ? state.from : '/';

  // On a tenant's subdomain the hostname is the tenant: no field to type it in
  const [hostTenant] = useState<string | null>(() => tenantFromHost());
  const [storedTenant, setStoredTenant] = useState<string | null>(() =>
    getTenant(),
  );
  const [editingTenant, setEditingTenant] = useState<boolean>(
    () => !getTenant(),
  );
  const [tenantInput, setTenantInput] = useState<string>(
    () => getTenant() ?? '',
  );
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [hasSubmitted, setHasSubmitted] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [serverError, setServerError] = useState<ParsedApiError | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeAuthEvents((event) => {
      if (event === 'bad_tenant') {
        setStoredTenant(null);
        setEditingTenant(true);
      }
    });
    return unsubscribe;
  }, []);

  const handleClearStoredTenant = () => {
    clearTenant();
    setStoredTenant(null);
    setTenantInput('');
    setEditingTenant(true);
    setServerError(null);
    setHasSubmitted(false);
  };

  const activeTenant = (
    hostTenant ?? (editingTenant ? tenantInput : (storedTenant ?? tenantInput))
  ).trim();

  const serverFieldError = (key: string): string | undefined => {
    const list = serverError?.errors?.[key];
    return Array.isArray(list) && list.length > 0 ? list.join(' ') : undefined;
  };

  // Validation errors appear only after the first submit attempt, never on mount
  const tenantFieldError =
    serverFieldError('tenant') ??
    (hasSubmitted && !activeTenant ? t.errors.tenantRequired : undefined);
  const emailFieldError =
    serverFieldError('email') ??
    (hasSubmitted && !email.trim() ? t.errors.emailRequired : undefined);
  const passwordFieldError =
    serverFieldError('password') ??
    (hasSubmitted && !password ? t.errors.passwordRequired : undefined);

  const unmatchedErrors: string[] = [];
  if (serverError?.errors) {
    for (const [key, messages] of Object.entries(serverError.errors)) {
      if (!KNOWN_LOGIN_FIELDS.has(key) && Array.isArray(messages)) {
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
    setHasSubmitted(true);
    setServerError(null);

    if (!activeTenant) {
      setEditingTenant(true);
      return;
    }

    if (!email.trim() || !password) {
      return;
    }

    setSubmitting(true);
    try {
      await login({
        tenant: activeTenant,
        email,
        password,
      });
      setStoredTenant(activeTenant);
      setEditingTenant(false);
      navigate(redirectTo, { replace: true });
    } catch (err: unknown) {
      const parsed = apiError(err);
      setServerError(parsed);

      const currentStored = getTenant();
      if (!currentStored) {
        setStoredTenant(null);
        setEditingTenant(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card>
      <div className="login-card__header">
        <h1 className="login-card__title">{t.auth.loginTitle}</h1>
        <p className="login-card__subtitle">{t.auth.loginSubtitle}</p>
      </div>

      <form className="login-form" onSubmit={handleSubmit} noValidate>
        {serverError?.message || unmatchedErrors.length > 0 ? (
          <div className="login-error-alert" role="alert">
            <AlertCircle
              size={20}
              strokeWidth={1.75}
              className="login-error-alert__icon"
            />
            <div className="login-error-alert__content">
              {serverError?.message ? (
                <p className="login-error-alert__title">
                  {serverError.message}
                </p>
              ) : null}
              {unmatchedErrors.length > 0 ? (
                <ul className="login-error-alert__list">
                  {unmatchedErrors.map((msg, idx) => (
                    <li key={`${idx}-${msg}`}>{msg}</li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ) : null}

        {hostTenant ? null : (
          <TenantField
            storedTenant={storedTenant}
            editing={editingTenant}
            value={tenantInput}
            error={tenantFieldError}
            disabled={submitting}
            onChange={setTenantInput}
            onClearStoredTenant={handleClearStoredTenant}
          />
        )}

        <Input
          label={t.auth.emailLabel}
          type="email"
          placeholder={t.auth.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leadingIcon={<Mail size={20} strokeWidth={1.75} />}
          error={emailFieldError}
          autoComplete="email"
          dir="ltr"
          disabled={submitting}
        />

        <Input
          label={t.auth.passwordLabel}
          type="password"
          placeholder={t.auth.passwordPlaceholder}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leadingIcon={<Lock size={20} strokeWidth={1.75} />}
          showPasswordLabel={t.auth.showPassword}
          hidePasswordLabel={t.auth.hidePassword}
          error={passwordFieldError}
          autoComplete="current-password"
          dir="ltr"
          disabled={submitting}
        />

        <Button
          type="submit"
          variant="primary"
          fullWidth
          loading={submitting}
        >
          {submitting ? t.auth.submittingLogin : t.auth.submitLogin}
        </Button>
      </form>
    </Card>
  );
}
