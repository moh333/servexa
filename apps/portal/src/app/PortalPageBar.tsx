import { useContext, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { PageBarSlotContext } from './pageBarSlot';

export interface PortalPageBarProps {
  children: ReactNode;
  label?: string;
}

/**
 * A bar pinned to the bottom of the content column: always visible, never
 * covering the page. It takes its height from the scroll area instead of
 * being drawn over it, so no scroll position can put content behind it.
 *
 * Controls inside it are outside the page's <form> in the DOM, so a submit
 * button needs the form's id in its `form` attribute.
 */
export function PortalPageBar({ children, label }: PortalPageBarProps) {
  const slot = useContext(PageBarSlotContext);
  if (!slot) {
    return null;
  }

  return createPortal(
    <div className="portal-page-bar" role="region" aria-label={label}>
      <div className="portal-page-bar__inner">
        {children}
      </div>
    </div>,
    slot,
  );
}
