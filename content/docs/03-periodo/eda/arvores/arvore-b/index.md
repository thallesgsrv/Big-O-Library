---
title: Árvore B
weight: 5
description: "Árvore de busca balanceada com várias chaves por nó: busca, split e inserção, pensada para disco."
autores:
  - thallesgsrv
date: 2026-12-12
---

## Contextualização

A [AVL](../avl/) e a [rubro-negra](../rubro-negra/) garantem altura \(O(\log n)\), mas cada nó guarda **um** valor e tem no máximo **dois** filhos. Isso funciona bem na memória principal. Quando os dados não cabem nela e moram no disco (ou SSD), a conta muda.

A **árvore B**, criada por Rudolf Bayer e Edward McCreight no começo dos anos 1970, responde a isso deixando cada nó guardar **várias chaves** e ter **vários filhos**. A árvore fica larga e baixa.

Ao final você deve conseguir:

- explicar por que uma árvore baixa importa quando os dados estão no disco;
- enumerar as regras de uma árvore B de grau mínimo \(t\);
- buscar uma chave;
- inserir chaves, fazendo o **split** (divisão) dos nós cheios;
- justificar por que a altura é \(O(\log_t n)\).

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

Uma árvore B é definida por um **grau mínimo** \(t \ge 2\):

1. As chaves de um nó ficam em ordem crescente.
2. Um nó interno com \(m\) chaves tem exatamente \(m + 1\) filhos, e as chaves de cada filho respeitam as divisórias.
3. Todo nó tem **no máximo** \(2t - 1\) chaves (e \(2t\) filhos).
4. Todo nó, **menos a raiz**, tem **no mínimo** \(t - 1\) chaves. A raiz de uma árvore não vazia tem pelo menos 1.
5. **Todas as folhas estão na mesma profundidade.**

Com \(t = 2\), cada nó tem de 1 a 3 chaves e um nó interno tem de 2 a 4 filhos. É a chamada **árvore 2-3-4**.

> [!NOTE]
> Alguns livros definem a árvore B pela **ordem** (o número máximo de filhos de um nó), e não pelo grau mínimo. Uma árvore de grau mínimo \(t\) corresponde à ordem \(2t\). Antes de resolver um exercício, confira qual definição ele usa. Aqui seguimos o Cormen.

### Por que a altura é pequena

Vamos contar o **menor** número de chaves de uma árvore de altura \(h\) (uma folha sozinha tem altura 0). A raiz tem 1 chave e 2 filhos, e cada um dos outros nós tem \(t - 1\) chaves e \(t\) filhos. No nível \(d \ge 1\) há \(2t^{d-1}\) nós:

$$
n \ge 1 + (t-1) \sum_{d=1}^{h} 2t^{d-1} = 2t^h - 1
\quad\Longrightarrow\quad
h \le \log_t \frac{n+1}{2}
$$

A base do logaritmo agora é \(t\). Com \(t = 500\), uma árvore de altura 2 comporta até \(1000^3 - 1\) chaves, quase 1 bilhão: **três níveis**, contra os 30 da árvore binária.

## O nó

Usamos arrays do tamanho máximo, um contador de chaves usadas e uma marca para saber se o nó é folha.

```java
public class ArvoreB {

    private static class No {
        int n;                 // quantas chaves estão em uso
        int[] chaves;
        No[] filhos;
        boolean folha;

        No(int t, boolean folha) {
            this.chaves = new int[2 * t - 1];
            this.filhos = new No[2 * t];
            this.folha = folha;
        }
    }

    private final int t;       // grau mínimo (t >= 2)
    private No raiz;

    public ArvoreB(int t) {
        this.t = t;
        this.raiz = new No(t, true);
    }
}
```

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

Uma chave nova **sempre entra em uma folha**. O problema é a folha cheia, com \(2t - 1\) chaves. A solução é o **split**.

### Split

Dividir um nó cheio significa:

1. a chave do **meio** (mediana) sobe para o pai;
2. as \(t - 1\) chaves menores ficam no nó original;
3. as \(t - 1\) chaves maiores vão para um nó novo, à direita;
4. se o nó não for folha, os \(t\) últimos filhos vão junto.

Com \(t = 2\), dividindo o filho cheio `[50 60 70]`:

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
    No dir = new No(t, esq.folha);
    dir.n = t - 1;

    System.arraycopy(esq.chaves, t, dir.chaves, 0, t - 1);
    if (!esq.folha) {
        System.arraycopy(esq.filhos, t, dir.filhos, 0, t);
    }
    esq.n = t - 1;             // o que passar de n é ignorado

    // abre espaço no pai
    System.arraycopy(pai.chaves, i, pai.chaves, i + 1, pai.n - i);
    System.arraycopy(pai.filhos, i + 1, pai.filhos, i + 2, pai.n - i);

    pai.chaves[i] = esq.chaves[t - 1];   // a mediana sobe
    pai.filhos[i + 1] = dir;
    pai.n++;
}
```

### Dividir na descida

Para a mediana subir, o pai precisa ter espaço. Em vez de voltar corrigindo, **dividimos todo nó cheio que aparecer no caminho, antes de entrar nele**. Assim, quando chegamos à folha, ela certamente tem lugar, e a inserção é feita em uma única descida.

Se a própria **raiz** está cheia, criamos uma raiz nova acima dela e dividimos a antiga. **É o único momento em que a árvore cresce em altura**, e ela cresce por cima. Por isso as folhas continuam todas no mesmo nível, sem rotação nenhuma.

```java
public void add(int valor) {
    if (contains(valor)) {
        return;                          // repetido: não faz nada
    }
    if (raiz.n == 2 * t - 1) {           // raiz cheia: a árvore cresce
        No nova = new No(t, false);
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
        if (no.filhos[i].n == 2 * t - 1) {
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

Inserindo `10, 20, ..., 100` com \(t = 2\):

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

## E a remoção?

Na remoção o risco é o contrário: um nó ficar com menos de \(t - 1\) chaves. A correção é **pegar uma chave emprestada** de um irmão (passando pelo pai) ou, se os irmãos estiverem no mínimo, **fundir** dois nós com a chave do pai que os separa. Quando a raiz fica sem chaves, a árvore perde um nível. A implementação fica fora desta página.

## Quanto custa?

| Operação | Nós visitados | Tempo de CPU (com busca linear no nó) |
|---|---|---|
| `contains` | \(O(\log_t n)\) | \(O(t \log_t n)\) |
| `add` | \(O(\log_t n)\) | \(O(t \log_t n)\) |

No disco, o que pesa é a primeira coluna: cada nó visitado é uma leitura, e cada split escreve poucos blocos. Trocando a busca linear por busca binária, a busca faz \(O(\log n)\) comparações no total. A inserção ainda desloca até \(O(t)\) posições por split.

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

1. Com \(t = 3\), quais são o mínimo e o máximo de chaves de um nó que não é a raiz?
2. Insira `1, 2, 3, 4, 5, 6, 7` em uma árvore B com \(t = 2\). Como ela fica?
3. Qual o maior número de chaves de uma árvore B com \(t = 2\) e altura 2?
4. Por que o split da raiz mantém todas as folhas no mesmo nível?

{{< details title="Gabarito" >}}
1. Mínimo \(t - 1 = 2\), máximo \(2t - 1 = 5\).
2. A raiz é `[2 4]`, com as folhas `[1]`, `[3]` e `[5 6 7]`.
3. \(4^3 - 1 = 63\): são \(1 + 4 + 16 = 21\) nós, cada um com 3 chaves.
4. Porque o nível novo é criado **acima** de todos os outros. A distância até a raiz aumenta em 1 para todas as folhas ao mesmo tempo.
{{< /details >}}

{{< quiz titulo="Árvore B" >}}

{{< questao >}}
O que acontece no split de um nó cheio?

- [x] A mediana sobe para o pai e o restante é dividido em dois nós.
- [ ] A maior chave sobe para o pai.
- [ ] O nó ganha um filho abaixo com a chave nova.
- [ ] É feita uma rotação com o irmão.
---
A mediana vira a divisória entre os dois nós, cada um com \(t - 1\) chaves.
{{< /questao >}}

{{< questao >}}
Quando a altura de uma árvore B aumenta na inserção?

- [ ] Sempre que uma folha é dividida.
- [x] Somente quando a raiz é dividida.
- [ ] A cada \(t\) inserções.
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

{{< /quiz >}}

## Resumo

- A árvore B é uma árvore de busca com **várias chaves por nó** e todas as folhas no mesmo nível.
- Com grau mínimo \(t\), cada nó (menos a raiz) tem de \(t - 1\) a \(2t - 1\) chaves.
- A altura é \(O(\log_t n)\), o que significa poucas leituras de disco.
- A inserção acontece na folha, e nós cheios são divididos na descida: a mediana sobe.
- A árvore só cresce em altura quando a raiz é dividida.

## Notas

- [Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/) — Cormen et al. (2022), capítulo 18 (B-Trees)
