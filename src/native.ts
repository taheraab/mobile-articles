/**
 * Thin seam for content injected by the native WebView host.
 *
 * The native app (iOS/Android) is expected to make the article payload available
 * on `window.__ARTICLE__` before the bundle runs (or shortly after, via a
 * postMessage bridge). This module is intentionally minimal — it only exposes a
 * typed accessor so the rest of the app never reaches into `window` directly.
 */

export interface InjectedArticle {
  /** Stable identifier of the article, supplied by the host. */
  id: string;
  /** Human-readable title. */
  title: string;
  /** Opaque content payload to hand to @amboss-mededu/content-ui later. */
  content?: unknown;
}

declare global {
  interface Window {
    __ARTICLE__?: InjectedArticle;
  }
}

/**
 * Returns the article injected by the native host, or `null` if none is present
 * yet (e.g. running standalone in a browser during development).
 */
export function getInjectedArticle(): InjectedArticle | null {
  return window.__ARTICLE__ ?? null;
}
