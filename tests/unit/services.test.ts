import { describe, it, expect } from 'vitest';
import { simulateFt } from '../../src/services/ai/ftAnalyzer';
import { SimulatedSapGateway } from '../../src/services/sap/gateway';
import { emailAllowed } from '../../src/config';

describe('SAP simulado', () => {
  it('encontra os SKU de teste e devolve null para desconhecidos', async () => {
    const g = new SimulatedSapGateway(0);
    for (const s of g.testSkus) expect(await g.lookupSku(s)).toBeTruthy();
    expect(await g.lookupSku('999')).toBeNull();
  });
  it('as listas técnicas só usam materiais do catálogo', () => {
    const g = new SimulatedSapGateway(0);
    for (const [sku, r] of Object.entries(g.skus)) for (const [code] of r.bom) expect(g.materials[code], sku + ' ' + code).toBeTruthy();
  });
});

describe('análise de FT simulada', () => {
  it('assinala diferenças conhecidas', () => {
    const v = simulateFt({ comprimento: '110 mm', largura: '90 mm', grau: '12,5%' });
    expect(v.comprimento).toBe('108 mm');
    expect(v.largura).toBe('90 mm');
    expect(v.grau).toBe('13%');
    expect(v.enrolamento).toBe('Posição 4');
  });
});

describe('domínios de email', () => {
  it('só aceita contas da Sogrape', () => {
    expect(emailAllowed('ana@sogrape.pt', ['sogrape.pt'])).toBe(true);
    expect(emailAllowed('ANA@SOGRAPE.PT', ['sogrape.pt'])).toBe(true);
    expect(emailAllowed('ana@sogrape.pt.evil.com', ['sogrape.pt'])).toBe(false);
    expect(emailAllowed('ana@outro.pt', ['sogrape.pt'])).toBe(false);
    expect(emailAllowed(null, ['sogrape.pt'])).toBe(false);
  });
});
