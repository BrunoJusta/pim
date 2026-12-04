# PIM Sogrape · concepts brief (Fase 1)

> Feito sem a skill `egm-brainstorm` (o plugin EGM só pode ser lançado pelo Bruno). Base: MVP em `mvp/index.html`, decisões da equipa em `docs/estado.md` e triagem em `LIGHT_AGILE.md`. Validar com o owner de negócio quando for nomeado.

## Problema numa frase

O lançamento de um produto novo (SKU/PA) ou de um material de embalagem (MPS) passa por dez equipas, emails e folhas Excel. Ninguém vê num só sítio o que falta, quem tem de fazer o quê e o que já está criado em SAP.

## Utilizadores

| Perfil | O que faz no PIM |
|---|---|
| Customer care | Regista o pedido (F0): projeto e produtos |
| PDM | Completa a lista técnica, conduz o fluxo dos materiais, aprova |
| Dados mestre | Cria SKU e códigos de material em SAP, desbloqueia |
| Compras | Fornecedor, matéria-prima |
| Enologia | Grau, ingredientes, castas, valores nutricionais |
| Marketing | Arte, QR code, conteúdo do rótulo |
| Logística, Produção, Planeamento, Qualidade | Campos da sua área e aprovação de FT |
| Cliente (representado internamente) | Aprovação da FT, quando aplicável |

Owner de negócio: **por nomear** (pendente no `LIGHT_AGILE.md`).

## KPI de sucesso

1. **Tempo de ciclo** do pedido (registo F0 até produto aprovado) medido no próprio PIM, com uma baseline nos primeiros 3 meses.
2. **Zero pedidos fora do PIM** nas categorias piloto (NPD e Mudança de colheita) ao fim de 3 meses.
3. **Tarefas sem owner** abaixo de 10% em qualquer momento.

## Âmbito da v1 (produto real)

Dentro:
- Tudo o que o MVP faz (ver `README.md`), com dados partilhados entre pessoas e em tempo real.
- Login Microsoft da Sogrape, papéis (administrador, editor, leitura) e perfis por pessoa.
- Histórico de alterações com autor e hora do servidor.
- Fichas técnicas em PDF guardadas no Storage, com versões imutáveis.
- SAP atrás de um adaptador. Na v1 o SAP é simulado; o adaptador real entra quando a IT expuser a API.
- Análise de FT por IA atrás de um adaptador; simulada na v1.

Fora:
- Escrita em SAP (criação automática de SKU ou materiais).
- Mobile e modo escuro (decisão herdada do MVP).
- QR code (por definir pela equipa).
- Workflow detalhado dos materiais que não são rótulos (por definir pela equipa; a v1 mantém o fluxo por fases do MVP).
- Notificações por email ou Teams (a v1 tem notificações dentro da app).

## Riscos principais

| Risco | Mitigação |
|---|---|
| A integração SAP depende de uma API da IT que ainda não existe | Adaptador `SapGateway`; v1 com SAP simulado e dados mestre a confirmar no SAP |
| O projeto Firebase `sogrape-ai-studio` é partilhado com outras apps | Base Firestore, bucket, site e funções próprios do PIM (prefixo `pim`) |
| Edição simultânea do mesmo registo por duas pessoas | Gravação por documento e sincronização em tempo real; ganha a última escrita (risco aceite na v1, ver design) |
| A UI vem de um MVP monolítico | Migração por camadas, com testes; o domínio já está separado e testado |
| Adesão das equipas | Piloto com 2 categorias; perfis e owners reais definidos antes do go-live |

## Dados pessoais (lista preliminar)

Só de colaboradores: nome, email e identificador da conta Microsoft; papel e perfis no PIM; autor e hora de cada alteração; owner de tarefas. Não há dados de clientes particulares. O detalhe está no mapa de dados do `design_draft.md`.
