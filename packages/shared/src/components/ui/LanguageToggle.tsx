import { useLocale } from '../../context/LocaleContext';
import './ui.css';

export function LanguageToggle() {
  const { locale, toggleLocale, t } = useLocale();
  const targetLocale = locale === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      className="ui-icon-toggle ui-icon-toggle--square ui-icon-toggle--lang"
      onClick={toggleLocale}
      aria-label={t.controls.languageToggleLabel}
      title={t.controls.languageToggleLabel}
    >
      <span lang={targetLocale} aria-hidden="true">
        {t.controls.languageTargetShort}
      </span>
    </button>
  );
}
