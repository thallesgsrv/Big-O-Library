---
title: Insertion sort
weight: 2
description: Ordenação por inserção, como organizar cartas na mão. Ótimo em arrays quase ordenados.
aliases:
  - /docs/03-periodo/eda/insertion-sort/
autores:
  - thallesgsrv
date: 2026-10-09
---

## Direto ao ponto

Se você já organizou cartas de baralho na mão, já usou o insertion sort sem saber. Pega uma carta nova e encaixa no lugar certo entre as que você já tem ordenadas.

Ao final você deve conseguir:

- explicar a ideia de inserir cada elemento na parte já ordenada, como cartas na mão;
- acompanhar o algoritmo e implementá-lo;
- analisar custo, estabilidade e memória;
- reconhecer por que ele é ótimo em arrays quase ordenados.

> [!NOTE]
> **Antes de começar, ajuda ter à mão:**
>
> - a página de [Análise assintótica](../../analise-de-algoritmos/analise-assintotica/);
> - arrays e laços em Java.

## A ideia

O array é dividido em duas partes: o começo, que já está ordenado, e o resto, que ainda não foi visto. Começamos com só o primeiro elemento na parte ordenada (um elemento sozinho sempre está ordenado). Em cada rodada pegamos o próximo elemento, a **chave**, e o empurramos para a esquerda até encontrar sua posição.

Vamos ordenar \([5, 2, 4, 6, 1, 3]\):

| Chave | O que acontece | Array depois |
|---|---|---|
| 2 | o 5 anda uma casa para a direita | `2 5 \| 4 6 1 3` |
| 4 | o 5 anda uma casa | `2 4 5 \| 6 1 3` |
| 6 | já é maior que o 5, não se mexe ninguém | `2 4 5 6 \| 1 3` |
| 1 | 6, 5, 4 e 2 andam uma casa cada | `1 2 4 5 6 \| 3` |
| 3 | 6, 5 e 4 andam uma casa | `1 2 3 4 5 6` |

Note que não fazemos trocas aos pares. Os elementos maiores que a chave **deslizam** uma casa para a direita abrindo um buraco, e a chave cai nele no final.

## Veja funcionando

Use ▶ para executar sozinho ou ▶| para avançar um passo por vez (◀ volta). A linha do pseudocódigo que está sendo executada fica acesa. Nas barras, **laranja** é o que está sendo comparado ou trocado, **azul** é o elemento em foco (a chave) e **verde** é o que já está no lugar certo.

[Abrir a animação no vizalg →](https://thallesgsrv.github.io/vizalg/algoritmos/insertion-sort/)

Veja o "buraco" aberto quando a chave sai do vetor: os maiores deslizam uma casa para a direita até a chave poder cair no lugar certo. Quanto mais ordenado o vetor, menos deslocamentos.

## Implementação

O primeiro elemento já pode ser considerado ordenado. Então começamos no índice `1` e pegamos cada próximo valor para encaixar na parte ordenada.

```java
for (int i = 1; i < v.length; i++) {
    int chave = v[i];
    int j = i - 1;
    // aqui vamos abrir espaço para a chave
}
```

`chave` é a carta que estamos tentando encaixar. Agora olhamos para a esquerda: enquanto encontramos valores maiores que ela, empurramos esses valores uma posição para a direita.

```java
while (j >= 0 && v[j] > chave) {
    v[j + 1] = v[j];
    j--;
}
```

O `j >= 0` evita passar do começo do array. Quando o `while` para, `j + 1` é o espaço que ficou livre para a chave:

```java
v[j + 1] = chave;
```

Por exemplo, com a chave `1` em `[2, 4, 5, 6, 1, 3]`, os valores 6, 5, 4 e 2 andam uma posição para a direita. `j` chega a `-1`, então a chave vai para `j + 1`, que é o índice `0`.

Juntando essas partes, o `for` repete o processo para todas as chaves que ainda faltam. A lógica de cada passo continua sendo: guardar a chave, abrir espaço e colocá-la no lugar.

## Análise

Aqui, diferente do selection sort, o custo **depende dos dados**, porque o `while` pode parar logo.

**Melhor caso: array já ordenado.** O `while` testa uma vez e para, em todas as \(n - 1\) rodadas. Custo \(\Theta(n)\).

**Pior caso: array em ordem inversa.** Cada chave tem que passar por todos os elementos à esquerda. Na rodada \(i\) são \(i\) deslocamentos:

$$
1 + 2 + \dots + (n-1) = \frac{n(n-1)}{2} = \Theta(n^2)
$$

**Caso médio:** em dados aleatórios, cada chave desliza por metade do trecho ordenado, em média. Isso dá cerca de \(n^2/4\) operações, que continua sendo \(\Theta(n^2)\).

## Estabilidade e memória

O insertion sort é **estável**, desde que o `while` use `>` e não `>=`. Com `>`, a chave para ao encontrar um elemento igual e nunca passa na frente dele. Também é **in-place**, memória \(O(1)\).

## Quando vale a pena

Para entradas grandes e aleatórias, \(n^2\) perde feio para merge sort e quick sort. Mas o insertion sort tem duas virtudes:

- **Arrays quase ordenados.** Se cada elemento está a poucas posições do lugar final, o `while` roda pouco e o algoritmo se aproxima de \(\Theta(n)\).
- **Arrays pequenos.** A constante é baixa e o código é simples. Por isso implementações de ordenação de bibliotecas reais costumam usar insertion sort para os pedaços pequenos dentro de um algoritmo mais sofisticado (o Timsort, usado pelo `sorted` do Python e pelo `Arrays.sort` de objetos em Java, é assim).

## Exercícios


Agora é com você. Resolva no papel, compare com o gabarito e, se o resultado não bater, procure o passo em que os caminhos se separaram. Refazer os que errou daqui a alguns dias ajuda a fixar.

Quantos deslocamentos o insertion sort faz em \([3, 2, 1]\)?

{{< details title="Gabarito" >}}
Chave 2: o 3 desliza (1 deslocamento). Chave 1: o 3 e o 2 deslizam (2 deslocamentos). Total: 3, que é \(3 \cdot 2 / 2\), o pior caso para \(n = 3\).
{{< /details >}}

## Resumo

- Mantém um prefixo ordenado e insere cada novo elemento no lugar certo, deslocando os maiores.
- Melhor caso \(\Theta(n)\), caso médio e pior caso \(\Theta(n^2)\).
- Estável e in-place.
- Excelente para arrays pequenos ou quase ordenados.

## Notas

- [Insertion Sort](https://joaoarthurbm.github.io/eda/posts/insertion-sort) — João Arthur Brunet (2019)
