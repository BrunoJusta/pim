// Promove um utilizador do PIM a administrador (arranque do primeiro admin).
// Uso: GOOGLE_APPLICATION_CREDENTIALS=... node scripts/grant-admin.mjs pessoa@sogrape.pt
// Corre com as dependências de functions/ (firebase-admin). A pessoa tem de ter entrado no PIM pelo menos uma vez.
import { createRequire } from 'node:module';
const require = createRequire(new URL('../functions/package.json', import.meta.url));
const { initializeApp } = require('firebase-admin/app');
const { getFirestore } = require('firebase-admin/firestore');

const email = (process.argv[2] || '').toLowerCase();
if (!/^[^@]+@sogrape\.pt$/.test(email)) { console.error('Indica um email @sogrape.pt'); process.exit(1); }
initializeApp({ projectId: process.env.GCLOUD_PROJECT || 'sogrape-ai-studio' });
const db = getFirestore('pim');
const s = await db.collection('users').where('email', '==', email).get();
if (s.empty) { console.error('Sem utilizador com esse email. Pede-lhe para entrar no PIM primeiro.'); process.exit(1); }
for (const d of s.docs) { await d.ref.set({ role: 'admin' }, { merge: true }); console.log('Administrador:', d.id, email); }
