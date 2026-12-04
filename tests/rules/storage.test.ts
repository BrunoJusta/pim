import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, it } from 'vitest';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { ref, uploadBytes, getBytes } from 'firebase/storage';

let env: RulesTestEnvironment;
const ctx = (uid: string, role?: string, email = uid + '@sogrape.pt') =>
  env.authenticatedContext(uid, { email, ...(role ? { pimRole: role } : {}) } as any).storage();
const pdf = new Uint8Array([0x25, 0x50, 0x44, 0x46]);

beforeAll(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-pim', storage: { rules: readFileSync('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 } });
  await env.withSecurityRulesDisabled(async c => { await uploadBytes(ref(c.storage(), 'ft/m1/v1-a.pdf'), pdf, { contentType: 'application/pdf' }); });
});
afterAll(async () => { await env?.cleanup(); });

describe('fichas técnicas no Storage', () => {
  it('editor carrega PDF; não carrega outros tipos nem substitui', async () => {
    await assertSucceeds(uploadBytes(ref(ctx('ed', 'editor'), 'ft/m1/v2-b.pdf'), pdf, { contentType: 'application/pdf' }));
    await assertFails(uploadBytes(ref(ctx('ed', 'editor'), 'ft/m1/v3-c.exe'), pdf, { contentType: 'application/octet-stream' }));
    await assertFails(uploadBytes(ref(ctx('ed', 'editor'), 'ft/m1/v1-a.pdf'), pdf, { contentType: 'application/pdf' }));
  });
  it('leitor lê mas não carrega; sem papel ou de fora não lê', async () => {
    await assertSucceeds(getBytes(ref(ctx('vi', 'viewer'), 'ft/m1/v1-a.pdf')));
    await assertFails(uploadBytes(ref(ctx('vi', 'viewer'), 'ft/m1/v4.pdf'), pdf, { contentType: 'application/pdf' }));
    await assertFails(getBytes(ref(ctx('x'), 'ft/m1/v1-a.pdf')));
    await assertFails(getBytes(ref(ctx('x', 'editor', 'x@gmail.com'), 'ft/m1/v1-a.pdf')));
  });
  it('fora de ft/ está fechado', async () => {
    await assertFails(uploadBytes(ref(ctx('ed', 'editor'), 'outra/x.pdf'), pdf, { contentType: 'application/pdf' }));
  });
});
