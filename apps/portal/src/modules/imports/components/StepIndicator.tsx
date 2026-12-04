import { Check } from 'lucide-react';
import { formatNumber, useLocale } from '@servexa/shared';

export type ImportStep = 'upload' | 'preview' | 'result';

const STEPS: readonly ImportStep[] = ['upload', 'preview', 'result'];

export function StepIndicator({ current }: { current: ImportStep }) {
  const { locale, t } = useLocale();
  const currentIndex = STEPS.indexOf(current);

  return (
    <ol className="portal-import-steps">
      {STEPS.map((step, index) => {
        const state = index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'todo';
        return (
          <li
            key={step}
            className={`portal-import-steps__item portal-import-steps__item--${state}`}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="portal-import-steps__marker" aria-hidden="true">
              {state === 'done' ? <Check size={14} strokeWidth={2.5} /> : formatNumber(index + 1, locale)}
            </span>
            <span>{t.portal.imports.steps[step]}</span>
          </li>
        );
      })}
    </ol>
  );
}
