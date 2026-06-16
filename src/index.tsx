import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  CacheProvider,
  ThemeProvider,
  createCache,
  light,
} from '@amboss/design-system';
import { App } from './App';
import { installNativeBridge } from './bridge';
import './styles/app.scss';

// Expose the native → web request entry point on `window` before rendering.
installNativeBridge();

// Create the Emotion cache once so StrictMode's double-render doesn't rebuild it.
const cache = createCache({ key: 'ds' });

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root container #root not found');
}

createRoot(container).render(
  <StrictMode>
    <CacheProvider value={cache}>
      <ThemeProvider theme={light}>
        <App />
      </ThemeProvider>
    </CacheProvider>
  </StrictMode>,
);
