/* Análise da ficha técnica no servidor. O modelo e o fornecedor de IA estão por decidir
   (ver LIGHT_AGILE.md, pendentes); até lá a função responde que não está configurada. */
export type FtValues = Record<string, string>;

export interface FtModel {
  /** Extrai do PDF os campos pedidos. Nunca escreve no PIM: devolve sugestões. */
  extract(pdf: Buffer, fields: string[]): Promise<FtValues>;
}

export class FtModelNotConfiguredError extends Error {
  constructor() { super('A análise de fichas técnicas por IA ainda não está configurada neste ambiente.'); }
}

export const FT_FIELDS = ['largura', 'comprimento', 'papel', 'idiomas', 'ean', 'enrolamento'];

/** Limpa a resposta do modelo: só campos conhecidos, só texto, tamanho limitado. */
export function sanitizeValues(raw: unknown, allowed = FT_FIELDS): FtValues {
  const out: FtValues = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const k of allowed) {
    const v = (raw as Record<string, unknown>)[k];
    if (typeof v === 'string' && v.trim()) out[k] = v.trim().slice(0, 200);
    else if (typeof v === 'number' && Number.isFinite(v)) out[k] = String(v);
  }
  return out;
}
