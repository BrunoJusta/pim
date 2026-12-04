# Auditoria RGPD · PIM Sogrape

- Data: 04/12/2026
- Âmbito: código e desenho do repositório `pim` (commit `c130e33`). Ficheiros lidos: `src/main.ts`, `src/config.ts`, `src/services/firebase.ts`, `src/services/store.ts`, `src/services/ai/ftAnalyzer.ts`, `src/app/legacy.js`, `firestore.rules`, `storage.rules`, `functions/src/index.ts`, `functions/src/ai/analyzer.ts`, `firebase.json`, `.firebaserc`, `.env.example`, `index.html`, `scripts/grant-admin.mjs`, `LIGHT_AGILE.md`.
- Durante a auditoria apareceram na cópia de trabalho alterações não versionadas (`docs/operacao.md`, projeto de staging em `.firebaserc`, `.github/`, `DESIGN.md`, `docs/egm/`). Só `docs/operacao.md` e `.firebaserc` foram tidos em conta; o resto não foi auditado.
- Fora do âmbito: o MVP em `mvp/index.html` (não é código de produção), a consola Firebase/Google Cloud (não há deploy) e a documentação interna da Sogrape (RAT, política de privacidade dos colaboradores, contratos com a Google).
- Referenciais: RGPD, Lei 58/2019, Lei 41/2004, Regulamento CNPD 1/2018, orientações WP248.
- Natureza: auditoria técnica de proteção de dados. Não é aconselhamento jurídico; os pontos de risco devem ser validados com o Encarregado de Proteção de Dados (EPD).

## 1. Resumo

**Veredicto: Pronta com correções.**

A app trata apenas dados de colaboradores, com poucos campos, sem dados sensíveis, sem analytics nem rastreadores, login restrito a contas Microsoft `@sogrape.pt`, acesso por papel e funções em `europe-west1`. Não há bloqueadores de risco alto no código. As lacunas são sobretudo de conservação, transparência e confirmação da infraestrutura (localização dos dados e projeto Firebase partilhado), e há uma decisão pendente que muda o perfil de risco: o fornecedor de IA para a análise de fichas técnicas.

As 3 correções mais urgentes:

1. Definir e implementar prazos de conservação e um procedimento de saída de colaboradores (utilizadores e histórico nunca são apagados nem anonimizados).
2. Informar os colaboradores (art. 13.º): aviso curto no ecrã de entrada com link para a política de privacidade interna, e inscrever o PIM no registo de atividades de tratamento.
3. Confirmar a localização da base Firestore `pim`, do bucket `sogrape-ai-studio-pim` e do Firebase Authentication, o contrato de tratamento de dados com a Google e o controlo de acessos IAM no projeto partilhado `sogrape-ai-studio`.

## 2. Mapa de dados

Titulares: apenas colaboradores da Sogrape Vinhos (e, eventualmente, pessoas de contacto de fornecedores que apareçam nas fichas técnicas em PDF, ver achado 4). Não há dados de clientes particulares, menores, dados sensíveis (art. 9.º e 10.º) nem dados de localização.

| Dado pessoal | Onde é recolhido | Onde é guardado | Para onde é enviado | Finalidade | Base legal proposta | Prazo de conservação |
|---|---|---|---|---|---|---|
| Identidade de autenticação (uid, email, nome, fornecedor de login, metadados de sessão) | Login Microsoft Entra ID por popup, âmbitos `email` e `profile` (`src/services/firebase.ts:35-41`) | Firebase Authentication do projeto partilhado `sogrape-ai-studio`; sessão no IndexedDB do browser (persistência por omissão do SDK) | Google (Identity Platform), Microsoft (IdP) | Autenticar e restringir o acesso a colaboradores | Art. 6.º, n.º 1, al. b) (execução do contrato de trabalho) ou f) (interesse legítimo na segurança dos sistemas) | Não definido. As contas do Auth não são apagadas pela app |
| Perfil de utilizador `users/{uid}`: `uid`, `name`, `email`, `role`, `profiles`, `createdAt`, `lastLogin`, `claimsAt` | Criado no primeiro login (`src/services/firebase.ts:64-75`); papel e perfis definidos pelo admin (`src/app/legacy.js:852`); `claimsAt` pela função (`functions/src/index.ts:76`) | Firestore, base `pim` | Lido por todos os utilizadores ativos (`firestore.rules:28`, `src/services/firebase.ts:83`) | Controlo de acesso, atribuição de tarefas por perfil, lista de pessoas para owners | Art. 6.º, n.º 1, al. f) | Não definido. `allow delete: if false` (`firestore.rules:43`) |
| Custom claim `pimRole` | Função `pimSyncRoleClaim` (`functions/src/index.ts:66-78`) | Firebase Authentication (token) | Regras do Storage | Autorização no Storage | Art. 6.º, n.º 1, al. f) | Enquanto existir a conta; removido se o papel for `disabled` |
| Autor técnico de cada escrita (`_by` = uid, `_at` = hora do servidor) | Automático em cada escrita (`src/services/firebase.ts:108`, `firestore.rules:22-24`) | Firestore `pim`, em todos os documentos | Lido por todos os utilizadores ativos | Rastreabilidade e auditoria das alterações | Art. 6.º, n.º 1, al. f); art. 5.º, n.º 2 e art. 32.º | Igual ao documento a que pertence |
| Histórico de alterações `log`: `by` (nome), `uid`, `ts`, campo, valor antigo e novo | `logIt` (`src/app/legacy.js:236`) | Firestore `pim`, coleção `log` (só acrescenta, `firestore.rules:84-88`) | Lido por todos os utilizadores ativos | Histórico de alterações aos produtos e materiais, incluindo alterações após aprovação | Art. 6.º, n.º 1, al. f) | Não definido. Imutável (`allow update, delete: if false`) |
| Owner de tarefa (nome em texto livre) | Campo com sugestões `peopleList`, mas aceita qualquer texto (`src/app/legacy.js:81, 241, 769, 878`) | Firestore `pim`, `meta/owners` | Lido por todos os utilizadores ativos | Atribuir responsável a cada tarefa | Art. 6.º, n.º 1, al. f) | Não definido |
| Responsável do projeto (`owner` = nome de quem cria) | Criação do projeto (`src/app/legacy.js:941`) | Firestore `pim`, `projects` | Lido por todos os utilizadores ativos | Identificar o responsável pelo pedido | Art. 6.º, n.º 1, al. f) | Não definido |
| Autor de notificações, tarefas ad hoc, versões de FT e análises (`by`, `analyzedBy` = nome) | `src/app/legacy.js:237, 768, 829, 908` | Firestore `pim`: `notifs`, `adhoc`, `mps` | Lido por todos os utilizadores ativos | Saber quem pediu ou fez cada ação | Art. 6.º, n.º 1, al. f) | Não definido |
| Texto livre (notas de tarefas ad hoc, rascunhos de pedido até 500 KB) | `src/app/legacy.js:768`; `firestore.rules:64` | Firestore `pim`: `adhoc`, `drafts` | Lido por todos os utilizadores ativos | Comunicação operacional | Art. 6.º, n.º 1, al. f) | Não definido |
| Fichas técnicas em PDF (podem conter nome, email ou telefone de contactos do fornecedor) | Carregamento pelo editor (`src/app/legacy.js:908`, `src/services/firebase.ts:137-142`) | Cloud Storage, bucket `sogrape-ai-studio-pim`, `ft/{mpsId}/v{n}-{nome}` | Futuro: fornecedor de IA através de `pimAnalyzeFt` (`functions/src/index.ts:52-63`), ainda não configurado | Verificar a FT do fornecedor face aos dados do PIM | Art. 6.º, n.º 1, al. f) (para os dados de terceiros incidentais) | Não definido. Versões nunca apagadas (`storage.rules:22`) |
| Registos de execução das Cloud Functions (uid e papel; erros do SAP) | `functions/src/index.ts:47, 77` | Cloud Logging do projeto partilhado | Google | Operação e diagnóstico | Art. 6.º, n.º 1, al. f) | Por confirmar (retenção do bucket de logs `_Default`) |
| Endereço IP e user agent do browser | Pedidos a `fonts.googleapis.com` e `fonts.gstatic.com` (`index.html:9-11`) | Servidores Google Fonts | Google | Carregar as fontes Inter e Poppins | Nenhuma necessária se as fontes forem servidas localmente (ver achado 9) | Fora do controlo da Sogrape |
| Preferência de interface `pim-wf-collapsed` | `src/app/legacy.js:34, 745` | `localStorage` do browser | Nenhum | Lembrar se o fluxo está recolhido | Estritamente necessário / funcionalidade pedida pelo utilizador (Lei 41/2004, art. 5.º, n.º 2) | Até o utilizador limpar o browser |

## 3. Checklist

### Enquadramento

| Requisito | Estado | Nota |
|---|---|---|
| Papéis definidos (responsável vs subcontratante) | Parcial | Sogrape Vinhos é responsável; Google (Firebase/Google Cloud) é subcontratante; Microsoft atua como IdP da própria Sogrape. Fornecedor de IA por decidir. Não há documento no repositório que o registe. |
| Finalidade e base legal por tratamento | Não conforme | Não documentadas. Proposta na secção 2. Consentimento não é usado (correto: em contexto laboral, a Lei 58/2019, art. 28.º, limita o consentimento como fundamento). |
| Dados sensíveis | Não aplicável | Nenhum previsto no código nem no catálogo de campos. |
| AIPD (art. 35.º) | Por confirmar | Ver secção 6: não parece obrigatória hoje; reavaliar quando a IA for configurada. |

### Privacidade desde a conceção e por defeito (art. 25.º)

| Requisito | Estado | Nota |
|---|---|---|
| Minimização | Parcial | Âmbitos OAuth mínimos (`email`, `profile`); sem foto, telefone ou cargo. Mas `lastLogin` e `createdAt` são legíveis por todos (achado 6) e os nomes são copiados em texto para muitos documentos (achado 8). |
| Por defeito mais privado | Conforme | Novo utilizador fica `viewer` sem perfis (`firestore.rules:32-33`); nada é público; `robots noindex` (`index.html:7`). |
| Pseudonimização ou cifra | Conforme | Sem dados sensíveis; cifra em repouso e em trânsito assegurada pela Google Cloud (HSTS em `firebase.json:17`). |
| Prazos de conservação implementados | Não conforme | Nenhum prazo nem rotina de apagamento ou anonimização (achados 1 e 10). |
| Need to know e registo de alterações | Parcial | Papéis `admin`/`editor`/`viewer`/`disabled` aplicados nas regras; `_by`/`_at` em todas as escritas. Falta confirmar o IAM do projeto partilhado (achado 5). Todos os leitores veem todo o PIM, o que é coerente com uma ferramenta de processo partilhada. |
| IPs e identificadores em logs | Por confirmar | A app não regista IPs. Cloud Logging guarda uid (`functions/src/index.ts:77`); retenção por confirmar. |

### Transparência e consentimento

| Requisito | Estado | Nota |
|---|---|---|
| Política de privacidade acessível antes da recolha | Não conforme | Nenhum aviso nem link no ecrã de entrada (`src/main.ts:97`) nem na app (achado 2). |
| Aviso curto em formulários | Não conforme | Idem. |
| Consentimento | Não aplicável | Não é a base legal adequada. |
| Cookies e SDK (Lei 41/2004) | Conforme | Sem analytics, pixels, gravação de sessão ou A/B testing (pesquisa por `analytics`, `gtag`, `sentry`, `hotjar`, `clarity`, `measurementId` sem resultados). Armazenamento local só para sessão de autenticação e uma preferência de interface. Google Fonts envia IP a terceiro (achado 9). Banner de cookies não é necessário. |
| Mobile, menores | Não aplicável | App web interna, só desktop; utilizadores adultos. |

### Direitos dos titulares

| Requisito | Estado | Nota |
|---|---|---|
| Acesso e portabilidade | Parcial | O utilizador vê o seu perfil e o histórico, mas não há exportação dos seus dados. Para uma app interna, um procedimento manual do admin (consulta por uid e nome) é aceitável se estiver documentado. |
| Retificação | Parcial | O nome é copiado do Entra ID só no primeiro login e nunca atualizado (achado 7); nomes desnormalizados (achado 8). |
| Apagamento | Não conforme | Regras impedem apagar `users` e `log`; não há procedimento de anonimização (achado 1). O apagamento pode ser limitado legitimamente pela necessidade de rastreabilidade, mas isso tem de ser decidido e documentado. |
| Oposição e limitação | Por confirmar | Sem marketing nem perfis. Procedimento a definir com o EPD. |
| Decisões automatizadas | Conforme | Não há decisões sobre pessoas. A IA de FT só sugere valores e a aprovação é humana (`src/services/ai/ftAnalyzer.ts:1-4`, `functions/src/ai/analyzer.ts:6`). |

### Organizacional e terceiros

| Requisito | Estado | Nota |
|---|---|---|
| Contrato art. 28.º | Por confirmar | Google Cloud Data Processing Addendum para o projeto `sogrape-ai-studio`. Fornecedor de IA: por decidir. |
| Transferências fora do EEE | Por confirmar | Funções em `europe-west1` (`functions/src/index.ts:14`, `src/services/firebase.ts:25`). Localização da base `pim` e do bucket não está no repositório. Firebase Authentication pode tratar dados fora do EEE. A Google LLC pode apoiar-se no Data Privacy Framework UE-EUA, que se mantém em vigor (Tribunal Geral, T-553/23, 03/09/2025), mas com recurso pendente no Tribunal de Justiça (C-703/25 P); estado verificado em 04/12/2026. Manter as Cláusulas Contratuais-Tipo do contrato Google como garantia alternativa. |
| Registo de atividades (art. 30.º) | Por confirmar | Nada no repositório indica que o PIM esteja inscrito. |
| EPD envolvido | Por confirmar | `LIGHT_AGILE.md` prevê "pontos para o EPD" na Fase 5. |
| Segurança (art. 32.º) | Parcial | Regras por papel e por domínio, CSP e cabeçalhos em `firebase.json:14-24`. Recomenda-se a auditoria de segurança dedicada. Nota: as regras do Storage verificam o domínio do email mas não o fornecedor de login (`storage.rules:7-11`), ao contrário das do Firestore (`firestore.rules:15`); mitigado pelo claim `pimRole`, que só existe para quem tem documento `users/{uid}`. |
| Processo de violação de dados | Por confirmar | Não é matéria do código; confirmar que o PIM está coberto pelo processo da Sogrape (notificação à CNPD em 72 h). |

## 4. Achados

| # | Requisito (artigo) | Estado | Evidência | Risco | Correção concreta | Esforço |
|---|---|---|---|---|---|---|
| 1 | Limitação da conservação e apagamento (art. 5.º, n.º 1, al. e); art. 17.º) | Não conforme | `firestore.rules:43` (`users` nunca apagados); `firestore.rules:87` (`log` imutável); `src/app/legacy.js:236` (nome do autor em cada entrada do log); `meta/owners` guarda nomes (`src/app/legacy.js:878`). Não existe função agendada nem script de limpeza. | Médio | Definir prazos com o EPD (ex.: perfil `users` apagado ou anonimizado X meses após a saída; histórico mantido enquanto o produto estiver ativo e mais N anos). Criar um procedimento de saída: papel `disabled` imediato, e depois uma Cloud Function ou script admin que substitui o nome por "Ex-colaborador" nos registos e apaga a conta do Auth. Documentar a exceção de rastreabilidade para o `log`. Ter em conta os backups previstos em `docs/operacao.md:67` (PITR de 7 dias e export diário): o export precisa de prazo próprio para a anonimização produzir efeito. O checklist de go-live já prevê "Prazos de conservação aprovados e tarefa de limpeza agendada" (`docs/operacao.md:95`). | Médio |
| 2 | Informação aos titulares (art. 13.º) | Não conforme | Ecrã de entrada sem aviso nem link (`src/main.ts:97`; `index.html:15-22`); nenhuma ocorrência de "privacidade" no código. | Médio | Acrescentar no ecrã de entrada e no rodapé da barra lateral um aviso curto ("O PIM regista o teu nome, email, papel e as alterações que fazes, para gerir o processo e a rastreabilidade") com link para a política de privacidade dos colaboradores, atualizada com este tratamento. | Baixo |
| 3 | Localização dos dados e transferências (art. 28.º, art. 44.º a 46.º) | Por confirmar | Funções em `europe-west1` (`functions/src/index.ts:14`). A localização da base `pim` e do bucket não é imposta pelo código (`firebase.json:2-7`); `docs/operacao.md:49-50` (ficheiro ainda não versionado) manda criá-los em `eur3`/`europe-west1`, mas é um passo manual. Firebase Authentication no projeto partilhado, sem localização indicada. | Médio | Confirmar na consola que a base `pim` e o bucket estão em `eur3` ou `europe-west1`; confirmar o Google Cloud DPA aceite pela Sogrape e a cobertura do Firebase Authentication; registar no RAT a garantia de transferência (DPF ou Cláusulas Contratuais-Tipo). Acrescentar ao checklist de go-live de `docs/operacao.md` a verificação da localização e a referência à cobertura do Auth. | Baixo |
| 4 | Subcontratante de IA e minimização (art. 28.º, art. 25.º, art. 35.º) | Por confirmar | `functions/src/index.ts:60-61`: o PDF inteiro é descarregado e enviado ao modelo; `functions/src/index.ts:32`: modelo por configurar. As FT de fornecedores podem incluir nomes e contactos de pessoas. | Médio (quando for ativado) | Antes de configurar: escolher fornecedor com processamento na UE, sem uso dos dados para treino e com DPA; preferir enviar só o texto ou as páginas técnicas; registar no RAT; reavaliar a necessidade de AIPD; manter a revisão humana já prevista. | Médio |
| 5 | Need to know no projeto partilhado (art. 25.º, art. 32.º) | Por confirmar | `.firebaserc:3` e comentário em `firestore.rules:3`: projeto `sogrape-ai-studio` partilhado com outras apps; Admin SDK e contas de serviço ignoram as regras; `scripts/grant-admin.mjs:11-15` escreve diretamente na base. | Médio | Rever os papéis IAM do projeto: quem tem `datastore.*`, `storage.*` e `firebaseauth.*` (incluindo contas de serviço de outras apps). Restringir com IAM Conditions por base de dados e bucket, ou separar o PIM num projeto próprio. Ativar Data Access audit logs para a base `pim`. | Médio |
| 6 | Minimização do diretório de utilizadores (art. 5.º, n.º 1, al. c)) | Parcial | `firestore.rules:28`: qualquer leitor lê todos os `users/{uid}`; `src/services/firebase.ts:83` subscreve a coleção inteira, incluindo `lastLogin`, `createdAt` e `claimsAt`, que a UI não precisa para não admins. | Baixo | Mover `lastLogin`, `createdAt` e `claimsAt` para um subdocumento ou coleção só legível pelo próprio e pelo admin (ex.: `users/{uid}/private/meta`), ou guardar uma coleção `directory` só com nome e perfis. | Baixo |
| 7 | Exatidão e retificação (art. 5.º, n.º 1, al. d); art. 16.º) | Parcial | `src/services/firebase.ts:69`: em logins seguintes só atualiza `lastLogin`; `src/services/firebase.ts:72`: nome copiado só na criação; `firestore.rules:41-42`: o utilizador só pode alterar `lastLogin`. | Baixo | Atualizar `name` a partir do token em cada login e permiti-lo nas regras quando `request.resource.data.name == request.auth.token.name`. | Baixo |
| 8 | Nomes desnormalizados e owners em texto livre (art. 5.º, n.º 1, al. c) e d); art. 16.º e 17.º) | Parcial | Nome em texto em `src/app/legacy.js:236, 237, 768, 829, 908, 941`; owner aceita qualquer texto, mesmo de quem não é utilizador (`src/app/legacy.js:81, 241, 878`). | Baixo | Guardar o uid como referência e resolver o nome na UI a partir de `users`; validar que o owner existe no diretório. Facilita retificação e anonimização (achado 1). | Médio |
| 9 | Envio de IP a terceiro sem necessidade (art. 5.º, n.º 1, al. c); art. 44.º) | Não conforme | `index.html:9-11` carrega Google Fonts; CSP permite `fonts.googleapis.com` e `fonts.gstatic.com` (`firebase.json:22`). | Baixo | Servir Inter e Poppins a partir de `/assets` (ex.: pacotes `@fontsource/inter` e `@fontsource/poppins`) e retirar os domínios da CSP. | Baixo |
| 10 | Conservação das fichas técnicas (art. 5.º, n.º 1, al. e)) | Não conforme | `storage.rules:22`: versões nunca apagadas; ao eliminar um material (`firestore.rules:60`) os PDF em `ft/{mpsId}/` ficam órfãos; não há função de limpeza. | Baixo | Definir prazo para FT rejeitadas e de materiais eliminados; função (Admin SDK) que apaga `ft/{mpsId}/` quando `mps/{id}` é apagado ou após o prazo. | Baixo |
| 11 | Campos de texto livre (art. 5.º, n.º 1, al. c)) | Parcial | Notas de tarefas ad hoc (`src/app/legacy.js:768`); rascunhos até 500 KB (`firestore.rules:64`); notificações com texto composto (`src/app/legacy.js:237`). | Baixo | Texto de ajuda nos campos livres ("Não escrevas dados pessoais além do necessário"); limitar o tamanho das notas. | Baixo |
| 12 | Limitação da finalidade do histórico (art. 5.º, n.º 1, al. b); Lei 58/2019, art. 28.º) | Por confirmar | O `log` regista quem alterou o quê e quando (`src/app/legacy.js:236`) e todos os leitores o veem (`firestore.rules:85`). | Baixo | Declarar na política e no RAT que o histórico serve a rastreabilidade do produto e não a avaliação de desempenho; validar com o EPD e, se aplicável, com a estrutura representativa dos trabalhadores. | Baixo |
| 13 | Logs de execução (art. 5.º, n.º 1, al. e)) | Por confirmar | `functions/src/index.ts:77` regista uid e papel; `functions/src/index.ts:47` regista o erro do SAP completo. | Baixo | Confirmar a retenção do Cloud Logging (`_Default`, 30 dias por omissão) e evitar registar respostas SAP que possam conter dados pessoais. | Baixo |

Pontos conformes verificados no código:

- Login restrito a contas `@sogrape.pt` via Microsoft (`firestore.rules:11-16`, `functions/src/index.ts:21-28`, `src/main.ts:105`), com âmbitos OAuth mínimos (`src/services/firebase.ts:40`).
- Novo utilizador sem privilégios por defeito (`firestore.rules:29-35`); utilizador não pode alterar o próprio papel (`firestore.rules:37`).
- Rastreabilidade de escritas com `_by` e `_at` validados nas regras (`firestore.rules:22-24`, `src/services/firebase.ts:108`).
- Cloud Functions em `europe-west1` (`functions/src/index.ts:14`).
- Sem analytics, rastreadores nem cookies de terceiros; armazenamento local só funcional.
- IA sem decisões sobre pessoas e sem escrita autónoma; função inativa até haver modelo (`functions/src/index.ts:58`).
- Dados de exemplo desativados por omissão com Firebase (`src/config.ts:57`, `.env.example`), e os nomes de exemplo só existem em modo local (`src/main.ts:69`).

## 5. Plano de correção

Ordenado por risco e depois por esforço.

- [ ] (Médio, baixo esforço) Achado 2: aviso de privacidade no ecrã de entrada e link para a política interna atualizada.
- [ ] (Médio, baixo esforço) Achado 3: confirmar localização da base, do bucket e do Auth, DPA Google e garantia de transferência; acrescentar a verificação ao checklist de go-live em `docs/operacao.md`.
- [ ] (Médio, médio esforço) Achado 5: rever IAM do projeto partilhado e ativar Data Access audit logs para `pim`.
- [ ] (Médio, médio esforço) Achado 1: definir prazos com o EPD e implementar o procedimento de saída e anonimização.
- [ ] (Médio, médio esforço) Achado 4: critérios de escolha do fornecedor de IA (UE, sem treino, DPA, minimização) antes de ativar `pimAnalyzeFt`.
- [ ] (Baixo, baixo esforço) Achado 9: fontes servidas localmente.
- [ ] (Baixo, baixo esforço) Achado 7: atualizar o nome a cada login.
- [ ] (Baixo, baixo esforço) Achado 6: separar `lastLogin`/`createdAt` do diretório público.
- [ ] (Baixo, baixo esforço) Achados 10, 11, 13: limpeza de FT, ajuda nos campos livres, retenção de logs.
- [ ] (Baixo, médio esforço) Achado 8: referências por uid em vez de nomes em texto.
- [ ] (Baixo, baixo esforço) Achado 12: declarar a finalidade do histórico.

## 6. AIPD

**Não parece obrigatória no estado atual; recomenda-se registar a avaliação prévia e reavaliar quando a IA for ativada.**

- Lista da CNPD (Regulamento 1/2018): nenhum dos tratamentos listados se aplica (sem dados de saúde, biometria, genética, localização, interconexão de dados sensíveis nem perfis em grande escala).
- Critérios WP248:
  - Titulares vulneráveis: sim, os trabalhadores são considerados vulneráveis pela relação de dependência com o empregador (1 critério).
  - Monitorização sistemática: não no sentido do WP248; o histórico regista ações sobre produtos, não comportamento das pessoas. Passa a sê-lo se o histórico for usado para avaliar colaboradores (achado 12).
  - Novas tecnologias: a IA de FT só conta se tratar dados pessoais. Se os PDF incluírem contactos de pessoas e forem enviados a um modelo de IA, pode ser um 2.º critério.
  - Grande escala, dados sensíveis, decisões automatizadas, cruzamento de conjuntos de dados, impedimento de exercício de direitos: não.
- Conclusão: 1 critério hoje (abaixo do limiar de 2). Com a IA ativa sobre documentos com dados pessoais, ou com uso do histórico para avaliação, chega a 2 critérios e a AIPD passa a ser exigível.

## 7. Documentos em falta

- Inscrição do PIM no registo de atividades de tratamento (art. 30.º), com o mapa da secção 2.
- Atualização da política de privacidade dos colaboradores (ou aviso específico do PIM).
- Avaliação de interesse legítimo (se a base for o art. 6.º, n.º 1, al. f)).
- Política de conservação e procedimento de saída de colaboradores para o PIM.
- Registo da avaliação prévia de AIPD (secção 6).
- DPA e avaliação de transferências do futuro fornecedor de IA.
- Em `docs/operacao.md` (existe na cópia de trabalho, ainda não versionado): acrescentar a localização do Firebase Authentication, os papéis IAM com acesso à base `pim` e o prazo dos exports diários.

## 8. Lacunas e pontos a validar com o EPD

1. Base legal: execução do contrato de trabalho (al. b)) ou interesse legítimo (al. f)) para o perfil, o histórico e os owners; se for al. f), aprovar a avaliação de interesse legítimo.
2. Prazos de conservação para `users`, `log`, `meta/owners`, notificações, rascunhos e fichas técnicas, e se a rastreabilidade do produto justifica manter o histórico com nome após a saída do colaborador ou se deve ser anonimizado.
3. Finalidade do histórico: confirmar que não será usado para avaliação de desempenho e se é necessário informar ou consultar a estrutura representativa dos trabalhadores (Lei 58/2019, art. 28.º; Código do Trabalho).
4. Transferências: localização efetiva da base `pim`, do bucket e do Firebase Authentication; aceitação do Google Cloud DPA; garantia usada (DPF, em vigor mas com recurso C-703/25 P pendente no Tribunal de Justiça, ou Cláusulas Contratuais-Tipo).
5. Projeto partilhado `sogrape-ai-studio`: aceitar o risco de outras apps e equipas terem acesso técnico à base `pim` e ao pool de utilizadores, ou exigir projeto próprio.
6. Fornecedor de IA para a análise de FT: critérios mínimos (UE, sem treino, DPA, minimização) e reavaliação da AIPD antes de ativar.
7. Fichas técnicas: tratamento dos dados de contacto de pessoas dos fornecedores (art. 14.º) e se a informação pode ser assegurada pelos contratos com os fornecedores.
8. Inscrição no RAT e cobertura do PIM pelo processo de violação de dados da Sogrape.

Lacunas desta auditoria: não houve acesso à consola Firebase/Google Cloud (localização, IAM, retenção de logs), aos contratos com a Google, ao RAT nem à política de privacidade interna. Nota sobre o enquadramento: as alterações ao RGPD propostas no Digital Omnibus continuavam em processo legislativo à data desta auditoria e não foram consideradas.

Fontes consultadas sobre o enquadramento (04/12/2026): [WilmerHale, recurso Latombe no TJUE](https://www.wilmerhale.com/en/insights/blogs/wilmerhale-privacy-and-cybersecurity-law-blog/20251201-european-court-of-justice-to-review-challenge-to-eu-us-data-privacy-framework); [IAPP, decisão do Tribunal Geral](https://iapp.org/news/a/european-general-court-dismisses-latombe-challenge-upholds-eu-us-data-privacy-framework); [Parlamento Europeu, Digital Omnibus](https://www.europarl.europa.eu/legislative-train/spotlight-JD26/file-digital-package).
