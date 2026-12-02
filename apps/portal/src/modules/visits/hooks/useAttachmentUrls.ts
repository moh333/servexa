import { useEffect, useState } from 'react';
import { fetchVisitAttachmentBlob } from '../api/visits.api';
import type { VisitAttachment } from '../types';

export interface AttachmentUrlState {
  /** Object URL per attachment id, once loaded. */
  urls: Record<number, string>;
  failed: Record<number, true>;
}

interface KeyedState extends AttachmentUrlState {
  key: string;
}

/**
 * Attachments are served only to an authenticated client, so an <img src>
 * cannot point at them. Each file is fetched as a blob with the session's
 * token and shown through an object URL, revoked when the list changes or
 * the screen unmounts.
 */
export function useAttachmentUrls(
  visitId: number,
  attachments: readonly VisitAttachment[],
): AttachmentUrlState {
  const listKey = `${visitId}:${attachments.map((a) => a.id).join(',')}`;
  const [state, setState] = useState<KeyedState>({ key: '', urls: {}, failed: {} });

  useEffect(() => {
    const controller = new AbortController();
    const created: string[] = [];
    let active = true;

    const update = (patch: (prev: KeyedState) => KeyedState) => {
      setState((prev) =>
        patch(prev.key === listKey ? prev : { key: listKey, urls: {}, failed: {} }),
      );
    };

    for (const attachment of attachments) {
      fetchVisitAttachmentBlob(visitId, attachment.id, controller.signal)
        .then((blob) => {
          const url = URL.createObjectURL(blob);
          if (!active) {
            URL.revokeObjectURL(url);
            return;
          }
          created.push(url);
          update((prev) => ({ ...prev, urls: { ...prev.urls, [attachment.id]: url } }));
        })
        .catch(() => {
          if (active) {
            update((prev) => ({
              ...prev,
              failed: { ...prev.failed, [attachment.id]: true },
            }));
          }
        });
    }

    return () => {
      active = false;
      controller.abort();
      for (const url of created) {
        URL.revokeObjectURL(url);
      }
    };
  }, [visitId, attachments, listKey]);

  // URLs from a previous list are already revoked; never hand them out.
  return state.key === listKey ? state : { urls: {}, failed: {} };
}
