import { useEffect, useState } from 'react';
import { client } from '../lib/client';

/**
 * Photos are served only to signed-in users, so an <img src> cannot fetch
 * them: they come through the API client, with the token, and are shown
 * from an object URL. One fetch per address: the address changes when the
 * photo does, so a cached one is never stale.
 */
const cache = new Map<string, Promise<string | null>>();

function load(src: string): Promise<string | null> {
  let pending = cache.get(src);
  if (!pending) {
    pending = client
      .get<Blob>(src, { responseType: 'blob' })
      .then((response) => URL.createObjectURL(response.data))
      .catch(() => {
        // Gone or unreachable: initials now, another try next time
        cache.delete(src);
        return null;
      });
    cache.set(src, pending);
  }
  return pending;
}

/** The photo as something an <img> can show, or null while loading or without one. */
export function useAvatarImage(src: string | null | undefined): string | null {
  const direct = src && /^(blob|data):/.test(src) ? src : null;
  const [loaded, setLoaded] = useState<{ src: string; url: string | null } | null>(null);

  useEffect(() => {
    if (!src || direct) {
      return undefined;
    }
    let active = true;
    void load(src).then((url) => {
      if (active) {
        setLoaded({ src, url });
      }
    });
    return () => {
      active = false;
    };
  }, [src, direct]);

  if (direct) {
    return direct;
  }
  return src && loaded?.src === src ? loaded.url : null;
}
