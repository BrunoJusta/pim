# PIM Sogrape · operação e passagem a IT (Fase 6)

## Correr localmente

```bash
npm ci
```

```bash
npm ci --prefix functions
```

```bash
npm run dev
```

Sem `.env.local` com `VITE_FIREBASE_PROJECT_ID`, a app arranca em **modo local**: dados no browser, utilizador local administrador, dados de exemplo e SAP simulado.

Para correr contra os emuladores do Firebase (login, Firestore e Storage reais, com as regras):

```bash
npm run emulators
```

```bash
npm run dev:emulators
```

No modo emuladores, o login usa a janela do emulador de Auth (qualquer email `@sogrape.pt`). A primeira conta fica "a aguardar aprovação" e não vê dados. Para lhe dar um papel, usa a UI dos emuladores ou o teste `tests/e2e-emulators`.

## Testes

| Comando | O que verifica |
|---|---|
| `npm run typecheck` | tipos TypeScript |
| `npm test` | domínio (catálogo, WF_PIM, cópia, fases), Store, SAP e IA simulados, domínios de email |
| `npm run test:rules` | regras do Firestore e do Storage no emulador (precisa de Java 21) |
| `npm run test:e2e` | E2E em modo local (Playwright) |
| `npm run test:e2e:emulators` | E2E contra emuladores: login, papéis, regras, contador, sincronização entre duas pessoas |

O CI (`.github/workflows/ci.yml`) corre tudo em cada push e pull request.

## Preparar um ambiente (uma vez)

No projeto Firebase do ambiente (`sogrape-ai-studio` para prod; `sogrape-ai-studio-staging` para staging, a criar):

1. **Auth:** ativar o provider Microsoft com a app registada no Entra ID da Sogrape (client ID e secret ficam na consola Firebase, não no repositório). Redirect URI: `https://<authDomain>/__/auth/handler`. Desativar os outros providers que o PIM não use.
2. **Domínios autorizados no Auth:** acrescentar o domínio do site `pim-sogrape.web.app` (e o domínio próprio, se houver).
3. **Firestore:** criar a base `pim` em `eur3` (ou `europe-west1`), modo nativo.
4. **Storage:** criar o bucket `sogrape-ai-studio-pim` em `europe-west1` e ligá-lo ao Firebase.
5. **Hosting:** criar o site `pim-sogrape`.
6. **Functions:** plano Blaze; a codebase `pim` publica `pimSapGateway`, `pimAnalyzeFt`, `pimSyncRoleClaim` e `pimAudit`.
7. **GitHub:** criar os Environments `staging` e `prod` (prod com aprovação obrigatória), com as variáveis `VITE_*` (ver `.env.example`), `GCP_WIF_PROVIDER` e `GCP_SERVICE_ACCOUNT`. Configurar Workload Identity Federation para essa conta de serviço, com as roles mínimas de deploy: Firebase Hosting Admin, Firebase Rules Admin, Cloud Functions Developer e Service Account User.
8. **Primeiro administrador:** a pessoa entra uma vez no PIM; depois, com credenciais de administrador do projeto:

```bash
GOOGLE_APPLICATION_CREDENTIALS=caminho/para/credenciais.json node scripts/grant-admin.mjs pessoa@sogrape.pt
```

A partir daí, os papéis gerem-se na página **Utilizadores**.

## Deploy e rollback

- **Deploy:** GitHub → Actions → **Deploy** → escolher `staging` ou `prod`. Corre testes, faz o build com as variáveis do ambiente e publica hosting, regras do Firestore e do Storage e funções da codebase `pim`. Em prod, `VITE_ALLOW_SEED` é sempre `false`.
- **Rollback do site:** Firebase Console → Hosting → site `pim-sogrape` → histórico de versões → "Rollback", ou voltar a correr o Deploy com o commit anterior.
- **Rollback de regras:** Firebase Console → Firestore (base `pim`) / Storage → Regras → histórico, ou voltar a correr o Deploy do commit anterior com `only = regras`.
- **Dados:** ativar a recuperação a um ponto no tempo (PITR, 7 dias) na base `pim` e um export diário agendado para um bucket na UE.

## Segredos

Não há segredos no repositório. A configuração web do Firebase é pública por natureza; a segurança está nas regras. Os segredos futuros (credenciais SAP, chave do modelo de IA) vão para o Secret Manager e são lidos só pelas Cloud Functions.

## Responsáveis

| Papel | Quem |
|---|---|
| Owner de negócio | por nomear |
| AI Lead | Bruno Justa |
| Contacto IT | por nomear |
| Incidentes | por definir (proposta: AI Lead em horário de expediente, depois IT) |

## Custos esperados

Firestore, Storage e Hosting com poucas dezenas de utilizadores internos ficam muito abaixo de 50 € por mês. As funções só custam quando o SAP e a IA estiverem ligados. A IA terá custo por análise de FT, a estimar quando o modelo for escolhido.

## Checklist de go-live

- [ ] Projeto de staging criado e Deploy de staging verde
- [ ] App do Entra ID registada como single-tenant; provider Microsoft com essa app; `VITE_MS_TENANT_ID` preenchido
- [ ] Em staging: conta pessoal Microsoft e conta de outro tenant recusadas; conta Sogrape nova fica "A aguardar aprovação"
- [ ] Localização confirmada da base `pim`, do bucket e do Firebase Authentication; IAM do projeto partilhado revisto
- [ ] Base `pim`, bucket e site criados; PITR e export diário ativos
- [ ] Primeiro administrador promovido; papéis e perfis das pessoas do piloto atribuídos
- [ ] Achados críticos e altos da validação (`docs/validacao-2026-12-04.md`) fechados ou aceites por escrito
- [ ] Pontos do EPD enviados e respondidos
- [ ] Owner de negócio e contacto de IT nomeados
- [ ] Prazos de conservação aprovados e tarefa de limpeza agendada
