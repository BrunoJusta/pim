/* Configuração por ambiente (variáveis VITE_*). Ver .env.example e docs/operacao.md. */
export type Mode = 'local' | 'firebase';

export interface AppConfig {
  mode: Mode;
  envName: string;
  allowSeed: boolean;
  allowedEmailDomains: string[];
  msTenantId: string;
  useEmulators: boolean;
  sapMode: 'simulated' | 'functions';
  aiMode: 'simulated' | 'functions';
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    appId: string;
  } | null;
  firestoreDb: string;
  privacyUrl: string;
}

const env = import.meta.env;
const flag = (v: unknown, def = false) => (v === undefined || v === '' ? def : String(v) === 'true');

export function readConfig(): AppConfig {
  const hasFirebase = !!env.VITE_FIREBASE_PROJECT_ID;
  return {
    mode: hasFirebase ? 'firebase' : 'local',
    envName: env.VITE_ENV_NAME || (hasFirebase ? 'prod' : 'local'),
    allowSeed: flag(env.VITE_ALLOW_SEED, !hasFirebase),
    allowedEmailDomains: String(env.VITE_ALLOWED_EMAIL_DOMAINS || 'sogrape.pt').split(',').map(s => s.trim().toLowerCase()).filter(Boolean),
    msTenantId: env.VITE_MS_TENANT_ID || '',
    useEmulators: flag(env.VITE_USE_EMULATORS),
    sapMode: env.VITE_SAP_MODE === 'functions' ? 'functions' : 'simulated',
    aiMode: env.VITE_AI_MODE === 'functions' ? 'functions' : 'simulated',
    firebase: hasFirebase ? {
      apiKey: env.VITE_FIREBASE_API_KEY || '',
      authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || '',
      projectId: env.VITE_FIREBASE_PROJECT_ID || '',
      storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || '',
      appId: env.VITE_FIREBASE_APP_ID || '',
    } : null,
    firestoreDb: env.VITE_FIRESTORE_DB || 'pim',
    privacyUrl: /^https:\/\//.test(env.VITE_PRIVACY_URL || '') ? String(env.VITE_PRIVACY_URL) : '',
  };
}

export function emailAllowed(email: string | null | undefined, domains: string[]): boolean {
  const e = String(email || '').toLowerCase();
  return domains.some(d => e.endsWith('@' + d));
}
