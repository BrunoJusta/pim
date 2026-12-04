/* Interface com o SAP. A UI só fala com o SapGateway; a implementação muda por ambiente
   (VITE_SAP_MODE): simulada na v1, Cloud Function `sapGateway` quando a IT expuser a API. */
import { SAP_SKU, SAP_MAT } from './simulatedData.js';

export interface SapSku {
  existing?: boolean;
  fields: Record<string, string>;
  /** Lista técnica: [código do material, quantidade]. */
  bom: Array<[string, number]>;
}
export interface SapMaterial {
  type: string; descSap: string; hier: string; status: string; isNew: number | boolean;
}

export interface SapGateway {
  readonly mode: 'simulated' | 'functions';
  /** Cache local dos SKU conhecidos (lida por partes síncronas da UI). */
  readonly skus: Record<string, SapSku>;
  /** Catálogo de materiais SAP (para escolher materiais existentes e copiar). */
  readonly materials: Record<string, SapMaterial>;
  init(): Promise<void>;
  lookupSku(sku: string): Promise<SapSku | null>;
  /** SKU livres para testar (só no modo simulado). */
  readonly testSkus: string[];
}

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export class SimulatedSapGateway implements SapGateway {
  readonly mode = 'simulated' as const;
  readonly skus: Record<string, SapSku> = SAP_SKU as unknown as Record<string, SapSku>;
  readonly materials: Record<string, SapMaterial> = SAP_MAT as unknown as Record<string, SapMaterial>;
  readonly testSkus = ['1204830', '1204870', '1204880'];
  constructor(private latencyMs = 900) {}
  async init(): Promise<void> { /* dados já em memória */ }
  async lookupSku(sku: string): Promise<SapSku | null> {
    await wait(this.latencyMs);
    return this.skus[String(sku).trim()] || null;
  }
}

type SapCall = (input: { action: 'catalog' } | { action: 'lookupSku'; sku: string }) => Promise<unknown>;

export class FunctionsSapGateway implements SapGateway {
  readonly mode = 'functions' as const;
  readonly skus: Record<string, SapSku> = {};
  readonly materials: Record<string, SapMaterial> = {};
  readonly testSkus: string[] = [];
  constructor(private call: SapCall) {}
  async init(): Promise<void> {
    const r = await this.call({ action: 'catalog' }) as { materials: Record<string, SapMaterial>; skus?: Record<string, SapSku> };
    Object.assign(this.materials, r.materials || {});
    Object.assign(this.skus, r.skus || {});
  }
  async lookupSku(sku: string): Promise<SapSku | null> {
    const r = await this.call({ action: 'lookupSku', sku: String(sku).trim() }) as { sku: SapSku | null };
    if (r.sku) this.skus[String(sku).trim()] = r.sku;
    return r.sku;
  }
}
