import { getPlatform } from './platform';
import { BridgeUnavailableError } from './errors';

/**
 * Low-level transport for web → native requests, abstracted over platform.
 *
 * - iOS: `WKScriptMessageHandlerWithReply` at
 *   `window.webkit.messageHandlers.cplBridge` — `postMessage(body)` returns a
 *   Promise that resolves with native's reply.
 * - Android: a `@JavascriptInterface` object at `window.cplBridge` —
 *   `postMessage(jsonString)` is synchronous and returns the response JSON string.
 *
 * The `web` platform never reaches here; `sendRequest` serves it from mocks.
 * This is the only module that touches `window.webkit` / `window.cplBridge`.
 */

/** Name native registers the handler/interface under (same on both platforms). */
export const BRIDGE_HANDLER_NAME = 'cplBridge';

/** iOS `WKScriptMessageHandlerWithReply`. */
interface WebkitMessageHandler {
  postMessage(body: unknown): Promise<unknown>;
}

/** Android `addJavascriptInterface` object: synchronous, returns a JSON string. */
interface AndroidBridge {
  postMessage(json: string): string;
}

declare global {
  interface Window {
    webkit?: {
      messageHandlers?: Record<string, WebkitMessageHandler | undefined>;
    };
    cplBridge?: AndroidBridge;
  }
}

function getIosHandler(): WebkitMessageHandler | null {
  return window.webkit?.messageHandlers?.[BRIDGE_HANDLER_NAME] ?? null;
}

function getAndroidBridge(): AndroidBridge | null {
  const bridge = window.cplBridge;
  return bridge && typeof bridge.postMessage === 'function' ? bridge : null;
}

/** iOS: post and await the Promise reply. */
function postIos(message: unknown): Promise<unknown> {
  const handler = getIosHandler();
  if (!handler) throw new BridgeUnavailableError(BRIDGE_HANDLER_NAME);
  return handler.postMessage(message);
}

/** Android: synchronous call returning the response JSON string. */
function postAndroid(message: unknown): string {
  const bridge = getAndroidBridge();
  if (!bridge) throw new BridgeUnavailableError(BRIDGE_HANDLER_NAME);
  return bridge.postMessage(JSON.stringify(message));
}

/** Whether the native transport for the current platform is present. */
export function isBridgeAvailable(): boolean {
  switch (getPlatform()) {
    case 'ios':
      return getIosHandler() !== null;
    case 'android':
      return getAndroidBridge() !== null;
    default:
      return false;
  }
}

/**
 * Post a message to native and await its raw reply. The reply may be an object
 * (iOS) or a JSON string (Android); callers normalize it.
 * @throws {BridgeUnavailableError} if no native transport is available.
 */
export async function postToNative(message: unknown): Promise<unknown> {
  switch (getPlatform()) {
    case 'ios':
      return postIos(message);
    case 'android':
      return postAndroid(message);
    default:
      // `web` is served from mocks upstream; reaching here means no native host.
      throw new BridgeUnavailableError(BRIDGE_HANDLER_NAME);
  }
}
