import { useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import {
  BottomSheet,
  Button,
  enablePush,
  markPushPromptOffered,
  pushConfig,
  pushPermission,
  pushPromptOffered,
  pushSupport,
  shouldOfferPushPrompt,
  useLocale,
} from '@servexa/shared';

/**
 * Offered once, right after the engineer completes a visit: by then they
 * know what the app is for, so the browser's permission prompt that follows
 * is one they can answer. Nothing shows where push cannot work, or once the
 * browser has been asked.
 */
export function PushPrompt({ trigger }: { trigger: boolean }) {
  const { t } = useLocale();
  const [open, setOpen] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);

  useEffect(() => {
    if (!trigger || pushPromptOffered()) {
      return;
    }
    let cancelled = false;
    pushConfig()
      .then((config) => {
        if (!cancelled && shouldOfferPushPrompt({
          support: pushSupport(),
          permission: pushPermission(),
          serverEnabled: config.enabled,
          alreadyOffered: pushPromptOffered(),
        })) {
          setOpen(true);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [trigger]);

  const close = () => {
    markPushPromptOffered();
    setOpen(false);
  };

  const handleEnable = async () => {
    setBusy(true);
    try {
      // From the tap itself: iOS only shows the permission prompt for a user gesture
      await enablePush();
    } catch {
      // The More screen says what state push is in and lets them retry
    } finally {
      setBusy(false);
      close();
    }
  };

  return (
    <BottomSheet
      open={open}
      title={t.notifications.prompt.title}
      closeLabel={t.controls.closeSheet}
      onClose={close}
      footer={
        <>
          <Button type="button" variant="secondary" disabled={busy} onClick={close}>
            {t.notifications.prompt.later}
          </Button>
          <Button type="button" variant="primary" loading={busy} icon={<BellRing size={16} strokeWidth={1.75} />} onClick={() => void handleEnable()}>
            {t.notifications.prompt.enable}
          </Button>
        </>
      }
    >
      <p className="more-prose__body">{t.notifications.prompt.body}</p>
    </BottomSheet>
  );
}
