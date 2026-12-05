import { useRef, useState, type CSSProperties } from 'react';
import { Camera, ImageIcon, Trash2 } from 'lucide-react';
import { useLocale } from '../context/LocaleContext';
import { Avatar } from '../components/ui/Avatar';
import { BottomSheet } from '../components/ui/BottomSheet';
import { Button } from '../components/ui/Button';
import { apiError } from '../lib/client';
import { AvatarTooLargeError, prepareAvatar } from './api';
import './avatars.css';

export interface AvatarEditorProps {
  name: string;
  src: string | null | undefined;
  /** Sends the prepared photo; resolves once the server has it. */
  onUpload: (photo: Blob, onProgress: (fraction: number) => void) => Promise<void>;
  onRemove: () => Promise<void>;
  /**
   * 'sheet' on a phone: camera or gallery, as visit photos offer.
   * 'picker' at a desk: straight to the file chooser.
   */
  chooser?: 'sheet' | 'picker';
  disabled?: boolean;
}

/**
 * A photo with a camera button over it. Progress shows on the photo itself;
 * on failure the old photo stays and the reason is said underneath.
 */
export function AvatarEditor({ name, src, onUpload, onRemove, chooser = 'picker', disabled = false }: AvatarEditorProps) {
  const { t } = useLocale();
  const ta = t.avatar;
  const [sheetOpen, setSheetOpen] = useState<boolean>(false);
  const [progress, setProgress] = useState<number | null>(null);
  const [removing, setRemoving] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const busy = progress !== null || removing;

  const handleFile = async (file: File | undefined) => {
    setSheetOpen(false);
    if (!file) {
      return;
    }
    setError(null);
    setProgress(0);
    try {
      const photo = await prepareAvatar(file);
      await onUpload(photo, setProgress);
    } catch (err) {
      setError(err instanceof AvatarTooLargeError ? ta.tooLarge : apiError(err, ta.failed).message);
    } finally {
      setProgress(null);
    }
  };

  const handleRemove = async () => {
    setError(null);
    setRemoving(true);
    try {
      await onRemove();
    } catch (err) {
      setError(apiError(err, ta.removeFailed).message);
    } finally {
      setRemoving(false);
    }
  };

  const openChooser = () => {
    if (chooser === 'sheet') {
      setSheetOpen(true);
    } else {
      galleryInput.current?.click();
    }
  };

  const percent = progress === null ? 0 : Math.round(progress * 100);

  return (
    <div className="sx-avatar-editor">
      <div className="sx-avatar-editor__photo">
        <Avatar name={name} src={src} size="xl" />
        {progress !== null ? (
          <div
            className="sx-avatar-editor__progress"
            style={{ '--sx-avatar-progress': `${percent}%` } as CSSProperties}
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={percent}
            aria-label={ta.uploading.replace('{n}', String(percent))}
          >
            <span>{percent}%</span>
          </div>
        ) : null}
        <button
          type="button"
          className="sx-avatar-editor__camera"
          onClick={openChooser}
          disabled={disabled || busy}
          aria-label={ta.change}
          title={ta.change}
        >
          <Camera size={16} strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {src ? (
        <Button
          type="button"
          variant="ghost"
          loading={removing}
          disabled={disabled || busy}
          icon={<Trash2 size={14} strokeWidth={1.75} />}
          onClick={() => void handleRemove()}
        >
          {ta.remove}
        </Button>
      ) : null}

      {error ? (
        <p className="sx-avatar-editor__error" role="alert">
          {error}
        </p>
      ) : null}

      <input
        ref={cameraInput}
        type="file"
        accept="image/*"
        capture="user"
        hidden
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />
      <input
        ref={galleryInput}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/heic,image/*"
        hidden
        onChange={(event) => {
          void handleFile(event.target.files?.[0]);
          event.target.value = '';
        }}
      />

      <BottomSheet open={sheetOpen} title={ta.chooseTitle} closeLabel={t.controls.closeSheet} onClose={() => setSheetOpen(false)}>
        <div className="sx-avatar-editor__choices">
          <Button type="button" variant="primary" icon={<Camera size={16} strokeWidth={1.75} />} onClick={() => cameraInput.current?.click()}>
            {ta.camera}
          </Button>
          <Button type="button" variant="secondary" icon={<ImageIcon size={16} strokeWidth={1.75} />} onClick={() => galleryInput.current?.click()}>
            {ta.gallery}
          </Button>
        </div>
      </BottomSheet>
    </div>
  );
}
