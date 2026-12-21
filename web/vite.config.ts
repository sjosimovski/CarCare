/**
 * vite.config.ts
 * ----------------------------------------------------------------------------
 * Vite is the dev server + bundler.
 *
 *  • The `resolve.alias` points '@carcare/shared' straight at the shared
 *    package's TypeScript SOURCE. That lets Vite compile it as part of the app
 *    (so we get instant updates and no separate build step for it).
 *  • The dev `proxy` forwards /api calls to the gateway, so `npm run dev`
 *    behaves exactly like running behind the gateway in Docker (no CORS issues).
 */

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@carcare/shared': fileURLToPath(new URL('../packages/shared/src/index.ts', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // In LOCAL dev (no Docker, no gateway) the frontend talks to the two
    // services directly. This proxy mimics what the nginx gateway does in
    // Docker: /api/auth/* → auth-service, everything else under /api → core.
    // The more specific '/api/auth' key MUST come first.
    proxy: {
      '/api/auth': { target: 'http://localhost:4001', changeOrigin: true },
      '/api': { target: 'http://localhost:4002', changeOrigin: true },
    },
  },
});
