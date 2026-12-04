# PIM Sogrape · design (Fase 2)

> Feito sem as skills `egm-draft` e `egm-review` (só o Bruno as pode lançar). Descreve o que está implementado no repositório a 04/12/2026. Quando houver revisão EGM, os achados entram aqui.

## 1. Arquitetura

```
Browser (Vite + TS, só desktop)
  ├─ src/main.ts            arranque: config → login → utilizador → dados → SAP → UI
  ├─ src/app/legacy.js      UI vinda do MVP (views, wizard, eventos)
  ├─ src/domain/catalog.js  domínio puro: campos, esquemas, WF_PIM, regras de cópia e de fases
  ├─ src/services/store.ts  estado ↔ documentos, escrita por diferenças, alterações remotas
  ├─ src/services/firebase.ts  Auth Microsoft, Firestore 'pim', Storage, callables
  ├─ src/services/sap/      SapGateway: simulado | Cloud Function
  └─ src/services/ai/       FtAnalyzer: simulado | Cloud Function
Firebase (projeto sogrape-ai-studio, partilhado)
  ├─ Auth: provider microsoft.com, tenant Sogrape
  ├─ Firestore base 'pim'   (firestore.rules)
  ├─ Storage bucket próprio (storage.rules)
  ├─ Hosting site pim-sogrape (headers de segurança e CSP em firebase.json)
  └─ Functions codebase 'pim', europe-west1: pimSapGateway, pimAnalyzeFt, pimSyncRoleClaim, pimAudit
```

Decisões:
- **Isolamento no projeto partilhado.** O `sogrape-ai-studio` tem outras apps. As regras do Firestore e do Storage aplicam-se a uma base e a um bucket inteiros, por isso o PIM usa a base `pim`, o bucket `sogrape-ai-studio-pim`, o site `pim-sogrape` e funções com prefixo `pim`. Assim, um deploy do PIM não mexe nas regras das outras apps.
- **Staging noutro projeto** (`sogrape-ai-studio-staging`, alias `staging`). Assim não partilha dados, funções nem custom claims com prod. Enquanto esse projeto não existir, o "staging" são os emuladores.
- **UI do MVP mantida.** A UI do MVP está validada com a equipa. Foi passada para módulo e ligada aos serviços reais, sem reescrever. A lógica pura saiu para `domain/` e tem testes. A reescrita progressiva da UI em componentes tipados é trabalho de manutenção (secção 9).

## 2. Modelo de dados (Firestore, base `pim`)

| Coleção | Documento | Conteúdo | Quem escreve |
|---|---|---|---|
| `users/{uid}` | 1 por pessoa | nome, email, papel, perfis, datas | o próprio cria como `pending`; admin muda papel e perfis |
| `projects/{id}` | pedido | código, nome, tipo, categoria, owner, datas, produtos, materiais soltos, aprovação | editores (apagar: admin) |
| `pas/{id}` | produto (SKU/PA) | SKU, dados SAP, requisitos SAP, dados PIM, listas técnicas | editores |
| `mps/{id}` | material | código, tipo, dados SAP e PIM, fase, fluxo WF_PIM, versões de FT | editores |
| `drafts/{id}` | rascunho do wizard | formulário como texto JSON | editores |
| `adhoc/{id}` | pedido de confirmação | campo, perfil, nota, estado | editores |
| `notifs/{id}` | notificação a um perfil | título, texto, lida | editores (apagar: admin) |
| `log/{id}` | alteração | entidade, campo, antes, depois, depois-da-aprovação, autor | editores, **só criar** |
| `meta/owners`, `meta/fieldProfile` | mapas | owner por tarefa; perfil por campo | editores |
| `counters/project-<ano>` | contador | último número de projeto | editores, só +1 |
| `audit/{id}` | escrita na base | coleção, id, operação, campos mudados, autor, hora | só a função `pimAudit`; leem só admins |

Todos os documentos de dados levam `_by` (uid) e `_at` (hora do servidor), validados pelas regras.

Storage: `ft/{mpsId}/v{n}-{nome}.pdf`, só PDF até 20 MB, sem substituição nem apagamento.

## 3. Sincronização e concorrência

- A UI muda o objeto `state` e chama `save()`. O `Store` compara com a última versão sincronizada e grava num lote só os documentos que mudaram ou desapareceram.
- Alterações de outras pessoas chegam por `onSnapshot` e são aplicadas ao `state`. A UI redesenha, exceto se houver um formulário ou edição aberta; nesse caso aparece o aviso "Há alterações feitas por outras pessoas" com o botão "Atualizar".
- Se uma escrita falhar (por exemplo, por permissões), o `Store` avisa e recarrega tudo do servidor.
- **Risco aceite na v1:** duas pessoas a gravar o mesmo documento ao mesmo tempo. Ganha a última escrita e o histórico mostra ambas. Mitigação futura: versão por documento e transação condicional (pendente).
- **Escala:** o cliente carrega todas as coleções ao entrar. Serve para milhares de documentos. Acima disso, filtrar por projetos ativos (pendente, a medir no piloto).

## 4. Identidade e autorização

- Login com `OAuthProvider('microsoft.com')` e o tenant da Sogrape (`VITE_MS_TENANT_ID`).
- Verificação de domínio `@sogrape.pt` no cliente (UX) e nas regras (efetiva).
- Papéis: `admin` (gere utilizadores, elimina pedidos, carrega dados de exemplo fora de prod), `editor` (trabalha os pedidos), `viewer` (só lê), `disabled`, `pending` (conta nova, não lê nada).
- Primeira entrada: o próprio cria `users/{uid}` só como `pending` e vê "A aguardar aprovação" até um admin lhe dar papel. O primeiro admin é promovido com `scripts/grant-admin.mjs`.
- Storage não lê a base `pim`, por isso o papel é copiado para o custom claim `pimRole` pela função `pimSyncRoleClaim`. O cliente renova o token quando a função assinala `claimsAt`.
- Perfis (PDM, Dados mestre…) são informativos e servem para atribuir tarefas. A v1 não restringe a edição campo a campo por perfil: qualquer editor pode preencher qualquer campo, como no MVP. Restrição por perfil fica pendente, para decisão do negócio.

## 5. Mapa de dados

| Dado | Origem | Onde fica | Para onde vai | Finalidade | Prazo proposto |
|---|---|---|---|---|---|
| Nome, email, uid Microsoft | Login Entra ID | `users`, Firebase Auth | nenhum sistema externo | identificar e autorizar | enquanto a conta estiver ativa + 12 meses |
| Papel e perfis | Administrador PIM | `users` | nenhum | autorização e atribuição de tarefas | idem |
| Autor de alterações (nome, uid) | sessão | `log`, `_by` em todos os documentos | nenhum | rastreabilidade de dados mestre | vida do produto + 10 anos (validar com EPD e Qualidade) |
| Owner de tarefa (nome) | utilizadores | `meta/owners` | nenhum | gestão de tarefas | até fecho do pedido + 24 meses |
| Autor de notificação e confirmação | sessão | `notifs`, `adhoc` | nenhum | contexto | 24 meses |
| Dados de produto e material | utilizadores, SAP | `projects`, `pas`, `mps` | SAP (futuro, por API) | ciclo de vida do produto | vida do produto |
| PDF de FT (pode ter contactos do fornecedor) | fornecedor | Storage | modelo de IA (futuro, no servidor) | aprovação de FT | vida do material |

## 6. Modelo de ameaças

Ativos: dados mestre de produto e material antes de irem para SAP; fichas técnicas de fornecedores; identidade dos colaboradores.
Atores: colaborador com papel; colaborador sem papel; conta Microsoft de fora da Sogrape; atacante na internet; fornecedor (via PDF).
Fronteiras: browser ↔ Firebase (regras); Functions ↔ SAP; Functions ↔ modelo de IA.

| # | Ameaça | Controlo |
|---|---|---|
| 1 | Conta externa (outro tenant ou conta pessoal) entra | app Entra single-tenant (a confirmar) + domínio nas regras + só `microsoft.com` + conta nova pendente |
| 2 | Leitor escreve diretamente na API do Firestore | regras por papel, testadas (`tests/rules`) |
| 3 | Utilizador promove-se a admin | regra: só admin muda papel, nunca o próprio; criação só como viewer |
| 4 | Falsificar autoria ou apagar histórico | `_by == auth.uid`, `_at == request.time`, `log` só de criar, `audit` escrita pelo servidor |
| 5 | XSS por texto livre (nomes, notas) | `esc()` em toda a interpolação; CSP sem `unsafe-inline` em scripts |
| 6 | PDF malicioso ou enorme | só `application/pdf`, até 20 MB, abre fora da app por URL `blob:` temporário |
| 7 | Prompt injection no PDF da FT | o modelo só devolve sugestões; `sanitizeValues` filtra campos e tamanhos; aprovação humana obrigatória; sem ferramentas que escrevam |
| 8 | Abuso das callables (SAP, IA) | login + papel exigidos; `maxInstances`; validação do SKU; App Check (pendente) |
| 9 | Deploy do PIM altera regras de outras apps do projeto | base, bucket, site e funções próprios |
| 10 | Dados de exemplo apagam produção | botão só com `VITE_ALLOW_SEED`, sempre `false` em prod no deploy, e só para admins |

## 7. Ambientes

| Ambiente | Projeto | Dados | SAP | Login |
|---|---|---|---|---|
| local | nenhum | localStorage, dados de exemplo | simulado | utilizador local (admin) |
| emuladores | `demo-pim` | emuladores Firebase | simulado | emulador de Auth |
| staging | `sogrape-ai-studio-staging` (a criar) | Firestore `pim` | simulado ou API de teste | Microsoft |
| prod | `sogrape-ai-studio` | Firestore `pim` | simulado até haver API | Microsoft |

As regras são as mesmas em todos os ambientes; só mudam o projeto, o bucket e as variáveis `VITE_*`.

## 8. Iterações

| # | Objetivo | Feito quando | Estado |
|---|---|---|---|
| 1 | Projeto Vite + TS, domínio extraído, Store, login, SAP/IA por adaptador | app arranca em modo local igual ao MVP | feita |
| 2 | Regras, Functions, testes de regras e unitários | 19 testes de regras, 30 unitários | feita |
| 3 | E2E local e contra emuladores | 6 + 4 E2E verdes | feita |
| 4 | CI, deploy manual, documentação e validação | CI configurado, relatório de validação | feita |
| 5 | Adaptador SAP real (leitura) | contrato `docs/sap-contrato.md` implementado | à espera da IT |
| 6 | IA da FT no servidor | modelo escolhido, `pimAnalyzeFt` ligado | à espera de decisão |

## 9. Fora desta versão (registado)

- Escrita em SAP; notificações por email/Teams; restrição de edição por perfil; versão por documento para concorrência; paginação por projetos ativos; reescrita da UI em componentes tipados; App Check.
