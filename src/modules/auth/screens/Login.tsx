import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LanguageToggle,
  Logo,
  ThemeToggle,
} from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import { LoginForm } from '../components/LoginForm';
import { useAuth } from '../hooks/useAuth';
import '../auth.css';

export function Login() {
  const { user } = useAuth();
  const { t } = useLocale();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/', { replace: true });
    }
  }, [user, navigate]);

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
