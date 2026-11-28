import {
  AlertCircle,
  CheckCircle2,
  Play,
  RotateCcw,
  SkipForward,
} from 'lucide-react';
import { Button, type ButtonVariant } from '../../../shared/components/ui';
import { useLocale } from '../../../shared/context/LocaleContext';
import type { ParsedApiError } from '../../../shared/lib/client';
import type { VisitStatus } from '../types';
import '../visits.css';

export interface TransitionButtonsProps {
  currentStatus: VisitStatus;
  transitioningTo: VisitStatus | null;
  error: ParsedApiError | null;
  onTransition: (nextStatus: VisitStatus) => void;
  onRequestComplete: () => void;
}

interface NextAction {
  targetStatus: VisitStatus;
  label: string;
  variant: ButtonVariant;
  icon: typeof Play;
}

export function TransitionButtons({
  currentStatus,
  transitioningTo,
  error,
  onTransition,
  onRequestComplete,
}: TransitionButtonsProps) {
  const { t } = useLocale();

  const actions: NextAction[] = [];

  if (currentStatus === 'scheduled') {
    actions.push(
      {
        targetStatus: 'in_progress',
        label: t.visits.transitions.start,
        variant: 'primary',
        icon: Play,
      },
      {
        targetStatus: 'completed',
        label: t.visits.transitions.complete,
        variant: 'secondary',
        icon: CheckCircle2,
      },
      {
        targetStatus: 'skipped',
        label: t.visits.transitions.skip,
        variant: 'secondary',
        icon: SkipForward,
      },
    );
  } else if (currentStatus === 'in_progress') {
    actions.push(
      {
        targetStatus: 'completed',
        label: t.visits.transitions.complete,
        variant: 'primary',
        icon: CheckCircle2,
      },
      {
        targetStatus: 'skipped',
        label: t.visits.transitions.skip,
        variant: 'secondary',
        icon: SkipForward,
      },
    );
  } else if (currentStatus === 'skipped') {
    actions.push({
      targetStatus: 'scheduled',
      label: t.visits.transitions.reopen,
      variant: 'secondary',
      icon: RotateCcw,
    });
  }

  if (actions.length === 0 && !error) {
    return null;
  }

  return (
    <section
      className="visit-transitions"
      aria-label={t.visits.transitions.sectionTitle}
    >
      <h3 className="visit-transitions__title">
        {t.visits.transitions.sectionTitle}
      </h3>

      {error ? (
        <div className="visit-error-alert" role="alert">
          <AlertCircle
            size={20}
            strokeWidth={1.75}
            className="visit-error-alert__icon"
          />
          <div className="visit-error-alert__content">
            <p className="visit-error-alert__title">{error.message}</p>
          </div>
        </div>
      ) : null}

      {actions.length > 0 ? (
        <div className="visit-transitions__row">
          {actions.map((action) => {
            const Icon = action.icon;
            const isLoading = transitioningTo === action.targetStatus;
            const isBusy = transitioningTo !== null;

            return (
              <Button
                key={action.targetStatus}
                variant={action.variant}
                loading={isLoading}
                disabled={isBusy}
                icon={<Icon size={16} strokeWidth={1.75} />}
                onClick={() => {
                  if (action.targetStatus === 'completed') {
                    onRequestComplete();
                  } else {
                    onTransition(action.targetStatus);
                  }
                }}
              >
                {action.label}
              </Button>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
