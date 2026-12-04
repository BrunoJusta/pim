# PIM Sogrape MVP: estado (04/12/2026)

- Artifact no claude.ai: https://claude.ai/artifact/QuwJYroxEK3nQPM49msGnv
- localStorage: `pim-mvp-v12` (dados), `pim-wf-collapsed` (fluxo recolhido).
- Âmbito: só viewports de desktop e só tema claro (a app não terá modo escuro). O conteúdo ocupa a largura toda do ecrã.

## Alterações pedidas pela equipa (sessão de apresentação, implementadas a 27/11, ajustadas a 04/12)

1. Fase F0 antes do pedido. No passo 1 do wizard de Produto escolhe-se "Quem regista o pedido": Customer care (por omissão) ou PDM.
   - Customer care: preenche Projeto e Produtos e carrega em "Registar pedido"; o pedido aparece no kanban na coluna "F0 · Aguarda lista técnica" e como tarefa "Completar lista técnica" do PDM; o PDM abre-o no passo Lista técnica e cria o projeto.
   - PDM: faz o pedido completo (os 4 passos ficam marcados como PDM, sem botão "Registar pedido").
   - Só para pedidos de Produto (Materiais mantém o fluxo direto).
2. Adicionar SKU depois do envio aos dados mestre: no projeto, "Adicionar produto" (produto novo ou cópia de um produto do pedido). Fica em "Aguarda SKU" e os dados mestre recebem notificação.
3. Eliminar pedido: botão no cabeçalho do projeto, com confirmação; elimina produtos e materiais novos usados só nesse pedido; notificação aos dados mestre com os SKU já criados.
4. Promocionais: tipo de material "Promocional" (grupo P01). Entram pela escolha normal de material e tipo.
5. Várias listas técnicas para o mesmo SKU (PA):
   - No wizard, passo Lista técnica: "Nova lista técnica por cópia", seletor de listas e "Eliminar esta lista". O rever mostra todas e a verificação cobre todas. Materiais novos copiados são o mesmo material nas várias listas.
   - No produto criado: separador Lista técnica com as mesmas listas, alternativas editáveis, "Definir como principal" e "Eliminar".
6. Tarefas de confirmação: "Pedir confirmação" no separador Tarefas do produto e do material (campo, perfil, owner, nota). "Confirmar" fecha a tarefa e fica no histórico.
7. Owner por tarefa: escolha manual em Tarefas e nos separadores Tarefas; filtro por owner.
8. Código MPS pelos dados mestre: caixa "Código SAP" no cabeçalho do material novo sem código, a qualquer momento; conta como criação em SAP (tarefa 3 nos rótulos).
9. Tracking de alterações: separador "Histórico" no produto e no material; alterações depois da aprovação marcadas e contadas.
10. QR code: por definir.

Notificações: secção no topo da página Tarefas, com "Marcar como lida".

## Regras de cópia do rótulo e contrarrótulo (tabela "0 – Pedido" do WF_PIM)

- Copia: tipo de material, hierarquia SAP, capacidade, mercado, cliente, selo, tipo (convencional/autocolante), QR code (S/N), tipo de embalagem, conformidade alimentar, FT aprovada pelo cliente, acabamentos, nº de cores, código de barras, certificações, idiomas, carta de cor, sentido de enrolamento, diâmetro da bobine, espaçamento, linha de produção.
- Automático: código de referência = código SAP do material copiado.
- Limpa: material substituto, escoar stock, grau (S/N), fornecedor, código do vinho, grau qual. Ano de colheita: vem do ano do pedido, se existir.
- Também copia matéria-prima, largura, comprimento e peso (não estão na tabela): por confirmar.

## Workflow de rotulagem (WF_PIM.pptx)

- 5a QR code depende da 3 e dos dados do vinho; 5b depende só da 4.2; 5c depende só da 3; 6a depende de 2, 4, 5a, 5b e 5c.
- Tarefas saltadas (7a/7b, quando o cliente não aprova a FT) só contam como feitas quando as precedentes estão feitas.

## Design

- Cor de acento única: cor do logótipo Sogrape `#B15533`. Barra lateral branca com logótipo Sogrape e "PIM".
- Campos SAP com o logótipo SAP; ícones dos campos ligados ao significado; textos revistos.

## Ainda por confirmar

- Cópia de matéria-prima, largura, comprimento e peso no rótulo por cópia.
- 7a/7b saltadas quando "FT aprovada pelo cliente" = Não.
- Workflow dos outros tipos de material.
- QR code.
- Lista de perfis, listas reais do SAP, nomes reais de owners.
