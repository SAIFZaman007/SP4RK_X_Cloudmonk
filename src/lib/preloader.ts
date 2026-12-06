/**
 * Hands the boot screen over to the app.
 *
 * The screen itself - markup and CSS - lives in index.html so that it paints before any JavaScript
 * has loaded. This module only decides *when* it goes away, in three steps (see src/main.tsx):
 *
 *   1. whenReadyToReveal(): the page has loaded and web fonts have settled, so what is revealed is
 *      the final layout; but the screen has been up for at least MIN_VISIBLE_MS in total, so it
 *      reads as a deliberate moment instead of a flash (the clock starts at navigation, so a slow
 *      connection never pays this on top of its real load time); and never longer than MAX_WAIT_MS,
 *      so a hung third-party script or font cannot hold the page hostage.
 *   2. The app mounts - the heaviest moment of the whole load - while the screen is still opaque.
 *   3. whenMainThreadCalm(): wait until frames are being produced on time again, and only then
 *      start the fade. A fade that starts while the page underneath is still mounting, decoding
 *      and laying out stutters no matter how good its easing is.
 */

const MIN_VISIBLE_MS = 1000;
const MIN_VISIBLE_REDUCED_MS = 300;
const MAX_WAIT_MS = 4000;

/** A frame counts as "on time" at or under this interval (a 60Hz frame is ~16.7ms). */
const CALM_FRAME_MS = 24;
/** This many on-time frames in a row means the main thread has settled. */
const CALM_FRAMES = 5;
/** Never wait longer than this for calm: a slow device gets the fade anyway. */
const CALM_TIMEOUT_MS = 1500;

/** Longest the lift transition can take (index.html uses 900ms); the timer is only a backstop. */
const REMOVE_BACKSTOP_MS = 1600;

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function pageLoaded(): Promise<void> {
  if (document.readyState === 'complete') return Promise.resolve();
  return new Promise((resolve) => window.addEventListener('load', () => resolve(), { once: true }));
}

/** Resolves once the page is ready to be mounted and revealed. Never rejects. */
export async function whenReadyToReveal(): Promise<void> {
  const settled = Promise.all([pageLoaded(), document.fonts?.ready]).then(() => undefined);
  await Promise.race([settled.catch(() => undefined), sleep(MAX_WAIT_MS)]);

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const minimum = reduced ? MIN_VISIBLE_REDUCED_MS : MIN_VISIBLE_MS;
  // performance.now() is measured from navigation start, i.e. how long the visitor has already waited.
  const remaining = minimum - performance.now();
  if (remaining > 0) await sleep(remaining);
}

/** Resolves once CALM_FRAMES consecutive frames arrive on time, or after CALM_TIMEOUT_MS. Never rejects. */
export function whenMainThreadCalm(): Promise<void> {
  return new Promise((resolve) => {
    let calm = 0;
    let last = performance.now();
    let finished = false;

    const finish = () => {
      if (finished) return;
      finished = true;
      resolve();
    };
    // Timers still fire in a background tab where requestAnimationFrame is paused.
    setTimeout(finish, CALM_TIMEOUT_MS);

    const tick = (now: number) => {
      if (finished) return;
      calm = now - last <= CALM_FRAME_MS ? calm + 1 : 0;
      last = now;
      if (calm >= CALM_FRAMES) return finish();
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/** Fades the boot screen out, then removes it from the DOM. Safe to call more than once. */
export function dismissPreloader(): void {
  const screen = document.getElementById('preloader');
  if (!screen || screen.classList.contains('is-done')) return;

  const remove = () => screen.remove();
  screen.addEventListener('transitionend', (event) => {
    if (event.target === screen && event.propertyName === 'opacity') remove();
  });
  window.setTimeout(remove, REMOVE_BACKSTOP_MS);

  screen.classList.add('is-done');
}