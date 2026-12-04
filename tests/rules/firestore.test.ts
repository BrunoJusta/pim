import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, deleteDoc, serverTimestamp, updateDoc, type Firestore } from 'firebase/firestore';

let env: RulesTestEnvironment;
const ms = (email: string) => ({ email, firebase: { sign_in_provider: 'microsoft.com' } } as any);

function db(uid: string, email = uid + '@sogrape.pt', provider = 'microsoft.com'): Firestore {
  return env.authenticatedContext(uid, { email, firebase: { sign_in_provider: provider } } as any).firestore() as unknown as Firestore;
}
const stamp = (uid: string, d: Record<string, unknown>) => ({ ...d, _by: uid, _at: serverTimestamp() });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-pim',
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
afterAll(async () => { await env?.cleanup(); });
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async c => {
    const f = c.firestore();
    for (const [uid, role] of [['admin', 'admin'], ['ed', 'editor'], ['vi', 'viewer'], ['off', 'disabled'], ['pe', 'pending']]) {
      await setDoc(doc(f, 'users', uid), { uid, name: uid, email: uid + '@sogrape.pt', role, profiles: [] });
    }
    await setDoc(doc(f, 'projects', 'p1'), { id: 'p1', name: 'X', _by: 'ed' });
    await setDoc(doc(f, 'log', 'l1'), { id: 'l1', uid: 'ed', _by: 'ed' });
    await setDoc(doc(f, 'counters', 'project-2027'), { value: 3 });
  });
});

describe('acesso', () => {
  it('anónimos e contas de fora não leem nada', async () => {
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore() as any, 'projects', 'p1')));
    await assertFails(getDoc(doc(db('x', 'x@gmail.com'), 'projects', 'p1')));
    await assertFails(getDoc(doc(db('x', 'x@sogrape.pt.evil.com'), 'projects', 'p1')));
  });
  it('só aceita login Microsoft', async () => {
    await assertFails(getDoc(doc(db('ed', 'ed@sogrape.pt', 'password'), 'projects', 'p1')));
  });
  it('conta Sogrape sem registo no PIM ou desativada não lê', async () => {
    await assertFails(getDoc(doc(db('novo'), 'projects', 'p1')));
    await assertFails(getDoc(doc(db('off'), 'projects', 'p1')));
  });
  it('leitor lê mas não escreve', async () => {
    await assertSucceeds(getDoc(doc(db('vi'), 'projects', 'p1')));
    await assertFails(setDoc(doc(db('vi'), 'projects', 'p2'), stamp('vi', { id: 'p2' })));
  });
  it('coleções desconhecidas estão fechadas', async () => {
    await assertFails(getDoc(doc(db('admin'), 'outra', 'x')));
    await assertFails(setDoc(doc(db('admin'), 'outra', 'x'), { a: 1 }));
  });
});

describe('escrita de dados', () => {
  it('editor escreve com _by e _at corretos', async () => {
    await assertSucceeds(setDoc(doc(db('ed'), 'projects', 'p2'), stamp('ed', { id: 'p2' })));
    await assertFails(setDoc(doc(db('ed'), 'projects', 'p3'), { id: 'p3' }));
    await assertFails(setDoc(doc(db('ed'), 'projects', 'p3'), stamp('admin', { id: 'p3' })));
    await assertFails(setDoc(doc(db('ed'), 'projects', 'p3'), { id: 'p3', _by: 'ed', _at: new Date(2020, 1, 1) }));
  });
  it('só o administrador elimina pedidos; editores eliminam produtos e materiais', async () => {
    await assertFails(deleteDoc(doc(db('ed'), 'projects', 'p1')));
    await assertSucceeds(deleteDoc(doc(db('admin'), 'projects', 'p1')));
    await assertSucceeds(setDoc(doc(db('ed'), 'mps', 'm1'), stamp('ed', { id: 'm1' })));
    await assertSucceeds(deleteDoc(doc(db('ed'), 'mps', 'm1')));
  });
  it('histórico só se acrescenta, em nome de quem escreve', async () => {
    await assertSucceeds(setDoc(doc(db('ed'), 'log', 'l2'), stamp('ed', { id: 'l2', uid: 'ed' })));
    await assertFails(setDoc(doc(db('ed'), 'log', 'l3'), stamp('ed', { id: 'l3', uid: 'admin' })));
    await assertFails(setDoc(doc(db('ed'), 'log', 'l1'), stamp('ed', { id: 'l1', uid: 'ed', x: 1 })));
    await assertFails(deleteDoc(doc(db('admin'), 'log', 'l1')));
  });
  it('meta só aceita os documentos conhecidos', async () => {
    await assertSucceeds(setDoc(doc(db('ed'), 'meta', 'owners'), stamp('ed', { map: {} })));
    await assertFails(setDoc(doc(db('ed'), 'meta', 'outra'), stamp('ed', { map: {} })));
  });
  it('rascunhos guardam o formulário como texto', async () => {
    await assertSucceeds(setDoc(doc(db('ed'), 'drafts', 'd1'), stamp('ed', { id: 'd1', form: '{}' })));
    await assertFails(setDoc(doc(db('ed'), 'drafts', 'd2'), stamp('ed', { id: 'd2', form: { a: 1 } })));
  });
  it('contador só sobe de 1 em 1', async () => {
    await assertSucceeds(setDoc(doc(db('ed'), 'counters', 'project-2027'), stamp('ed', { value: 4 })));
    await assertFails(setDoc(doc(db('ed'), 'counters', 'project-2027'), stamp('ed', { value: 9 })));
    await assertSucceeds(setDoc(doc(db('ed'), 'counters', 'project-2028'), stamp('ed', { value: 1 })));
  });
});

describe('utilizadores', () => {
  it('primeira entrada cria o próprio registo só como pendente', async () => {
    const f = db('novo');
    await assertFails(setDoc(doc(f, 'users', 'novo'), { uid: 'novo', name: 'Novo', email: 'novo@sogrape.pt', role: 'admin', profiles: [] }));
    await assertFails(setDoc(doc(f, 'users', 'novo'), { uid: 'novo', name: 'Novo', email: 'novo@sogrape.pt', role: 'viewer', profiles: [] }));
    await assertFails(setDoc(doc(f, 'users', 'outro'), { uid: 'outro', name: 'Novo', email: 'novo@sogrape.pt', role: 'pending', profiles: [] }));
    await assertFails(setDoc(doc(f, 'users', 'novo'), { uid: 'novo', name: 'Novo', email: 'outro@sogrape.pt', role: 'pending', profiles: [] }));
    await assertSucceeds(setDoc(doc(f, 'users', 'novo'), { uid: 'novo', name: 'Novo', email: 'novo@sogrape.pt', role: 'pending', profiles: [], createdAt: serverTimestamp() }));
  });
  it('conta pendente só lê o próprio registo', async () => {
    await assertSucceeds(getDoc(doc(db('pe'), 'users', 'pe')));
    await assertFails(getDoc(doc(db('pe'), 'users', 'vi')));
    await assertFails(getDoc(doc(db('pe'), 'projects', 'p1')));
    await assertFails(getDoc(doc(db('pe'), 'log', 'l1')));
    await assertSucceeds(updateDoc(doc(db('admin'), 'users', 'pe'), { role: 'viewer' }));
  });
  it('ninguém se promove a si próprio; o administrador muda papéis e perfis dos outros', async () => {
    await assertFails(updateDoc(doc(db('ed'), 'users', 'ed'), { role: 'admin' }));
    await assertFails(updateDoc(doc(db('admin'), 'users', 'admin'), { role: 'viewer' }));
    await assertSucceeds(updateDoc(doc(db('admin'), 'users', 'vi'), { role: 'editor', profiles: ['PDM'] }));
    await assertFails(updateDoc(doc(db('admin'), 'users', 'vi'), { role: 'root' }));
    await assertFails(updateDoc(doc(db('admin'), 'users', 'vi'), { email: 'x@sogrape.pt' }));
    await assertFails(updateDoc(doc(db('ed'), 'users', 'vi'), { role: 'editor' }));
  });
  it('o próprio só atualiza a última entrada e o nome vindo do login', async () => {
    await assertSucceeds(updateDoc(doc(db('vi'), 'users', 'vi'), { lastLogin: serverTimestamp() }));
    await assertSucceeds(updateDoc(doc(db('vi'), 'users', 'vi'), { name: 'Nome atualizado' }));
    await assertFails(updateDoc(doc(db('vi'), 'users', 'vi'), { name: 'x'.repeat(200) }));
    await assertFails(updateDoc(doc(db('vi'), 'users', 'vi'), { email: 'outro@sogrape.pt' }));
  });
});
void ms;

describe('auditoria do servidor', () => {
  it('ninguém escreve em audit pelo cliente; só administradores leem', async () => {
    await env.withSecurityRulesDisabled(async c => { await setDoc(doc(c.firestore(), 'audit', 'a1'), { coll: 'mps', op: 'update' }); });
    await assertFails(setDoc(doc(db('admin'), 'audit', 'a2'), { coll: 'mps' }));
    await assertFails(updateDoc(doc(db('admin'), 'audit', 'a1'), { op: 'delete' }));
    await assertSucceeds(getDoc(doc(db('admin'), 'audit', 'a1')));
    await assertFails(getDoc(doc(db('ed'), 'audit', 'a1')));
  });
});
