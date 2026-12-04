/* Cloud Functions do PIM (codebase "pim", região europe-west1).
   Todas exigem login com conta Sogrape e papel ativo no PIM. */
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { onCall, HttpsError, type CallableRequest } from 'firebase-functions/v2/https';
import { onDocumentWritten } from 'firebase-functions/v2/firestore';
import { setGlobalOptions, logger } from 'firebase-functions/v2';
import { NotConfiguredSapAdapter, SapNotConfiguredError, validSku, type SapAdapter } from './sap/adapter.js';
import { auditEntry } from './audit.js';
import { FtModelNotConfiguredError, FT_FIELDS, sanitizeValues, type FtModel } from './ai/analyzer.js';

initializeApp();
setGlobalOptions({ region: 'europe-west1', maxInstances: 10 });

const DB = 'pim';
const db = () => getFirestore(DB);
const ROLES = ['admin', 'editor', 'viewer'];
const DOMAIN = /^[^@]+@sogrape\.pt$/i;

async function requireRole(req: CallableRequest, allowed = ROLES): Promise<{ uid: string; role: string }> {
  const a = req.auth;
  if (!a || !DOMAIN.test(String(a.token.email || ''))) throw new HttpsError('unauthenticated', 'Entra com a conta Sogrape.');
  const u = await db().doc('users/' + a.uid).get();
  const role = (u.exists && (u.data()?.role as string)) || 'none';
  if (!allowed.includes(role)) throw new HttpsError('permission-denied', 'Sem permissão para esta operação.');
  return { uid: a.uid, role };
}

/* Adaptadores: trocar aqui quando a IT definir a API SAP e quando for escolhido o modelo de IA. */
const sap: SapAdapter = new NotConfiguredSapAdapter();
const ftModel = null as FtModel | null;

export const pimSapGateway = onCall({ enforceAppCheck: false }, async req => {
  await requireRole(req);
  const d = (req.data || {}) as { action?: string; sku?: unknown };
  try {
    if (d.action === 'catalog') return await sap.catalog();
    if (d.action === 'lookupSku') {
      if (!validSku(d.sku)) throw new HttpsError('invalid-argument', 'SKU inválido.');
      return { sku: await sap.lookupSku(d.sku.trim()) };
    }
    throw new HttpsError('invalid-argument', 'Ação desconhecida.');
  } catch (e) {
    if (e instanceof HttpsError) throw e;
    if (e instanceof SapNotConfiguredError) throw new HttpsError('failed-precondition', e.message);
    logger.error('SAP', e);
    throw new HttpsError('unavailable', 'O SAP não respondeu. Tenta de novo.');
  }
});

export const pimAnalyzeFt = onCall({ timeoutSeconds: 120, memory: '512MiB' }, async req => {
  await requireRole(req, ['admin', 'editor']);
  const d = (req.data || {}) as { mpsId?: unknown; version?: unknown; path?: unknown };
  if (typeof d.mpsId !== 'string' || typeof d.path !== 'string' || !d.path.startsWith('ft/' + d.mpsId + '/')) {
    throw new HttpsError('invalid-argument', 'Ficha técnica inválida.');
  }
  if (!ftModel) throw new HttpsError('failed-precondition', new FtModelNotConfiguredError().message);
  const bucket = getStorage().bucket(process.env.PIM_BUCKET || 'sogrape-ai-studio-pim');
  const [buf] = await bucket.file(d.path).download();
  const raw = await ftModel.extract(buf, FT_FIELDS);
  return { values: sanitizeValues(raw) };
});

/** Copia users/{uid}.role para o custom claim pimRole (usado pelas regras do Storage). */
export const pimSyncRoleClaim = onDocumentWritten({ document: 'users/{uid}', database: DB }, async ev => {
  const uid = ev.params.uid;
  const after = ev.data?.after?.data();
  const role = after && ROLES.includes(after.role) ? after.role : null;
  const user = await getAuth().getUser(uid).catch(() => null);
  if (!user) return;
  const claims = { ...(user.customClaims || {}) } as Record<string, unknown>;
  if ((claims.pimRole ?? null) === role) return;
  if (role) claims.pimRole = role; else delete claims.pimRole;
  await getAuth().setCustomUserClaims(uid, claims);
  if (after) await db().doc('users/' + uid).set({ claimsAt: FieldValue.serverTimestamp() }, { merge: true });
  logger.info('pimRole', { uid, role });
});

/** Auditoria escrita só pelo servidor (coleção `audit`, fechada ao cliente nas regras). Numa eliminação, `by` é o último autor conhecido. */
export const pimAudit = onDocumentWritten({ document: '{coll}/{docId}', database: DB }, async ev => {
  const e = auditEntry(ev.params.coll, ev.params.docId, ev.data?.before?.data(), ev.data?.after?.data());
  if (!e) return;
  await db().collection('audit').add({ ...e, at: FieldValue.serverTimestamp(), eventId: ev.id });
});
