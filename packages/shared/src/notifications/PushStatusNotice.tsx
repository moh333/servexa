import { useState } from 'react';
import { BellOff } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { PushStateAction, PushStateHelp } from './PushSettings';
import { pushSummary } from './pushWords';
import { usePushStatus } from './usePushStatus';
import './notifications.css';

/**
 * For the engineers' home screen: while this device cannot receive pushes
 * (not allowed, blocked, not registered, or a browser that cannot), a banner
 * says what will be missed and how to fix it. It has no close button and
 * goes away only when notifications work: silence must not look like a
 * quiet day.
 */
export function PushOffBanner({ enabled = true }: { enabled?: boolean }) {
  const { t } = useLocale();
  const status = usePushStatus(enabled);
  const [error, setError] = useState<string | null>(null);

  if (!enabled || !status.blocked) {
    return null;
  }

  return (
    <section className="notif-off-banner" role="status" aria-label={t.notifications.banner.title}>
      <p className="notif-off-banner__head">
        <BellOff size={18} strokeWidth={1.75} aria-hidden="true" />
        {t.notifications.banner.title}
      </p>
      <p className="notif-off-banner__body">{t.notifications.banner.body}</p>
      <PushStateHelp status={status} />
      <div className="notif-off-banner__actions">
        <PushStateAction status={status} onError={setError} />
      </div>
      {error ? <p className="notif-off-banner__body" role="alert">{error}</p> : null}
    </section>
  );
}

/**
 * The portal's quieter version: one line, where the settings are, when
 * notifications do not all arrive. A manager at a desk misses less.
 */
export function PushOffLine() {
  const { t } = useLocale();
  const status = usePushStatus();

  if (!status.muted) {
    return null;
  }

  return (
    <p className="notif-off-line" role="status">
      <BellOff size={16} strokeWidth={1.75} aria-hidden="true" />
      {pushSummary(t, status)}
    </p>
  );
}
