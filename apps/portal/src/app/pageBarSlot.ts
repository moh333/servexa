import { createContext } from 'react';

/**
 * The element under the scrolling <main>, outside it, where PortalPageBar
 * renders a page's action bar.
 */
export const PageBarSlotContext = createContext<HTMLElement | null>(null);
