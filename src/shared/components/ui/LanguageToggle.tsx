import { Globe } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import './ui.css';

export function LanguageToggle() {
  const { toggleLocale, t } = useLocale();

  return (
    <button
      type="button"
      className="ui-icon-toggle"
      onClick={toggleLocale}
      aria-label={t.controls.languageToggleLabel}
      title={t.controls.languageToggleLabel}
    >
      <Globe size={16} aria-hidden="true" />
      <span className="ui-icon-toggle__label">{t.controls.languageToggleText}</span>
    </button>
  );
}
