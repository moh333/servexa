import { useEffect, useState } from 'react';
import { useLocale } from '@servexa/shared';
import { listEngineers } from '../api/visits.api';
import type { EngineerOption } from '../types';

export function useEngineers(): { engineers: EngineerOption[]; loading: boolean } {
  const { locale } = useLocale();
  const [engineers, setEngineers] = useState<EngineerOption[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let active = true;

    listEngineers()
      .then((items) => {
        if (active) {
          setEngineers(items);
        }
      })
      .catch(() => {
        // The engineer list is auxiliary; selects stay empty on failure
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [locale]);

  return { engineers, loading };
}
