# PIM Sogrape

**PIM (Product Information Management)** da Sogrape: gere o ciclo de vida de novos produtos (SKU/PA) e de materiais de embalagem (MPS), desde o registo do pedido até à criação e aprovação em SAP.

Esta é a versão de produto, construída a partir do MVP validado com as equipas (que continua em [`mvp/index.html`](mvp/index.html) como referência).

## O que mudou face ao MVP

| MVP | Produto |
|---|---|
| Um `index.html` de 294 KB | Vite + TypeScript, com o domínio separado e testado |
| Dados no `localStorage` de cada browser | Firestore (base `pim`), partilhado e em tempo real |
| Sem login | Login Microsoft da Sogrape, papéis (admin, editor, só leitura) e página de utilizadores |
| Histórico sem autor | Histórico com autor e hora do servidor; só se acrescenta |
| SAP e IA simulados dentro da UI | `SapGateway` e `FtAnalyzer` trocáveis (simulado ou Cloud Functions) |
| FT só com o nome do ficheiro | PDF guardado no Storage, versões imutáveis |
| Código de projeto pelo nº de projetos | Contador atómico por ano (`P-2026-0001`) |
| Sem testes | Testes unitários, de regras, E2E local e E2E contra emuladores, todos no CI |

## O que a app faz

- **Pedidos**: kanban por fase (F0 Aguarda lista técnica, F1 Aguarda SKU, F2 Materiais em desenvolvimento, F3 Em aprovação) e separador de produtos criados.
- **Novo projeto**: wizard Projeto, Produtos, Lista técnica, Rever e criar. Registo pelo Customer care ou feito todo pelo PDM.
- **Produtos**: dados por área, requisitos SAP, ligação ao SKU, várias listas técnicas por SKU, tarefas e histórico.
- **Materiais (MPS)**: fluxo de rotulagem do WF_PIM (tarefas 0 a 11) para rótulos e contrarrótulos, fluxo por fases para os restantes tipos, ficha técnica com análise por IA, regras de cópia, código SAP pelos dados mestre.
- **Tarefas**: cada campo em falta é uma tarefa para um perfil, com owner, pedidos de confirmação e notificações.
- **Perfis e campos** e **Utilizadores** (administradores).

## Começar

```bash
npm ci
```

```bash
npm run dev
```

Abre em modo local (dados de exemplo, sem login). Para emuladores, staging e produção, ver [`docs/operacao.md`](docs/operacao.md).

## Estrutura

```
src/main.ts               arranque, login e contexto da app
src/app/legacy.js         UI (views, wizard, eventos), vinda do MVP
src/domain/catalog.js     campos, esquemas por tipo, WF_PIM, regras de cópia e de fases
src/services/             store (persistência), firebase, sap/, ai/
functions/                Cloud Functions (codebase "pim")
firestore.rules, storage.rules, firebase.json
tests/unit, tests/rules, tests/e2e, tests/e2e-emulators
mvp/index.html            MVP original (referência)
```

## Documentação

- Estado do projeto e método: [`LIGHT_AGILE.md`](LIGHT_AGILE.md)
- Brief e design: [`docs/egm/concepts_brief.md`](docs/egm/concepts_brief.md), [`docs/egm/design_draft.md`](docs/egm/design_draft.md)
- Design de interface: [`DESIGN.md`](DESIGN.md)
- Operação, deploy e go-live: [`docs/operacao.md`](docs/operacao.md)
- Contrato SAP para a IT: [`docs/sap-contrato.md`](docs/sap-contrato.md)
- Decisões funcionais da equipa (MVP): [`docs/estado.md`](docs/estado.md)
- Validação pré-release: [`docs/validacao-2026-12-04.md`](docs/validacao-2026-12-04.md)
