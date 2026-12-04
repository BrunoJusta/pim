import { test, expect, type Page, type Browser } from '@playwright/test';

const FS = 'http://127.0.0.1:8080/v1/projects/demo-pim/databases/pim/documents';
const owner = { Authorization: 'Bearer owner', 'Content-Type': 'application/json' };

async function resetEmulators() {
  await fetch('http://127.0.0.1:8080/emulator/v1/projects/demo-pim/databases/pim/documents', { method: 'DELETE' });
  await fetch('http://127.0.0.1:9099/emulator/v1/projects/demo-pim/accounts', { method: 'DELETE' });
}
async function setRole(email: string, role: string) {
  const r = await fetch(FS + '/users?pageSize=100', { headers: owner });
  const j = await r.json() as { documents?: Array<{ name: string; fields: Record<string, { stringValue?: string }> }> };
  const d = (j.documents || []).find(x => x.fields.email?.stringValue === email);
  if (!d) throw new Error('utilizador não encontrado: ' + email);
  const res = await fetch('http://127.0.0.1:8080/v1/' + d.name + '?updateMask.fieldPaths=role', { method: 'PATCH', headers: owner, body: JSON.stringify({ fields: { role: { stringValue: role } } }) });
  if (!res.ok) throw new Error(await res.text());
}
async function countDocs(coll: string): Promise<number> {
  const r = await fetch(FS + '/' + coll + '?pageSize=500', { headers: owner });
  const j = await r.json() as { documents?: unknown[] };
  return (j.documents || []).length;
}
async function signIn(browser: Browser, email: string, name: string, role?: string): Promise<{ page: Page; errors: string[] }> {
  const page = await (await browser.newContext()).newPage();
  const errors: string[] = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('/');
  await page.waitForSelector('#msBtn');
  await page.evaluate(([e, n]) => (window as unknown as { __pimTestSignIn: (a: string, b: string) => Promise<unknown> }).__pimTestSignIn(e, n), [email, name]);
  await expect(page.locator('#app, #gate:has-text("A aguardar aprovação")').first()).toBeVisible();
  if (role) {
    // A conta pendente recarrega sozinha quando recebe o papel; a que já estava dentro recarrega-se aqui.
    const pending = await page.locator('#gate').isVisible();
    await setRole(email, role);
    if (!pending) await page.reload();
    await expect(page.locator('#app')).toBeVisible({ timeout: 15_000 });
    if (role !== 'viewer') await expect(page.locator('#whoBox')).not.toContainText('Só leitura');
  }
  return { page, errors };
}

test.describe.configure({ mode: 'serial' });
test.beforeAll(resetEmulators);

test('conta de fora da Sogrape é recusada', async ({ browser }) => {
  const page = await (await browser.newContext()).newPage();
  await page.goto('/'); await page.waitForSelector('#msBtn');
  await page.evaluate(() => (window as unknown as { __pimTestSignIn: (a: string, b: string) => Promise<unknown> }).__pimTestSignIn('alguem@gmail.com', 'Alguém'));
  await expect(page.locator('#gateTitle')).toHaveText('Conta não autorizada');
});

test('primeira entrada fica pendente, sem dados, e abre sozinha quando é aprovada', async ({ browser }) => {
  const { page } = await signIn(browser, 'ana@sogrape.pt', 'Ana Admin');
  await expect(page.locator('#gateTitle')).toHaveText('A aguardar aprovação');
  await expect(page.locator('#app')).toBeHidden();
  await setRole('ana@sogrape.pt', 'viewer');
  await expect(page.locator('#app')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('.banner').first()).toContainText('só de leitura');
  await expect(page.locator('[data-nav="novo-projeto"]')).toBeHidden();
  expect(await countDocs('projects')).toBe(0);
});

test('administrador carrega dados de exemplo, cria projeto e o histórico fica auditado', async ({ browser }) => {
  const { page, errors } = await signIn(browser, 'ana@sogrape.pt', 'Ana Admin', 'admin');
  await expect(page.locator('#navCount')).toHaveText('5', { timeout: 15_000 });
  await expect.poll(() => countDocs('mps'), { timeout: 15_000 }).toBe(20);
  // criar projeto (contador atómico + regras de escrita)
  await page.evaluate(() => { location.hash = '#novo-projeto'; });
  await page.locator('[data-act="ftype"][data-v="Materiais"]').click();
  await page.locator('input[name="name"]').fill('Projeto emulador');
  await page.locator('select[name="origin"]').selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Seguinte' }).first().click();
  await page.locator('#x0-req-descSap').fill('COPO EMULADOR');
  await page.locator('#x0-req-tipoMat').selectOption('Promocional');
  await page.getByRole('button', { name: 'Seguinte' }).first().click();
  await page.locator('main button[type="submit"]').last().click();
  const year = new Date().getFullYear();
  await expect(page.locator('#toasts')).toContainText(`Projeto P-${year}-0001 criado`);
  await expect.poll(() => countDocs('projects'), { timeout: 10_000 }).toBe(6);
  expect(errors).toEqual([]);
});

test('alterações de uma pessoa aparecem em tempo real a outra', async ({ browser }) => {
  const a = await signIn(browser, 'ana@sogrape.pt', 'Ana Admin', 'admin');
  const b0 = await signIn(browser, 'rui@sogrape.pt', 'Rui Editor', 'viewer');
  await expect(b0.page.locator('main .banner').first()).toContainText('só de leitura');
  // promoção em direto: a interface desbloqueia sem recarregar
  await setRole('rui@sogrape.pt', 'editor');
  await expect(b0.page.locator('#whoBox')).toContainText('Editor', { timeout: 10_000 });
  await expect(b0.page.locator('main .banner').first()).toBeHidden({ timeout: 10_000 });
  // Ana abre o material; Rui conclui uma tarefa do fluxo de rotulagem
  for (const p of [a.page, b0.page]) {
    await p.evaluate(() => { location.hash = '#materiais'; });
    await p.getByRole('link', { name: /CR GAZELA VVR 75 CAN EN\/FR/ }).click();
  }
  const btn = b0.page.locator('[data-act="wf-done"]:not([disabled])').first();
  const t = await btn.getAttribute('data-t');
  await btn.click();
  await expect(b0.page.locator('#toasts')).toContainText('Tarefa ' + t);
  await expect(a.page.locator(`#wfc-${String(t).replace('.', '-')}`)).toContainText('Concluída', { timeout: 10_000 });
  // Histórico com o autor certo
  await a.page.getByRole('tab', { name: /Histórico/ }).click();
  await expect(a.page.locator('main')).toContainText('Tarefa ' + t);
  expect(a.errors).toEqual([]); expect(b0.errors).toEqual([]);
});
