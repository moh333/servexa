import { Monitor, Moon, Sun } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { useTheme } from '../../context/ThemeContext';
import './ui.css';

export function ThemeToggle() {
  const { theme, cycleTheme } = useTheme();
  const { t } = useLocale();

  const label =
    theme === 'light'
      ? t.controls.themeLight
      : theme === 'dark'
        ? t.controls.themeDark
        : t.controls.themeSystem;

  const icon =
    theme === 'light' ? (
      <Sun size={16} strokeWidth={1.75} aria-hidden="true" />
    ) : theme === 'dark' ? (
      <Moon size={16} strokeWidth={1.75} aria-hidden="true" />
    ) : (
      <Monitor size={16} strokeWidth={1.75} aria-hidden="true" />
    );

  return (
    <button
      type="button"
      className="ui-icon-toggle ui-icon-toggle--square"
      onClick={cycleTheme}
      aria-label={label}
      title={label}
    >
      {icon}
    </button>
  );
}
