import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { AlertTriangle, Camera, CloudUpload, ImageIcon, ImagePlus, Loader2, RotateCw, Trash2 } from 'lucide-react';
import { Lightbox, interpolate, useLocale, type LightboxItem } from '@servexa/shared';
import { compressPhoto } from '../../../offline/compressPhoto';
import { photoFileName } from '../../../offline/imageSize';
import { queuePhoto, removeOutboxItem, retryOutboxItem, type OutboxItem } from '../../../offline/outbox';
import { useOutbox } from '../../../offline/useOutbox';
import { getAttachmentFile } from '../api/visits.api';
import { useAttachments } from '../hooks/useVisitData';
import type { VisitAttachment } from '../types';

/** The server's own limit on photos per visit. */
const MAX_PHOTOS = 10;

export interface PhotoSectionProps {
  visitId: number;
  /** On site: photos can be added. Completed: the record only. */
  editable: boolean;
}

/**
 * Camera first: one button opens the rear camera, the other the gallery.
 * Each photo is compressed, queued and uploaded in the background with its
 * own progress; a failure can be retried and never holds up the report.
 */
export function PhotoSection({ visitId, editable }: PhotoSectionProps) {
  const { t } = useLocale();
  const tp = t.field.photos;
  const { data: uploaded } = useAttachments(visitId);
  const { items, progress } = useOutbox();
  const queued = useMemo(
    () => items.filter((item) => item.visitId === visitId && item.kind === 'photo'),
    [items, visitId],
  );
  const [preparing, setPreparing] = useState<number>(0);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);

  const server = uploaded ?? [];
  const remaining = MAX_PHOTOS - server.length - queued.length - preparing;

  const queuedUrls = useObjectUrls(queued);
  const serverUrls = useAttachmentUrls(visitId, server);

  const lightboxItems: LightboxItem[] = [
    ...server.flatMap((attachment, index) => {
      const src = serverUrls.get(attachment.id);
      return src ? [{ key: `s-${attachment.id}`, src, alt: interpolate(tp.photoAlt, { n: String(index + 1) }) }] : [];
    }),
    ...queued.flatMap((item, index) => {
      const src = queuedUrls.get(item.seq);
      return src ? [{ key: `q-${item.seq}`, src, alt: interpolate(tp.photoAlt, { n: String(server.length + index + 1) }) }] : [];
    }),
  ];
  const open = (key: string) => {
    const index = lightboxItems.findIndex((entry) => entry.key === key);
    setOpenIndex(index >= 0 ? index : null);
  };

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []).slice(0, Math.max(remaining, 0));
    event.target.value = '';
    if (files.length === 0) {
      return;
    }
    setPreparing((count) => count + files.length);
    const takenAt = new Date();
    for (const [index, file] of files.entries()) {
      try {
        const photo = await compressPhoto(file);
        await queuePhoto(visitId, photo, photoFileName(takenAt, server.length + queued.length + index));
      } finally {
        setPreparing((count) => count - 1);
      }
    }
  };

  const nothing = server.length === 0 && queued.length === 0 && preparing === 0;

  return (
    <section className="field-card" aria-label={tp.title}>
      <h2 className="field-card__title">
        <ImageIcon size={18} strokeWidth={1.75} aria-hidden="true" />
        {tp.title}
      </h2>

      {nothing && !editable ? <p className="field-muted">{tp.none}</p> : null}

      {!nothing ? (
        <ul className="field-photos">
          {server.map((attachment) => (
            <li key={`s-${attachment.id}`} className="field-photo">
              <button type="button" className="field-photo__open" onClick={() => open(`s-${attachment.id}`)}>
                {serverUrls.get(attachment.id) ? (
                  <img src={serverUrls.get(attachment.id)} alt="" />
                ) : (
                  <ImageIcon size={24} strokeWidth={1.5} aria-hidden="true" />
                )}
              </button>
            </li>
          ))}
          {queued.map((item) => (
            <QueuedPhoto
              key={`q-${item.seq}`}
              item={item}
              src={queuedUrls.get(item.seq)}
              fraction={progress.get(item.seq)}
              onOpen={() => open(`q-${item.seq}`)}
            />
          ))}
          {Array.from({ length: preparing }, (_, index) => (
            <li key={`p-${index}`} className="field-photo field-photo--preparing">
              <Loader2 size={20} strokeWidth={2} className="field-spin" aria-label={tp.preparing} />
            </li>
          ))}
        </ul>
      ) : null}

      {editable ? (
        remaining > 0 ? (
          <div className="field-photo-actions">
            <button type="button" className="field-action field-action--primary" onClick={() => cameraInput.current?.click()}>
              <Camera size={18} strokeWidth={1.75} aria-hidden="true" />
              {tp.camera}
            </button>
            <button type="button" className="field-action" onClick={() => galleryInput.current?.click()}>
              <ImagePlus size={18} strokeWidth={1.75} aria-hidden="true" />
              {tp.gallery}
            </button>
            <input
              ref={cameraInput}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(event) => void handleFiles(event)}
            />
            <input
              ref={galleryInput}
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(event) => void handleFiles(event)}
            />
          </div>
        ) : (
          <p className="field-muted">{interpolate(tp.limit, { max: String(MAX_PHOTOS) })}</p>
        )
      ) : null}

      <Lightbox
        items={lightboxItems}
        index={openIndex}
        onIndexChange={setOpenIndex}
        onClose={() => setOpenIndex(null)}
        labels={tp.lightbox}
      />
    </section>
  );
}

function QueuedPhoto({
  item,
  src,
  fraction,
  onOpen,
}: {
  item: OutboxItem;
  src: string | undefined;
  fraction: number | undefined;
  onOpen: () => void;
}) {
  const { t } = useLocale();
  const tp = t.field.photos;
  const refused = item.state === 'rejected';

  return (
    <li className={`field-photo${refused ? ' field-photo--refused' : ''}`}>
      <button type="button" className="field-photo__open" onClick={onOpen}>
        {src ? <img src={src} alt="" /> : null}
      </button>
      <span className="field-photo__status" role={refused ? 'alert' : 'status'}>
        {refused ? (
          <>
            <AlertTriangle size={14} strokeWidth={2} aria-hidden="true" />
            <span className="field-photo__status-text">{interpolate(tp.failed, { message: item.error ?? '' })}</span>
          </>
        ) : fraction !== undefined ? (
          <>
            <span className="field-photo__bar" style={{ inlineSize: `${Math.round(fraction * 100)}%` }} />
            <span className="field-photo__status-text">
              {interpolate(tp.uploading, { percent: String(Math.round(fraction * 100)) })}
            </span>
          </>
        ) : (
          <>
            <CloudUpload size={14} strokeWidth={2} aria-hidden="true" />
            <span className="field-photo__status-text">{tp.waiting}</span>
          </>
        )}
      </span>
      {refused ? (
        <span className="field-photo__tools">
          <button type="button" onClick={() => void retryOutboxItem(item.seq)} aria-label={tp.retry}>
            <RotateCw size={16} strokeWidth={2} />
          </button>
          <button type="button" onClick={() => void removeOutboxItem(item.seq)} aria-label={tp.remove}>
            <Trash2 size={16} strokeWidth={2} />
          </button>
        </span>
      ) : null}
    </li>
  );
}

/** Object URLs for queued photos, revoked when they leave the queue. */
function useObjectUrls(queued: readonly OutboxItem[]): Map<number, string> {
  const urls = useMemo(() => {
    const map = new Map<number, string>();
    for (const item of queued) {
      if (item.photo) {
        map.set(item.seq, URL.createObjectURL(item.photo.blob));
      }
    }
    return map;
  }, [queued]);
  useEffect(() => () => urls.forEach((url) => URL.revokeObjectURL(url)), [urls]);
  return urls;
}

/** Uploaded photos are served only to signed-in users, so they are fetched with the token. */
function useAttachmentUrls(visitId: number, attachments: readonly VisitAttachment[]): Map<number, string> {
  const [urls, setUrls] = useState<Map<number, string>>(() => new Map());
  const ids = attachments.map((attachment) => attachment.id).join(',');

  useEffect(() => {
    let active = true;
    const created: string[] = [];
    const wanted = ids ? ids.split(',').map(Number) : [];
    void Promise.all(
      wanted.map(async (id) => {
        try {
          const url = URL.createObjectURL(await getAttachmentFile(visitId, id));
          created.push(url);
          return [id, url] as const;
        } catch {
          return null;
        }
      }),
    ).then((entries) => {
      if (active) {
        setUrls(new Map(entries.filter((entry): entry is readonly [number, string] => entry !== null)));
      }
    });
    return () => {
      active = false;
      created.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [visitId, ids]);

  return urls;
}
