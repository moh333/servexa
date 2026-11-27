import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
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

export function App() {
  return (
    <ThemeProvider>
      <LocaleProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <AuthProvider>
            <div className="app-shell">
              <OfflineBanner />
              <AppRouter />
            </div>
          </AuthProvider>
        </BrowserRouter>
      </LocaleProvider>
    </ThemeProvider>
  );
}

export default App;
