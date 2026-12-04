# PIM Sogrape · Light Agile

## Ficha
- Owner de negócio: por definir
- AI Lead: Bruno Justa
- AI Devs: por definir
- IT (contacto): por definir
- Stack: Firebase no projeto `sogrape-ai-studio` (Firestore, Cloud Functions, Hosting) + login Microsoft da Sogrape. Frontend modular (Vite + TypeScript) a partir do MVP `index.html`.
- Integração SAP: interface `SapGateway` com implementação simulada na primeira versão; ligação real (leitura de SKU e materiais) quando a IT expuser a API.
- Utilizadores: internos, várias equipas (Customer care, PDM, Dados mestre, Compras, Enologia, Marketing, Logística, Produção, Planeamento, Qualidade). Número por confirmar.
- Dados pessoais: sim, só de colaboradores (nome e email do login, owner de tarefas, autor no histórico de alterações e nas notificações).
- Componente de IA / agente: sim, análise de ficha técnica (hoje simulada no MVP). Modelo e ferramentas por definir; sem escrita autónoma em SAP.
- Tamanho: L (integração com SAP, várias equipas, escrita em dados mestre)
- Ambientes: dev · staging · prod (URLs por definir)

## Ponto de partida
- MVP: `index.html` único (cerca de 294 KB), sem dependências, dados no `localStorage` (`pim-mvp-v12`), SAP simulado (`SAP_SKU`, `SAP_MAT`, `sapLookup`).
- Estado funcional e decisões da equipa: `docs/estado.md`.
- Artifact do MVP: https://claude.ai/artifact/QuwJYroxEK3nQPM49msGnv

## Percurso
| Fase | Estado | Data | Artefacto | Notas |
|---|---|---|---|---|
| 0 Triagem | fechada | 04/12/2026 | LIGHT_AGILE.md | Stack, SAP, percurso e dados pessoais decididos pelo Bruno |
| 1 Descoberta | feita sem a skill | 04/12/2026 | docs/egm/concepts_brief.md | Escrito a partir do MVP e de `docs/estado.md`; falta o `egm-brainstorm` |
| 2 Especificação | feita sem a skill | 04/12/2026 | docs/egm/design_draft.md | Mapa de dados, modelo de ameaças, ambientes, iterações; falta `egm-draft` + `egm-review` |
| 3 Design UI | fechada | 04/12/2026 | DESIGN.md | Tokens Sogrape, contraste e foco verificados |
| 4 Build | fechada | 04/12/2026 | código | Iterações 1 a 4 feitas; 5 (SAP real) e 6 (IA) à espera de terceiros |
| 5 Validação | gate aberto | 04/12/2026 | docs/validacao-2026-12-04.md | Segurança e RGPD amarelos; correções aplicadas; A1 (configuração Entra) e A3 (decisão do owner) em aberto; EPD por contactar |
| 6 Entrega | preparada | 04/12/2026 | docs/operacao.md, docs/sap-contrato.md, README.md | Falta `egm-bootstrap` + `egm-drift-report` e a checklist de go-live |
| 7 Manutenção | por iniciar | | | Drift a cada release, reauditoria em mudanças grandes |

## Saltos registados
- 04/12/2026: Fases 1 e 2 feitas sem as skills EGM (só o Bruno as pode lançar). Risco: o design não teve revisão independente. Para fechar: `/egm:egm-review docs/egm/design_draft.md`.
- 04/12/2026: revisão completa `web-design-guidelines` da UI não corrida nesta sessão. Risco: problemas de acessibilidade fora do que o E2E e o `DESIGN.md` cobrem.

## Decisões
- 04/12/2026: stack Firebase `sogrape-ai-studio` + login Microsoft (Fase 0).
- 04/12/2026: SAP atrás de um adaptador; implementação simulada na primeira versão (Fase 0).
- 04/12/2026: percurso L completo (Fase 0).
- 04/12/2026: dados pessoais limitados a colaboradores (login e owners) (Fase 0).
- Herdado do MVP: só desktop, só tema claro, cor de acento única `#B15533`.
- 04/12/2026: isolamento no projeto partilhado com base `pim`, bucket `sogrape-ai-studio-pim`, site `pim-sogrape` e funções `pim*`; staging em projeto próprio (Fase 2).
- 04/12/2026: UI do MVP mantida e ligada aos serviços; domínio extraído e testado (Fase 2).
- 04/12/2026: conta nova fica `pending` e não lê dados até aprovação (Fase 5, M5).
- 04/12/2026: auditoria escrita pelo servidor (`pimAudit`, coleção `audit`) (Fase 5, M1).
- 04/12/2026: sem blocking function de tenant no projeto partilhado; A1 mitigado por app Entra single-tenant, a confirmar (Fase 5).

## Pendentes
- [ ] A1: confirmar app Entra single-tenant, preencher `VITE_MS_TENANT_ID` e testar a recusa de contas externas em staging (IT + AI Lead).
- [ ] A3: decisão do owner sobre perfis e quatro-olhos nas ações críticas (aprovar FT, ligar SKU, aprovar projeto).
- [ ] Enviar ao EPD os pontos de `docs/validacao-2026-12-04.md`.
- [ ] Criar o projeto `sogrape-ai-studio-staging` e os GitHub Environments.
- [ ] Correr `/egm:egm-review docs/egm/design_draft.md`, `/egm:egm-bootstrap src` e `/egm:egm-drift-report docs/egm`.
- [ ] Revisão `web-design-guidelines` de toda a UI.
- [ ] Owner de negócio, AI Devs e contacto de IT.
- [ ] Número de utilizadores por equipa e mapeamento perfil ↔ grupos Microsoft (Entra ID).
- [ ] Contrato da API SAP com a IT (leitura de SKU e materiais; escrita fica para depois).
- [ ] Modelo de IA para a análise de ficha técnica e onde corre (Cloud Function, sem chave no cliente).
- [ ] Pontos em aberto do MVP (ver `docs/estado.md`): cópia de matéria-prima/dimensões, 7a/7b saltadas, workflow dos outros tipos de material, QR code, listas SAP reais.
- [ ] Migração dos dados de exemplo: decidir se algum dado do MVP passa para produção (por omissão, não).
