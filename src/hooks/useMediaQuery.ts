import { useSyncExternalStore } from 'react';

/**
 * Live result of a CSS media query. Returns `false` on the server and during prerender, so markup
 * that depends on it is simply absent from the static HTML and appears on the client.
 */
export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const mq = window.matchMedia(query);
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    },
    () => window.matchMedia(query).matches,
    () => false
  );
}