export { BRIDGE_HANDLER_NAME, isBridgeAvailable } from './messageHandler';
export { getPlatform, isWeb, type Platform } from './platform';
export { requestRichTextDocument } from './client';
export {
  NATIVE_ENTRYPOINT,
  installNativeBridge,
  registerNativeRequestHandler,
  ackResponse,
} from './receiver';
export { useNativeRequestHandler } from './useNativeRequestHandler';
export { useRichTextDocument, type RichTextDocumentState } from './useRichTextDocument';
export { BridgeError, BridgeUnavailableError } from './errors';
