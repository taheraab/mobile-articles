/** Thrown when the native message handler is not present (e.g. running in a
 *  plain browser during development, not inside the iOS WebView). */
export class BridgeUnavailableError extends Error {
  constructor(handlerName: string) {
    super(
      `Native bridge message handler "${handlerName}" is unavailable — ` +
        `not running inside the native WebView.`,
    );
    this.name = 'BridgeUnavailableError';
  }
}

/** Thrown when native replies with an ErrorResponse, or with a payload that
 *  does not match the expected schema. `code` mirrors ErrorResponse.code for
 *  protocol errors, or a synthetic code (e.g. `INVALID_RESPONSE`) otherwise. */
export class BridgeError extends Error {
  readonly code: string;

  constructor(code: string, message: string | null) {
    super(message ?? code);
    this.name = 'BridgeError';
    this.code = code;
  }
}
