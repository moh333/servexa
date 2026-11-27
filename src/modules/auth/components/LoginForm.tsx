import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, Mail } from 'lucide-react';
import { Button, Card, Input } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { extractApiErrorMessage } from '../../../shared/lib/client';
import {
  clearTenant,
  getTenant,
  subscribeAuthEvents,
} from '../../../shared/lib/storage';
import { useAuth } from '../hooks/useAuth';
import { TenantField } from './TenantField';
import '../auth.css';

export function LoginForm() {
  const { login } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();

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
  const [apiError, setApiError] = useState<string | null>(null);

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
    setApiError(null);
    setHasSubmitted(false);
  };

  const activeTenant = (
    editingTenant ? tenantInput : (storedTenant ?? tenantInput)
  ).trim();

  // Validation errors appear only after the first submit attempt, never on mount
  const tenantFieldError =
    hasSubmitted && !activeTenant ? t.errors.tenantRequired : undefined;
  const emailFieldError =
    hasSubmitted && !email.trim() ? t.errors.emailRequired : undefined;
  const passwordFieldError =
    hasSubmitted && !password ? t.errors.passwordRequired : undefined;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setHasSubmitted(true);
    setApiError(null);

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
      navigate('/', { replace: true });
    } catch (err: unknown) {
      // Display API's own message verbatim
      const message = extractApiErrorMessage(err);
      setApiError(message);

      // If the API rejected the tenant (400, 404, 403), storage was cleared — reveal field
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
        {apiError ? (
          <div className="login-error-alert" role="alert">
            <AlertCircle
              size={18}
              style={{ flexShrink: 0, marginBlockStart: 2 }}
            />
            <span>{apiError}</span>
          </div>
        ) : null}

        <TenantField
          storedTenant={storedTenant}
          editing={editingTenant}
          value={tenantInput}
          error={tenantFieldError}
          disabled={submitting}
          onChange={setTenantInput}
          onClearStoredTenant={handleClearStoredTenant}
        />

        <Input
          label={t.auth.emailLabel}
          type="email"
          placeholder={t.auth.emailPlaceholder}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leadingIcon={<Mail size={18} />}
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
          leadingIcon={<Lock size={18} />}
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
