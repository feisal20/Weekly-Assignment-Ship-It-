/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly DEV: boolean;
  readonly VITE_API_URL?: string;
  readonly VITE_ENABLED_MODULES?: string;
  readonly VITE_FEATURE_EVENTS?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv; }
