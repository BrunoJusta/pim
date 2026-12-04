/* Arranque do PIM: configuração → identidade → dados → SAP → UI. */
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/poppins/500.css';
import '@fontsource/poppins/600.css';
import './styles/app.css';
import { readConfig, emailAllowed, type AppConfig } from './config';
import { Store, LocalStorageBackend, newId } from './services/store';
import { SimulatedSapGateway, FunctionsSapGateway, type SapGateway } from './services/sap/gateway';
import { SimulatedFtAnalyzer, FunctionsFtAnalyzer, type FtAnalyzer } from './services/ai/ftAnalyzer';
import { startApp } from './app/legacy.js';

export type Role = 'admin' | 'editor' | 'viewer' | 'disabled' | 'pending';
export interface SessionUser { uid: string; name: string; email: string; role: Role; profiles: string[] }
export interface Directory { uid: string; name: string; email: string; role: Role; profiles: string[] }

export interface AppCtx {
  cfg: AppConfig;
  store: Store;
  sap: SapGateway;
  ai: FtAnalyzer;
  user: SessionUser;
  isAdmin(): boolean;
  canEdit(): boolean;
  people(): string[];
  users(): Directory[];
  onUsersChange(cb: () => void): void;
  updateUser(uid: string, patch: { role?: Role; profiles?: string[] }): Promise<void>;
  uploadFt(mpsId: string, v: number, file: File): Promise<string | null>;
  fileUrl(path: string): Promise<string>;
  signOut(): Promise<void>;
  newId(prefix: string): string;
}

const $ = (id: string) => document.getElementById(id) as HTMLElement;
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

function gate(title: string, text: string, actions = ''): void {
  $('app').hidden = true; $('gate').hidden = false;
  $('gateTitle').textContent = title; $('gateText').textContent = text; $('gateActions').innerHTML = actions;
  const pv = $('gatePrivacy'); const url = readConfig().privacyUrl;
  pv.innerHTML = 'O PIM regista o teu nome, email, papel e as alterações que fazes, para rastreabilidade dos dados de produto. Não serve para avaliar desempenho.' + (url ? ` <a href="${esc(url)}" target="_blank" rel="noopener">Política de privacidade</a>` : '');
}

function toastError(msg: string): void {
  const box = $('toasts'); const t = document.createElement('div');
  t.className = 'toast'; t.setAttribute('role', 'alert'); t.textContent = msg; box.appendChild(t);
  setTimeout(() => t.remove(), 6000);
}

function showApp(ctx: AppCtx): void {
  $('gate').hidden = true; $('app').hidden = false;
  const u = ctx.user;
  const roleL: Record<Role, string> = { admin: 'Administrador', editor: 'Editor', viewer: 'Só leitura', disabled: 'Sem acesso', pending: 'Aguarda aprovação' };
  const initials = u.name.split(/\s+/).map(w => w[0] || '').join('').slice(0, 2).toUpperCase();
  $('whoBox').innerHTML = `<span class="av" aria-hidden="true">${esc(initials)}</span><span class="wn"><b title="${esc(u.email)}">${esc(u.name)}</b><span>${esc(roleL[u.role])}${u.profiles.length ? ' · ' + esc(u.profiles.join(', ')) : ''}</span></span>`
    + (ctx.cfg.mode === 'firebase' ? `<button class="linkbtn" type="button" id="signOutBtn" style="margin-left:auto">Sair</button>` : '');
  const so = document.getElementById('signOutBtn'); if (so) so.onclick = () => { void ctx.signOut(); };
  document.querySelectorAll<HTMLElement>('[data-admin]').forEach(n => { n.hidden = !ctx.isAdmin(); });
  document.querySelectorAll<HTMLElement>('[data-edit]').forEach(n => { n.hidden = !ctx.canEdit(); });
  const note = $('envNote');
  const simSap = ctx.sap.mode === 'simulated';
  if (ctx.cfg.envName !== 'prod' || simSap) {
    note.hidden = false;
    const what = ctx.cfg.mode === 'local' ? 'Dados guardados só neste browser.' : 'Ambiente ' + ctx.cfg.envName + '.';
    note.innerHTML = `<b><svg class="ico" viewBox="0 0 24 24"><path d="M9 3h6M10 3v6L4 19a1.5 1.5 0 0 0 1.3 2h13.4a1.5 1.5 0 0 0 1.3-2L14 9V3"/></svg>${ctx.cfg.mode === 'local' ? 'Modo local' : 'Ambiente ' + esc(ctx.cfg.envName)}</b>${esc(what)}${simSap ? ' O SAP é simulado: os SKU ' + esc(ctx.sap.testSkus.join(', ')) + ' estão livres para testar.' : ''}`;
  }
  $('resetBtn').hidden = !(ctx.cfg.allowSeed && ctx.isAdmin());
}

async function bootLocal(cfg: AppConfig): Promise<void> {
  const store = new Store(new LocalStorageBackend(), { onError: toastError });
  await store.init();
  const user: SessionUser = { uid: 'local', name: 'Utilizador local', email: 'local@pim', role: 'admin', profiles: ['PDM'] };
  const people = ['Helena Matos', 'Rui Fontes', 'Inês Barros', 'Marta Lopes', 'Joana Pires', 'Tiago Sousa'];
  const sap = new SimulatedSapGateway();
  await sap.init();
  const ctx: AppCtx = {
    cfg, store, sap, ai: new SimulatedFtAnalyzer(), user,
    isAdmin: () => true, canEdit: () => true,
    people: () => people,
    users: () => people.map((n, i) => ({ uid: 'u' + i, name: n, email: '', role: 'editor' as Role, profiles: [] })),
    onUsersChange: () => undefined,
    updateUser: async () => undefined,
    uploadFt: async () => null,
    fileUrl: async () => { throw new Error('Sem ficheiros em modo local'); },
    signOut: async () => undefined,
    newId,
  };
  showApp(ctx);
  startApp(ctx);
}

async function bootFirebase(cfg: AppConfig): Promise<void> {
  gate('A ligar…', 'A preparar o PIM.');
  const fbm = await import('./services/firebase');
  const fb = fbm.connectFirebase(cfg);
  if (cfg.useEmulators) (window as unknown as Record<string, unknown>).__pimTestSignIn = (email: string, name: string) => fbm.emulatorSignIn(fb, email, name);
  let started = false;
  fbm.watchAuth(fb, async u => {
    if (started) { if (!u) location.reload(); return; }
    if (!u) {
      gate('Entrar no PIM', 'Entra com a tua conta Microsoft da Sogrape.', `<button class="btn primary" type="button" id="msBtn">Entrar com Microsoft</button><span class="err" id="msErr" role="alert"></span>`);
      $('msBtn').onclick = async () => {
        $('msErr').textContent = '';
        try { await fbm.microsoftSignIn(fb, cfg.msTenantId); }
        catch (e) { $('msErr').textContent = 'Não foi possível entrar. ' + ((e as { code?: string }).code === 'auth/popup-blocked' ? 'O browser bloqueou a janela de login.' : 'Tenta outra vez.'); }
      };
      return;
    }
    if (!emailAllowed(u.email, cfg.allowedEmailDomains)) {
      gate('Conta não autorizada', 'O PIM só aceita contas da Sogrape. Entraste com ' + (u.email || 'uma conta sem email') + '.', `<button class="btn" type="button" id="outBtn">Sair</button>`);
      $('outBtn').onclick = () => { void fbm.logout(fb); };
      return;
    }
    started = true;
    try {
      const me = await fbm.ensureUserDoc(fb, u);
      if (me.role === 'disabled') {
        gate('Acesso desativado', 'A tua conta foi desativada no PIM. Fala com o administrador.', `<button class="btn" type="button" id="outBtn">Sair</button>`);
        $('outBtn').onclick = () => { void fbm.logout(fb); };
        return;
      }
      if (me.role === 'pending') {
        gate('A aguardar aprovação', 'A tua conta foi registada. Um administrador do PIM tem de te dar acesso; esta página abre sozinha quando isso acontecer.', `<button class="btn" type="button" id="outBtn">Sair</button>`);
        $('outBtn').onclick = () => { void fbm.logout(fb); };
        fbm.watchMe(fb, u.uid, d => { if (d && d.role !== 'pending') location.reload(); });
        return;
      }
      let users: Directory[] = [];
      let claimsSeen = '';
      const userCbs: Array<() => void> = [];
      const user: SessionUser = { uid: u.uid, name: me.name, email: me.email, role: me.role, profiles: me.profiles || [] };
      const store = new Store(new fbm.FirestoreBackend(fb, () => u.uid), {
        readOnly: () => user.role === 'viewer',
        onError: (msg, err) => { if (err) console.error(err); toastError(msg); },
      });
      await store.init();
      const sap: SapGateway = cfg.sapMode === 'functions'
        ? new FunctionsSapGateway(fbm.callable(fb, 'pimSapGateway'))
        : new SimulatedSapGateway();
      await sap.init();
      const ai: FtAnalyzer = cfg.aiMode === 'functions'
        ? new FunctionsFtAnalyzer(fbm.callable(fb, 'pimAnalyzeFt'))
        : new SimulatedFtAnalyzer();
      const ctx: AppCtx = {
        cfg, store, sap, ai, user,
        isAdmin: () => user.role === 'admin',
        canEdit: () => user.role === 'admin' || user.role === 'editor',
        people: () => users.filter(x => x.role !== 'disabled' && x.role !== 'pending').map(x => x.name).sort((a, b) => a.localeCompare(b, 'pt')),
        users: () => users,
        onUsersChange: cb => { userCbs.push(cb); },
        updateUser: (uid, patch) => fbm.updateUser(fb, uid, patch),
        uploadFt: (mpsId, v, file) => fbm.uploadFt(fb, mpsId, v, file),
        fileUrl: path => fbm.fileUrl(fb, path),
        signOut: () => fbm.logout(fb),
        newId,
      };
      fbm.watchUsers(fb, us => {
        users = us as Directory[];
        const mine = us.find(x => x.uid === u.uid) as (Directory & { claimsAt?: { seconds?: number } }) | undefined;
        if (mine) {
          const ca = String(mine.claimsAt?.seconds ?? '');
          if (ca && ca !== claimsSeen) { claimsSeen = ca; void u.getIdToken(true); }
          const changed = mine.role !== user.role || (mine.profiles || []).join() !== user.profiles.join();
          user.role = mine.role; user.profiles = mine.profiles || [];
          if (changed) showApp(ctx);
          if (mine.role === 'disabled' || mine.role === 'pending') location.reload();
        }
        userCbs.forEach(cb => cb());
      });
      showApp(ctx);
      startApp(ctx);
    } catch (e) {
      console.error(e);
      gate('Não foi possível abrir o PIM', 'Falhou a ligação aos dados. Tenta de novo; se persistir, contacta o suporte.', `<button class="btn primary" type="button" id="reloadBtn">Tentar de novo</button>`);
      $('reloadBtn').onclick = () => location.reload();
    }
  });
}

const cfg = readConfig();
// Um build de produção sem configuração do Firebase não pode cair no modo local (utilizador local administrador).
const localForbidden = import.meta.env.MODE === 'production' && cfg.mode === 'local';
(localForbidden
  ? Promise.resolve(gate('PIM mal configurado', 'Esta versão foi publicada sem a configuração do ambiente. Contacta o suporte.'))
  : cfg.mode === 'firebase' ? bootFirebase(cfg) : bootLocal(cfg)).catch(e => {
  console.error(e);
  gate('Não foi possível abrir o PIM', String((e as Error)?.message || e));
});
