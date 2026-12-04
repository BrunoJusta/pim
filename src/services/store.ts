/* Persistência do PIM.
 *
 * A UI trabalha sobre um objeto `state` em memória (forma herdada do MVP). O Store guarda esse
 * estado como um documento por entidade (projeto, produto, material, rascunho, tarefa de
 * confirmação, notificação, entrada de histórico) e escreve só o que mudou desde a última
 * sincronização. Alterações feitas por outros utilizadores chegam por subscrição e são aplicadas
 * ao mesmo objeto `state`, para a UI voltar a desenhar.
 *
 * O backend é trocável: Firestore em produção, localStorage em modo local e memória nos testes.
 */

export type Coll = 'projects' | 'pas' | 'mps' | 'drafts' | 'adhoc' | 'notifs' | 'log' | 'meta';
export const COLLS: Coll[] = ['projects', 'pas', 'mps', 'drafts', 'adhoc', 'notifs', 'log', 'meta'];

/** Coleções que no `state` são mapas por id. */
const MAP_COLLS = ['projects', 'pas', 'mps', 'drafts'] as const;
/** Coleções que no `state` são listas de itens com `id`. */
const LIST_COLLS = ['adhoc', 'notifs', 'log'] as const;
/** Documentos únicos guardados em `meta/<nome>`. */
const META_DOCS = ['owners', 'fieldProfile'] as const;

export type Doc = Record<string, unknown>;
export type Snapshot = Record<Coll, Record<string, Doc>>;
export interface WriteOp { coll: Coll; id: string; data: Doc | null }

export interface Backend {
  loadAll(): Promise<Snapshot>;
  write(ops: WriteOp[]): Promise<void>;
  /** Chama `onChange` para cada documento alterado por outra sessão (data null = apagado). */
  subscribe(onChange: (coll: Coll, id: string, data: Doc | null) => void): () => void;
  /** Contador atómico (ex.: número sequencial do código de projeto). */
  nextCounter(name: string): Promise<number>;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AppState = Record<string, any>;

const emptySnap = (): Snapshot => Object.fromEntries(COLLS.map(c => [c, {}])) as unknown as Snapshot;

/** Converte o estado da UI em documentos por coleção. */
export function stateToDocs(state: AppState): Snapshot {
  const out = emptySnap();
  for (const c of MAP_COLLS) {
    for (const [id, v] of Object.entries(state[c] || {})) {
      out[c][id] = c === 'drafts' ? encodeDraft(v as Doc) : (v as Doc);
    }
  }
  for (const c of LIST_COLLS) {
    for (const v of (state[c] || []) as Doc[]) {
      if (v && typeof v.id === 'string') out[c][v.id] = v;
    }
  }
  for (const m of META_DOCS) {
    if (state[m] && Object.keys(state[m]).length) out.meta[m] = { map: state[m] };
  }
  return out;
}

/** Reconstrói o estado da UI a partir dos documentos. */
export function docsToState(snap: Snapshot, into: AppState = {}): AppState {
  for (const k of Object.keys(into)) delete into[k];
  for (const c of MAP_COLLS) {
    into[c] = {};
    for (const [id, v] of Object.entries(snap[c] || {})) into[c][id] = c === 'drafts' ? decodeDraft(v) : v;
  }
  for (const c of LIST_COLLS) into[c] = sortList(c, Object.values(snap[c] || {}));
  for (const m of META_DOCS) into[m] = ((snap.meta || {})[m] as { map?: Doc } | undefined)?.map || {};
  return into;
}

function sortList(c: string, xs: Doc[]): Doc[] {
  const s = (d: Doc, k: string) => String(d[k] ?? '');
  if (c === 'log') return xs.sort((a, b) => s(a, 'ts').localeCompare(s(b, 'ts')) || s(a, 'id').localeCompare(s(b, 'id')));
  if (c === 'notifs') return xs.sort((a, b) => s(b, 'at').localeCompare(s(a, 'at')) || s(a, 'id').localeCompare(s(b, 'id')));
  return xs.sort((a, b) => s(a, 'created').localeCompare(s(b, 'created')) || s(a, 'id').localeCompare(s(b, 'id')));
}

/* O formulário do rascunho tem listas dentro de listas e campos de UI que mudam muito:
   guarda-se como texto JSON para não esbarrar nas limitações do Firestore. */
function encodeDraft(d: Doc): Doc {
  return { id: d.id, updated: d.updated ?? '', form: JSON.stringify(d.form ?? {}) };
}
function decodeDraft(d: Doc): Doc {
  let form: unknown = {};
  try { form = typeof d.form === 'string' ? JSON.parse(d.form) : d.form || {}; } catch { form = {}; }
  return { id: d.id, updated: d.updated, form };
}

/** Normaliza para comparar: remove undefined e metadados de escrita (_by, _at). */
export function canon(v: unknown): string {
  return JSON.stringify(v, (k, x) => (k === '_by' || k === '_at' ? undefined : x));
}
export function stripMeta(d: Doc): Doc {
  const { _by: _b, _at: _a, ...rest } = d;
  return JSON.parse(JSON.stringify(rest));
}

export interface StoreOptions {
  readOnly?: () => boolean;
  onError?: (msg: string, err: unknown) => void;
}

export class Store {
  readonly state: AppState = {};
  private synced: Map<string, string> = new Map();
  private listeners: Array<() => void> = [];
  private queue: Promise<void> = Promise.resolve();
  private unsub: (() => void) | null = null;

  constructor(private backend: Backend, private opts: StoreOptions = {}) {}

  async init(): Promise<void> {
    const snap = await this.backend.loadAll();
    this.adopt(snap);
    this.unsub = this.backend.subscribe((coll, id, data) => this.applyRemote(coll, id, data));
  }

  dispose(): void { this.unsub?.(); }

  isEmpty(): boolean {
    return !Object.keys(this.state.projects || {}).length && !Object.keys(this.state.mps || {}).length;
  }

  /** Substitui todo o estado (usado só ao carregar dados de exemplo) e grava. */
  replaceAll(next: AppState): AppState {
    const docs = stateToDocs(next);
    docsToState(docs, this.state);
    this.save();
    return this.state;
  }

  onRemoteChange(cb: () => void): void { this.listeners.push(cb); }

  /** Calcula as diferenças face à última sincronização e grava-as. Devolve as operações. */
  save(): WriteOp[] {
    const docs = stateToDocs(this.state);
    const ops: WriteOp[] = [];
    const seen = new Set<string>();
    for (const c of COLLS) {
      for (const [id, d] of Object.entries(docs[c])) {
        const key = c + '/' + id; seen.add(key);
        const s = canon(d);
        if (this.synced.get(key) !== s) ops.push({ coll: c, id, data: JSON.parse(s) });
      }
    }
    for (const key of this.synced.keys()) {
      if (!seen.has(key)) { const [coll, id] = splitKey(key); ops.push({ coll, id, data: null }); }
    }
    if (!ops.length) return ops;
    if (this.opts.readOnly?.()) {
      this.opts.onError?.('A tua conta só tem acesso de leitura. As alterações não foram guardadas.', null);
      void this.resync();
      return [];
    }
    for (const op of ops) {
      const key = op.coll + '/' + op.id;
      if (op.data) this.synced.set(key, canon(op.data)); else this.synced.delete(key);
    }
    this.queue = this.queue.then(() => this.backend.write(ops)).catch(err => {
      this.opts.onError?.('Não foi possível guardar as alterações. Os dados foram recarregados do servidor.', err);
      return this.resync();
    });
    return ops;
  }

  /** Espera que as escritas pendentes terminem. */
  flush(): Promise<void> { return this.queue; }

  async nextProjectCode(year: number): Promise<string> {
    const n = await this.backend.nextCounter('project-' + year);
    return 'P-' + year + '-' + String(n).padStart(4, '0');
  }

  async resync(): Promise<void> {
    const snap = await this.backend.loadAll();
    this.adopt(snap);
    this.emit();
  }

  private adopt(snap: Snapshot): void {
    this.synced.clear();
    const clean = emptySnap();
    for (const c of COLLS) {
      for (const [id, d] of Object.entries(snap[c] || {})) {
        const v = stripMeta(d);
        clean[c][id] = v;
        this.synced.set(c + '/' + id, canon(v));
      }
    }
    docsToState(clean, this.state);
  }

  private applyRemote(coll: Coll, id: string, data: Doc | null): void {
    const key = coll + '/' + id;
    const v = data ? stripMeta(data) : null;
    const s = v ? canon(v) : null;
    if ((this.synced.get(key) ?? null) === s) return;
    const snap = stateToDocs(this.state);
    // Mantém as alterações locais ainda não gravadas noutros documentos; este documento passa a ser o remoto.
    if (v) { snap[coll][id] = v; this.synced.set(key, s as string); } else { delete snap[coll][id]; this.synced.delete(key); }
    docsToState(snap, this.state);
    this.emit();
  }

  private emit(): void { for (const cb of this.listeners) { try { cb(); } catch (e) { console.error(e); } } }
}

function splitKey(key: string): [Coll, string] {
  const i = key.indexOf('/');
  return [key.slice(0, i) as Coll, key.slice(i + 1)];
}

/* ---------- backends simples ---------- */

/** Backend em memória (testes). */
export class MemoryBackend implements Backend {
  data: Snapshot = emptySnap();
  counters: Record<string, number> = {};
  private subs: Array<(c: Coll, id: string, d: Doc | null) => void> = [];
  writes = 0;
  failNext = false;
  async loadAll(): Promise<Snapshot> { return JSON.parse(JSON.stringify(this.data)); }
  async write(ops: WriteOp[]): Promise<void> {
    if (this.failNext) { this.failNext = false; throw new Error('permission-denied'); }
    this.writes++;
    for (const op of ops) { if (op.data) this.data[op.coll][op.id] = JSON.parse(JSON.stringify(op.data)); else delete this.data[op.coll][op.id]; }
  }
  subscribe(cb: (c: Coll, id: string, d: Doc | null) => void): () => void { this.subs.push(cb); return () => { this.subs = this.subs.filter(x => x !== cb); }; }
  /** Simula uma alteração feita por outra sessão. */
  remote(coll: Coll, id: string, d: Doc | null): void {
    if (d) this.data[coll][id] = d; else delete this.data[coll][id];
    for (const s of this.subs) s(coll, id, d);
  }
  async nextCounter(name: string): Promise<number> { this.counters[name] = (this.counters[name] || 0) + 1; return this.counters[name]; }
}

/** Backend em localStorage (modo local, sem Firebase). Sincroniza entre separadores do mesmo browser. */
export class LocalStorageBackend implements Backend {
  constructor(private key = 'pim-local-v1') {}
  private read(): { docs: Snapshot; counters: Record<string, number> } {
    try {
      const raw = JSON.parse(localStorage.getItem(this.key) || 'null');
      if (raw && raw.docs) return { docs: Object.assign(emptySnap(), raw.docs), counters: raw.counters || {} };
    } catch { /* estado corrompido: começa vazio */ }
    return { docs: emptySnap(), counters: {} };
  }
  private writeAll(v: { docs: Snapshot; counters: Record<string, number> }): void {
    localStorage.setItem(this.key, JSON.stringify(v));
  }
  async loadAll(): Promise<Snapshot> { return this.read().docs; }
  async write(ops: WriteOp[]): Promise<void> {
    const v = this.read();
    for (const op of ops) { if (op.data) v.docs[op.coll][op.id] = op.data; else delete v.docs[op.coll][op.id]; }
    this.writeAll(v);
  }
  subscribe(cb: (c: Coll, id: string, d: Doc | null) => void): () => void {
    let last = this.read().docs;
    const h = (e: StorageEvent) => {
      if (e.key !== this.key) return;
      const now = this.read().docs;
      for (const c of COLLS) {
        const ids = new Set([...Object.keys(last[c] || {}), ...Object.keys(now[c] || {})]);
        for (const id of ids) {
          const a = (last[c] || {})[id], b = (now[c] || {})[id];
          if (canon(a ?? null) !== canon(b ?? null)) cb(c, id, b ?? null);
        }
      }
      last = now;
    };
    addEventListener('storage', h);
    return () => removeEventListener('storage', h);
  }
  async nextCounter(name: string): Promise<number> {
    const v = this.read(); v.counters[name] = (v.counters[name] || 0) + 1; this.writeAll(v); return v.counters[name];
  }
}

/** Identificador único, numérico depois do prefixo (as rotas usam p\d+, a\d+, m\d+). */
let idSeq = 0;
export function newId(prefix: string): string {
  idSeq = (idSeq + 1) % 1000;
  const rnd = Math.floor(Math.random() * 1000);
  return prefix + Date.now() + String(idSeq).padStart(3, '0') + String(rnd).padStart(3, '0');
}
