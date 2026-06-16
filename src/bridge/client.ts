import { z } from 'zod';
import { postToNative } from './messageHandler';
import { isWeb } from './platform';
import { mockRichTextDocument } from './mocks';
import { BridgeError } from './errors';
import {
  errorResponseSchema,
  nativeResponse_RichTextDocumentSchema,
  webRequest_RichTextDocumentSchema,
  type NativeResponse_RichTextDocument,
  type WebRequest_RichTextDocument,
} from '../schema/cpl-bridge';

/**
 * Typed request/reply layer for web → native messages.
 *
 * Every WebRequest may be answered by its documented NativeResponse/WebResponse
 * or by a shared ErrorResponse, so `sendRequest` validates the reply against
 * `expected | errorResponse`, throws a {@link BridgeError} on an ErrorResponse
 * or a malformed payload, and otherwise returns the typed success value.
 */

/** Some native bridges hand back a JSON string rather than an object. */
function normalizeReply(raw: unknown): unknown {
  if (typeof raw === 'string') {
    try {
      return JSON.parse(raw);
    } catch {
      return raw;
    }
  }
  return raw;
}

async function sendRequest<T>(
  request: { _type: string },
  expected: z.ZodType<T>,
  mock: () => unknown,
): Promise<T> {
  // On the `web` platform there is no native host — serve the validated mock.
  if (isWeb()) {
    return expected.parse(mock());
  }

  const reply = normalizeReply(await postToNative(request));

  // A shared ErrorResponse can answer any request — check it first.
  const asError = errorResponseSchema.safeParse(reply);
  if (asError.success) {
    throw new BridgeError(asError.data.code, asError.data.message);
  }

  const asExpected = expected.safeParse(reply);
  if (!asExpected.success) {
    throw new BridgeError(
      'INVALID_RESPONSE',
      `Native reply did not match the expected schema for "${request._type}": ${asExpected.error.message}`,
    );
  }
  return asExpected.data;
}

/**
 * Ask native for the article's rich-text document.
 * Sends `WebRequest_RichTextDocument`, resolves with `NativeResponse_RichTextDocument`.
 */
export function requestRichTextDocument(): Promise<NativeResponse_RichTextDocument> {
  const request: WebRequest_RichTextDocument = { _type: 'webRequest_RichTextDocument' };
  // Defensive: ensure we send a well-formed request (catches schema drift).
  webRequest_RichTextDocumentSchema.parse(request);
  return sendRequest(request, nativeResponse_RichTextDocumentSchema, mockRichTextDocument);
}
