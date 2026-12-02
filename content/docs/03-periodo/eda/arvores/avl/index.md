---
title: Árvore AVL
weight: 3
description: "Árvore de busca balanceada: balance de um nó, rotações e inserção com altura O(log n)."
aliases:
  - /docs/03-periodo/eda/avl/
autores:
  - thallesgsrv
date: 2026-12-02
---

## Contextualização

Na [árvore binária de busca](../arvore-binaria-de-busca/), todo valor da subárvore esquerda é menor que o nó e todo valor da subárvore direita é maior. Essa regra nos deu busca, inserção e remoção em \(O(h)\), onde \(h\) é a **altura** da árvore: o maior caminho entre a raiz e uma folha.

O detalhe é que \(h\) não depende só de quantos elementos a árvore tem. Depende da **ordem** em que eles entraram. Idealmente, a gente quer \(h\) pequeno; mas uma combinação de inserções pode levar a árvore a um estado em que um lado fica muito mais fundo que o outro. Quando isso acontece, dizemos que a árvore está **desbalanceada**.

Ao final você deve conseguir:

- explicar o que é uma árvore balanceada e por que a altura de uma AVL é \(O(\log n)\);
- calcular a altura e o *balance* de um nó e dizer se ele está nivelado, pendendo ou desbalanceado;
- aplicar as rotações nos quatro casos de desbalanceamento;
- implementar a inserção em uma AVL.

> [!NOTE]
> **Antes de começar, ajuda ter à mão:**
>
> - a página de [Árvore binária de busca](../arvore-binaria-de-busca/), principalmente a inserção (Passo 3) e a altura (Passo 6).

## O problema

Inserindo `1, 2, 3, 4` numa BST comum, o que acontece:

![Inserindo 1, 2, 3, 4: a BST comum vira uma lista de altura 3 e a AVL fica com altura 2](avl-torta-vs-balanceada.webp)

Cada valor novo é maior que todos os anteriores, então vai sempre para a direita. A árvore vira uma lista torta de altura \(n - 1\). E uma árvore com altura \(\Theta(n)\) tem a eficiência de uma lista: a busca passa a custar \(\Theta(n)\).

Só que a BST pode nos dar \(\Theta(\log n)\) se a altura for controlada. Então o que a gente precisa é de uma estratégia que **mantenha a altura pequena sozinha**, não na sorte.

## A solução: árvores balanceadas

Dizemos que uma árvore é balanceada se a sua altura é \(O(\log n)\). Existem várias formas de conseguir isso. As árvores rubro-negras, por exemplo, pintam os nós de cores e impõem regras sobre elas. O denominador comum entre as estratégias são as **rotações** nos nós desbalanceados. Aqui vamos de **árvore AVL**, de **A**delson-**V**elskii e **L**andis, os dois autores de 1962. Foi a primeira árvore de busca balanceada já inventada.

Uma árvore \(\langle E, raiz, D \rangle\) é AVL se:

$$
|altura(E) - altura(D)| \le 1 \quad \text{e } E \text{ e } D \text{ também são AVL}
$$

Em português: **em todo nó**, as alturas das duas subárvores diferem em no máximo uma unidade. Usamos a convenção de que subárvore vazia tem altura \(-1\).

![Árvore AVL com balance 0 e árvore desbalanceada com balance igual a menos 2 (nas figuras, fb)](avl-fator-balanceamento.webp)

### Por que isso garante \(O(\log n)\)?

Pergunta: qual o **menor** número de nós \(N(h)\) que uma AVL de altura \(h\) pode ter? Para ser a mais "magra" possível, a raiz tem uma subárvore de altura \(h-1\) e outra de altura \(h-2\) (a maior diferença que a regra permite), e as duas também são as mais magras possíveis:

$$
N(h) = 1 + N(h-1) + N(h-2)
$$

| \(h\) | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| \(N(h)\) | 1 | 2 | 4 | 7 | 12 |

É uma relação **muito** parecida com a de Fibonacci, e a solução é uma função exponencial em \(h\). Como a gente quer o inverso (a altura em função de \(n\)), a altura cresce de forma logarítmica: \(h \le 1{,}44 \log_2(n + 2)\), no máximo uns 44% acima do melhor caso possível.

## Como manter a árvore balanceada?

### O nó, agora com pai

O nó da AVL é o da BST com **uma referência a mais: o pai**. Ela ajuda em duas coisas: depois de inserir, a gente consegue **subir** da folha até a raiz conferindo o balanceamento, e na rotação fica fácil religar o nó no pai dele. Note que o nó **não guarda altura**: quando precisarmos dela, calculamos.

```java
public class ArvoreAVL {

    private static class No {
        int valor;
        No esq;
        No dir;
        No pai;

        No(int valor) {
            this.valor = valor;
        }
    }

    private No raiz;
    private int tamanho;
}
```

### Altura e balance de um nó

A altura é a mesma do Passo 6 da BST: 1 mais a maior altura entre os filhos, com a árvore vazia valendo \(-1\).

```java
private int altura(No no) {
    if (no == null) {
        return -1;
    }
    return 1 + Math.max(altura(no.esq), altura(no.dir));
}
```

O **balance** de um nó é a diferença entre a altura do lado esquerdo e a do lado direito:

$$
balance(no) = altura(esquerda) - altura(direita)
$$

```java
private int balance(No no) {
    return altura(no.esq) - altura(no.dir);
}
```

(Nas figuras, o balance aparece escrito como `fb`.) Ele diz se o nó respeita a regra e **para que lado** ele está "pendendo". Note que **pendendo** não é o mesmo que **desbalanceado**:

| `balance` | Situação | Precisa de rotação? |
|---|---|---|
| `0` | nivelado | não |
| `+1` | pendendo para a esquerda | não |
| `-1` | pendendo para a direita | não |
| `+2` ou `-2` | **desbalanceado** | **sim** |

Nó pendendo ainda respeita a regra \(|balance| \le 1\), só está na iminência de quebrá-la. Desbalanceado quer dizer que o nó **não é raiz de uma AVL** e precisa de rotação.

> **Desafio.** Escreva `boolean estaPendendoEsquerda(No no)`, `boolean estaPendendoDireita(No no)` e `boolean estaBalanceado(No no)` usando o `balance`.

### Rotações

Uma **rotação** reorganiza alguns nós, mexendo em poucas referências, para mudar a altura **sem quebrar a regra da BST**. Por isso custa \(O(1)\).

**Rotação à direita** em `x` (quando o lado esquerdo está pesado): o filho esquerdo `y` sobe, `x` desce para a direita de `y`, e a subárvore `B`, que estava no meio dos dois, vira filho **esquerdo** de `x`.

![Rotação à direita e rotação à esquerda, com as subárvores A, B e C](avl-rotacoes.webp)

A ordem dos valores é preservada (\(A < y < B < x < C\)), então continua sendo uma BST. A **rotação à esquerda** é o espelho, na parte de baixo da figura.

Toda rotação precisa de um passo que se repete: o `y` assume o lugar do `x` **perante o pai do `x`**. Se `x` era a raiz, `y` vira a raiz; se era filho esquerdo, `y` vira filho esquerdo; senão, filho direito. Vamos isolar isso num método:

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
```

Agora a rotação à direita, passo a passo:

```java
private void rotacaoDireita(No x) {
    No y = x.esq;
    substituir(x, y);          // 1. y toma o lugar de x
    x.esq = y.dir;             // 2. B (filho direito de y) vira filho esquerdo de x
    if (y.dir != null) {
        y.dir.pai = x;         //    e B passa a ter x como pai
    }
    y.dir = x;                 // 3. x desce para a direita de y
    x.pai = y;                 //    e y passa a ser o pai de x
}
```

A rotação à esquerda é o espelho: troque `esq` por `dir` e `dir` por `esq`.

```java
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

## Inserção em árvores AVL

A inserção em AVL **reaproveita a inserção da BST**: desce até achar o lugar e pendura o nó novo como folha. A diferença é o que vem depois: **subimos pelos pais** conferindo o balance de cada nó e, se algum estiver desbalanceado, aplicamos a rotação certa.

Vamos adotar a seguinte nomenclatura:

- **z**: o nó que acabou de ser inserido (ou, ao subir, o neto no caminho);
- **y**: o pai de `z`;
- **x**: o pai de `y` (o avô de `z`). É o nó que pode estar desbalanceado, com \(balance = +2\) ou \(-2\).

São quatro casos, e em cada desenho abaixo o nó desbalanceado é o do topo.

![Os quatro casos de desbalanceamento da AVL e a árvore resultante de cada correção](avl-quatro-casos.webp)

**Caso 1: esquerda-esquerda (rotação à direita).** `y` é filho esquerdo de `x`, e `z` é filho esquerdo de `y`. Exemplo: inserir `30, 20, 10`. Basta uma **rotação à direita** em `x`.

**Caso 2: direita-direita (rotação à esquerda).** `y` é filho direito de `x`, e `z` é filho direito de `y`. Exemplo: inserir `10, 20, 30`. Basta uma **rotação à esquerda** em `x`.

**Caso 3: esquerda-direita (rotação à esquerda e depois à direita).** `y` é filho esquerdo de `x`, mas `z` é filho **direito** de `y` (formato de "<"). Exemplo: inserir `30, 10, 20`. Aqui a rotação simples não resolve: só **muda o problema de lugar**, como empurrar um tapete amassado e a dobra aparecer do outro lado. Então primeiro endireitamos com uma rotação à esquerda em `y` (o que transforma o caso em esquerda-esquerda) e só depois rodamos `x` à direita. É uma **rotação dupla**.

**Caso 4: direita-esquerda (rotação à direita e depois à esquerda).** `y` é filho direito de `x`, mas `z` é filho **esquerdo** de `y`. Exemplo: inserir `10, 30, 20`. Rotação à direita em `y` e depois rotação à esquerda em `x`.

Para reconhecer o caso, basta olhar **o formato do caminho** `x → y → z`:

| `y` é filho de `x` à... | `z` é filho de `y` à... | Caso | Correção |
|---|---|---|---|
| esquerda | esquerda | esquerda-esquerda | rotação à direita em `x` |
| direita | direita | direita-direita | rotação à esquerda em `x` |
| esquerda | direita | esquerda-direita | rotação à esquerda em `y`, **depois** à direita em `x` |
| direita | esquerda | direita-esquerda | rotação à direita em `y`, **depois** à esquerda em `x` |

Cada linha da tabela é um `if`:

```java
private void corrigir(No x, No y, No z) {
    if (y == x.esq) {
        if (z == y.esq) {
            rotacaoDireita(x);              // caso 1: esquerda-esquerda
        } else {
            rotacaoEsquerda(y);             // caso 3: esquerda-direita
            rotacaoDireita(x);
        }
    } else {
        if (z == y.dir) {
            rotacaoEsquerda(x);             // caso 2: direita-direita
        } else {
            rotacaoDireita(y);              // caso 4: direita-esquerda
            rotacaoEsquerda(x);
        }
    }
}
```

Falta quem **sobe a árvore** procurando o nó desbalanceado. Começa com `z` o nó novo, `y` o pai e `x` o avô. Se `x` está ok, todo mundo dá um passo para cima (`z` vira o antigo `y`, `y` vira o antigo `x`, e `x` vira o pai dele). Quando achar um `x` desbalanceado, corrige e **pode parar**: em inserção, uma rotação (simples ou dupla) basta para devolver a subárvore à altura que tinha antes.

```java
private void rebalancear(No novo) {
    No z = novo;
    No y = z.pai;
    if (y == null) {
        return;                              // só tem a raiz
    }
    No x = y.pai;

    while (x != null) {
        if (Math.abs(balance(x)) > 1) {      // desbalanceado: balance é +2 ou -2
            corrigir(x, y, z);
            return;
        }
        z = y;
        y = x;
        x = x.pai;
    }
}
```

### Juntando tudo: o `add`

É o `add` iterativo da BST (Passo 3), só que agora **o nó novo guarda o pai**, e no final chamamos `rebalancear`:

```java
public void add(int valor) {
    if (raiz == null) {
        raiz = new No(valor);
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
                rebalancear(atual.esq);      // a única linha nova em relação à BST
                return;
            }
            atual = atual.esq;
        } else {
            if (atual.dir == null) {         // lugar livre à direita
                atual.dir = new No(valor);
                atual.dir.pai = atual;
                tamanho++;
                rebalancear(atual.dir);
                return;
            }
            atual = atual.dir;
        }
    }
}
```

A busca (`contains`), o mínimo, o máximo, a altura e os percursos são **idênticos** aos da BST, porque a AVL continua sendo uma BST. A única coisa que muda é a inserção. (A remoção também precisa rebalancear, mas fica fora desta página.)

Agora o teste de fogo: insira `10, 20, 30, 40, 50, 60, 70`, exatamente a entrada que destruiria uma BST comum:

```text
add(10), add(20)   sem desbalanceamento
add(30)            o 10 fica com balance -2 (direita-direita): rotação à esquerda
add(40)            sem desbalanceamento
add(50)            o 30 fica com balance -2: rotação à esquerda
add(60)            a raiz (20) fica com balance -2: rotação à esquerda
add(70)            o 50 fica com balance -2: rotação à esquerda
```

E o resultado é uma árvore perfeita:

```text
        40
      /    \
    20      60
   /  \    /  \
  10  30  50  70
```

A BST comum teria altura 6 para essa entrada. A AVL tem altura 2.

### Veja funcionando

A animação insere `30, 20, 10, 40, 50, 25, 5, 35, 8`. Passe pelos quatro casos (esquerda-esquerda, direita-direita, direita-esquerda e esquerda-direita) e acompanhe o balance de cada nó (`fb` na animação): ele fica laranja quando passa de ±1.

{{< viz algoritmo="avl" >}}

## Quanto custa?

| Operação | AVL | BST comum (pior caso) |
|---|---|---|
| altura da árvore | \(O(\log n)\) | \(O(n)\) |
| `contains` | \(O(\log n)\) | \(O(n)\) |
| número de rotações em um `add` | no máximo 1 (simples ou dupla) | não há |

A altura é sempre \(O(\log n)\), então a inserção desce \(O(\log n)\) níveis, e cada rotação custa \(O(1)\). Isso é o que importa para o formato da árvore.

Existe um preço escondido nesta versão: como o nó **não guarda a altura**, cada chamada de `balance` precisa percorrer as subárvores para calcular. Na raiz, isso é \(O(n)\). Somando os nós do caminho, um `add` desta página custa \(O(n)\) na prática, mesmo a árvore tendo altura \(O(\log n)\). Para chegar em \(O(\log n)\) de verdade, o nó passa a guardar um campo `altura`, atualizado depois de cada rotação e a cada passo da subida pelo pai. É a troca clássica: um `int` a mais por nó para trocar uma recomputação por uma leitura. Nesta página a gente abriu mão disso para o código ficar o mais enxuto possível e a ideia das rotações aparecer sem ruído.

Nos testes, inserir `1..100000` em ordem crescente produziu uma AVL de altura 16 (o \(\log_2\) de 100000 é cerca de 16,6). A BST comum, com míseros 5000 elementos na mesma ordem, já tinha altura 4999.

## Exercícios

Hora de colocar a mão na massa. Tente cada exercício sozinho, mesmo que não chegue ao fim, e só então confira o gabarito. Errar no meio do caminho faz parte do treino.

1. Insira, nessa ordem, `5, 2, 8, 1, 3, 4` em uma AVL. Onde ocorre o desbalanceamento, de qual caso é, e como fica a pré-ordem final?
2. Qual a altura de uma AVL obtida inserindo `1, 2, ..., 15` em ordem?
3. Insira `10, 30, 20` em uma AVL. Qual caso é e qual rotação (ou rotações) resolve?
4. Uma AVL de altura 3 pode ter quantos nós, no mínimo? E no máximo?
5. Na versão desta página, por que o `add` ainda não custa \(O(\log n)\), mesmo com a árvore balanceada?

{{< details title="Gabarito" >}}
1. As inserções `5, 2, 8, 1, 3` não desbalanceiam. Ao inserir o `4` (filho direito do `3`), subimos: o `2` está com balance \(-1\), mas a raiz `5` fica com a esquerda de altura 2 e a direita de altura 0: \(balance = +2\). Aqui `x = 5`, `y = 2` (filho esquerdo de `x`) e `z = 3` (filho direito de `y`): caso **esquerda-direita**: rotação à esquerda em `2` (o `3` sobe) e depois rotação à direita em `5`. Pré-ordem final: `[3, 2, 1, 5, 4, 8]`.
2. Altura 3. Com \(n = 2^k - 1\) inserções em ordem, a AVL termina perfeita, com altura \(k - 1\); para 15 nós, 3. A raiz é o 8.
3. Ao inserir o `20` (à esquerda do `30`), a raiz `10` fica com \(balance = -2\). Aqui `x = 10`, `y = 30` (filho direito de `x`) e `z = 20` (filho esquerdo de `y`): caso **direita-esquerda**. Rotação à direita em `30` (o `20` sobe) e depois rotação à esquerda em `10`. Resultado: `20` na raiz, com `10` e `30` como filhos.
4. Mínimo \(N(3) = 7\) nós (pela recorrência \(N(h) = 1 + N(h-1) + N(h-2)\)). Máximo: \(2^{4} - 1 = 15\) nós (árvore perfeita).
5. Porque o nó não guarda a altura: cada `balance` calcula a altura percorrendo a subárvore inteira, e no nó raiz isso visita todos os \(n\) nós. Guardando um campo `altura` no nó, a leitura passa a ser \(O(1)\) e o `add` cai para \(O(\log n)\).
{{< /details >}}

{{< quiz titulo="AVL" >}}

{{< questao >}}
Um nó `x` está com \(balance = +2\). O filho `y` é filho esquerdo de `x`, e o neto `z` é filho **direito** de `y`. Qual a correção?

- [ ] Rotação simples à direita no nó.
- [ ] Rotação simples à esquerda no nó.
- [x] Rotação à esquerda no filho esquerdo e depois rotação à direita no nó.
- [ ] Nenhuma: o nó está dentro do limite.
---
É o caso esquerda-direita. Uma rotação simples só deslocaria o problema; é preciso primeiro endireitar o filho.
{{< /questao >}}

{{< questao >}}
Qual a altura máxima de uma AVL com \(n\) nós?

- [ ] \(O(1)\)
- [x] \(O(\log n)\)
- [ ] \(O(n)\)
- [ ] \(O(n \log n)\)
---
O número mínimo de nós de uma AVL de altura \(h\) cresce como Fibonacci, ou seja, exponencialmente. Invertendo, a altura cresce de forma logarítmica.
{{< /questao >}}

{{< questao >}}
Quantas rotações, no máximo, uma única inserção em uma AVL exige?

- [ ] Nenhuma.
- [x] Uma: simples ou dupla.
- [ ] Uma por nível da árvore.
- [ ] \(O(n)\)
---
Depois da inserção, o primeiro nó desbalanceado no caminho de volta é corrigido por uma rotação (simples ou dupla), e isso devolve a subárvore à altura que tinha antes. Os ancestrais ficam balanceados.
{{< /questao >}}

{{< /quiz >}}

## Resumo

- Uma árvore é AVL quando, em **todo nó**, \(|altura(esq) - altura(dir)| \le 1\). Isso força a altura a ser \(O(\log n)\) (no máximo cerca de \(1{,}44 \log_2 n\)).
- O **balance** de um nó é \(altura(esq) - altura(dir)\): \(0\) nivelado, \(\pm 1\) pendendo, \(\pm 2\) desbalanceado.
- **Rotações** (\(O(1)\)) reorganizam os nós sem quebrar a ordem da BST. Quatro casos: esquerda-esquerda e direita-direita (simples), esquerda-direita e direita-esquerda (dupla).
- A AVL é uma BST: busca, mínimo, máximo e percursos são iguais. Só a **inserção** muda: o nó guarda o **pai**, e depois de inserir subimos conferindo `x`, `y` e `z` até achar um nó desbalanceado.
- Nesta versão o nó não guarda altura, então ela é recalculada. Guardar a altura no nó leva a inserção a \(O(\log n)\).

## Notas

- [Árvores Balanceadas (AVL)](https://joaoarthurbm.github.io/eda/posts/avl/) — João Arthur Brunet (2019)
