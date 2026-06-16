import { Box, Button, Container, Inline, Text } from '@amboss/design-system';
import { getPlatform } from './bridge';
import type { NativeRequest_SetAllSectionsOpen } from './schema/cpl-bridge';

/**
 * Web-only developer toolbar for simulating native → web requests.
 *
 * Buttons invoke the same `window.cplHandleNativeRequest` entry point the native
 * host uses, so the real receiver/dispatch path runs (state updates, ack, etc.).
 * Renders nothing on `ios`/`android`.
 */
export function DevToolbar() {
  if (getPlatform() !== 'web') return null;

  const simulate = (request: { _type: string }) => {
    const response = window.cplHandleNativeRequest?.(request);
    console.info('[dev-toolbar] simulated', request, '→', response);
  };

  const setAllSections = (isOpen: boolean) => {
    const request: NativeRequest_SetAllSectionsOpen = {
      _type: 'nativeRequest_SetAllSectionsOpen',
      isOpen,
    };
    simulate(request);
  };

  return (
    <Container outlined borderRadius="s">
      <Box space="xs">
        <Inline
          space="xs"
          vAlignItems="center"
          role="toolbar"
          aria-label="Simulate native requests"
        >
          <Text size="xs" weight="bold" transform="uppercase" color="secondary">
            Simulate native
          </Text>
          <Button
            variant="secondary"
            size="s"
            type="button"
            onClick={() => setAllSections(true)}
          >
            Open all sections
          </Button>
          <Button
            variant="secondary"
            size="s"
            type="button"
            onClick={() => setAllSections(false)}
          >
            Close all sections
          </Button>
        </Inline>
      </Box>
    </Container>
  );
}
