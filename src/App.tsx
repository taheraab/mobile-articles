import { useState } from 'react';
import { Callout, Container, H1, Stack, Text, Box } from '@amboss/design-system';
import { ackResponse, useNativeRequestHandler, useRichTextDocument } from './bridge';
import { nativeRequest_SetAllSectionsOpenSchema } from './schema/cpl-bridge';
import { DevToolbar } from './DevToolbar';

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
    <main className="app-safe-area">
        <Box space="l">
          <Stack space="xs">
            <DevToolbar />
            <br />
            <H1>Mobile Articles</H1>

            <Text size="s" color="secondary">
              Sections: {allSectionsOpen ? 'all open' : 'all closed'}
            </Text>

            {doc.status === 'loading' && (
              <Text size="s" color="secondary">Loading article…</Text>
            )}

            {doc.status === 'error' && (
              <Callout
                type="error"
                text={`Could not load article: ${doc.message}`}
              />
            )}

            {doc.status === 'ready' && (
              <Text as="p" size="m" overflowWrap="break-word" className="app__document">
                {doc.document}
              </Text>
            )}
          </Stack>
        </Box>
    </main>
  );
}
