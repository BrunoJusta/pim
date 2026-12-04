/* Ligação ao Firebase (projeto sogrape-ai-studio): Auth com Microsoft, Firestore, Storage e Functions. */
import { initializeApp, type FirebaseApp } from 'firebase/app';
import {
  getAuth, connectAuthEmulator, OAuthProvider, signInWithPopup, signInWithCredential, signOut, onAuthStateChanged, type Auth, type User,
} from 'firebase/auth';
import {
  initializeFirestore, connectFirestoreEmulator, collection, doc, getDocs, onSnapshot, writeBatch,
  runTransaction, serverTimestamp, getDoc, setDoc, type Firestore,
} from 'firebase/firestore';
import { getStorage, connectStorageEmulator, ref, uploadBytes, getBlob, type FirebaseStorage } from 'firebase/storage';
import { getFunctions, connectFunctionsEmulator, httpsCallable, type Functions } from 'firebase/functions';
import type { AppConfig } from '../config';
import { COLLS, type Backend, type Coll, type Doc, type Snapshot, type WriteOp } from './store';

export interface FirebaseCtx {
  app: FirebaseApp; auth: Auth; db: Firestore; storage: FirebaseStorage; functions: Functions;
}

export function connectFirebase(cfg: AppConfig): FirebaseCtx {
  if (!cfg.firebase) throw new Error('Configuração do Firebase em falta');
  const app = initializeApp(cfg.firebase);
  const auth = getAuth(app);
  const db = initializeFirestore(app, { ignoreUndefinedProperties: true }, cfg.firestoreDb);
  const storage = getStorage(app, cfg.firebase.storageBucket ? 'gs://' + cfg.firebase.storageBucket : undefined);
  const functions = getFunctions(app, 'europe-west1');
  if (cfg.useEmulators) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectStorageEmulator(storage, '127.0.0.1', 9199);
    connectFunctionsEmulator(functions, '127.0.0.1', 5001);
  }
  return { app, auth, db, storage, functions };
}

export function microsoftSignIn(fb: FirebaseCtx, tenantId: string): Promise<unknown> {
  const p = new OAuthProvider('microsoft.com');
  const params: Record<string, string> = { prompt: 'select_account' };
  if (tenantId) params.tenant = tenantId;
  p.setCustomParameters(params);
  p.addScope('email'); p.addScope('profile');
  return signInWithPopup(fb.auth, p);
}

/** Só para emuladores (testes E2E): o emulador de Auth aceita um id token em JSON sem assinatura. */
export function emulatorSignIn(fb: FirebaseCtx, email: string, name: string): Promise<unknown> {
  const idToken = JSON.stringify({ sub: 'sub-' + email, email, name, email_verified: true });
  return signInWithCredential(fb.auth, new OAuthProvider('microsoft.com').credential({ idToken }));
}

export function watchAuth(fb: FirebaseCtx, cb: (u: User | null) => void): () => void {
  return onAuthStateChanged(fb.auth, cb);
}

export function logout(fb: FirebaseCtx): Promise<void> { return signOut(fb.auth); }

export interface UserDoc {
  uid: string; name: string; email: string;
  role: 'admin' | 'editor' | 'viewer' | 'disabled' | 'pending';
  profiles: string[];
  createdAt?: unknown; lastLogin?: unknown;
}

/** Garante o documento do utilizador. Na primeira entrada fica pendente (não lê nada) até um administrador lhe dar um papel. */
export async function ensureUserDoc(fb: FirebaseCtx, u: User): Promise<UserDoc> {
  const r = doc(fb.db, 'users', u.uid);
  const snap = await getDoc(r);
  if (snap.exists()) {
    const d = snap.data() as UserDoc;
    const name = (u.displayName || '').slice(0, 120);
    await setDoc(r, name && name !== d.name ? { lastLogin: serverTimestamp(), name } : { lastLogin: serverTimestamp() }, { merge: true }).catch(() => undefined);
    return { ...d, ...(name ? { name } : {}), uid: u.uid };
  }
  const d: UserDoc = { uid: u.uid, name: u.displayName || u.email || 'Sem nome', email: (u.email || '').toLowerCase(), role: 'pending', profiles: [] };
  await setDoc(r, { ...d, createdAt: serverTimestamp(), lastLogin: serverTimestamp() });
  return d;
}

/** Segue só o documento do próprio utilizador (serve para a conta pendente saber quando foi aprovada). */
export function watchMe(fb: FirebaseCtx, uid: string, cb: (u: UserDoc | null) => void): () => void {
  return onSnapshot(doc(fb.db, 'users', uid), s => cb(s.exists() ? ({ ...(s.data() as UserDoc), uid: s.id }) : null), () => cb(null));
}

export async function listUsers(fb: FirebaseCtx): Promise<UserDoc[]> {
  const s = await getDocs(collection(fb.db, 'users'));
  return s.docs.map(d => ({ ...(d.data() as UserDoc), uid: d.id }));
}

export function watchUsers(fb: FirebaseCtx, cb: (us: UserDoc[]) => void): () => void {
  return onSnapshot(collection(fb.db, 'users'), s => cb(s.docs.map(d => ({ ...(d.data() as UserDoc), uid: d.id }))));
}

export async function updateUser(fb: FirebaseCtx, uid: string, patch: Partial<Pick<UserDoc, 'role' | 'profiles'>>): Promise<void> {
  await setDoc(doc(fb.db, 'users', uid), patch, { merge: true });
}

/** Backend Firestore do Store: um documento por entidade, escritas em lotes atómicos. */
export class FirestoreBackend implements Backend {
  constructor(private fb: FirebaseCtx, private uid: () => string) {}

  async loadAll(): Promise<Snapshot> {
    const out = Object.fromEntries(COLLS.map(c => [c, {}])) as unknown as Snapshot;
    await Promise.all(COLLS.map(async c => {
      const s = await getDocs(collection(this.fb.db, c));
      s.forEach(d => { out[c][d.id] = d.data() as Doc; });
    }));
    return out;
  }

  async write(ops: WriteOp[]): Promise<void> {
    for (let i = 0; i < ops.length; i += 400) {
      const b = writeBatch(this.fb.db);
      for (const op of ops.slice(i, i + 400)) {
        const r = doc(this.fb.db, op.coll, op.id);
        if (op.data) b.set(r, { ...op.data, _by: this.uid(), _at: serverTimestamp() });
        else b.delete(r);
      }
      await b.commit();
    }
  }

  subscribe(cb: (c: Coll, id: string, d: Doc | null) => void): () => void {
    const uns = COLLS.map(c => onSnapshot(collection(this.fb.db, c), s => {
      s.docChanges().forEach(ch => {
        if (ch.doc.metadata.hasPendingWrites) return;
        cb(c, ch.doc.id, ch.type === 'removed' ? null : (ch.doc.data() as Doc));
      });
    }, err => console.error('Subscrição ' + c, err)));
    return () => uns.forEach(u => u());
  }

  async nextCounter(name: string): Promise<number> {
    const r = doc(this.fb.db, 'counters', name);
    return runTransaction(this.fb.db, async tx => {
      const s = await tx.get(r);
      const n = ((s.exists() ? (s.data().value as number) : 0) || 0) + 1;
      tx.set(r, { value: n, _by: this.uid(), _at: serverTimestamp() });
      return n;
    });
  }
}

/** Ficheiros (fichas técnicas em PDF). */
export async function uploadFt(fb: FirebaseCtx, mpsId: string, v: number, file: File): Promise<string> {
  const safe = file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
  const path = `ft/${mpsId}/v${v}-${safe}`;
  await uploadBytes(ref(fb.storage, path), file, { contentType: 'application/pdf' });
  return path;
}

/** Abre a FT por um URL local de curta duração (blob), sem criar um URL público permanente com token. */
export async function fileUrl(fb: FirebaseCtx, path: string): Promise<string> {
  const blob = await getBlob(ref(fb.storage, path));
  const url = URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return url;
}

export function callable<I, O>(fb: FirebaseCtx, name: string) {
  const f = httpsCallable<I, O>(fb.functions, name);
  return async (input: I): Promise<O> => (await f(input)).data;
}
