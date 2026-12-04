/* Análise da ficha técnica (FT) do fornecedor face aos campos do PIM.
   v1: simulada (igual ao MVP). Produção: Cloud Function `analyzeFt`, que lê o PDF no Storage e
   chama o modelo no servidor (nenhuma chave de IA no browser). O resultado é só uma sugestão:
   a aprovação da FT continua a ser feita por uma pessoa. */

export type FtValues = Record<string, string>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Mps = { id: string; pim: Record<string, any>; ft: Array<{ v: number; path?: string; vals?: FtValues }> };

export interface FtAnalyzer {
  readonly mode: 'simulated' | 'functions';
  analyze(m: Mps): Promise<FtValues>;
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

/** Simulação determinística do MVP: devolve valores "lidos" da FT com algumas diferenças. */
export function simulateFt(pim: Record<string, string>): FtValues {
  const out: FtValues = {};
  if (pim.comprimento) { const n = parseFloat(pim.comprimento); if (!isNaN(n)) out.comprimento = (n - 2) + ' mm'; }
  if (pim.grau) { const n = parseFloat(String(pim.grau).replace(',', '.')); if (!isNaN(n)) out.grau = String(n + 0.5).replace('.', ',') + '%'; }
  if (!pim.enrolamento) out.enrolamento = 'Posição 4';
  for (const k of ['largura', 'papel', 'idiomas', 'ean']) if (pim[k]) out[k] = pim[k];
  return out;
}

export class SimulatedFtAnalyzer implements FtAnalyzer {
  readonly mode = 'simulated' as const;
  constructor(private latencyMs = 1200) {}
  async analyze(m: Mps): Promise<FtValues> {
    await wait(this.latencyMs);
    return simulateFt(m.pim || {});
  }
}

export class FunctionsFtAnalyzer implements FtAnalyzer {
  readonly mode = 'functions' as const;
  constructor(private call: (i: { mpsId: string; version: number; path: string }) => Promise<{ values: FtValues }>) {}
  async analyze(m: Mps): Promise<FtValues> {
    const cur = m.ft[m.ft.length - 1];
    if (!cur || !cur.path) throw new Error('A ficha técnica ainda não tem ficheiro carregado.');
    return (await this.call({ mpsId: m.id, version: cur.v, path: cur.path })).values;
  }
}
