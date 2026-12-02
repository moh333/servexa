import { CheckCircle2, Clock, MapPin, SkipForward } from 'lucide-react';
import { formatTime, interpolate, useLocale } from '@servexa/shared';
import type { ScheduleVisit } from '../types';

/** Board card state: scheduled, arrived (with time), completed or skipped. */
export function VisitStateChip({ visit }: { visit: ScheduleVisit }) {
  const { locale, t } = useLocale();
  const states = t.portal.visits.board.states;

  switch (visit.status) {
    case 'in_progress':
      return (
        <span className="portal-visit-state portal-visit-state--arrived">
          <MapPin size={14} strokeWidth={2} aria-hidden="true" />
          {interpolate(states.arrived, {
            time: formatTime(visit.arrived_at, locale),
          })}
        </span>
      );
    case 'completed':
      return (
        <span className="portal-visit-state portal-visit-state--completed">
          <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
          {states.completed}
        </span>
      );
    case 'skipped':
      return (
        <span className="portal-visit-state portal-visit-state--skipped">
          <SkipForward size={14} strokeWidth={2} aria-hidden="true" />
          {states.skipped}
        </span>
      );
    default:
      return (
        <span className="portal-visit-state portal-visit-state--scheduled">
          <Clock size={14} strokeWidth={2} aria-hidden="true" />
          {states.scheduled}
        </span>
      );
  }
}
