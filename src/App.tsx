import { useState } from 'react';
import { ackResponse, useNativeRequestHandler, useRichTextDocument } from './bridge';
import { nativeRequest_SetAllSectionsOpenSchema } from './schema/cpl-bridge';

export function App() {
  const doc = useRichTextDocument();
  const [allSectionsOpen, setAllSectionsOpen] = useState(false);

  // Native → web: native asks us to open/close all sections; we apply it and ack.
  useNativeRequestHandler(
    'nativeRequest_SetAllSectionsOpen',
    nativeRequest_SetAllSectionsOpenSchema,
    (request) => {
      setAllSectionsOpen(request.isOpen);
      return ackResponse();
    },
  );

  return (
    <main className="app">
      <h1 className="app__title">Mobile Articles</h1>

      <p className="app__status">
        Sections: {allSectionsOpen ? 'all open' : 'all closed'}
      </p>

      {doc.status === 'loading' && (
        <p className="app__status">Loading article…</p>
      )}

      {doc.status === 'error' && (
        <p className="app__status app__status--error">
          Could not load article: {doc.message}
        </p>
      )}

      {doc.status === 'ready' && (
        <article className="app__document">{doc.document}</article>
      )}
    </main>
  );
}
