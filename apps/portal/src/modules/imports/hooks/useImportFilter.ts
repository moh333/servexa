import { useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';

/** A list's ?import= filter: only what that import created. */
export function useImportFilter(): { importId: number | null; clear: () => void } {
  const [params, setParams] = useSearchParams();
  const raw = Number(params.get('import'));
  const importId = Number.isInteger(raw) && raw > 0 ? raw : null;

  const clear = useCallback(() => {
    setParams(
      (previous) => {
        const next = new URLSearchParams(previous);
        next.delete('import');
        return next;
      },
      { replace: true },
    );
  }, [setParams]);

  return { importId, clear };
}
