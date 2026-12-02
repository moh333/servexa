import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLocale } from '../../context/LocaleContext';
import { formatNumber, interpolate } from '../../lib/format';
import './ui.css';

export interface LightboxItem {
  key: string | number;
  src: string;
  alt: string;
  caption?: string;
}

export interface LightboxLabels {
  close: string;
  previous: string;
  next: string;
  /** With {current} and {total}. */
  counter: string;
}

export interface LightboxProps {
  items: readonly LightboxItem[];
  /** Index of the open item, or null when closed. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  labels: LightboxLabels;
}

/**
 * Full-screen image viewer. Escape closes; the arrow keys move in reading
 * order, so in RTL the left arrow goes to the next image.
 */
export function Lightbox({
  items,
  index,
  onIndexChange,
  onClose,
  labels,
}: LightboxProps) {
  const { dir, locale } = useLocale();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const isOpen = index !== null && index >= 0 && index < items.length;
  const total = items.length;

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || index === null) {
      return;
    }

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      const forwardKey = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      const backKey = dir === 'rtl' ? 'ArrowRight' : 'ArrowLeft';
      if (event.key === forwardKey && index < total - 1) {
        onIndexChange(index + 1);
      } else if (event.key === backKey && index > 0) {
        onIndexChange(index - 1);
      }
    };

    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [isOpen, index, total, dir, onClose, onIndexChange]);

  if (!isOpen || index === null) {
    return null;
  }

  const item = items[index];
  const PreviousIcon = dir === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = dir === 'rtl' ? ChevronLeft : ChevronRight;

  return (
    <div
      className="ui-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={item.alt}
      onClick={onClose}
    >
      <div className="ui-lightbox__toolbar" onClick={(e) => e.stopPropagation()}>
        <span className="ui-lightbox__counter">
          {interpolate(labels.counter, {
            current: formatNumber(index + 1, locale),
            total: formatNumber(total, locale),
          })}
        </span>
        <button
          ref={closeRef}
          type="button"
          className="ui-lightbox__btn"
          onClick={onClose}
          aria-label={labels.close}
        >
          <X size={22} strokeWidth={1.75} />
        </button>
      </div>

      <figure className="ui-lightbox__figure" onClick={(e) => e.stopPropagation()}>
        <img className="ui-lightbox__image" src={item.src} alt={item.alt} />
        {item.caption ? (
          <figcaption className="ui-lightbox__caption">{item.caption}</figcaption>
        ) : null}
      </figure>

      {index > 0 ? (
        <button
          type="button"
          className="ui-lightbox__btn ui-lightbox__nav ui-lightbox__nav--previous"
          onClick={(e) => {
            e.stopPropagation();
            onIndexChange(index - 1);
          }}
          aria-label={labels.previous}
        >
          <PreviousIcon size={28} strokeWidth={1.75} />
        </button>
      ) : null}
      {index < total - 1 ? (
        <button
          type="button"
          className="ui-lightbox__btn ui-lightbox__nav ui-lightbox__nav--next"
          onClick={(e) => {
            e.stopPropagation();
            onIndexChange(index + 1);
          }}
          aria-label={labels.next}
        >
          <NextIcon size={28} strokeWidth={1.75} />
        </button>
      ) : null}
    </div>
  );
}
