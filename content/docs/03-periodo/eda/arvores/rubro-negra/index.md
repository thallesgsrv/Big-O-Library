---
title: Árvore rubro-negra (PV)
weight: 4
description: "Árvore balanceada por cores (preto-vermelho): regras, recoloração e rotações com altura O(log n)."
aliases:
  - /docs/03-periodo/eda/rubro-negra/
autores:
  - thallesgsrv
date: 2026-12-09
---

## Contextualização

Na [árvore AVL](../avl/) a gente resolveu o problema da BST com uma regra de **alturas**: em todo nó, as duas subárvores diferem em no máximo uma unidade. Funciona, mas a regra é rígida: a árvore precisa ser quase perfeita, e manter isso custa rotações e conferência de altura.

A **árvore rubro-negra**, também chamada de **preto-vermelho** (ou **PV**), é outra resposta para o mesmo problema. Em vez de medir alturas, ela **pinta cada nó de vermelho ou de preto** e impõe regras sobre as cores. As regras são mais frouxas: a árvore pode ficar um pouco mais funda que uma AVL, mas nunca de forma perigosa, e em troca ela se arruma com menos trabalho.

Ao final você deve conseguir:

- enumerar as regras de cor e dizer se uma árvore é ou não rubro-negra;
- calcular a **altura preta** de um nó e explicar por que a altura da árvore é \(O(\log n)\);
- reconhecer os três casos da inserção (tio vermelho, tio preto em triângulo e tio preto em linha) e aplicar a correção de cada um;
- implementar a inserção em uma árvore rubro-negra.

> [!NOTE]
> **Antes de começar, ajuda ter à mão:**
>
> - a página de [Árvore binária de busca](../arvore-binaria-de-busca/), principalmente a inserção;
> - a página de [Árvore AVL](../avl/), principalmente as **rotações**: aqui elas são exatamente as mesmas, e o código do nó com pai também.

## O problema

É o mesmo da AVL. Inserindo `1, 2, 3, 4` numa BST comum, cada valor novo é maior que todos os anteriores e vai sempre para a direita: a árvore vira uma lista de altura \(n - 1\), e a busca passa a custar \(\Theta(n)\). Precisamos de uma estratégia que **mantenha a altura pequena sozinha**.

A AVL consegue isso medindo alturas. A pergunta desta página é: dá para garantir \(O(\log n)\) com uma regra **mais barata de conferir**? Dá, e a ideia é guardar em cada nó só **um bit**: a cor.

## A solução: árvores com cores

A ideia vem de Rudolf Bayer (1972) e ganhou o formato de cores com Leonidas Guibas e Robert Sedgewick (1978). Uma árvore binária de busca é **rubro-negra** se, além de ser BST, obedece a cinco regras:

1. Todo nó é **vermelho** ou **preto**.
2. A **raiz é preta**.
3. Toda referência `null` conta como **preta**. (São as "folhas" fictícias: não existem na memória, mas valem na regra.)
4. Um nó **vermelho não tem filho vermelho**. Em outras palavras: nunca há dois vermelhos seguidos.
5. Todo caminho de um nó até um `null` tem o **mesmo número de nós pretos**.

![Árvore rubro-negra com os nós 10 a 70, cada nó com a sua altura preta (ap)](rn-regras.webp)

A regra 5 pede um nome para esse número. A **altura preta** de um nó, que vamos escrever como `ap`, é a quantidade de nós pretos em **qualquer** caminho dele até um `null`, contando o próprio nó se ele for preto. Pela regra 5 todos os caminhos dão o mesmo valor, então a `ap` está bem definida. Na figura, a raiz tem `ap = 2`: qualquer caminho dela até um `null` passa por exatamente dois nós pretos.

As regras 4 e 5 são as que mandam. Quebrar qualquer uma delas tira a árvore do jogo:

![Duas árvores que violam as regras: uma com dois vermelhos seguidos e outra com alturas pretas diferentes](rn-invalidas.webp)

Note que a primeira árvore é uma BST perfeitamente válida, e a segunda também. Elas só **não são rubro-negras**. Ser rubro-negra é uma propriedade das cores, além da ordem dos valores.

### Por que isso garante \(O(\log n)\)?

A mesma pergunta da AVL: qual o **menor** número de nós de uma árvore rubro-negra? São dois fatos.

**Fato 1.** Uma subárvore com altura preta `ap` tem pelo menos \(2^{ap} - 1\) nós. Por indução: se a raiz dela é preta, os dois filhos têm altura preta `ap - 1`, então cada um tem pelo menos \(2^{ap-1} - 1\) nós, e o total é

$$
n \ge 1 + 2\,(2^{ap-1} - 1) = 2^{ap} - 1
$$

Se a raiz é vermelha, os filhos são pretos e têm a mesma altura preta `ap`, o que só aumenta a contagem.

**Fato 2.** Em qualquer caminho da raiz até um `null`, **pelo menos metade dos nós é preta**. A raiz é preta e, como não há dois vermelhos seguidos, cada vermelho tem um preto logo acima. Um caminho com \(h + 1\) nós (\(h\) é a altura da árvore) tem então \(ap \ge (h+1)/2\).

Juntando os dois fatos:

$$
n \ge 2^{(h+1)/2} - 1
\quad\Longrightarrow\quad
h + 1 \le 2 \log_2(n + 1)
$$

Ou seja, a altura é \(O(\log n)\), no máximo cerca de **duas vezes** a de uma árvore perfeita (a AVL fica em \(1{,}44\)). Dá para ver a intuição direto nas regras: o caminho **mais curto** até um `null` é todo preto (`ap` nós), e o **mais longo** alterna preto e vermelho (no máximo \(2 \cdot ap\) nós). Nenhum caminho é mais que o dobro de outro.

## Como manter as regras?

### O nó, agora com cor

O nó é o da AVL, com **pai**, só que no lugar de qualquer informação de altura ele guarda a **cor**. Um `enum` deixa o código legível, e um método auxiliar resolve a regra 3: `null` é preto.

```java
public class ArvoreRubroNegra {

    private enum Cor { VERMELHO, PRETO }

    private static class No {
        int valor;
        Cor cor = Cor.VERMELHO;   // todo nó novo nasce vermelho
        No esq;
        No dir;
        No pai;

        No(int valor) {
            this.valor = valor;
        }
    }

    private No raiz;
    private int tamanho;

    // a regra 3: null conta como preto
    private Cor cor(No no) {
        return no == null ? Cor.PRETO : no.cor;
    }
}
```

### Rotações

As rotações são as **mesmas da AVL**: reorganizam poucas referências, custam \(O(1)\) e preservam a ordem da BST. Se quiser rever o desenho, está na página da [AVL](../avl/#rotações). O código é idêntico:

```java
// y assume o lugar de x perante o pai de x
private void substituir(No x, No y) {
    y.pai = x.pai;
    if (x.pai == null) {
        raiz = y;
    } else if (x == x.pai.esq) {
        x.pai.esq = y;
    } else {
        x.pai.dir = y;
    }
}

private void rotacaoDireita(No x) {
    No y = x.esq;
    substituir(x, y);
    x.esq = y.dir;
    if (y.dir != null) {
        y.dir.pai = x;
    }
    y.dir = x;
    x.pai = y;
}

private void rotacaoEsquerda(No x) {
    No y = x.dir;
    substituir(x, y);
    x.dir = y.esq;
    if (y.esq != null) {
        y.esq.pai = x;
    }
    y.esq = x;
    x.pai = y;
}
```

A diferença para a AVL está no que a gente faz **além** de rodar: aqui a rotação vem acompanhada de uma **troca de cores**.

## Inserção em árvores rubro-negras

A inserção também **reaproveita a da BST**: desce até achar o lugar e pendura o nó novo como folha. A decisão importante é a cor dele: o nó novo é sempre **vermelho**.

Por quê? Se pintássemos de preto, o novo nó adicionaria um preto só nos caminhos que passam por ele, e a regra 5 quebraria em vários lugares da árvore. Pintando de **vermelho**, nenhuma altura preta muda. O pior que pode acontecer é uma violação **local**: a regra 4, se o pai também for vermelho (ou a regra 2, se o nó novo for a raiz).

Se o pai é preto, acabou: nada foi violado. Se o pai é vermelho, temos dois vermelhos seguidos e precisamos corrigir. Vamos usar a mesma nomenclatura da AVL, com um personagem a mais:

- **z**: o nó vermelho com problema (começa sendo o nó novo);
- **y**: o pai de `z`, vermelho. Como a raiz é preta, `y` **não é a raiz**, então ele tem pai;
- **x**: o pai de `y` (o avô de `z`). É **preto**, porque antes da inserção não havia dois vermelhos seguidos;
- **t**: o **tio** de `z`, isto é, o outro filho de `x`. É ele quem decide o caso.

![Os três casos da inserção na árvore rubro-negra: tio vermelho, tio preto em triângulo e tio preto em linha](rn-casos-insercao.webp)

**Caso 1: tio vermelho.** Pai e tio são vermelhos. Pintamos os dois de **preto** e o avô de **vermelho**. Nenhuma altura preta muda (cada caminho que passava por `x` continua com um preto só, agora em `y` ou em `t`). Não há rotação. Mas o `x` ficou vermelho e **pode ter ficado ao lado de outro vermelho** (o pai dele): o problema **subiu dois níveis**. Repetimos tudo com `z = x`.

**Caso 2: tio preto, triângulo.** O tio é preto (ou `null`), e `z` está do lado **oposto** ao do pai: `y` é filho esquerdo e `z` é filho direito de `y` (ou o espelho). O formato é de "<" ou ">". Uma rotação em `x` não resolveria, como acontece na AVL. Primeiro fazemos uma **rotação em `y`**, o que transforma o caso em uma linha: o caso 3.

**Caso 3: tio preto, linha.** O tio é preto (ou `null`) e `z` está do **mesmo lado** do pai: esquerda-esquerda ou direita-direita. Fazemos **uma rotação em `x`** (à direita se for esquerda-esquerda, à esquerda no espelho) e trocamos as cores: `y`, que subiu, fica **preto**, e `x`, que desceu, fica **vermelho**. A subárvore volta a ter a mesma altura preta de antes, e não há mais vermelhos seguidos. Podemos **parar**.

Para reconhecer o caso, olhe a cor do tio e depois o formato do caminho `x → y → z`:

| Tio `t` | `z` em relação a `y` | Caso | Correção |
|---|---|---|---|
| vermelho | qualquer | 1 | `y` e `t` ficam pretos, `x` fica vermelho; repete com `z = x` |
| preto | lado oposto ao de `y` em `x` (triângulo) | 2 | rotação em `y`, que vira o caso 3 |
| preto | mesmo lado (linha) | 3 | rotação em `x`; `y` fica preto e `x` fica vermelho |

Agora o código. O laço continua enquanto houver dois vermelhos seguidos. No caso 1 ele sobe; nos outros, ele termina. No final, a raiz é sempre repintada de preto: se o caso 1 empurrou o problema até a raiz, esse é o único jeito da árvore **crescer em altura preta**.

```java
private void corrigir(No z) {
    while (z != raiz && cor(z.pai) == Cor.VERMELHO) {   // dois vermelhos seguidos
        No y = z.pai;
        No x = y.pai;                                    // y é vermelho, logo não é a raiz
        No t = (y == x.esq) ? x.dir : x.esq;             // o tio

        if (cor(t) == Cor.VERMELHO) {                    // caso 1: tio vermelho
            y.cor = Cor.PRETO;
            t.cor = Cor.PRETO;
            x.cor = Cor.VERMELHO;
            z = x;                                       // o problema pode ter subido
        } else {                                         // tio preto (ou null)
            if (y == x.esq) {
                if (z == y.dir) {                        // caso 2: triângulo
                    rotacaoEsquerda(y);
                    z = y;                               // o antigo pai agora é o "neto"
                    y = z.pai;                           // e o antigo z é o novo pai
                }
                rotacaoDireita(x);                       // caso 3: linha
            } else {
                if (z == y.esq) {                        // caso 2: triângulo (espelho)
                    rotacaoDireita(y);
                    z = y;
                    y = z.pai;
                }
                rotacaoEsquerda(x);                      // caso 3: linha (espelho)
            }
            y.cor = Cor.PRETO;
            x.cor = Cor.VERMELHO;
            break;                                       // não há mais vermelhos seguidos
        }
    }
    raiz.cor = Cor.PRETO;                                // regra 2, sempre
}
```

### Juntando tudo: o `add`

É o `add` da AVL, com duas diferenças: o primeiro nó (a raiz) é pintado de preto e, depois de pendurar um nó novo, chamamos `corrigir` no lugar de `rebalancear`.

```java
public void add(int valor) {
    if (raiz == null) {
        raiz = new No(valor);
        raiz.cor = Cor.PRETO;                // a raiz nasce preta
        tamanho++;
        return;
    }
    No atual = raiz;
    while (true) {
        if (valor == atual.valor) {
            return;                          // repetido: não faz nada
        }
        if (valor < atual.valor) {
            if (atual.esq == null) {         // lugar livre à esquerda
                atual.esq = new No(valor);
                atual.esq.pai = atual;
                tamanho++;
                corrigir(atual.esq);         // a única linha nova em relação à BST
                return;
            }
            atual = atual.esq;
        } else {
            if (atual.dir == null) {         // lugar livre à direita
                atual.dir = new No(valor);
                atual.dir.pai = atual;
                tamanho++;
                corrigir(atual.dir);
                return;
            }
            atual = atual.dir;
        }
    }
}
```

A busca (`contains`), o mínimo, o máximo, a altura e os percursos são **idênticos** aos da BST, porque a árvore rubro-negra continua sendo uma BST. A cor só importa na inserção (e na remoção, que fica fora desta página).

Vamos ao mesmo teste de fogo da AVL: insira `10, 20, 30, 40, 50, 60, 70`.

```text
add(10)   vira a raiz e é pintada de preto
add(20)   filho vermelho de pai preto: nada a fazer
add(30)   pai 20 vermelho, tio null: caso 3 (linha), rotação à esquerda em 10
add(40)   pai 30 vermelho, tio 10 vermelho: caso 1, só recolore; a raiz volta a ser preta
add(50)   pai 40 vermelho, tio null: caso 3, rotação à esquerda em 30
add(60)   pai 50 vermelho, tio 30 vermelho: caso 1, só recolore; o pai do 40 (o 20) é preto: acabou
add(70)   pai 60 vermelho, tio null: caso 3, rotação à esquerda em 50
```

E o resultado, com `V` para vermelho e `P` para preto:

```text
          20P
        /     \
     10P       40V
              /    \
           30P      60P
                   /   \
                50V     70V
```

Compare com o que a AVL fez com a mesma entrada:

![A mesma entrada 10 a 70: AVL com altura 2 e árvore rubro-negra com altura 3](rn-vs-avl.webp)

A rubro-negra ficou **mais funda** (altura 3, contra 2 da AVL), e isso é esperado: ela tolera um caminho até o dobro do outro. Em troca, nesta entrada ela fez menos rotações.

### Veja funcionando

A animação insere `30, 20, 10, 40, 50, 25, 5, 35, 8`, a **mesma entrada da animação da AVL**, para você comparar. Passe pelos três casos e observe as cores. O anel laranja marca dois vermelhos seguidos, o azul marca o avô e o tio, e o verde marca o nó recém-inserido ou o que acabou de ser corrigido. Em cada nó, a letra `V` ou `P` repete a cor, para quem não distingue bem o vermelho.

[Abrir a animação no vizalg →](https://thallesgsrv.github.io/vizalg/algoritmos/rubro-negra/)

## Quanto custa?

| Operação | Rubro-negra | BST comum (pior caso) |
|---|---|---|
| altura da árvore | \(O(\log n)\) | \(O(n)\) |
| `contains` | \(O(\log n)\) | \(O(n)\) |
| `add` | \(O(\log n)\) | \(O(n)\) |
| rotações em um `add` | no máximo 1 (simples ou dupla) | não há |
| recolorações em um `add` | até \(O(\log n)\), se o caso 1 subir até a raiz | não há |

A altura é sempre \(O(\log n)\), então a inserção desce \(O(\log n)\) níveis. Depois, o caso 1 sobe no máximo até a raiz, e os casos 2 e 3 (juntos) acontecem **no máximo uma vez** e encerram a correção.

Aqui não existe o preço escondido da AVL desta página. Lá, o nó não guardava a altura e cada `balance` percorria subárvores, o que levava o `add` a \(O(n)\). Aqui a cor é **um campo lido em \(O(1)\)**, então o `add` custa \(O(\log n)\) de verdade, sem recalcular nada.

Nos testes, inserir `1..100000` em ordem crescente produziu uma árvore de altura 30 (a AVL, vista na página dela, terminou com 16, e o limite teórico acima é cerca de 32). Com `1..5000` em ordem, a altura foi 21, contra 4999 da BST comum. Em 200 árvores com chaves aleatórias, mais as sequências crescente e decrescente, a árvore obedecia às cinco regras depois de **cada** inserção, e nenhuma inserção precisou de mais de uma rotação simples ou dupla.

### Rubro-negra ou AVL?

Ambas dão \(O(\log n)\) para buscar, inserir e remover. A diferença está nas constantes e no tipo de uso:

| | AVL | Rubro-negra |
|---|---|---|
| altura máxima | cerca de \(1{,}44 \log_2 n\) | cerca de \(2 \log_2 n\) |
| busca | um pouco mais rápida (árvore mais baixa) | um pouco mais lenta |
| rotações na inserção | no máximo 1 (simples ou dupla) | no máximo 1 (simples ou dupla) |
| rotações na remoção | pode precisar de uma por nível, \(O(\log n)\) | no máximo 3 |
| informação por nó | altura (ou balance) | 1 bit: a cor |
| quando brilha | muita leitura, poucas alterações | uso geral, com inserções e remoções frequentes |

Por isso a rubro-negra aparece com tanta frequência em bibliotecas: o `TreeMap` e o `TreeSet` do Java são árvores rubro-negras, e o `HashMap` do Java transforma em árvores rubro-negras os baldes que ficam cheios demais (veja a [tabela hash](../../estruturas-lineares/tabela-hash/)).

> [!NOTE]
> A remoção também precisa de correções de cor e rotação, e é a parte mais longa da árvore rubro-negra. Ela fica fora desta página, como na AVL. O Cormen (capítulo 13) cobre as duas operações com todos os casos.

## Exercícios

Hora de colocar a mão na massa. Tente cada exercício sozinho, mesmo que não chegue ao fim, e só então confira o gabarito. Errar no meio do caminho faz parte do treino.

1. Insira, nessa ordem, `5, 2, 8, 1, 3, 4` em uma árvore rubro-negra. Quais casos ocorrem e como fica a pré-ordem final, com as cores? (Compare com o que a AVL fez nesta mesma entrada.)
2. Qual a altura de uma árvore rubro-negra obtida inserindo `1, 2, ..., 15` em ordem? E qual é a raiz?
3. Insira `10, 30, 20`. Qual caso é e como fica a árvore?
4. Uma árvore rubro-negra com altura preta 3 (contando a raiz) pode ter quantos nós, no mínimo? E no máximo?
5. Por que o nó novo é pintado de vermelho e não de preto?

{{< details title="Gabarito" >}}
1. As inserções `5, 2, 8` não violam nada (`2` e `8` são vermelhos sob a raiz preta). Ao inserir o `1`, o pai `2` é vermelho e o tio `8` também: **caso 1**. Pintamos `2` e `8` de preto, `5` de vermelho, e como `5` é a raiz, voltamos a pintá-lo de preto. O `3` entra sob o `2` (preto): nada a fazer. Ao inserir o `4`, o pai `3` e o tio `1` são vermelhos: **caso 1** de novo. Pintamos `3` e `1` de preto e o avô `2` de vermelho; o pai do `2` é o `5`, preto, e acabou. Pré-ordem final: `[5P, 2V, 1P, 3P, 4V, 8P]`. **Nenhuma rotação.** A AVL, com a mesma entrada, precisou de uma rotação dupla.
2. Altura 5, e a raiz é o `4` (a pré-ordem começa por `4P, 2P, 1P, 3P, 8V, ...`). A árvore é válida, mas **mais funda** que a AVL, que termina perfeita com altura 3 e raiz `8`. Continua dentro do limite \(2 \log_2(15 + 1) - 1 = 7\).
3. Ao inserir o `20` (filho esquerdo do `30`), o pai `30` é vermelho e o tio (o outro filho do `10`) é `null`, ou seja, preto. Aqui `x = 10`, `y = 30` e `z = 20`, com `z` do lado oposto: **caso 2**, triângulo. Rotação à direita em `30` (o `20` sobe) e, como virou linha, **caso 3**: rotação à esquerda em `10`. O `20` fica preto, na raiz, e os filhos `10` e `30` ficam vermelhos.
4. Mínimo: \(2^3 - 1 = 7\) nós, quando **todos** são pretos, formando uma árvore perfeita. Máximo: \(2^{2 \cdot 3} - 1 = 63\) nós: seis níveis completos, em que os níveis alternam entre preto e vermelho (preto, vermelho, preto, vermelho, preto, vermelho). Todo caminho tem 3 nós pretos e nenhum vermelho tem filho vermelho.
5. Porque pintar de vermelho **não muda a altura preta** de nenhum caminho. O pior caso é uma violação local da regra 4 (dois vermelhos seguidos), que o `corrigir` conserta subindo pelos pais. Se o nó novo fosse preto, ele aumentaria a altura preta só dos caminhos que passam por ele, e a regra 5 quebraria em vários pontos da árvore, o que é muito mais difícil de consertar.
{{< /details >}}

{{< quiz titulo="Árvore rubro-negra" >}}

{{< questao >}}
Depois de inserir um nó `z`, o pai `y` é vermelho, o avô `x` é preto e o tio `t` é **vermelho**. Qual a correção?

- [ ] Rotação à direita em `x`, sem mudar nenhuma cor.
- [ ] Rotação em `y` e depois rotação em `x`.
- [x] Pintar `y` e `t` de preto, pintar `x` de vermelho e repetir a conferência a partir de `x`.
- [ ] Pintar `z` de preto e parar.
---
É o caso 1. Não há rotação: só recolorimos. Como `x` ficou vermelho, ele pode ter ficado ao lado de outro vermelho, então a conferência continua dois níveis acima.
{{< /questao >}}

{{< questao >}}
O pai `y` é filho esquerdo de `x`, o tio é preto e `z` é filho **direito** de `y`. Qual a correção?

- [ ] Só uma rotação à direita em `x`.
- [x] Rotação à esquerda em `y` e depois rotação à direita em `x`, com `y` (o novo) preto e `x` vermelho.
- [ ] Só recolorir `y`, `t` e `x`.
- [ ] Nenhuma: o tio preto já garante as regras.
---
É o caso 2 (triângulo). Uma rotação só em `x` apenas deslocaria o problema. Primeiro a rotação em `y` transforma o caso em uma linha (caso 3), e então a rotação em `x` com troca de cores resolve.
{{< /questao >}}

{{< questao >}}
Qual a altura máxima de uma árvore rubro-negra com \(n\) nós?

- [ ] \(O(1)\)
- [x] \(O(\log n)\), no máximo cerca de \(2 \log_2 (n + 1)\)
- [ ] \(O(n)\), como na BST comum
- [ ] Exatamente \(\log_2 n\), como numa árvore perfeita
---
Todo caminho tem a mesma quantidade de pretos e nunca dois vermelhos seguidos, então o caminho mais longo é no máximo o dobro do mais curto. Isso dá altura \(O(\log n)\), mas a árvore pode ser mais funda que uma perfeita (e que uma AVL).
{{< /questao >}}

{{< questao >}}
Por que todo nó novo é inserido **vermelho**?

- [ ] Porque o vermelho é mais barato de armazenar que o preto.
- [x] Porque assim a altura preta de nenhum caminho muda: no máximo surgem dois vermelhos seguidos, uma violação local.
- [ ] Porque a raiz precisa ser vermelha.
- [ ] Porque o nó novo é sempre uma folha, e folha é sempre vermelha.
---
Um nó preto novo aumentaria a altura preta só dos caminhos que passam por ele e quebraria a regra 5 em vários lugares. Um vermelho só pode quebrar a regra 4 (ou a regra 2, se for a raiz), e ambas se consertam perto do nó.
{{< /questao >}}

{{< /quiz >}}

## Resumo

- Uma árvore é **rubro-negra** quando é BST e: todo nó é vermelho ou preto, a **raiz é preta**, `null` conta como preto, **vermelho não tem filho vermelho** e todo caminho até um `null` tem a **mesma altura preta**. Isso força a altura a ser \(O(\log n)\), no máximo cerca de \(2 \log_2 n\): nenhum caminho passa do dobro de outro.
- É mais **frouxa** que a AVL: a árvore pode ser mais funda, mas guarda só **1 bit** por nó e faz menos rotações, principalmente na remoção.
- As **rotações** são as mesmas da AVL. A novidade é a **recoloração**.
- Na inserção, o nó novo nasce **vermelho**. Se o pai é vermelho, olhamos o tio: **vermelho** (caso 1, só recolore e o problema sobe), **preto em triângulo** (caso 2, rotação em `y` que leva ao caso 3) ou **preto em linha** (caso 3, rotação em `x`, `y` fica preto e `x` vermelho, e acaba). No fim, a raiz é repintada de preto.
- Como a cor é lida em \(O(1)\), o `add` custa \(O(\log n)\) de verdade.

## Notas

- [Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/) — Cormen et al. (2022), capítulo 13 (Red-Black Trees)
- [Árvores rubro-negras esquerdistas](https://ime.usp.br/~coelho/mac0323-2018/aulas/aula12/slides.pdf) — Coelho, IME-USP (2018). Uma variação mais curta de implementar, vista com a ligação para as árvores 2-3.
