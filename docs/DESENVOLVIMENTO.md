# Desenvolvimento

Tudo o que é preciso para rodar, checar e publicar o site localmente. Para só escrever conteúdo, o Hugo basta.

## Rodando localmente

### O que você precisa

| Ferramenta | Versão | Observação |
|---|---|---|
| [Git](https://git-scm.com/) | qualquer recente | Precisa estar no PATH. O site lê as datas de atualização do histórico do Git, então **use `git clone`**: baixar o ZIP do GitHub não funciona (o build falha com `failed to load Git data`). |
| [Hugo **extended**](https://gohugo.io/installation/) | **0.165.0** | Versão usada no site e no CI. A partir da 0.166 o Hugo gera marcação das fórmulas (KaTeX 0.18) incompatível com o CSS do repositório (KaTeX 0.16), então use exatamente esta. Confira com `hugo version`: a linha precisa conter `+extended`. |

Não é preciso Node, Go, submódulos do Git nem internet para compilar: o tema, a busca (FlexSearch) e as fórmulas (KaTeX) estão dentro do repositório, em `themes/big-o-library/`.

### Passo a passo

**Linux (Debian/Ubuntu)**

```bash
# 1) Git e Hugo extended (em ARM, troque amd64 por arm64)
sudo apt update && sudo apt install -y git curl
curl -LO https://github.com/gohugoio/hugo/releases/download/v0.165.0/hugo_extended_0.165.0_linux-amd64.deb
sudo apt install -y ./hugo_extended_0.165.0_linux-amd64.deb
hugo version        # deve mostrar v0.165.0 ... +extended

# 2) Baixe o projeto
git clone https://github.com/thallesgsrv/Big-O-Library.git
cd Big-O-Library

# 3) Suba o servidor local
hugo server
```

**macOS** (o `brew install hugo` instala a versão mais recente; baixe a 0.165.0 em [Releases](https://github.com/gohugoio/hugo/releases/tag/v0.165.0), arquivo `hugo_extended_0.165.0_darwin-universal.tar.gz`, e coloque o binário no PATH)

```bash
brew install git
git clone https://github.com/thallesgsrv/Big-O-Library.git
cd Big-O-Library
hugo server
```

**Windows (PowerShell)**

```powershell
winget install Git.Git
winget install Hugo.Hugo.Extended --version 0.165.0
# feche e abra o terminal para o PATH atualizar, depois:
git clone https://github.com/thallesgsrv/Big-O-Library.git
cd Big-O-Library
hugo server
```

Abra **http://localhost:1313/Big-O-Library/** (note o `/Big-O-Library/` no final). O site recarrega sozinho quando você salva um arquivo. Para parar, use `Ctrl+C`.

Para criar uma disciplina nova já com o modelo:

```bash
hugo new --kind disciplina docs/01-periodo/nome-da-disciplina/index.md
```

### Se der erro

| Erro ou sintoma | Causa e solução |
|---|---|
| `hugo: command not found` | Hugo não instalado ou terminal aberto antes da instalação. Instale e abra um terminal novo. |
| `failed to load Git data: not a git repository` | Você baixou o ZIP. Use `git clone`. |
| Erro de versão ou de recurso do Hugo, ou fórmulas sem estilo | Versão diferente da 0.165.0 ou sem `+extended`. Instale a versão indicada e confira com `hugo version`. |
| Sua página não aparece | `date` no futuro (use `hugo server -F` para ver mesmo assim), `weight` repetido no período, ou subpáginas dentro de um `index.md` (use `_index.md`). |
| Atualizar o mapa de pré-requisitos com o PPC | `python3 scripts/importar_ppc.py` mostra o que mudaria; com `--escrever` reescreve `data/disciplinas.yaml` (precisa de Python 3, PyYAML e internet). |
| Site com fontes diferentes das do site publicado | Opcional: `python3 scripts/baixar_fontes.py` baixa as fontes (precisa de Python 3 e internet). Não é necessário para contribuir. |

## Estrutura do repositório

```text
content/docs/                      materiais: NN-periodo/disciplina/ e optativas/
content/contribuir.md              guia de escrita (publicado no site)
content/lab/                       laboratório: mapa de pré-requisitos e graficador
data/disciplinas.yaml              disciplinas e pré-requisitos do mapa (com ou sem pasta)
data/extras.yaml                   seções fora dos períodos (optativas e guias) e seus selos
data/conselho.yaml                 Conselho dos Sábios
data/graficador.yaml               exemplos do graficador de funções
docs/                              guias para quem desenvolve: este arquivo, animações, quiz e pedagógico
themes/big-o-library/              tema do site (veja o README dentro da pasta)
themes/big-o-library/layouts/      templates do site (páginas, cards, parciais bo-*)
themes/big-o-library/assets/css/   estilo: variables.css, Tailwind compilado e projeto/ (CSS próprio, veja o README da pasta)
themes/big-o-library/assets/viz/   motor das animações de algoritmos (viz.js / viz.css)
themes/big-o-library/archetypes/   modelo para novas disciplinas
scripts/                           validar.py, a11y.js, deploy.sh, importar_ppc.py, baixar_fontes.py, baixar_vendor.py, conferir_reescrita.py e tests/ (testes das animações)
package.json                       ferramentas de manutenção (CSS, testes, lint, a11y); contribuir não precisa de Node
hugo.yaml                          configuração do Hugo
.github/                           CONTRIBUTING, código de conduta, configuração dos links (lychee/), regras do markdownlint e workflows do CI
```

Para criar uma animação de algoritmo, veja o [guia de animações](GUIA-ANIMACOES.md).
Para colocar um quiz interativo em qualquer página, veja o [guia de quiz](GUIA-QUIZ.md).
Para escrever ou reescrever um material, veja o [guia pedagógico](GUIA-PEDAGOGICO.md).

### Conferindo uma reescrita de texto

Ao reescrever materiais em massa, `python3 scripts/conferir_reescrita.py` compara os `.md` alterados com o
`HEAD` (ou com outro commit, passado como argumento) e falha se algo além da prosa mudou: fórmulas, código,
shortcodes, destinos de links e o front matter (exceto `description`). Elementos novos são permitidos e listados.

## Checagens de qualidade

O CI roda tudo isto a cada Pull Request. Dá para rodar localmente antes de enviar (`npm run check` faz as quatro primeiras de uma vez):

| Comando | O que confere |
|---|---|
| `python3 scripts/validar.py` | front matter (título, peso, descrição, autores, data), pesos repetidos, datas no futuro, algoritmos de animação inexistentes, pré-requisitos e ciclos no mapa, fotos do Conselho |
| `npm run lint:md` | defeitos de renderização no Markdown: cabeçalho sem espaço, tabela com colunas erradas, link vazio, imagem sem texto alternativo |
| `npm test` | animações: cada algoritmo termina certo (vetor ordenado, distâncias corretas...) |
| `npm run build:css` | recompila o CSS do tema; o CI falha se o `main.css` commitado estiver defasado |
| `npm run a11y` | auditoria de acessibilidade (axe-core) em todas as páginas, nos temas claro e escuro. Precisa do site compilado com `hugo --baseURL / -d public-check` e de `CHROME_PATH` apontando para um Chrome/Chromium |

Só `validar.py` precisa de Python (com `pip install pyyaml`); o resto precisa de Node 20 ou mais novo e de `npm ci` uma vez. Escrever conteúdo continua exigindo só o Hugo.

Uma vez por semana, o workflow "Links externos" confere se os links para fora do site continuam no ar.

**Atualizações do Dependabot.** Todo PR que sobe o Tailwind muda o CSS compilado e falha em "CSS compilado está em dia" até alguém rodar `npm run build:css` na branch e commitar o `main.css`. Os demais PRs (actions e ferramentas) costumam passar direto.

## Creditando quem abriu a Issue

Quando um commit resolver uma Issue, credite quem a abriu com o trailer `Co-authored-by`. O GitHub mostra a pessoa como co-autora do commit e a inclui na lista de contribuidores do repositório (o commit precisa estar na branch padrão).

Configure o template de commit uma vez, dentro do clone:

```bash
git config commit.template .gitmessage
```

Para gerar a linha do co-autor (usa o e-mail `noreply` do GitHub, precisa de `curl` e `jq`):

```bash
./scripts/coauthor.sh 12
```

Ou já commitando:

```bash
git commit -m "fix: descrição" -m "Closes #12" -m "$(./scripts/coauthor.sh 12)"
```

Se o merge for feito por squash, copie a linha `Co-authored-by` para a mensagem final do squash.

## Publicação

O site publicado vem da branch `gh-pages`. O workflow `.github/workflows/build.yml` valida, testa e compila o site em cada push e Pull Request; ele não publica. Quem tem permissão de escrita no repositório gera e envia o site com o script `scripts/deploy.sh`:

```bash
git checkout main && git pull
./scripts/deploy.sh "mensagem do commit"
```

O script confere a versão do Hugo (a mesma do CI, lida de `.github/workflows/build.yml`) e aborta se for outra: com versão diferente, o HTML das fórmulas não combina com o CSS do KaTeX do tema e símbolos como `≠` aparecem quebrados no site.

O script publica o que está na **sua pasta** (inclusive alterações ainda não commitadas), por isso rode com `git status` limpo. Contribuidores não precisam publicar nada: abrem o Pull Request e a publicação é feita pelos mantenedores depois do merge.
