import { useEffect, useRef, useState } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { WifiOff } from 'lucide-react';
import { AuthProvider, useAuthContext } from '@servexa/shared';
import { outboxOwnerFor, setOutboxOwner, startOutboxSync } from '../offline/outbox';
import { SyncNotices } from '../modules/visits';
import { LocaleProvider, useLocale } from '@servexa/shared';
import { ThemeProvider } from '@servexa/shared';
import { AppRouter } from './router';
import './app.css';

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

  // Lets the screens make room for the strip while it shows
  useEffect(() => {
    document.body.classList.toggle('app-offline', !isOnline);
  }, [isOnline]);

  if (isOnline) {
    return null;
  }

  return (
    <div className="offline-banner" role="status" aria-live="polite">
      <WifiOff size={18} style={{ flexShrink: 0 }} />
      <span className="app-offline__text">{t.field.offline}</span>
    </div>
  );
}

/** Sends the signed-in engineer's queued work, now and whenever the network returns. */
function OutboxSync() {
  const { user } = useAuthContext();
  const owner = user ? outboxOwnerFor(user.id) : null;

  useEffect(() => {
    startOutboxSync();
  }, []);

  useEffect(() => {
    void setOutboxOwner(owner);
  }, [owner]);

  return user ? <SyncNotices /> : null;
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
      <OutboxSync />
    </div>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          {/* Remembers the signed-in user so the app opens with no signal */}
          <AuthProvider rememberUserKey="servexa_app_user">
            <AppShell />
          </AuthProvider>
        </BrowserRouter>
      </LocaleProvider>
    </ThemeProvider>
  );
}

export default App;
