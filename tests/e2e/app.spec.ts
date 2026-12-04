import { test, expect, type Page } from '@playwright/test';

const errors: string[] = [];
async function open(page: Page, hash = '#pedidos') {
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto('/' + hash);
  await expect(page.locator('#app')).toBeVisible();
}
test.beforeEach(async ({ page }) => { errors.length = 0; await page.addInitScript(() => { if (!sessionStorage.getItem('kept')) { localStorage.clear(); sessionStorage.setItem('kept', '1'); } }); });
test.afterEach(() => { expect(errors, errors.join('\n')).toEqual([]); });

test('arranca em modo local com dados de exemplo e todas as páginas abrem', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('heading', { level: 1, name: 'Pedidos' })).toBeVisible();
  await expect(page.locator('#navCount')).toHaveText('5');
  for (const [hash, h1] of [['#materiais', 'Materiais'], ['#tarefas', 'Tarefas'], ['#perfis', 'Perfis e campos'], ['#novo-projeto', 'Novo projeto'], ['#utilizadores', 'Utilizadores']]) {
    await page.evaluate(h => { location.hash = h; }, hash);
    await expect(page.locator('main h1').first()).toHaveText(h1);
  }
  await expect(page.locator('#staleBanner')).toBeHidden();
});

test('todas as fichas de projeto e de material abrem sem erro', async ({ page }) => {
  await open(page);
  const projs = await page.$$eval('main a[href^="#projeto-"]', as => [...new Set(as.map(a => a.getAttribute('href')))]);
  expect(projs.length).toBe(5);
  for (const h of projs) {
    await page.evaluate(x => { location.hash = x!; }, h);
    await expect(page.locator('main h1').first()).not.toHaveText(/Não foi possível|Não encontrado/);
  }
  await page.evaluate(() => { location.hash = '#materiais'; });
  const mats = await page.$$eval('main a[href^="#mps-"]', as => as.map(a => a.getAttribute('href')));
  expect(mats.length).toBeGreaterThan(10);
  for (const h of mats) {
    await page.evaluate(x => { location.hash = x!; }, h);
    await expect(page.locator('main h1').first()).not.toHaveText(/Não foi possível|Não encontrado/);
  }
});

test('ligar SKU ao SAP simulado importa a lista técnica e persiste ao recarregar', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: /Mateus Rosé 25cl · Canadá LCBO/ }).first().click();
  const sku = page.locator('input[id^="sku-"]').first();
  await sku.fill('1204870');
  await page.getByRole('button', { name: /Ligar ao SAP/ }).first().click();
  await expect(page.getByText(/SKU 1204870 ligado/)).toBeVisible({ timeout: 10_000 });
  await page.reload();
  await expect(page.locator('main')).toContainText('1204870');
});

test('SKU inexistente mostra erro e não liga', async ({ page }) => {
  await open(page);
  await page.getByRole('link', { name: /Mateus Rosé 25cl · Canadá LCBO/ }).first().click();
  await page.locator('input[id^="sku-"]').first().fill('9999999');
  await page.getByRole('button', { name: /Ligar ao SAP/ }).first().click();
  await expect(page.locator('[id^="linkmsg-"]').first()).toContainText('não existe no SAP', { timeout: 10_000 });
});

test('concluir uma tarefa do fluxo de rotulagem fica no histórico com o autor', async ({ page }) => {
  await open(page, '#materiais');
  await page.getByRole('link', { name: /CR GAZELA VVR 75 CAN EN\/FR/ }).click();
  await expect(page.locator('main h1').first()).toHaveText(/CR GAZELA VVR 75 CAN/);
  const btn = page.locator('[data-act="wf-done"]:not([disabled])').first();
  const t = await btn.getAttribute('data-t');
  await btn.click();
  await expect(page.locator('#toasts')).toContainText('Tarefa ' + t);
  await page.getByRole('tab', { name: /Histórico/ }).click();
  await expect(page.locator('main')).toContainText('Tarefa ' + t);
  const log = await page.evaluate(() => Object.values(JSON.parse(localStorage.getItem('pim-local-v1')!).docs.log) as Array<{ by: string; uid: string }>);
  expect(log.some(l => l.by === 'Utilizador local' && l.uid === 'local')).toBe(true);
});

test('criar projeto de materiais pelo wizard gera código sequencial', async ({ page }) => {
  await open(page, '#novo-projeto');
  await page.locator('[data-act="ftype"][data-v="Materiais"]').click();
  await page.locator('input[name="name"]').fill('Teste E2E · rótulo promocional');
  await page.locator('select[name="origin"]').selectOption({ index: 1 });
  await page.getByRole('button', { name: 'Seguinte' }).first().click();
  await page.locator('#x0-req-descSap').fill('COPO TESTE E2E');
  await page.locator('#x0-req-tipoMat').selectOption('Promocional');
  await page.getByRole('button', { name: 'Seguinte' }).first().click();
  await expect(page.locator('main')).toContainText('Rever');
  await page.locator('main button[type="submit"]').last().click();
  const year = new Date().getFullYear();
  await expect(page.locator('#toasts')).toContainText(`Projeto P-${year}-0001 criado`);
  await expect(page.locator('main h1').first()).toHaveText('Teste E2E · rótulo promocional');
  await expect(page.locator('#navCount')).toHaveText('6');
});
