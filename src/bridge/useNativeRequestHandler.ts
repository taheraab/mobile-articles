import { useEffect, useRef } from 'react';
import type { z } from 'zod';
import { registerNativeRequestHandler } from './receiver';
import type { AckResponse, ErrorResponse } from '../schema/cpl-bridge';

/**
 * Register a handler for a native request for the lifetime of the component.
 *
 * The handler is kept in a ref so the latest closure (and current state setters)
 * runs without re-registering on every render; registration happens once per
 * `type` and is torn down on unmount.
 */
export function useNativeRequestHandler<T extends { _type: string }>(
  type: T['_type'],
  schema: z.ZodType<T>,
  handler: (request: T) => AckResponse | ErrorResponse,
): void {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    return registerNativeRequestHandler(type, schema, (request) =>
      handlerRef.current(request),
    );
    // `schema`/`type` identify the registration; the handler is read via ref.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, schema]);
}
