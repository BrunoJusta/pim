import { describe, it, expect } from 'vitest';
import { Store, MemoryBackend, stateToDocs, docsToState, newId } from '../../src/services/store';

const sample = () => ({
  projects: { p1: { id: 'p1', code: 'P-2026-0001', name: 'Teste', pas: ['a1'], loose: [] } },
  pas: { a1: { id: 'a1', project: 'p1', key: 'A', name: 'Produto A', pim: {}, bom: [{ mps: 'm1', qty: 6 }], altBoms: [{ id: 'lt1', name: 'Lista 2', bom: [{ mps: 'm1', qty: 1 }] }] } },
  mps: { m1: { id: 'm1', type: 'Rótulo', isNew: true, step: 0, pim: { papel: 'x' }, ft: [], wf: { '4.2': '2026-11-10' } } },
  drafts: { d1: { id: 'd1', updated: '2026-11-25', form: { items: [{ lts: [{ bom: [[1, 2]] }] }] } } },
  adhoc: [{ id: 'h1', created: '2026-11-24', kind: 'pa', eid: 'a1' }],
  notifs: [{ id: 'n1', at: '2026-11-01T00:00:00Z' }, { id: 'n2', at: '2026-11-02T00:00:00Z' }],
  log: [{ id: 'l1', ts: '2026-11-01T00:00:00Z' }],
  owners: { 'adhoc:h1': 'Helena' },
  fieldProfile: {},
});

function hasNestedArray(v: unknown, inArray = false): boolean {
  if (Array.isArray(v)) return inArray || v.some(x => hasNestedArray(x, true));
  if (v && typeof v === 'object') return Object.values(v).some(x => hasNestedArray(x, false));
  return false;
}

describe('mapeamento estado ↔ documentos', () => {
  it('ida e volta preserva o estado', () => {
    const s = sample();
    const back = docsToState(stateToDocs(s));
    expect(back.projects).toEqual(s.projects);
    expect(back.pas).toEqual(s.pas);
    expect(back.drafts).toEqual(s.drafts);
    expect(back.owners).toEqual(s.owners);
    expect(back.notifs.map((n: any) => n.id)).toEqual(['n2', 'n1']);
  });
  it('os documentos são aceites pelo Firestore (sem listas dentro de listas)', () => {
    const docs = stateToDocs(sample());
    for (const [c, byId] of Object.entries(docs)) for (const [id, d] of Object.entries(byId)) expect(hasNestedArray(d), c + '/' + id).toBe(false);
  });
});

describe('Store', () => {
  it('grava só o que mudou', async () => {
    const be = new MemoryBackend();
    const st = new Store(be); await st.init();
    st.replaceAll(sample()); await st.flush();
    expect(Object.keys(be.data.pas)).toEqual(['a1']);
    expect(st.save()).toEqual([]);
    st.state.mps.m1.pim.papel = 'y';
    const ops = st.save();
    expect(ops.map(o => o.coll + '/' + o.id)).toEqual(['mps/m1']);
    await st.flush();
    expect((be.data.mps.m1 as any).pim.papel).toBe('y');
  });
  it('apaga documentos que saem do estado', async () => {
    const be = new MemoryBackend(); const st = new Store(be); await st.init();
    st.replaceAll(sample()); await st.flush();
    delete st.state.projects.p1;
    st.state.adhoc = [];
    const ops = st.save(); await st.flush();
    expect(ops.filter(o => o.data === null).map(o => o.coll + '/' + o.id).sort()).toEqual(['adhoc/h1', 'projects/p1']);
    expect(be.data.projects.p1).toBeUndefined();
  });
  it('aplica alterações de outras sessões e avisa a UI', async () => {
    const be = new MemoryBackend(); const st = new Store(be); await st.init();
    st.replaceAll(sample()); await st.flush();
    let calls = 0; st.onRemoteChange(() => { calls++; });
    be.remote('projects', 'p1', { ...(be.data.projects.p1 as object), name: 'Mudado', _by: 'outro', _at: 1 });
    expect(st.state.projects.p1.name).toBe('Mudado');
    expect(calls).toBe(1);
    expect(st.save()).toEqual([]);
    be.remote('projects', 'p1', { ...(be.data.projects.p1 as object), _at: 2 });
    expect(calls).toBe(1);
  });
  it('em caso de erro na escrita, recarrega do servidor e avisa', async () => {
    const be = new MemoryBackend(); const errors: string[] = [];
    const st = new Store(be, { onError: m => errors.push(m) }); await st.init();
    st.replaceAll(sample()); await st.flush();
    be.failNext = true;
    st.state.projects.p1.name = 'Não grava';
    st.save(); await st.flush(); await new Promise(r => setTimeout(r, 0));
    expect(errors.length).toBe(1);
    expect(st.state.projects.p1.name).toBe('Teste');
  });
  it('conta de leitura não grava', async () => {
    const be = new MemoryBackend(); const errors: string[] = [];
    let ro = false;
    const st = new Store(be, { readOnly: () => ro, onError: m => errors.push(m) }); await st.init();
    st.replaceAll(sample()); await st.flush();
    ro = true; const w = be.writes;
    st.state.projects.p1.name = 'X';
    expect(st.save()).toEqual([]);
    await new Promise(r => setTimeout(r, 0));
    expect(be.writes).toBe(w);
    expect(errors.length).toBe(1);
  });
  it('código de projeto sequencial por ano', async () => {
    const st = new Store(new MemoryBackend()); await st.init();
    expect(await st.nextProjectCode(2027)).toBe('P-2027-0001');
    expect(await st.nextProjectCode(2027)).toBe('P-2027-0002');
  });
});

describe('ids', () => {
  it('são únicos e compatíveis com as rotas', () => {
    const ids = Array.from({ length: 2000 }, () => newId('p'));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids.slice(0, 20)) expect(id).toMatch(/^p\d+$/);
  });
});
