import {
  Check,
} from 'lucide-react';
import {
  Card,
} from '@servexa/shared';
import { AppNav } from '../../../app/AppNav';
import { useLocale } from '@servexa/shared';
import { useTheme } from '@servexa/shared';
import type { Locale } from '@servexa/shared';
import type { ThemeMode } from '@servexa/shared';
import '../more.css';
import { AppHeader } from '../../../app/AppHeader';

export function Settings() {
  const { locale, setLocale, t } = useLocale();
  const { theme, setTheme } = useTheme();


  return (
    <div className="more-screen">
      <AppHeader title={t.more.settings} />

      <main className="more-body">
        <Card className="more-prose">
          <h2 className="more-prose__heading">{t.more.language}</h2>
          <div className="more-option-list">
            {(['ar', 'en'] as const).map((code: Locale) => {
              const isActive = locale === code;
              return (
                <button
                  key={code}
                  type="button"
                  className={`more-option-btn ${isActive ? 'more-option-btn--active' : ''}`.trim()}
                  onClick={() => setLocale(code)}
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
        </Card>

        <Card className="more-prose">
          <h2 className="more-prose__heading">{t.more.theme}</h2>
          <div className="more-option-list">
            {(['light', 'dark', 'system'] as const).map((mode: ThemeMode) => {
              const isActive = theme === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  className={`more-option-btn ${isActive ? 'more-option-btn--active' : ''}`.trim()}
                  onClick={() => setTheme(mode)}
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
        </Card>
      </main>

      <AppNav active="more" />
    </div>
  );
}
