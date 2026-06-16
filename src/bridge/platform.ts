/**
 * Runtime platform, published by the native host as a global `cplPlatform`.
 *
 * `ios` / `android` mean we're inside a native WebView and should talk to the
 * real native bridge. `web` (or an unset/unknown value, e.g. a plain browser
 * during development) means there is no native host, so requests are served
 * from local mocks instead.
 */
export type Platform = 'android' | 'ios' | 'web';

const PLATFORMS: readonly Platform[] = ['android', 'ios', 'web'];

declare global {
  interface Window {
    cplPlatform?: string;
  }
}

/** The current platform; defaults to `web` when unset or unrecognized. */
export function getPlatform(): Platform {
  const value = window.cplPlatform;
  return PLATFORMS.includes(value as Platform) ? (value as Platform) : 'web';
}

/** True when there is no native host and requests should be mocked. */
export function isWeb(): boolean {
  return getPlatform() === 'web';
}
