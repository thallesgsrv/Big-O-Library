---
title: Árvore B
weight: 5
description: "Árvore de busca balanceada com várias chaves por nó: busca, inserção e remoção, pensada para disco."
autores:
  - thallesgsrv
date: 2026-12-12
---

## Contextualização

A [AVL](../avl/) e a [rubro-negra](../rubro-negra/) garantem altura \(O(\log n)\), mas cada nó guarda **um** valor e tem no máximo **dois** filhos. Isso funciona bem na memória principal. Quando os dados não cabem nela e moram no disco (ou SSD), a conta muda.

A **árvore B**, criada por Rudolf Bayer e Edward McCreight no começo dos anos 1970, responde a isso deixando cada nó guardar **várias chaves** e ter **vários filhos**. A árvore fica larga e baixa.

Ao final você deve conseguir:

- explicar por que uma árvore baixa importa quando os dados estão no disco;
- enumerar as regras de uma árvore B de ordem \(m\);
- buscar uma chave;
- inserir chaves, fazendo o **split** (divisão) dos nós cheios;
- remover chaves, tratando o *underflow* com **redistribuição** ou **concatenação**;
- justificar por que a altura é \(O(\log_m n)\).

> [!NOTE]
> **Antes de começar, ajuda ter à mão:**
>
> - a página de [Árvore binária de busca](../arvore-binaria-de-busca/), pela regra de ordem;
> - a página de [Busca binária](../../ordenacao/busca-binaria/), que pode ser usada dentro de cada nó;
> - a página de [Cache e localidade](../../estruturas-lineares/cache/).

## O problema

O disco não entrega um valor por vez. Ele entrega um **bloco** (página) inteiro, tipicamente com alguns kilobytes, e cada leitura é muito mais lenta que um acesso à memória.

Numa árvore binária, cada nó visitado pode estar em um bloco diferente. Com 1 bilhão de chaves, mesmo perfeitamente balanceada, ela tem cerca de 30 níveis: até 30 leituras de disco para **uma** busca.

A saída é fazer cada nó do tamanho de um bloco. Já que vamos pagar a leitura, que ela traga centenas de chaves de uma vez.

## A estrutura

Um nó com chaves \(k_1 < k_2 < \dots < k_m\), se não for folha, tem \(m + 1\) filhos. As chaves funcionam como divisórias:

```text
                 [ 20 | 40 ]
               /      |      \
        [ 5 10 ]  [ 25 30 ]  [ 50 60 70 ]
         < 20     entre 20       > 40
                    e 40
```

É a regra da BST generalizada: em vez de escolher entre 2 caminhos, escolhemos entre \(m + 1\).

### As regras

Uma árvore B é definida pela sua **ordem** \(m\): o número máximo de filhos de um nó.

1. As chaves de um nó ficam em ordem crescente.
2. Um nó interno com \(k\) chaves tem exatamente \(k + 1\) filhos, e as chaves de cada filho respeitam as divisórias.
3. Todo nó tem **no máximo** \(m\) filhos e \(m - 1\) chaves.
4. Todo nó, **menos a raiz**, tem **no mínimo** \(\lfloor (m - 1)/2 \rfloor\) chaves. A raiz de uma árvore não vazia tem pelo menos 1.
5. **Todas as folhas estão na mesma profundidade.**

| Ordem \(m\) | Máximo de chaves | Mínimo de chaves (fora a raiz) |
|---|---|---|
| 4 | 3 | 1 |
| 5 | 4 | 2 |
| 6 | 5 | 2 |

Com \(m = 4\), usada nos exemplos de inserção, cada nó tem de 1 a 3 chaves e um nó interno tem de 2 a 4 filhos. É a chamada **árvore 2-3-4**.

> [!NOTE]
> Alguns livros, como o do Cormen, definem a árvore B pelo **grau mínimo** \(t\): cada nó (menos a raiz) tem de \(t - 1\) a \(2t - 1\) chaves. Isso corresponde à ordem \(m = 2t\). Antes de resolver um exercício, confira qual definição ele usa.

### Por que a altura é pequena

Vamos contar o **menor** número de chaves de uma árvore de altura \(h\) (uma folha sozinha tem altura 0). Chame de \(c = \lceil m/2 \rceil\) o menor número de filhos de um nó interno que não é a raiz. A raiz tem pelo menos 1 chave e 2 filhos, e cada um dos outros nós tem pelo menos \(c - 1\) chaves. No nível \(d \ge 1\) há no mínimo \(2c^{d-1}\) nós:

$$
n \ge 1 + (c-1) \sum_{d=1}^{h} 2c^{d-1} = 2c^h - 1
\quad\Longrightarrow\quad
h \le \log_c \frac{n+1}{2}
$$

A base do logaritmo agora cresce com a ordem. Com \(m = 1000\), uma árvore de altura 2 comporta até \(1000^3 - 1\) chaves, quase 1 bilhão: **três níveis**, contra os 30 da árvore binária.

## O nó

Usamos arrays do tamanho máximo, um contador de chaves usadas e uma marca para saber se o nó é folha.

```java
public class ArvoreB {

    private static class No {
        int n;                 // quantas chaves estão em uso
        int[] chaves;
        No[] filhos;
        boolean folha;

        No(int m, boolean folha) {
            this.chaves = new int[m - 1];
            this.filhos = new No[m];
            this.folha = folha;
        }
    }

    private final int m;       // ordem: máximo de filhos
    private final int min;     // mínimo de chaves fora da raiz
    private No raiz;

    public ArvoreB(int m) {
        if (m < 4 || m % 2 != 0) {
            throw new IllegalArgumentException("use uma ordem par, a partir de 4");
        }
        this.m = m;
        this.min = (m - 1) / 2;
        this.raiz = new No(m, true);
    }
}
```

O código exige \(m\) par por causa da forma de inserir, explicada em [Dividir na descida](#dividir-na-descida).

## Busca

Em cada nó, procuramos a primeira chave maior ou igual ao valor. Se for o próprio valor, achamos. Senão, descemos para o filho daquela posição. Chegando a uma folha sem achar, o valor não está na árvore.

```java
public boolean contains(int valor) {
    No no = raiz;
    while (true) {
        int i = 0;
        while (i < no.n && valor > no.chaves[i]) {
            i++;
        }
        if (i < no.n && no.chaves[i] == valor) {
            return true;
        }
        if (no.folha) {
            return false;
        }
        no = no.filhos[i];
    }
}
```

## Inserção

Uma chave nova **sempre entra em uma folha**. O problema é a folha cheia, com \(m - 1\) chaves. A solução é o **split**.

### Split

Dividir um nó cheio de ordem par significa:

1. a chave do **meio** (mediana) sobe para o pai;
2. as chaves menores ficam no nó original;
3. as chaves maiores vão para um nó novo, à direita;
4. se o nó não for folha, os filhos da metade direita vão junto.

Com \(m = 4\), dividindo o filho cheio `[50 60 70]`:

```text
Antes                          Depois

    [ 20 | 40 ]                    [ 20 | 40 | 60 ]
   /     |     \                  /     |     |    \
[10]   [30]   [50 60 70]       [10]   [30]  [50]  [70]
```

```java
// Divide o filho i de pai. O filho está cheio e o pai não.
private void dividir(No pai, int i) {
    No esq = pai.filhos[i];
    No dir = new No(m, esq.folha);
    dir.n = min;               // com m par, sobram min chaves de cada lado

    System.arraycopy(esq.chaves, min + 1, dir.chaves, 0, min);
    if (!esq.folha) {
        System.arraycopy(esq.filhos, min + 1, dir.filhos, 0, min + 1);
    }
    esq.n = min;               // o que passar de n é ignorado

    // abre espaço no pai
    System.arraycopy(pai.chaves, i, pai.chaves, i + 1, pai.n - i);
    System.arraycopy(pai.filhos, i + 1, pai.filhos, i + 2, pai.n - i);

    pai.chaves[i] = esq.chaves[min];     // a mediana sobe
    pai.filhos[i + 1] = dir;
    pai.n++;
}
```

### Dividir na descida

Para a mediana subir, o pai precisa ter espaço. Em vez de voltar corrigindo, **dividimos todo nó com \(m - 1\) chaves que aparecer no caminho, antes de entrar nele**. Isso garante espaço para a chave nova na folha e para uma chave promovida ao nó de cima, e a inserção é feita em uma única descida.

Se a própria **raiz** está cheia, criamos uma raiz nova acima dela e dividimos a antiga. **É o único momento em que a árvore cresce em altura**, e ela cresce por cima. Por isso as folhas continuam todas no mesmo nível, sem rotação nenhuma.

> [!NOTE]
> Dividir na descida só funciona direto com ordem par. Com \(m\) ímpar, um nó cheio não tem chaves suficientes para as duas metades respeitarem o mínimo. Nesse caso, insira na folha e, se ela passar a ter \(m\) chaves, faça o split e suba, repetindo no pai se preciso.

```java
public void add(int valor) {
    if (contains(valor)) {
        return;                          // repetido: não faz nada
    }
    if (raiz.n == m - 1) {               // raiz cheia: a árvore cresce
        No nova = new No(m, false);
        nova.filhos[0] = raiz;
        raiz = nova;
        dividir(nova, 0);
    }
    No no = raiz;
    while (!no.folha) {
        int i = 0;
        while (i < no.n && valor > no.chaves[i]) {
            i++;
        }
        if (no.filhos[i].n == m - 1) {
            dividir(no, i);
            if (valor > no.chaves[i]) {  // de que lado da mediana?
                i++;
            }
        }
        no = no.filhos[i];
    }
    int i = no.n;                        // desloca as maiores e insere
    while (i > 0 && no.chaves[i - 1] > valor) {
        no.chaves[i] = no.chaves[i - 1];
        i--;
    }
    no.chaves[i] = valor;
    no.n++;
}
```

O `contains` no começo evita dividir nós por causa de um valor repetido, ao custo de uma descida a mais.

### Passo a passo

Inserindo `10, 20, ..., 100` com \(m = 4\):

```text
add 10, 20, 30    [10 20 30]                       (raiz cheia)

add 40            raiz cheia: split, o 20 sobe
                        [20]
                       /    \
                   [10]      [30 40]

add 50            entra na folha: [30 40 50]

add 60            folha cheia: split, o 40 sobe
                        [20 | 40]
                       /    |    \
                   [10]   [30]   [50 60]

add 70            entra na folha: [50 60 70]

add 80            folha cheia: split, o 60 sobe
                        [20 | 40 | 60]
                       /    |    |    \
                   [10]   [30]  [50]  [70 80]

add 90            entra na folha: [70 80 90]

add 100           raiz cheia: split, o 40 sobe
                  depois a folha cheia: split, o 80 sobe
                              [40]
                           /        \
                       [20]          [60 | 80]
                      /    \        /    |    \
                  [10]     [30]  [50]  [70]  [90 100]
```

## Remoção

Na inserção, o risco era um nó encher demais. Aqui é o contrário: um nó ficar com **menos** chaves que o mínimo, o chamado ***underflow***.

A remoção **sempre acontece em uma folha**:

1. Se a chave está em um nó interno, troque-a pelo **antecessor** (maior chave da subárvore à esquerda) ou pelo **sucessor** (menor chave da subárvore à direita), que sempre está em uma folha.
2. Apague a chave na folha.
3. Se a folha entrou em *underflow*, corrija com redistribuição ou concatenação.

### Redistribuição e concatenação

| Situação do irmão vizinho | O que fazer |
|---|---|
| tem **mais** que o mínimo | **redistribuição**: a chave do pai desce para o nó em *underflow* e uma chave do irmão sobe para o lugar dela |
| está **no** mínimo | **concatenação**: o nó, a chave do pai que os separa e o irmão viram um nó só |

A redistribuição lembra uma rotação: a chave sempre passa pelo pai. Mover direto de um irmão para o outro quebraria a ordem.

A concatenação tira uma chave do pai. Se isso deixar o pai em *underflow*, repetimos o mesmo tratamento um nível acima. Se a raiz ficar sem chaves, o nó concatenado vira a nova raiz.

### O código

A recursão desce até a folha e, **na volta**, cada pai verifica se o filho ficou em *underflow*. Aqui a chave interna é trocada pelo sucessor:

```java
private int minimo(No no) {
    while (!no.folha) {
        no = no.filhos[0];
    }
    return no.chaves[0];
}
```

A concatenação é o split ao contrário: a chave do pai desce e o nó da direita é absorvido.

```java
// Junta o filho i, a chave i do pai e o filho i + 1.
private void concatenar(No pai, int i) {
    No esq = pai.filhos[i];
    No dir = pai.filhos[i + 1];

    esq.chaves[esq.n] = pai.chaves[i];
    System.arraycopy(dir.chaves, 0, esq.chaves, esq.n + 1, dir.n);
    if (!esq.folha) {
        System.arraycopy(dir.filhos, 0, esq.filhos, esq.n + 1, dir.n + 1);
    }
    esq.n += 1 + dir.n;

    // fecha o buraco no pai
    System.arraycopy(pai.chaves, i + 1, pai.chaves, i, pai.n - i - 1);
    System.arraycopy(pai.filhos, i + 2, pai.filhos, i + 1, pai.n - i - 1);
    pai.n--;
}
```

Na redistribuição, o nó que recebe a chave do pai também recebe um filho do irmão (se não for folha).

```java
private void redistribuirDaEsquerda(No pai, int i) {
    No filho = pai.filhos[i];
    No irmao = pai.filhos[i - 1];

    System.arraycopy(filho.chaves, 0, filho.chaves, 1, filho.n);
    filho.chaves[0] = pai.chaves[i - 1];         // desce do pai
    if (!filho.folha) {
        System.arraycopy(filho.filhos, 0, filho.filhos, 1, filho.n + 1);
        filho.filhos[0] = irmao.filhos[irmao.n];
    }
    pai.chaves[i - 1] = irmao.chaves[irmao.n - 1]; // sobe do irmão
    filho.n++;
    irmao.n--;
}

private void redistribuirDaDireita(No pai, int i) {
    No filho = pai.filhos[i];
    No irmao = pai.filhos[i + 1];

    filho.chaves[filho.n] = pai.chaves[i];       // desce do pai
    if (!filho.folha) {
        filho.filhos[filho.n + 1] = irmao.filhos[0];
        System.arraycopy(irmao.filhos, 1, irmao.filhos, 0, irmao.n);
    }
    pai.chaves[i] = irmao.chaves[0];             // sobe do irmão
    System.arraycopy(irmao.chaves, 1, irmao.chaves, 0, irmao.n - 1);
    filho.n++;
    irmao.n--;
}
```

O `corrigir` escolhe o que fazer com o filho em *underflow*:

```java
private void corrigir(No pai, int i) {
    if (i > 0 && pai.filhos[i - 1].n > min) {
        redistribuirDaEsquerda(pai, i);
    } else if (i < pai.n && pai.filhos[i + 1].n > min) {
        redistribuirDaDireita(pai, i);
    } else if (i > 0) {
        concatenar(pai, i - 1);                  // com o irmão da esquerda
    } else {
        concatenar(pai, i);                      // primeiro filho: com o da direita
    }
}
```

Com as peças prontas, o `remove`:

```java
public void remove(int valor) {
    if (!contains(valor)) {
        return;                                  // não existe: não faz nada
    }
    remove(raiz, valor);
    if (raiz.n == 0 && !raiz.folha) {            // raiz vazia: a árvore encolhe
        raiz = raiz.filhos[0];
    }
}

private void remove(No no, int valor) {
    int i = 0;
    while (i < no.n && valor > no.chaves[i]) {
        i++;
    }
    if (no.folha) {                              // o contains garante que está aqui
        System.arraycopy(no.chaves, i + 1, no.chaves, i, no.n - i - 1);
        no.n--;
        return;
    }
    if (i < no.n && no.chaves[i] == valor) {     // chave interna
        valor = minimo(no.filhos[i + 1]);        // troca pelo sucessor
        no.chaves[i] = valor;                    // e passa a removê-lo da folha
        i++;                                     // o sucessor está à direita
    }
    remove(no.filhos[i], valor);
    if (no.filhos[i].n < min) {
        corrigir(no, i);
    }
}
```

**A raiz que fica vazia é o único momento em que a árvore perde altura.** Como o nível some por cima, as folhas continuam todas na mesma profundidade.

### Removendo passo a passo

Partimos da árvore com `10, 20, ..., 100` montada acima (\(m = 4\), mínimo de 1 chave):

```text
início                        [40]
                           /        \
                       [20]          [60 | 80]
                      /    \        /    |    \
                  [10]     [30]  [50]  [70]  [90 100]

remove 100        folha com sobra: apaga direto
                              [40]
                           /        \
                       [20]          [60 | 80]
                      /    \        /    |    \
                  [10]     [30]  [50]  [70]  [90]

remove 90         underflow, irmão [70] no mínimo: concatena 70, 80
                              [40]
                           /        \
                       [20]          [60]
                      /    \        /    \
                  [10]     [30]  [50]    [70 80]

remove 50         underflow, irmão [70 80] tem sobra: redistribui
                  o 60 desce e o 70 sobe
                              [40]
                           /        \
                       [20]          [70]
                      /    \        /    \
                  [10]     [30]  [60]    [80]

remove 40         chave interna: troca pelo sucessor 60 e apaga da folha
                  underflow, irmão [80] no mínimo: concatena 70, 80
                  o pai fica vazio, irmão [20] no mínimo: concatena 20, 60
                  a raiz fica vazia e a árvore encolhe
                           [20 | 60]
                          /    |    \
                      [10]   [30]   [70 80]
```

## Percurso em ordem

Intercalamos filhos e chaves: filho 0, chave 0, filho 1, chave 1, e assim por diante, terminando no último filho. O resultado sai ordenado.

```java
public void emOrdem() {
    emOrdem(raiz);
}

private void emOrdem(No no) {
    for (int i = 0; i < no.n; i++) {
        if (!no.folha) {
            emOrdem(no.filhos[i]);
        }
        System.out.println(no.chaves[i]);
    }
    if (!no.folha) {
        emOrdem(no.filhos[no.n]);
    }
}
```

## Veja funcionando

Veja os splits na inserção e a redistribuição na remoção.

[Abrir a animação no vizalg →](https://thallesgsrv.github.io/vizalg/algoritmos/arvore-b/)

## Quanto custa?

| Operação | Nós visitados | Tempo de CPU (com busca linear no nó) |
|---|---|---|
| `contains` | \(O(\log_m n)\) | \(O(m \log_m n)\) |
| `add` | \(O(\log_m n)\) | \(O(m \log_m n)\) |
| `remove` | \(O(\log_m n)\) | \(O(m \log_m n)\) |

No disco, o que pesa é a primeira coluna: cada nó visitado é uma leitura, e cada split escreve poucos blocos. Trocando a busca linear por busca binária, a busca faz \(O(\log n)\) comparações no total. Inserção e remoção ainda deslocam até \(O(m)\) posições por nó ajustado. Ao trocar uma chave interna pelo antecessor ou sucessor, o `remove` percorre parte do caminho duas vezes, o que não muda a ordem do custo.

## Árvore B+

Bancos de dados e sistemas de arquivos costumam usar variações, principalmente a **árvore B+**:

| | Árvore B | Árvore B+ |
|---|---|---|
| onde ficam os dados | em qualquer nó | só nas folhas |
| nós internos | chaves e dados | só chaves de orientação, então cabem mais filhos |
| folhas ligadas entre si | não | geralmente sim |
| consulta por intervalo | precisa subir e descer na árvore | acha o início e segue pelas folhas |

## Exercícios

Tente cada um antes de abrir o gabarito.

1. Com \(m = 6\), quais são o mínimo e o máximo de chaves de um nó que não é a raiz?
2. Insira `1, 2, 3, 4, 5, 6, 7` em uma árvore B com \(m = 4\). Como ela fica?
3. Qual o maior número de chaves de uma árvore B com \(m = 4\) e altura 2?
4. Por que o split da raiz mantém todas as folhas no mesmo nível?
5. Na árvore do exercício 2, remova o `3`. Como ela fica?

{{< details title="Gabarito" >}}
1. Mínimo \(\lfloor 5/2 \rfloor = 2\), máximo \(m - 1 = 5\).
2. A raiz é `[2 4]`, com as folhas `[1]`, `[3]` e `[5 6 7]`.
3. \(4^3 - 1 = 63\): são \(1 + 4 + 16 = 21\) nós, cada um com 3 chaves.
4. Porque o nível novo é criado **acima** de todos os outros. A distância até a raiz aumenta em 1 para todas as folhas ao mesmo tempo.
5. A folha do `3` entra em *underflow*. O irmão da esquerda está no mínimo, mas o da direita tem sobra: redistribuição, o `4` desce e o `5` sobe. A raiz fica `[2 5]`, com as folhas `[1]`, `[4]` e `[6 7]`.
{{< /details >}}

{{< quiz titulo="Árvore B" >}}

{{< questao >}}
O que acontece no split de um nó cheio?

- [x] A mediana sobe para o pai e o restante é dividido em dois nós.
- [ ] A maior chave sobe para o pai.
- [ ] O nó ganha um filho abaixo com a chave nova.
- [ ] É feita uma rotação com o irmão.
---
A mediana vira a divisória entre os dois nós, cada um respeitando o mínimo de chaves.
{{< /questao >}}

{{< questao >}}
Quando a altura de uma árvore B aumenta na inserção?

- [ ] Sempre que uma folha é dividida.
- [x] Somente quando a raiz é dividida.
- [ ] A cada \(m\) inserções.
- [ ] Quando há um nó desbalanceado.
---
O split de outros nós só aumenta a largura. A raiz dividida cria um nível acima.
{{< /questao >}}

{{< questao >}}
Por que a árvore B é adequada para disco?

- [ ] Porque não precisa comparar chaves.
- [ ] Porque cada nó guarda só 1 bit extra.
- [x] Porque um nó ocupa um bloco com muitas chaves, o que reduz a altura e o número de leituras.
- [ ] Porque a busca é \(O(1)\).
---
Muitos filhos por nó fazem a base do logaritmo crescer.
{{< /questao >}}

{{< questao >}}
Na remoção, uma folha entrou em *underflow* e os irmãos vizinhos estão no mínimo. O que fazer?

- [ ] Fazer um split na folha.
- [x] Concatenar a folha com um irmão e com a chave do pai que os separa.
- [ ] Mover uma chave direto de um irmão para o outro.
- [ ] Deixar a folha abaixo do mínimo.
---
O nó concatenado cabe no limite de \(m - 1\) chaves. O pai perde uma chave e também precisa ser verificado.
{{< /questao >}}

{{< /quiz >}}

## Resumo

- A árvore B é uma árvore de busca com **várias chaves por nó** e todas as folhas no mesmo nível.
- Com ordem \(m\), cada nó (menos a raiz) tem de \(\lfloor (m-1)/2 \rfloor\) a \(m - 1\) chaves.
- A altura é \(O(\log_m n)\), o que significa poucas leituras de disco.
- A inserção acontece na folha, e nós cheios são divididos na descida: a mediana sobe.
- A árvore só cresce em altura quando a raiz é dividida.
- A remoção também acontece na folha: chaves internas são trocadas pelo antecessor ou sucessor.
- O *underflow* é resolvido com **redistribuição** (irmão com sobra) ou **concatenação** (irmão no mínimo).
- A árvore só perde altura quando a raiz fica sem chaves.

## Notas

- [Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/) — Cormen et al. (2022), capítulo 18 (B-Trees)
