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
| 1 Descoberta | por iniciar | | docs/egm/concepts_brief.md | egm-brainstorm (corre o Bruno) |
| 2 Especificação | por iniciar | | docs/egm/design_draft.md | egm-draft + egm-review completo; mapa de dados, modelo de ameaças, ambientes, regras Firestore por perfil; RGPD e segurança em modo desenho |
| 3 Design UI | por iniciar | | DESIGN.md | Tokens Sogrape (acento `#B15533`), só desktop, só tema claro |
| 4 Build | por iniciar | | código | Iterações com web-design-guidelines e verificação de segurança por iteração |
| 5 Validação | por iniciar | | docs/validacao-<data>.md | UI + segurança ASVS L2 + RGPD + pontos para o EPD |
| 6 Entrega | por iniciar | | READMEs + checklist IT | egm-bootstrap + egm-drift-report |
| 7 Manutenção | por iniciar | | | Drift a cada release, reauditoria em mudanças grandes |

## Saltos registados
- (nenhum)

## Decisões
- 04/12/2026: stack Firebase `sogrape-ai-studio` + login Microsoft (Fase 0).
- 04/12/2026: SAP atrás de um adaptador; implementação simulada na primeira versão (Fase 0).
- 04/12/2026: percurso L completo (Fase 0).
- 04/12/2026: dados pessoais limitados a colaboradores (login e owners) (Fase 0).
- Herdado do MVP: só desktop, só tema claro, cor de acento única `#B15533`.

## Pendentes
- [ ] Owner de negócio, AI Devs e contacto de IT.
- [ ] Número de utilizadores por equipa e mapeamento perfil ↔ grupos Microsoft (Entra ID).
- [ ] Contrato da API SAP com a IT (leitura de SKU e materiais; escrita fica para depois).
- [ ] Modelo de IA para a análise de ficha técnica e onde corre (Cloud Function, sem chave no cliente).
- [ ] Pontos em aberto do MVP (ver `docs/estado.md`): cópia de matéria-prima/dimensões, 7a/7b saltadas, workflow dos outros tipos de material, QR code, listas SAP reais.
- [ ] Migração dos dados de exemplo: decidir se algum dado do MVP passa para produção (por omissão, não).
