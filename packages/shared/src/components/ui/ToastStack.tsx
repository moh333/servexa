import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { X } from 'lucide-react';
import './toast.css';

export interface ToastItem {
  id: string;
  title: string;
  body?: string;
}

export interface ToastStackProps {
  toasts: readonly ToastItem[];
  /** Tapping a toast: it is dismissed and this is called. */
  onOpen: (id: string) => void;
  onDismiss: (id: string) => void;
  /** Names the region for screen readers. */
  label: string;
  /** Names the close button. */
  dismissLabel: string;
  /** How long each toast stays, in ms. */
  duration?: number;
}

/** Past this, a horizontal drag dismisses rather than springs back. */
const SWIPE_DISMISS_PX = 72;
/** Less movement than this is a tap, not a drag. */
const TAP_SLOP_PX = 8;

function Toast({
  toast,
  onOpen,
  onDismiss,
  dismissLabel,
  duration,
}: {
  toast: ToastItem;
  onOpen: (id: string) => void;
  onDismiss: (id: string) => void;
  dismissLabel: string;
  duration: number;
}) {
  const [offset, setOffset] = useState<number>(0);
  const [held, setHeld] = useState<boolean>(false);
  const start = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef<boolean>(false);

  // Paused while a finger is on it, so a slow swipe is not cut short
  useEffect(() => {
    if (held) {
      return undefined;
    }
    const timer = window.setTimeout(() => onDismiss(toast.id), duration);
    return () => window.clearTimeout(timer);
  }, [held, duration, onDismiss, toast.id]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    start.current = { x: event.clientX, y: event.clientY };
    moved.current = false;
    setHeld(true);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!start.current) {
      return;
    }
    const dx = event.clientX - start.current.x;
    if (!moved.current && Math.abs(dx) > TAP_SLOP_PX) {
      moved.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (moved.current) {
      setOffset(dx);
    }
  };

  const finish = () => {
    start.current = null;
    setHeld(false);
    if (Math.abs(offset) >= SWIPE_DISMISS_PX) {
      onDismiss(toast.id);
      return;
    }
    setOffset(0);
  };

  const handleOpen = () => {
    // The click that ends a drag is not a tap
    if (moved.current) {
      moved.current = false;
      return;
    }
    onOpen(toast.id);
  };

  return (
    <div
      className={`sx-toast${offset !== 0 ? ' sx-toast--dragging' : ''}`}
      style={offset !== 0 ? { transform: `translateX(${offset}px)`, opacity: Math.max(0.2, 1 - Math.abs(offset) / 240) } : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finish}
      onPointerCancel={finish}
    >
      <button type="button" className="sx-toast__main" onClick={handleOpen}>
        <span className="sx-toast__title">{toast.title}</span>
        {toast.body ? <span className="sx-toast__body">{toast.body}</span> : null}
      </button>
      <button
        type="button"
        className="sx-toast__close"
        onClick={() => onDismiss(toast.id)}
        aria-label={dismissLabel}
        title={dismissLabel}
      >
        <X size={16} strokeWidth={1.75} aria-hidden="true" />
      </button>
    </div>
  );
}

/**
 * Short-lived messages at the top of the screen, below the app's header
 * (set --sx-toast-top for its height) and clear of the notch. The region is
 * always present with role="status", so a screen reader announces each new
 * toast without focus moving to it.
 */
export function ToastStack({ toasts, onOpen, onDismiss, label, dismissLabel, duration = 6000 }: ToastStackProps) {
  return (
    <div className="sx-toast-stack" role="status" aria-live="polite" aria-label={label}>
      {toasts.map((toast) => (
        <Toast
          key={toast.id}
          toast={toast}
          onOpen={onOpen}
          onDismiss={onDismiss}
          dismissLabel={dismissLabel}
          duration={duration}
        />
      ))}
    </div>
  );
}
