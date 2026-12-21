/// <reference types="vite/client" />

/**
 * Declares our custom Vite environment variables so TypeScript knows their
 * types wherever we read `import.meta.env.*`.
 */
interface ImportMetaEnv {
  /** Base URL of the API (through the gateway). Empty = same origin. */
  readonly VITE_API_BASE_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
