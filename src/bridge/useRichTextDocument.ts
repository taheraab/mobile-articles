import { useEffect, useState } from 'react';
import { requestRichTextDocument } from './client';

export type RichTextDocumentState =
  | { status: 'loading' }
  | { status: 'ready'; document: string }
  | { status: 'error'; message: string };

function toMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/**
 * On mount, requests the rich-text document from the native host and tracks the
 * request lifecycle. Safe under React 18 StrictMode double-invocation: a stale
 * effect run is ignored via the `cancelled` guard.
 */
export function useRichTextDocument(): RichTextDocumentState {
  const [state, setState] = useState<RichTextDocumentState>({ status: 'loading' });

  useEffect(() => {
    let cancelled = false;

    requestRichTextDocument()
      .then((reply) => {
        if (!cancelled) setState({ status: 'ready', document: reply.document });
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', message: toMessage(error) });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
