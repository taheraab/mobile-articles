import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { installNativeBridge } from './bridge';
import './styles/app.scss';

// Expose the native → web request entry point on `window` before rendering.
installNativeBridge();

const container = document.getElementById('root');
if (!container) {
  throw new Error('Root container #root not found');
}

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
