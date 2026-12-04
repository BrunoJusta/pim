# PIM Sogrape · DESIGN.md (Fase 3)

> Ler antes de gerar ou mudar UI. Os tokens vivem em `src/styles/app.css` (`:root`). A identidade é Sogrape; as referências externas (ferramentas internas densas como Linear e Airtable) servem só para estrutura e densidade, nunca para cores ou tipografia.

## Princípios

- **Ferramenta calma e precisa** para quem gere materiais todos os dias. Densidade alta, poucas cores, nada decorativo.
- **Ferrugem Sogrape só para ação e seleção.** Azul SAP só para dados que vêm ou vão para o SAP.
- **Só desktop e só tema claro** (decisão da equipa). A largura mínima suportada é 1280 px; abaixo de 760 px a navegação passa para o topo, mas não é um alvo.

## Tokens

| Token | Valor | Uso |
|---|---|---|
| `--accent` | `#B15533` | botão primário, seleção, foco (cor do logótipo) |
| `--accent-ink` | `#8E4126` | texto e ícones de acento sobre fundo claro |
| `--accent-soft` | `#F8ECE6` | fundo de item selecionado |
| `--ink` | `#1F1C19` | texto |
| `--muted` | `#6E675F` | texto secundário (5,6:1 sobre `--surface`, 5,3:1 sobre `--bg`) |
| `--bg` | `#FAFAFA` | fundo da página |
| `--surface` | `#FFFFFF` | cartões, barra lateral |
| `--sunk` | `#F3F1EE` | hover, zonas rebaixadas |
| `--line` / `--line2` | 10% / 16% de `--ink` | divisórias / contornos de controlos |
| `--sap`, `--sap-bg`, `--sap-line`, `--sap-chip` | `#0A5BB5`, `#F3F8FE`, `#D3E5FA`, `#DCEBFF` | campos e etiquetas SAP |
| `--ok`, `--ok-soft` | `#2F6B3F`, `#E3F0E6` | concluído, aprovado |
| `--bad`, `--bad-soft` | `#B42318`, `#FDE8E7` | erro, rejeitado |
| `--warn`, `--warn-soft` | `#7A5A00`, `#FFF3D6` | bloqueado, avisos |
| `--r-ctl` / `--r-card` / `--r-panel` | 8 / 12 / 16 px | raios |
| `--sh1` / `--sh2` | sombra de controlo / cartão elevado | |

Cores de estado do WF_PIM (`ST_COLOR` em `src/domain/catalog.js`) seguem o PPT do processo. Só aparecem como marcador ao lado de texto, nunca como única informação.

## Tipografia

- Títulos: Poppins 500/600. `h1` 24 a 28 px.
- Texto: Inter 400/500/600, 14 px / 20 px. Números em tabelas com `.tnum` (algarismos tabulares).
- Rótulos de campo 13 px; ajuda e metadados 12 px em `--muted`.

## Espaçamento e layout

- Escala de 4 px (4, 8, 12, 16, 24, 32).
- Barra lateral de 248 px fixa; conteúdo até 1360 px com margens de 16 a 40 px.
- Ficha (projeto, produto, material): coluna principal + coluna lateral `aside` pegajosa.
- Tabelas densas em `.tablebox`; kanban de 3 colunas mais o separador de criados.

## Componentes

| Componente | Classe | Notas |
|---|---|---|
| Botão | `.btn`, `.btn.primary`, `.btn.danger`, `.btn.sm` | 36 px (sm 30 px); um só primário por zona |
| Campo | `.f` + `.l` + `.inp` | campo SAP com `.f.sap` e etiqueta `.sapb` |
| Chip | `.chip`, `.ok`, `.bad`, `.warn`, `.acc`, `.info` | estado curto, sempre com texto |
| Cartão | `.card` | `--r-card`, borda `--line` |
| Separadores | `.tabs`/`.tab` com `role=tab` e `aria-selected` | |
| Fluxo WF_PIM | `.wfb`, `.wfc.done/.todo/.blk` | estado também por texto ("Concluída", "Aguarda…") |
| Toast | `#toasts .toast` | `aria-live=polite`; erros com `role=alert` |
| Modal | `.modal` | `role=dialog`, `aria-modal`, foco no botão principal |
| Aviso | `.banner` | só leitura; alterações remotas com "Atualizar" |
| Entrada | `.gate` | login Microsoft, conta não autorizada, erro de ligação |

## Estados

- **Vazio:** `.empty` com frase do que fazer a seguir (ex.: "Ainda sem ficha técnica do fornecedor.").
- **Carregamento:** `.sk` (skeleton) na análise de FT; botões passam a "A ler do SAP…" e ficam desativados.
- **Erro:** mensagem junto ao campo (`.err` + `aria-invalid` + `aria-describedby`); erros de rede em toast com `role=alert`, sem detalhes técnicos.
- **Só leitura:** aviso no topo; a navegação de criação desaparece; as regras recusam a escrita.
- **Alterações remotas:** a página redesenha sozinha; durante uma edição, aparece o aviso com "Atualizar".

## Acessibilidade (mínimos verificados)

- Foco visível: `:focus-visible` com contorno de 2 px em `--accent` e afastamento de 2 px.
- Contraste: texto `--ink` e `--muted` acima de 4,5:1 sobre `--surface` e `--bg`; `--accent` com texto branco a 5,0:1; `--sap` sobre `--sap-bg` a 6,2:1; `--warn` sobre `--warn-soft` a 5,8:1.
- Alvos: botões com 30 a 40 px de altura em desktop.
- `prefers-reduced-motion` desliga animações e transformações.
- Ligação "Saltar para o conteúdo"; `main` com `tabindex=-1`; títulos por ordem.

## Fazer e não fazer

- Fazer: escapar todo o texto com `esc()` antes de o pôr em HTML; usar os tokens; escrever em português de Portugal, sem travessão longo.
- Não fazer: novas cores fora dos tokens; ícones sem texto como única forma de ação; `style=` com cores literais; handlers inline (`onclick="…"`), que a CSP bloqueia.
