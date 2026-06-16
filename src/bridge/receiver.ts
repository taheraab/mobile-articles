import { z } from 'zod';
import {
  ackResponseSchema,
  errorResponseSchema,
  type AckResponse,
  type ErrorResponse,
} from '../schema/cpl-bridge';

/**
 * Native → web request receiver.
 *
 * The native host calls `window[NATIVE_ENTRYPOINT](message)` (iOS
 * `evaluateJavaScript` / Android `evaluateJavascript`) and reads the synchronous
 * return value as the response. Components register handlers for specific
 * NativeRequest types; everything else returns a well-formed ErrorResponse so
 * native never observes a thrown JS error.
 */

/** Global function name native invokes. Must match the native side. */
export const NATIVE_ENTRYPOINT = 'cplHandleNativeRequest';

type NativeResponse = AckResponse | ErrorResponse;

interface HandlerEntry {
  schema: z.ZodType<{ _type: string }>;
  handler: (request: { _type: string }) => NativeResponse;
}

const handlers = new Map<string, HandlerEntry>();

const responseSchema = z.union([ackResponseSchema, errorResponseSchema]);

/** Build a protocol ErrorResponse. */
function errorResponse(
  code: ErrorResponse['code'],
  message: string,
): ErrorResponse {
  return { _type: 'errorResponse', code, message };
}

/** A success AckResponse, the typical reply for a handled request. */
export function ackResponse(): AckResponse {
  return { _type: 'ackResponse' };
}

/**
 * Register a handler for one NativeRequest type. Pass the request's specific
 * generated schema so the handler receives the exact request type (the
 * `NativeRequest` union infers `any`). Returns an unregister function.
 */
export function registerNativeRequestHandler<T extends { _type: string }>(
  type: T['_type'],
  schema: z.ZodType<T>,
  handler: (request: T) => NativeResponse,
): () => void {
  const entry: HandlerEntry = {
    schema: schema as z.ZodType<{ _type: string }>,
    handler: handler as HandlerEntry['handler'],
  };
  handlers.set(type, entry);
  return () => {
    if (handlers.get(type) === entry) handlers.delete(type);
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Validate and dispatch a native request, returning the response synchronously.
 * Accepts the message as an object or a JSON string.
 */
export function dispatchNativeRequest(raw: unknown): NativeResponse {
  try {
    const data = typeof raw === 'string' ? JSON.parse(raw) : raw;

    if (!isRecord(data) || typeof data._type !== 'string') {
      return errorResponse('INTERNAL_ERROR', 'Native request is not a valid message object.');
    }

    const entry = handlers.get(data._type);
    if (!entry) {
      return errorResponse('UNSUPPORTED_OPERATION', `No handler registered for "${data._type}".`);
    }

    const parsed = entry.schema.safeParse(data);
    if (!parsed.success) {
      return errorResponse('INTERNAL_ERROR', `Malformed "${data._type}": ${parsed.error.message}`);
    }

    return responseSchema.parse(entry.handler(parsed.data));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return errorResponse('INTERNAL_ERROR', message);
  }
}

declare global {
  interface Window {
    cplHandleNativeRequest?: (raw: unknown) => NativeResponse;
  }
}

/** Expose the receiver on `window` so native can reach it. Idempotent. */
export function installNativeBridge(): void {
  window[NATIVE_ENTRYPOINT] = dispatchNativeRequest;
}
