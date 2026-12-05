import { useState } from 'react';
import { useLocale } from '../context/LocaleContext';
import { Button } from '../components/ui/Button';
import { apiError } from '../lib/client';
import type { NotificationPreference } from './api';
import { disablePush, enablePush } from './push';
import { refreshPushStatus, setPushPreference, usePushStatus, type PushStatusSnapshot } from './usePushStatus';
import { pushSummary, type Translations } from './pushWords';
import './notifications.css';

/**
 * Why pushes do not arrive and what to do about it. Blocked permission is
 * spelled out with where to re-allow it on this kind of device, since the
 * app cannot ask again.
 */
export function PushStateHelp({ status }: { status: PushStatusSnapshot }) {
  const { t } = useLocale();
  const states = t.notifications.settings.states;
  switch (status.reach) {
    case 'denied':
      return (
        <>
          <p className="notif-help">{t.notifications.denied.intro}</p>
          <p className="notif-help notif-help--steps">{t.notifications.denied[status.deniedHelp]}</p>
        </>
      );
    case 'not_asked':
      return <p className="notif-help">{t.notifications.banner.notAsked}</p>;
    case 'no_token':
      return <p className="notif-help">{t.notifications.banner.noToken}</p>;
    case 'ios_needs_install':
      return <p className="notif-help">{states.iosNeedsInstall}</p>;
    case 'ios_too_old':
      return <p className="notif-help">{states.iosTooOld}</p>;
    case 'unsupported':
      return <p className="notif-help">{states.unsupported}</p>;
    default:
      return null;
  }
}

/**
 * The button that can change the state, if any: enable where the browser can
 * still be asked; "check again" where it is blocked (re-prompting is
 * impossible, but the user may have allowed it in settings).
 */
export function PushStateAction({ status, onError }: { status: PushStatusSnapshot; onError: (message: string) => void }) {
  const { t } = useLocale();
  const [busy, setBusy] = useState<boolean>(false);

  const run = async (action: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await action();
    } catch {
      onError(t.notifications.settings.enableFailed);
    } finally {
      await refreshPushStatus();
      setBusy(false);
    }
  };

  if (status.canEnable) {
    return (
      <Button variant="primary" loading={busy} onClick={() => void run(enablePush)}>
        {t.notifications.banner.enable}
      </Button>
    );
  }
  if (status.reach === 'denied') {
    return (
      <Button variant="secondary" loading={busy} onClick={() => void run(refreshPushStatus)}>
        {t.notifications.banner.checkAgain}
      </Button>
    );
  }
  return null;
}

function permissionWord(t: Translations, status: PushStatusSnapshot): string {
  const words = t.notifications.status;
  switch (status.permission) {
    case 'granted':
      return words.permissionGranted;
    case 'denied':
      return words.permissionDenied;
    case 'default':
      return words.permissionDefault;
    default:
      return words.permissionUnavailable;
  }
}

function registrationWord(t: Translations, status: PushStatusSnapshot): string {
  const words = t.notifications.status;
  if (status.reach !== 'on') {
    return words.notRegistered;
  }
  return status.token === 'registered' ? words.registered : words.registrationUnknown;
}

function offTypesWord(t: Translations, status: PushStatusSnapshot): string {
  const words = t.notifications.status;
  if (status.allTypesOff) {
    return words.offTypesAll;
  }
  return status.offTypes.length > 0 ? status.offTypes.map((type) => type.label).join(words.typesSeparator) : words.offTypesNone;
}

/**
 * This device's push state in words (permission, registration, the types
 * switched off), the button that can change it, and the per-type switches
 * (kept on the server, so they follow the user to every device). "On" is
 * said only when something will actually arrive.
 */
export function PushSettings() {
  const { t } = useLocale();
  const status = usePushStatus();
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [savingType, setSavingType] = useState<string | null>(null);

  const handleDisable = async () => {
    setBusy(true);
    setError(null);
    try {
      await disablePush();
    } finally {
      await refreshPushStatus();
      setBusy(false);
    }
  };

  const handleToggle = async (preference: NotificationPreference, pushEnabled: boolean) => {
    setSavingType(preference.type);
    setError(null);
    try {
      await setPushPreference(preference.type, pushEnabled);
    } catch (err) {
      setError(apiError(err).message);
    } finally {
      setSavingType(null);
    }
  };

  const words = t.notifications.status;
  const checking = status.reach === 'checking';
  const preferences = status.preferences;

  return (
    <div className="notif-settings">
      <p className={`notif-settings__state ${status.muted ? 'notif-settings__state--warn' : ''}`.trim()} role="status">
        {pushSummary(t, status)}
      </p>

      {!checking && status.reach !== 'not_configured' ? (
        <dl className="notif-facts">
          <div className="notif-facts__row">
            <dt>{words.permission}</dt>
            <dd className={status.permission === 'granted' ? '' : 'notif-facts__bad'}>{permissionWord(t, status)}</dd>
          </div>
          <div className="notif-facts__row">
            <dt>{words.registration}</dt>
            <dd className={status.reach === 'on' ? '' : 'notif-facts__bad'}>{registrationWord(t, status)}</dd>
          </div>
          {preferences && preferences.length > 0 ? (
            <div className="notif-facts__row">
              <dt>{words.offTypes}</dt>
              <dd className={status.offTypes.length > 0 ? 'notif-facts__bad' : ''}>{offTypesWord(t, status)}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      <PushStateHelp status={status} />

      <div className="notif-settings__actions">
        <PushStateAction status={status} onError={setError} />
        {status.reach === 'on' ? (
          <Button variant="secondary" loading={busy} onClick={() => void handleDisable()}>
            {t.notifications.settings.disable}
          </Button>
        ) : null}
      </div>

      {error ? <p className="notif-settings__state notif-settings__state--warn" role="alert">{error}</p> : null}

      {preferences && preferences.length > 0 ? (
        <>
          <h3 className="notif-settings__types-title">{t.notifications.settings.typesTitle}</h3>
          <p className="notif-settings__hint">
            {status.reach === 'on' ? t.notifications.settings.typesHint : t.notifications.settings.typesHintNoPush}
          </p>
          <div>
            {preferences.map((preference) => (
              <label key={preference.type} className="notif-toggle">
                <span>{preference.label}</span>
                <input
                  type="checkbox"
                  role="switch"
                  checked={preference.push_enabled}
                  disabled={savingType === preference.type}
                  onChange={(event) => void handleToggle(preference, event.target.checked)}
                />
              </label>
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
