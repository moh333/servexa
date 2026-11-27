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
import type { TaskStatus } from '../types';
import '../tasks.css';

export interface TransitionButtonsProps {
  currentStatus: TaskStatus;
  transitioningTo: TaskStatus | null;
  error: ParsedApiError | null;
  onTransition: (nextStatus: TaskStatus) => void;
}

interface NextAction {
  targetStatus: TaskStatus;
  label: string;
  variant: ButtonVariant;
  icon: typeof Play;
}

export function TransitionButtons({
  currentStatus,
  transitioningTo,
  error,
  onTransition,
}: TransitionButtonsProps) {
  const { t } = useLocale();

  const actions: NextAction[] = [];

  if (currentStatus === 'pending') {
    actions.push(
      {
        targetStatus: 'in_progress',
        label: t.tasks.transitions.start,
        variant: 'primary',
        icon: Play,
      },
      {
        targetStatus: 'skipped',
        label: t.tasks.transitions.skip,
        variant: 'secondary',
        icon: SkipForward,
      },
    );
  } else if (currentStatus === 'in_progress') {
    actions.push(
      {
        targetStatus: 'done',
        label: t.tasks.transitions.complete,
        variant: 'primary',
        icon: CheckCircle2,
      },
      {
        targetStatus: 'skipped',
        label: t.tasks.transitions.skip,
        variant: 'secondary',
        icon: SkipForward,
      },
    );
  } else if (currentStatus === 'skipped') {
    actions.push({
      targetStatus: 'pending',
      label: t.tasks.transitions.reopen,
      variant: 'secondary',
      icon: RotateCcw,
    });
  }

  if (actions.length === 0 && !error) {
    return null;
  }

  return (
    <section
      className="task-transitions"
      aria-label={t.tasks.transitions.sectionTitle}
    >
      <h3 className="task-transitions__title">
        {t.tasks.transitions.sectionTitle}
      </h3>

      {error ? (
        <div className="task-error-alert" role="alert">
          <AlertCircle
            size={20}
            strokeWidth={1.75}
            className="task-error-alert__icon"
          />
          <div className="task-error-alert__content">
            <p className="task-error-alert__title">{error.message}</p>
          </div>
        </div>
      ) : null}

      {actions.length > 0 ? (
        <div className="task-transitions__row">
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
                onClick={() => onTransition(action.targetStatus)}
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
