/// <reference types="vite/client" />
interface ImportMetaEnv {
  readonly VITE_ENV_NAME?: string;
  readonly VITE_ALLOW_SEED?: string;
  readonly VITE_ALLOWED_EMAIL_DOMAINS?: string;
  readonly VITE_MS_TENANT_ID?: string;
  readonly VITE_USE_EMULATORS?: string;
  readonly VITE_SAP_MODE?: string;
  readonly VITE_AI_MODE?: string;
  readonly VITE_FIREBASE_API_KEY?: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string;
  readonly VITE_FIREBASE_PROJECT_ID?: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET?: string;
  readonly VITE_FIREBASE_APP_ID?: string;
  readonly VITE_FIRESTORE_DB?: string;
  readonly VITE_PRIVACY_URL?: string;
}
interface ImportMeta { readonly env: ImportMetaEnv }
