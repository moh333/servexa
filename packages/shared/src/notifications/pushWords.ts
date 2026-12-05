import type { Dictionary } from '../i18n';
import type { PushStatusSnapshot } from './usePushStatus';

export type Translations = Dictionary;

/** One sentence: does anything reach this device, and what does not. */
export function pushSummary(t: Translations, status: PushStatusSnapshot): string {
  const words = t.notifications.status;
  if (status.reach === 'checking') {
    return t.notifications.settings.states.checking;
  }
  if (status.reach === 'not_configured') {
    return words.summaryNotConfigured;
  }
  if (status.reach !== 'on') {
    return words.summaryOff;
  }
  if (status.allTypesOff) {
    return words.summaryAllOff;
  }
  if (status.offTypes.length > 0) {
    return words.summarySome.replace('{types}', status.offTypes.map((type) => type.label).join(words.typesSeparator));
  }
  return words.summaryOn;
}

/** A word for a menu row: "On" only when everything arrives. */
export function pushShortState(t: Translations, status: PushStatusSnapshot): string {
  const words = t.notifications.status.short;
  if (status.reach === 'checking') {
    return words.checking;
  }
  if (status.reach !== 'on' || status.allTypesOff) {
    return words.off;
  }
  return status.offTypes.length > 0 ? words.partial : words.on;
}
