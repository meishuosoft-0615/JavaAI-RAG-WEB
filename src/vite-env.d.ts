/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string;
  readonly VITE_API_PROXY_TARGET: string;
  readonly VITE_USE_CHAT_SSE?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
