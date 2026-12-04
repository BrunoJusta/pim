/* Contrato do adaptador SAP do PIM (ver docs/sap-contrato.md).
   A v1 da app usa o SAP simulado no browser; este adaptador entra quando a IT expuser a API. */
export interface SapSku { existing?: boolean; fields: Record<string, string>; bom: Array<[string, number]> }
export interface SapMaterial { type: string; descSap: string; hier: string; status: string; isNew: boolean }

export interface SapAdapter {
  /** Catálogo de materiais de embalagem e vinho (tipos MPS), para escolha e cópia. */
  catalog(): Promise<{ materials: Record<string, SapMaterial> }>;
  /** Dados do SKU (PA) e lista técnica principal; null se não existir. */
  lookupSku(sku: string): Promise<SapSku | null>;
}

export class SapNotConfiguredError extends Error {
  constructor() { super('A ligação ao SAP ainda não está configurada neste ambiente.'); }
}

export class NotConfiguredSapAdapter implements SapAdapter {
  async catalog(): Promise<{ materials: Record<string, SapMaterial> }> { throw new SapNotConfiguredError(); }
  async lookupSku(): Promise<SapSku | null> { throw new SapNotConfiguredError(); }
}

/** Valida o formato de um SKU antes de o enviar ao SAP (só dígitos, 6 a 10). */
export function validSku(sku: unknown): sku is string {
  return typeof sku === 'string' && /^\d{6,10}$/.test(sku.trim());
}
