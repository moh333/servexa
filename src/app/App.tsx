import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { AuthProvider } from '../shared/context/AuthContext';
import { LocaleProvider, useLocale } from '../shared/context/LocaleContext';
import { ThemeProvider } from '../shared/context/ThemeContext';
import { AppRouter } from './router';

function OfflineBanner() {
  const { t } = useLocale();
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) {
    return null;
  }

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      <WifiOff size={18} style={{ flexShrink: 0 }} />
      <span>{t.errors.offlineBanner}</span>
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const shellRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const shell = shellRef.current;
    if (!shell) {
      return;
    }

    shell.removeAttribute('data-scrolled');

    const handleScroll = (event: Event) => {
      const target = event.target;
      if (!(target instanceof HTMLElement)) {
        return;
      }
      if (target.tagName !== 'MAIN') {
        return;
      }
      if (target.scrollTop > 0) {
        shell.setAttribute('data-scrolled', 'true');
      } else {
        shell.removeAttribute('data-scrolled');
      }
    };

    shell.addEventListener('scroll', handleScroll, {
      capture: true,
      passive: true,
    });

    return () => {
      shell.removeEventListener('scroll', handleScroll, {
        capture: true,
      });
    };
  }, [location.pathname]);

  return (
    <div ref={shellRef} className="app-shell">
      <OfflineBanner />
      <AppRouter />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AuthProvider>
            <AppShell />
          </AuthProvider>
        </BrowserRouter>
      </LocaleProvider>
    </ThemeProvider>
  );
}

export default App;
