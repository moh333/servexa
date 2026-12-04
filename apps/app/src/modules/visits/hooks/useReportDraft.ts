import { useCallback, useEffect, useRef, useState } from 'react';
import { getDraft, saveDraft } from '../../../offline/drafts';
import { useOwner } from '../../../offline/useOutbox';
import type { Visit, VisitReport } from '../types';

const SAVE_AFTER_MS = 400;

/**
 * The report form's state, saved to the phone as the engineer types (after
 * a short pause, or at once when the screen closes or the app goes to the
 * background), and restored when the visit is opened again.
 */
export function useReportDraft(visit: Visit | null): {
  report: VisitReport;
  setField: (field: keyof VisitReport, value: string) => void;
  ready: boolean;
  savedAt: string | null;
} {
  const owner = useOwner();
  const visitId = visit?.id ?? null;
  const draftFor = owner && visitId ? `${owner}:${visitId}` : null;

  const [report, setReport] = useState<VisitReport>({
    findings: '',
    actions_taken: '',
    parts_used: '',
    customer_signature: '',
  });
  // Which visit's draft is loaded: the form is ready once it is this one
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const ready = draftFor !== null && loadedFor === draftFor;

  // What the server already has, for a visit with no draft on the phone
  const seed = useRef<Visit | null>(visit);
  useEffect(() => {
    seed.current = visit;
  }, [visit]);

  useEffect(() => {
    if (!owner || !visitId || !draftFor) {
      return;
    }
    let active = true;
    void getDraft(owner, visitId).then((draft) => {
      if (!active) {
        return;
      }
      const from = seed.current;
      setReport(
        draft ?? {
          findings: from?.findings ?? '',
          actions_taken: from?.actions_taken ?? '',
          parts_used: from?.parts_used ?? '',
          customer_signature: from?.customer_signature ?? '',
        },
      );
      setSavedAt(draft?.savedAt ?? null);
      setLoadedFor(draftFor);
    });
    return () => {
      active = false;
    };
  }, [owner, visitId, draftFor]);

  // The latest words typed and not yet on the phone
  const unsaved = useRef<VisitReport | null>(null);
  const flush = useCallback(() => {
    const pending = unsaved.current;
    if (!owner || !visitId || !pending) {
      return;
    }
    unsaved.current = null;
    void saveDraft(owner, visitId, pending).then(() => setSavedAt(new Date().toISOString()));
  }, [owner, visitId]);

  useEffect(() => {
    if (unsaved.current === null) {
      return;
    }
    const timer = window.setTimeout(flush, SAVE_AFTER_MS);
    return () => window.clearTimeout(timer);
  }, [report, flush]);

  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === 'hidden') {
        flush();
      }
    };
    document.addEventListener('visibilitychange', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      flush();
    };
  }, [flush]);

  const setField = useCallback((field: keyof VisitReport, value: string) => {
    setReport((current) => {
      const next = { ...current, [field]: value };
      unsaved.current = next;
      return next;
    });
  }, []);

  return { report, setField, ready, savedAt };
}
