import { CloudUpload } from 'lucide-react';
import { useLocale } from '@servexa/shared';
import type { VisitStatus } from '../types';

export interface VisitStateChipProps {
  status: VisitStatus;
  overdue?: boolean;
  /** Arrival, photos or the report are still on the phone only. */
  pending?: boolean;
}

export function VisitStateChip({ status, overdue = false, pending = false }: VisitStateChipProps) {
  const { t } = useLocale();
  const ts = t.field.state;
  const late = overdue && status === 'scheduled';

  return (
    <span className="field-chips">
      <span className={`field-chip field-chip--${late ? 'overdue' : status}`}>
        {late ? ts.overdue : ts[status]}
      </span>
      {pending ? (
        <span className="field-chip field-chip--pending">
          <CloudUpload size={13} strokeWidth={2} aria-hidden="true" />
          {ts.pending}
        </span>
      ) : null}
    </span>
  );
}
