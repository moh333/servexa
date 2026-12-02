import { useId } from 'react';
import { AlertCircle, X } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import type { ParsedApiError } from '../../lib/client';
import { Button } from './Button';
import './ui.css';

export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel?: string;
  loading?: boolean;
  apiError?: ParsedApiError | null;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  loading = false,
  apiError = null,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const { t } = useLocale();
  const titleId = useId();

  if (!open) {
    return null;
  }

  return (
    <div
      className="ui-dialog-backdrop"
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
        className="ui-dialog ui-dialog--sm"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="ui-dialog__header">
          <h2 id={titleId} className="ui-dialog__title">
            {title}
          </h2>
          <button
            type="button"
            className="ui-dialog__close"
            disabled={loading}
            onClick={onClose}
            aria-label={t.controls.closeSheet}
          >
            <X size={20} strokeWidth={1.75} />
          </button>
        </header>

        <div className="ui-dialog__body">
          {apiError?.message ? (
            <div className="ui-dialog__alert" role="alert">
              <AlertCircle size={20} strokeWidth={1.75} />
              <span>{apiError.message}</span>
            </div>
          ) : null}

          <p className="ui-dialog__message">{message}</p>
        </div>

        <footer className="ui-dialog__footer">
          <Button
            type="button"
            variant="secondary"
            disabled={loading}
            onClick={onClose}
          >
            {cancelLabel ?? t.portal.common.cancel}
          </Button>
          <Button
            type="button"
            variant="primary"
            loading={loading}
            onClick={onConfirm}
          >
            {loading ? t.portal.common.processing : confirmLabel}
          </Button>
        </footer>
      </div>
    </div>
  );
}
