import { useCallback, useEffect, useState } from 'react';
import { useLocale } from '../context/LocaleContext';
import { Button } from '../components/ui/Button';
import { apiError } from '../lib/client';
import {
  fetchNotificationPreferences,
  updateNotificationPreferences,
  type NotificationPreference,
} from './api';
import {
  disablePush,
  enablePush,
  pushConfig,
  pushEnabledHere,
  pushPermission,
  pushSupport,
  type PushPermission,
} from './push';
import type { PushSupport } from './pushSupport';
import './notifications.css';

type DeviceState =
  | 'checking'
  | 'not_configured'
  | PushSupport
  | 'denied'
  | 'off'
  | 'on';

function deviceState(support: PushSupport, permission: PushPermission, serverEnabled: boolean, enabledHere: boolean): DeviceState {
  if (!serverEnabled) {
    return 'not_configured';
  }
  if (support !== 'supported') {
    return support;
  }
  if (permission === 'denied') {
    return 'denied';
  }
  return permission === 'granted' && enabledHere ? 'on' : 'off';
}

/**
 * This device's push state in plain words, the button to change it, and
 * the per-type switches (kept on the server, so they follow the user to
 * every device). Where push cannot work, it says so instead of showing a
 * switch that would do nothing.
 */
export function PushSettings() {
  const { t } = useLocale();
  const [state, setState] = useState<DeviceState>('checking');
  const [busy, setBusy] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreference[] | null>(null);
  const [savingType, setSavingType] = useState<string | null>(null);

  const refreshState = useCallback(async () => {
    try {
      const config = await pushConfig();
      setState(deviceState(pushSupport(), pushPermission(), config.enabled, pushEnabledHere()));
    } catch {
      setState(deviceState(pushSupport(), pushPermission(), true, pushEnabledHere()));
    }
  }, []);

  useEffect(() => {
    pushConfig()
      .then((config) => setState(deviceState(pushSupport(), pushPermission(), config.enabled, pushEnabledHere())))
      .catch(() => setState(deviceState(pushSupport(), pushPermission(), true, pushEnabledHere())));
    fetchNotificationPreferences().then(setPreferences).catch(() => setPreferences([]));
  }, []);

  const handleEnable = async () => {
    setBusy(true);
    setError(null);
    try {
      await enablePush();
    } catch {
      setError(t.notifications.settings.enableFailed);
    } finally {
      await refreshState();
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    setBusy(true);
    setError(null);
    try {
      await disablePush();
    } finally {
      await refreshState();
      setBusy(false);
    }
  };

  const handleToggle = async (preference: NotificationPreference, pushEnabled: boolean) => {
    setSavingType(preference.type);
    setError(null);
    setPreferences((previous) => previous?.map((item) => (item.type === preference.type ? { ...item, push_enabled: pushEnabled } : item)) ?? null);
    try {
      setPreferences(await updateNotificationPreferences([{ type: preference.type, push_enabled: pushEnabled }]));
    } catch (err) {
      setPreferences((previous) => previous?.map((item) => (item.type === preference.type ? preference : item)) ?? null);
      setError(apiError(err).message);
    } finally {
      setSavingType(null);
    }
  };

  const words = t.notifications.settings.states;
  const message: Record<DeviceState, string> = {
    checking: words.checking,
    not_configured: words.notConfigured,
    supported: words.off,
    ios_needs_install: words.iosNeedsInstall,
    ios_too_old: words.iosTooOld,
    unsupported: words.unsupported,
    denied: words.denied,
    off: words.off,
    on: words.on,
  };
  const warn = ['ios_needs_install', 'ios_too_old', 'unsupported', 'denied', 'not_configured'].includes(state);
  const canSwitch = state === 'on' || state === 'off';

  return (
    <div className="notif-settings">
      <p className={`notif-settings__state ${warn ? 'notif-settings__state--warn' : ''}`.trim()} role="status">
        <strong>{t.notifications.settings.permissionLabel} </strong>
        {message[state]}
      </p>

      {state === 'off' ? (
        <div className="notif-settings__actions">
          <Button variant="primary" loading={busy} onClick={() => void handleEnable()}>
            {t.notifications.settings.enable}
          </Button>
        </div>
      ) : null}
      {state === 'on' ? (
        <div className="notif-settings__actions">
          <Button variant="secondary" loading={busy} onClick={() => void handleDisable()}>
            {t.notifications.settings.disable}
          </Button>
        </div>
      ) : null}

      {error ? <p className="notif-settings__state notif-settings__state--warn" role="alert">{error}</p> : null}

      {preferences && preferences.length > 0 ? (
        <>
          <h3 className="notif-settings__types-title">{t.notifications.settings.typesTitle}</h3>
          <p className="notif-settings__hint">
            {canSwitch ? t.notifications.settings.typesHint : t.notifications.settings.typesHintNoPush}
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
