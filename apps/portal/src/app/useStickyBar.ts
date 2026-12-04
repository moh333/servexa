import { useCallback, useRef, useState, type CSSProperties } from 'react';

/**
 * For a bar that sticks to the bottom of the scrolling content: measures it
 * and exposes the height as --portal-sticky-bar-height on its container, so
 * the container can keep a focused field from being scrolled in behind it.
 */
export function useStickyBar(): {
  barRef: (node: HTMLElement | null) => void;
  containerStyle: CSSProperties;
} {
  const [height, setHeight] = useState<number>(0);
  const observerRef = useRef<ResizeObserver | null>(null);

  const barRef = useCallback((node: HTMLElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!node) {
      return;
    }
    const measure = () => setHeight(Math.ceil(node.getBoundingClientRect().height));
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(measure);
      observer.observe(node);
      observerRef.current = observer;
    }
  }, []);

  return {
    barRef,
    containerStyle: { '--portal-sticky-bar-height': `${height}px` } as CSSProperties,
  };
}
