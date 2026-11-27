import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LanguageToggle,
  Logo,
  ThemeToggle,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';
import '../auth.css';

interface LoginLocationState {
  from?: string;
}

export function Login() {
  const { user } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LoginLocationState | null;
  const redirectTo =
    state?.from && state.from !== '/login' ? state.from : '/';

  useEffect(() => {
    if (user) {
      navigate(redirectTo, { replace: true });
    }
  }, [user, navigate, redirectTo]);

  return (
    <main className="login-screen">
      <div className="login-topbar">
        <ThemeToggle />
        <LanguageToggle />
      </div>

      <div className="login-body">
        <header className="login-brand">
          <Logo height={64} loading="eager" />
          <p className="login-brand__tagline">{t.brand.tagline}</p>
        </header>

        <LoginForm />
      </div>
    </main>
  );
}
