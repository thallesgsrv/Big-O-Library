# Estilo do projeto (`css/projeto/`)

Todo o CSS próprio do o(library) mora aqui. O `head.html` junta os arquivos **pelo nome**,
depois de `variables.css` e do `compiled/main.css` (Tailwind). Em produção viram um único
arquivo minificado; no `hugo server` cada arquivo é carregado separado.

## Regras para mexer

- **A ordem é a cascata.** Os prefixos numéricos (`00`, `10`, `20`...) definem a ordem. Uma regra
  em um arquivo pode sobrescrever outra de um arquivo anterior. Não renomeie nem reordene sem
  conferir o resultado no navegador, nos temas claro e escuro.
- Para criar um arquivo novo, escolha um número que o coloque onde a cascata precisa.
- Este CSS não é compilado: use CSS comum e as variáveis de `variables.css` (`--ac`, `--card`, `--line`...).
- Se alterar `styles.css`, `typography.css` ou algo que o Tailwind processe, rode `npm run build:css`.

## Onde está cada coisa

| Arquivo | Conteúdo |
|---|---|
| `00-base` | base, links, seleção de texto, tipografia de `.content` |
| `10-cabecalho`, `11-logo` | barra de navegação (inclui o fundo desfocado e o alinhamento com o conteúdo) e logo animada |
| `20-home`, `22-home-secoes` | hero, botões `.bo-b1`/`.bo-b2` e seções da home |
| `21-card` | card de período, extras, lab e disciplina (seta `.bo-go`, hover) |
| `30-materiais-e-optativas` | página `/docs` e grade de períodos (`.bo-pgrid`) |
| `31-pagina`, `32-disciplina` | página de material, hero, títulos, tabelas, medida de leitura, breadcrumbs, seções |
| `33-colaboradores`, `34-rodape` | colaboradores e rodapé |
| `40-acessibilidade` | foco visível, `.bo-sr` e `prefers-reduced-motion` do Conselho e do mapa |
| `41` a `47` | menu mobile e créditos, leitura no celular, sumário mobile, seções recolhíveis, cookies, impressão, 404 |
| `48-progresso-topo-paginacao` | barra de progresso de leitura, botão voltar ao topo e paginação anterior/próxima |
| `50-conselho-mesa`, `51-conselho-cards` | Conselho dos Sábios |
| `70-mapa` | páginas do lab |
| `81-superficies` | sombras e elevação de seções, pessoas, créditos, mapa e palco (camada transversal) |
| `82-escala-e-alvos-de-toque` | escala tipográfica 12/14/16, entrelinha e alvos de toque de 44px (camada transversal) |
| `84-hero-terminal` | terminal do hero que digita o comando e título do hero sem itálico colorido |
| `85-toc-lateral` | sumário lateral em cinza com a seção ativa na cor do período |
| `90-terminal` | janela de terminal, sintaxe de código e linhas de resultado da busca |
| `91` a `94` | transições, histórico da home, fila, árvores |
| `96-callouts` | cores dos avisos (`note`, `tip`, `warning`...) na paleta do projeto |

Os arquivos `81`, `82` e `85` ficam depois dos componentes de propósito: são camadas que ajustam
vários componentes de uma vez (sombras, escala de texto, alvos de toque) e dependem de vir por último.

## Componentes que ainda têm regras em mais de um arquivo

Um componente tem seu arquivo de origem, mas pode receber ajustes de uma camada transversal
(`81`, `82`) e regras de `@media print` (`46`, `48`). Antes de alterar um, liste todos os pontos:

```bash
grep -lE "bo-consent" themes/big-o-library/assets/css/projeto/*.css
```

- **Seções** (`.bo-sec`): `32`, `40`, `42`, `44`, `46`, `81` e `96`.
- **Botões** (`.bo-b1`, `.bo-b2`): `20`, `22`, `40` e `82`.
- **Créditos** (`.bo-credits-person`): `41`, `42` e `82`.
- **Aviso de cookies** (`.bo-consent`): `45`, `46`, `48` (esconde na impressão) e `82` (alvo de toque).
- **Terminal** (`.bo-term`): `31`, `84`, `90` e `92`.

## `!important`

Existem poucos `!important` de propósito. Ficam em três situações: dentro de
`prefers-reduced-motion` (para vencer regras `:hover` mais específicas), em `color` e
`text-decoration` de componentes-link (para vencer o `a:hover` global) e onde outra regra de especificidade
maior (do tema Hextra ou do próprio projeto) definiria a mesma propriedade, como o fundo do
terminal e o fundo do cabeçalho no tema escuro. Fora disso, prefira subir a especificidade.
