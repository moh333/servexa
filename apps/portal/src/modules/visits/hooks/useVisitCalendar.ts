import { useEffect, useState } from 'react';
import { apiError, useLocale } from '@servexa/shared';
import { getVisitCalendar } from '../api/visits.api';
import type { ScheduleVisit } from '../types';

interface CalendarResult {
  key: string;
  visits: ScheduleVisit[];
  error: string | null;
}

export function useVisitCalendar(
  from: string,
  to: string,
  engineerId: number | '',
): { visits: ScheduleVisit[]; loading: boolean; error: string | null } {
  const { locale, t } = useLocale();
  const requestKey = `${from}|${to}|${engineerId}|${locale}`;
  const [result, setResult] = useState<CalendarResult | null>(null);

  useEffect(() => {
    let active = true;

    getVisitCalendar({ from, to, engineer_id: engineerId })
      .then((visits) => {
        if (active) {
          setResult({ key: requestKey, visits, error: null });
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setResult({
            key: requestKey,
            visits: [],
            error: apiError(err, t.portal.visits.calendar.loadFailed).message,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [from, to, engineerId, requestKey, t.portal.visits.calendar.loadFailed]);

  // Until the new range arrives, keep showing the previous one, marked loading.
  return {
    visits: result?.visits ?? [],
    loading: result?.key !== requestKey,
    error: result?.key === requestKey ? result.error : null,
  };
}
