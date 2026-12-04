# PIM Sogrape · validação pré-release (Fase 5) · 04/12/2026

Relatórios de base: [`auditoria-seguranca-2026-12-04.md`](auditoria-seguranca-2026-12-04.md) e [`auditoria-rgpd-2026-12-04.md`](auditoria-rgpd-2026-12-04.md). Este documento junta os dois e diz o que já foi corrigido no código depois das auditorias.

## Semáforo

| Área | Estado | Porquê |
|---|---|---|
| Segurança | **Amarelo** | 0 críticos. Dos 3 altos: A2 corrigido; A1 depende de configuração no Entra ID (verificar antes do go-live); A3 é decisão de negócio. |
| RGPD | **Amarelo** | Sem bloqueadores no código. Faltam prazos de conservação, RAT, política de privacidade e confirmações de infraestrutura com o EPD. |
| UI | **Verde, com reserva** | Contraste e foco verificados no `DESIGN.md`; fluxos principais cobertos por E2E. A revisão completa com a skill `web-design-guidelines` não foi corrida nesta sessão. |

**Gate 5: aberto.** Para fechar: A1 verificado em staging, A3 decidido pelo owner, pontos do EPD enviados.

## O que foi corrigido depois das auditorias

| Achado | Correção | Evidência |
|---|---|---|
| A2 · HTML não escapado | `esc()` em ids, chaves, SKU, passo, versão e nos `catch` de datas; todos os atributos `data-*`, `id`, `href`, `for` e `value` com dados passam por `esc()` | `src/app/legacy.js` (commit `5589bb9`) |
| M1 · histórico escrito pelo cliente | função `pimAudit` regista cada escrita na base `pim` na coleção `audit` (quem, o quê, quando, campos mudados, sem valores); regras fecham `audit` ao cliente e só admins leem | `functions/src/audit.ts`, `functions/src/index.ts`, `firestore.rules`, `tests/unit/audit.test.ts`, `tests/rules/firestore.test.ts` |
| M4 · URL permanente das FT | a FT abre por `getBlob` e URL `blob:` de 60 s, sem token de download | `src/services/firebase.ts` (`fileUrl`) |
| M5 · leitura de tudo no primeiro login | conta nova fica `pending`, não lê dados, vê "A aguardar aprovação" e abre sozinha quando um admin lhe dá papel | `firestore.rules`, `src/main.ts`, `src/services/firebase.ts`, testes de regras e E2E |
| M6 · injeção no deploy | `only` passou a escolha fechada (`tudo`, `hosting`, `regras`, `funcoes`), lida por variável de ambiente e mapeada por `case` | `.github/workflows/deploy.yml` |
| M9 · dependências | firebase 13, firebase-admin 14, firebase-functions 7, rules-unit-testing 6; `npm audit --omit=dev` sem vulnerabilidades na app e nas funções | `package.json`, `functions/package.json` |
| B4 · source maps | `sourcemap: 'hidden'` e `**/*.map` fora do hosting | `vite.config.ts`, `firebase.json` |
| B5 · modo local em produção | build de produção sem configuração mostra "PIM mal configurado" em vez de entrar como admin local; o deploy falha sem `VITE_FIREBASE_PROJECT_ID` | `src/main.ts`, `.github/workflows/deploy.yml` |
| B6 · CI/CD | o deploy corre também os testes de regras | `.github/workflows/deploy.yml` |
| RGPD 2, 7, 9 | aviso de privacidade no ecrã de entrada (com link se `VITE_PRIVACY_URL`), nome atualizado a cada login, fontes servidas localmente e Google Fonts fora da CSP | `src/main.ts`, `src/services/firebase.ts`, `index.html`, `firebase.json` |

Testes depois das correções: 30 unitários, 19 de regras, 6 E2E local e 4 E2E contra emuladores, todos verdes.

## Altos em aberto

| # | Achado | Estado | Dono | O que falta |
|---|---|---|---|---|
| A1 | Tenant Microsoft não verificado no servidor | **Mitigar por configuração antes do go-live** | IT + AI Lead | Confirmar que a app do Entra ID é *single-tenant* ("Accounts in this organizational directory only") e preencher `VITE_MS_TENANT_ID`. Testar em staging que uma conta pessoal Microsoft e uma conta de outro tenant são recusadas. A blocking function sugerida na auditoria **não foi publicada**: no projeto partilhado `sogrape-ai-studio` uma blocking function aplica-se ao login de todas as apps, por isso é decisão a tomar com os donos das outras apps (ou com o PIM num projeto próprio). |
| A3 | Perfis e quatro-olhos só na UI | **Decisão de negócio** | Owner de negócio | Decidir se a v1 aceita que qualquer editor aprove FT, ligue SKU e aprove projetos (como no MVP). Se não, implementar perfis nas regras para as ações críticas. Até lá: risco aceite só com assinatura do owner. |

## Médios e baixos em aberto (registados)

- **M2** regras sem validação de esquema: um documento malformado pode partir a UI. Mitigação atual: só editores escrevem, `_by` identifica o autor, `pimAudit` regista.
- **M3** sessões sem expiração ligada ao Entra: desativar a conta no PIM (`disabled`) corta o acesso no momento; falta revogar tokens quando a pessoa sai da Sogrape (procedimento de saída, com o RGPD 1).
- **M7** CSP com fontes amplas em `connect-src`: rever quando os domínios finais estiverem fechados.
- **M8** projeto partilhado: rever IAM do `sogrape-ai-studio` (igual ao RGPD 5).
- **B1** App Check e limites por utilizador nas callables (antes de ligar SAP e IA reais).
- **B2** eliminação definitiva de produtos e materiais por editores (a `audit` regista quem apagou).
- **B3** PDF sem verificação de conteúdo nem quota por material.

## Riscos aceites (a assinar)

| Risco | Proposto por | Aceite por |
|---|---|---|
| A3 enquanto não houver decisão sobre perfis | AI Lead | owner de negócio (por nomear) |
| Última escrita ganha em edições simultâneas do mesmo documento | AI Lead | owner de negócio |
| M2, B2, B3 na v1 (utilizadores internos, só editores escrevem, auditoria no servidor) | AI Lead | owner de negócio |

## Pontos para o EPD

Lista completa na secção 8 da auditoria RGPD. Resumo:

1. Base legal (contrato de trabalho ou interesse legítimo) para perfil, histórico, auditoria e owners.
2. Prazos de conservação de `users`, `log`, `audit`, `meta/owners`, notificações, rascunhos e FT; anonimização após a saída.
3. Finalidade do histórico e da auditoria: rastreabilidade do produto, não avaliação de desempenho.
4. Localização da base `pim`, do bucket e do Firebase Authentication; DPA Google e garantia de transferência.
5. Projeto partilhado `sogrape-ai-studio`: aceitar o acesso técnico de outras equipas ou exigir projeto próprio.
6. Critérios do fornecedor de IA antes de ativar `pimAnalyzeFt`, e reavaliação da AIPD.
7. Dados de contacto dos fornecedores nas FT (art. 14.º).
8. Inscrição no RAT e cobertura pelo processo de violação de dados.
