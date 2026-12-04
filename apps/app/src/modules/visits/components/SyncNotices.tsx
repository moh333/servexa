import { useEffect, useState } from 'react';
import { useMatch } from 'react-router-dom';
import { CheckCircle2, CloudUpload, Loader2, X, XCircle } from 'lucide-react';
import { selectPlural, useLocale } from '@servexa/shared';
import { useOutbox } from '../../../offline/useOutbox';
import '../visits.css';

const SHOW_SENT_MS = 6000;

/**
 * What the outbox is doing, app-wide: how much is waiting, and a line for
 * each item it sent or the server refused. A refusal stays until dismissed;
 * the item itself stays on its visit, with the reason, until dealt with.
 */
export function SyncNotices() {
  const { locale, t } = useLocale();
  const ts = t.field.sync;
  const { items, sending, results } = useOutbox();
  const [dismissed, setDismissed] = useState<ReadonlySet<number>>(() => new Set());
  const dismiss = (id: number) => setDismissed((prev) => new Set(prev).add(id));

  // A sent item's line goes after a few seconds; a refusal stays until dismissed
  const sentIds = results.filter((result) => result.ok).map((result) => result.id).join(',');
  useEffect(() => {
    const ids = sentIds ? sentIds.split(',').map(Number) : [];
    const timers = ids.map((id) => window.setTimeout(() => dismiss(id), SHOW_SENT_MS));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [sentIds]);

  // The visit on screen shows its own state (and any refusal) in place
  const onScreen = Number(useMatch('/visits/:id')?.params.id) || null;

  // One line at a time, so it never hides the form: a refusal first, else the latest news
  const open = results.filter((result) => !dismissed.has(result.id) && result.visitId !== onScreen);
  const shown = open.find((result) => !result.ok) ?? open[0];
  const visible = shown ? [shown] : [];
  const waiting = items.filter((item) => item.state === 'pending').length;

  if (visible.length === 0 && waiting === 0) {
    return null;
  }

  return (
    <div className="field-sync" aria-live="polite">
      {waiting > 0 ? (
        <div className="field-sync__waiting">
          {sending ? (
            <Loader2 size={16} strokeWidth={2} className="field-spin" aria-hidden="true" />
          ) : (
            <CloudUpload size={16} strokeWidth={2} aria-hidden="true" />
          )}
          <span>{sending ? ts.sending : selectPlural(ts.waiting, waiting, locale)}</span>
        </div>
      ) : null}
      {visible.map((result) => (
        <div
          key={result.id}
          className={`field-sync__result field-sync__result--${result.ok ? 'ok' : 'refused'}`}
          role={result.ok ? 'status' : 'alert'}
        >
          {result.ok ? (
            <CheckCircle2 size={16} strokeWidth={2} aria-hidden="true" />
          ) : (
            <XCircle size={16} strokeWidth={2} aria-hidden="true" />
          )}
          <span>
            {result.ok ? ts.sent[result.kind] : ts.refused[result.kind]}
            {result.message ? `: ${result.message}` : ''}
          </span>
          <button
            type="button"
            className="field-sync__dismiss"
            aria-label={ts.dismiss}
            onClick={() => dismiss(result.id)}
          >
            <X size={14} strokeWidth={2} />
          </button>
        </div>
      ))}
    </div>
  );
}
