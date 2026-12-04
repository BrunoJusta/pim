import { describe, it, expect } from 'vitest';
import * as Catalog from '../../src/domain/catalog.js';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const C: any = Catalog;

const mps = (o: Record<string, unknown> = {}) => ({ id: 'm1', type: 'Rótulo', isNew: true, step: 0, pim: {}, sap: null, sapDraft: {}, ft: [], wf: {}, ...o }) as any;

describe('catálogo de campos', () => {
  it('não tem chaves repetidas', () => {
    for (const list of [C.PA_FIELDS, C.MPS_FIELDS]) {
      const ks = list.map((f: any) => f.k);
      expect(new Set(ks).size).toBe(ks.length);
    }
  });
  it('todos os campos dos esquemas por tipo existem', () => {
    for (const [t, sc] of Object.entries(C.TYPE_SCHEMA) as [string, any][]) {
      for (const k of [...sc.P, ...sc.D, ...sc.O]) expect(C.defOf('mps', k), `${t}.${k}`).toBeTruthy();
    }
  });
  it('todos os tipos de material SAP têm esquema e grupo', () => {
    for (const t of C.SAP_LISTS.tipoMat) { expect(C.TYPE_SCHEMA[t], t).toBeTruthy(); expect(C.GRUPO_OF[t], t).toBeTruthy(); }
  });
  it('dependências apontam para campos existentes', () => {
    for (const [k, ds] of Object.entries(C.DEPS) as [string, string[]][]) {
      for (const d of [k, ...ds]) { const [kind, f] = d.split(':'); expect(C.defOf(kind, f), d).toBeTruthy(); }
    }
  });
  it('campos com perfil atribuído usam perfis conhecidos', () => {
    for (const f of C.PA_FIELDS as any[]) if (f.who) expect(C.PROFILES).toContain(f.who);
    for (const t of C.LWF as any[]) expect([...C.PROFILES]).toContain(t.who);
  });
});

describe('workflow de rotulagem (WF_PIM)', () => {
  it('as precedências existem e não há ciclos', () => {
    const ids = new Set(C.LWF.map((t: any) => t.id));
    for (const t of C.LWF as any[]) for (const d of t.deps) if (d !== 'vinho') expect(ids.has(d), t.id + '→' + d).toBe(true);
    const seen = new Set<string>();
    const visit = (id: string, path: string[]) => {
      expect(path.includes(id), 'ciclo ' + path.join('>')).toBe(false);
      if (seen.has(id)) return; seen.add(id);
      for (const d of C.wfTask(id).deps) if (d !== 'vinho') visit(d, [...path, id]);
    };
    for (const t of C.LWF as any[]) visit(t.id, []);
  });
  it('precedências acordadas com a equipa (docs/estado.md)', () => {
    expect(C.wfTask('5a').deps).toEqual(['3', 'vinho']);
    expect(C.wfTask('5b').deps).toEqual(['4.2']);
    expect(C.wfTask('5c').deps).toEqual(['3']);
    expect(C.wfTask('6a').deps).toEqual(['2', '4', '5a', '5b', '5c']);
  });
  it('7a/7b saltadas quando o cliente não aprova a FT, mas só contam feitas com as precedentes feitas', () => {
    const m = mps({ pim: { ftCliente: 'Não' }, wf: {} });
    expect(C.wfSkip(m, C.wfTask('7a'))).toBe(true);
    expect(C.wfDone(m, '7a')).toBe(false);
    m.wf['6b'] = '2026-11-10';
    expect(C.wfDone(m, '7a')).toBe(true);
    expect(C.wfDone(m, '7b')).toBe(true);
    m.pim.ftCliente = 'Sim';
    expect(C.wfDone(m, '7a')).toBe(false);
  });
  it('wfSync põe o passo do material conforme as tarefas concluídas', () => {
    const m = mps({ wf: { '0': 'x', '3': 'x' } });
    C.wfSync(m); expect(m.step).toBe(1);
    m.wf['6b'] = 'x'; m.wf['6a'] = 'x'; C.wfSync(m); expect(m.step).toBe(C.DEV_DONE);
    m.wf['9'] = 'x'; C.wfSync(m); expect(m.step).toBe(C.DONE);
  });
  it('estado do material é o da última tarefa concluída com estado', () => {
    expect(C.wfStatus(mps({ wf: {} })).l).toBe('Pedido por concluir');
    expect(C.wfStatus(mps({ wf: { '0': 'x', '3': 'x' } })).id).toBe('3');
  });
  it('percentagem ignora tarefas saltadas', () => {
    const m = mps({ pim: { ftCliente: 'Não' }, wf: { '0': 'x' } });
    const n = C.LWF.length - 2;
    expect(C.wfPct(m)).toBe(Math.round(1 / n * 100));
  });
});

describe('regras de cópia do rótulo', () => {
  it('copia os campos da tabela, usa o código do original como referência e limpa o resto', () => {
    const base = { code: '1500-7701', sap: { hier: 'Rotulagem > RT > AUT', capMat: '75 cl', mercado: 'Neutro' }, sapDraft: {}, pim: { tipoRot: 'Autocolante (AUT)', fornecedor: 'Etirama', codVinho: 'V1', substituto: 'X', papel: 'Wine White WS 80 g', escoarStock: 'Sim' } };
    const nm: any = { pim: {}, sapDraft: {} };
    C.copyLabelFields(base, nm);
    expect(nm.sapDraft.hier).toBe('Rotulagem > RT > AUT');
    expect(nm.sapDraft.capMat).toBe('75 cl');
    expect(nm.pim.tipoRot).toBe('Autocolante (AUT)');
    expect(nm.pim.papel).toBe('Wine White WS 80 g');
    expect(nm.pim.ref).toBe('1500-7701');
    for (const k of ['fornecedor', 'codVinho', 'substituto', 'escoarStock']) expect(nm.pim[k], k).toBeUndefined();
  });
});

describe('fases dos outros materiais', () => {
  it('stepMissing pede os requisitos SAP no passo 0', () => {
    const m = mps({ type: 'Garrafa', isNew: true, step: 0, sapDraft: {}, pim: {} });
    const miss = C.stepMissing(m);
    expect(miss).toContain('Tipo de material');
    expect(miss).toContain('Descrição SAP');
  });
  it('vinho não precisa de ficha técnica; garrafa precisa', () => {
    expect(C.needsFt(mps({ type: 'Vinho' }))).toBe(false);
    expect(C.needsFt(mps({ type: 'Garrafa' }))).toBe(true);
  });
  it('nextStep salta fases sem campos e termina em DONE', () => {
    let m = mps({ type: 'Palete', step: 0 });
    const seen: number[] = [];
    for (let i = 0; i < 10 && m.step < C.DONE; i++) { m = { ...m, step: C.nextStep(m) }; seen.push(m.step); }
    expect(seen[seen.length - 1]).toBe(C.DONE);
  });
});
