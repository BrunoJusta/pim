# PIM Sogrape

MVP do **PIM (Product Information Management)** da Sogrape: gere o ciclo de vida de novos produtos (SKU / PA) e de materiais de embalagem (MPS), desde o registo do pedido até à criação e aprovação em SAP.

É uma app de uma só página, em HTML e JavaScript sem dependências, com dados de exemplo guardados no `localStorage` do browser e um SAP simulado. Serve para testar o processo com as equipas antes do desenvolvimento definitivo.

## Como abrir

Abre o `index.html` num browser (desktop). Não precisa de servidor nem de instalação.

- Os dados ficam só no browser onde a app é aberta (chave `pim-mvp-v12`).
- "Repor dados de exemplo", no rodapé da barra lateral, volta ao estado inicial.
- SKU livres no SAP simulado para testar a ligação: 1204830, 1204870 e 1204880.

## O que a app faz

- **Pedidos**: kanban por fase (F0 Aguarda lista técnica, F1 Aguarda SKU, F2 Materiais em desenvolvimento, F3 Em aprovação) e separador de produtos criados.
- **Novo projeto**: wizard Projeto, Produtos, Lista técnica, Rever e criar. O pedido pode ser registado pelo Customer care (o PDM completa a lista técnica) ou feito todo pelo PDM.
- **Produtos**: dados por área, requisitos SAP, ligação ao SKU, várias listas técnicas por SKU, tarefas e histórico de alterações.
- **Materiais (MPS)**: fluxo de rotulagem do WF_PIM (tarefas 0 a 11 com precedências e estados) para rótulos e contrarrótulos, fluxo por fases para os restantes tipos, ficha técnica com análise simulada por IA, regras de cópia, código SAP pelos dados mestre e histórico.
- **Tarefas**: cada campo em falta é uma tarefa para um perfil, com owner manual, pedidos de confirmação e notificações aos dados mestre.
- **Perfis e campos**: atribuição de cada campo a um perfil.

## Estado e decisões

Ver [`docs/estado.md`](docs/estado.md).
