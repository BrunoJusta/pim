# Contrato SAP do PIM (para a IT)

O PIM fala com o SAP só através da Cloud Function `pimSapGateway` (`functions/src/index.ts`), que chama um `SapAdapter` (`functions/src/sap/adapter.ts`). O browser nunca fala diretamente com o SAP. A v1 usa o SAP simulado no browser; este documento diz o que a IT tem de expor para ligar o SAP real.

## Operações de leitura (v1 real)

### 1. Catálogo de materiais

Pedido: lista de materiais dos tipos usados no PIM (vinho, rótulo, contrarrótulo, garrafa, rolha, cápsula roscada e decorativa, caixa cartão, caixa de madeira, divisória, IGB/pack/tubo, expositor, palete, promocional).

Resposta por material:

| Campo PIM | Significado | Exemplo |
|---|---|---|
| código (chave) | nº de material SAP | `1500-7701` |
| `type` | tipo de material (mapear do tipo/grupo SAP) | `Rótulo` |
| `descSap` | descrição curta (máx. 40) | `RT GAZELA ROSE 75 INT` |
| `hier` | hierarquia de produto | `Rotulagem > RT > AUT` |
| `status` | status de material | `Liberado`, `Z1 · bloqueado compra` |
| `isNew` | material ainda em desenvolvimento | `true` se status Z1 |

Volume esperado: alguns milhares. Pode ser paginado; a função junta as páginas.

### 2. SKU (produto acabado) e lista técnica

Pedido: um SKU (6 a 10 dígitos).

Resposta: `null` se não existir, ou:

- `fields`: centro, setor, descritivo, ano de colheita, capacidade, fecho, hierarquia, unidade de medida, status, caixas por fiada, nº de fiadas, palete, EAN13, tempo EM, versão para custos, MRP, organização de vendas, canal, IVA, EDAA. As chaves PIM estão em `src/services/sap/simulatedData.js` (função `sapPA`).
- `bom`: lista técnica principal, como pares `[código do material, quantidade]`.

## Requisitos não funcionais

- Autenticação serviço a serviço (OAuth client credentials ou certificado). As credenciais ficam no Secret Manager do projeto, nunca no código nem no browser.
- Tempo de resposta inferior a 3 s no p95 para um SKU.
- Só leitura. Utilizador técnico sem permissões de escrita.
- Rede: a função corre em `europe-west1`. Se o SAP só for acessível na rede interna, é preciso um conector (VPC/Cloud Interconnect ou API Management exposto).

## Fora da v1 (escrita)

Criação de SKU e materiais a partir dos requisitos do PIM. Vai precisar de validação dos dados mestre, de idempotência (chave do pedido PIM) e de auditoria do lado SAP.

## Como ligar

1. Implementar `SapAdapter` (ex.: `HttpSapAdapter`) com as duas operações acima.
2. Trocar `new NotConfiguredSapAdapter()` em `functions/src/index.ts`.
3. Publicar as funções e mudar `VITE_SAP_MODE=functions` no ambiente.
4. Correr os testes E2E com um SKU real de teste.
