/**
 * main.tsx — the browser entry point.
 * Mounts the React <App/> into the #root div from index.html and loads the
 * global styles (which include the Tailwind layers + theme variables).
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Root element #root not found');

createRoot(rootElement).render(
  // StrictMode double-invokes some logic in development to surface bugs early.
  <StrictMode>
    <App />
  </StrictMode>,
);
