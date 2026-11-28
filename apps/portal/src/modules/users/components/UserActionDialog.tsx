import { useId } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { Button, useLocale, type ParsedApiError } from '@servexa/shared';
import '../users.css';

export interface UserActionDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  loading: boolean;
  apiError: ParsedApiError | null;
  onConfirm: () => void;
  onClose: () => void;
}

export function UserActionDialog({
  open,
  title,
  message,
  confirmLabel,
  loading,
  apiError,
  onConfirm,
  onClose,
}: UserActionDialogProps) {
  const { t } = useLocale();
  const titleId = useId();

  if (!open) {
    return null;
  }

  return (
    <div
      className="portal-modal-backdrop"
      onClick={() => {
        if (!loading) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="portal-modal portal-modal--sm"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="portal-modal__header">
          <h2 id={titleId} className="portal-modal__title">
            {title}
          </h2>
          <button
            type="button"
            className="portal-modal__close"
            disabled={loading}
            onClick={onClose}
            aria-label={t.controls.closeSheet}
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </header>

        <div className="portal-modal__body">
          {apiError?.message ? (
            <div className="portal-alert portal-alert--error" role="alert">
              <AlertCircle size={20} strokeWidth={1.75} />
              <span>{apiError.message}</span>
            </div>
          ) : null}

          <p className="portal-dialog-message">{message}</p>
        </div>

        <footer className="portal-modal__footer">
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={onClose}
          >
            {t.portal.users.actions.cancel}
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={loading}
            onClick={onConfirm}
          >
            {loading ? t.portal.users.actions.processing : confirmLabel}
          </Button>
        </footer>
      </div>
    </div>
  );
}
