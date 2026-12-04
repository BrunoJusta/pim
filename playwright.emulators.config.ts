import { defineConfig } from '@playwright/test';

/* E2E contra os emuladores do Firebase (Auth, Firestore 'pim', Storage) com as regras reais.
   Correr com: npm run test:e2e:emulators */
export default defineConfig({
  testDir: 'tests/e2e-emulators',
  timeout: 60_000,
  workers: 1,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4174', viewport: { width: 1440, height: 900 }, trace: 'off' },
  webServer: {
    command: 'npx vite build --mode emulators && npx vite preview --port 4174 --strictPort',
    url: 'http://localhost:4174',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
