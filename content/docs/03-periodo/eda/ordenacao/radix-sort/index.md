---
title: Radix sort
weight: 9
description: Ordena números dígito por dígito, usando o counting sort como peça interna.
aliases:
  - /docs/03-periodo/eda/radix-sort/
autores:
  - thallesgsrv
date: 2026-10-09
---

## Direto ao ponto

O counting sort sofre quando os valores são grandes. Ordenar números de até 6 dígitos exigiria um array de contagem de um milhão de posições. O radix sort contorna isso olhando **um dígito de cada vez**: em vez de um intervalo gigante, usa vários intervalos minúsculos (0 a 9).

Ao final você deve conseguir:

- explicar a ideia de ordenar dígito por dígito;
- explicar por que a estabilidade do counting sort é essencial;
- implementar o algoritmo e reconhecer as limitações.

> [!NOTE]
> **Antes de começar, ajuda ter à mão:**
>
> - a página de [Counting sort](../counting-sort/).

## A ideia

Pense em como se ordena uma pilha de fichas numeradas à mão, sem comparar números inteiros. Começamos pelo **dígito menos significativo** (as unidades), separamos as fichas por esse dígito, juntamos de novo. Depois fazemos o mesmo com as dezenas, depois as centenas. No final, a pilha está ordenada.

Para \([531, 82, 405, 217, 90, 346]\):

| Passada | Ordenando pelo dígito de... | Resultado |
|---|---|---|
| 1 | unidades | 9**0**, 53**1**, 8**2**, 40**5**, 34**6**, 21**7** |
| 2 | dezenas | 4**0**5, 2**1**7, 5**3**1, 3**4**6, **8**2, **9**0 |
| 3 | centenas | 82, 90, 217, 346, 405, 531 |

Número que não tem aquele dígito entra com \(0\) à esquerda. Na passada 2, o 405 tem dezena \(0\). Na passada 3, o 82 e o 90 não têm centena, então entram como 082 e 090, com centena \(0\).

## Por que funciona (e onde a estabilidade entra)

Olhe a passada 3: 82 e 90 têm o mesmo dígito de centena (0). Quem decide qual vem primeiro? A passada anterior! Como 82 já estava antes do 90 depois de ordenar por dezenas, ele continua antes.

Isso só funciona se cada passada for **estável**: elementos com o mesmo dígito mantêm a ordem em que chegaram. É por isso que o subalgoritmo de cada passada precisa ser o counting sort estável. Com um algoritmo instável, o trabalho das passadas anteriores seria desfeito.

## Veja funcionando

Use ▶ para executar sozinho ou ▶| para avançar um passo por vez (◀ volta). A linha do pseudocódigo que está sendo executada fica acesa. Nas barras, **laranja** é o que está sendo comparado ou trocado, **azul** é o elemento em foco (o elemento lido) e **verde** é o que já está no lugar certo.

[Abrir a animação no vizalg →](https://thallesgsrv.github.io/vizalg/algoritmos/radix-sort/)

Observe a linha de dígitos: ela muda a cada passada, e os números que empatam em um dígito mantêm a ordem que tinham. É isso que faz o resultado final sair ordenado.

## Implementação

O radix sort repete uma ordenação estável, uma vez para cada casa decimal. `exp` diz qual casa estamos olhando: começa em `1` (unidades), depois vira `10` (dezenas), depois `100` (centenas).

```java
for (int exp = 1; maior / exp > 0; exp *= 10) {
    countingPorDigito(v, exp);
}
```

Para saber quantas casas precisamos processar, pegamos o maior número do array. No Java, dá para fazer isso com `Arrays.stream`; por isso precisamos do import abaixo:

```java
import java.util.Arrays;

int maior = Arrays.stream(v).max().getAsInt();
```

A expressão `(numero / exp) % 10` pega o dígito da casa atual. Por exemplo, com `numero = 531` e `exp = 10`, fazemos `531 / 10 = 53` e `53 % 10 = 3`: o dígito das dezenas é 3.

Em cada passada, criamos dez contadores (um para cada dígito de 0 a 9) e contamos quantos números têm cada dígito naquela casa.

```java
int[] contagem = new int[10];
int[] auxiliar = new int[v.length];

for (int numero : v) {
    int digito = (numero / exp) % 10;
    contagem[digito]++;
}
```

Depois acumulamos as contagens. Assim cada posição indica onde termina o grupo daquele dígito na saída.

```java
for (int i = 1; i < 10; i++) {
    contagem[i] += contagem[i - 1];
}
```

Agora colocamos cada número na posição certa do array auxiliar. A leitura é de trás para frente para manter a estabilidade, que é o que permite preservar a ordenação das casas que já processamos.

```java
for (int i = v.length - 1; i >= 0; i--) {
    int numero = v[i];
    int digito = (numero / exp) % 10;
    int posicao = contagem[digito] - 1;

    auxiliar[posicao] = numero;
    contagem[digito]--;
}
```

No fim da passada, copiamos o array auxiliar de volta para `v`. A próxima casa decimal vai trabalhar sobre essa ordem atualizada.

```java
System.arraycopy(auxiliar, 0, v, 0, v.length);
```

Os trechos acima compõem duas operações: `radixSort` percorre as casas decimais, e `countingPorDigito` faz uma ordenação estável pela casa indicada por `exp`.

## Análise

Sendo \(d\) a quantidade de dígitos do maior número e \(b\) a base (10 aqui), fazemos \(d\) passadas e cada uma é um counting sort com \(k = b\):

$$
T(n) = d \cdot \Theta(n + b) = \Theta(d\,(n + b))
$$

Se o número de dígitos \(d\) é constante (por exemplo, todos os números cabem em 9 dígitos) e a base é pequena, isso é \(\Theta(n)\). Linear de verdade, sem nenhum \(\log\).

Um cuidado: \(d\) não é de graça. O número de dígitos de \(m\) em base \(b\) é cerca de \(\log_b m\). Se os valores forem enormes em relação a \(n\), \(d\) cresce e a vantagem some. Radix sort brilha quando muitos números têm poucos dígitos, como CPFs, CEPs, datas ou IDs de tamanho fixo.

## Estabilidade e memória

É **estável**, herdando isso do counting sort interno. Não é in-place: precisa do array `auxiliar` de tamanho \(n\), então usa \(O(n + b)\) de memória extra.

## Limitações

- A versão acima só funciona para inteiros **não negativos**.
- Pode ordenar também strings de tamanho fixo (cada caractere é um "dígito") e outros dados que tenham uma estrutura de dígitos.
- Na prática, as constantes podem ser maiores que as do quick sort, então \(\Theta(n)\) não significa automaticamente "mais rápido".

## Exercícios


Agora é com você. Resolva no papel, compare com o gabarito e, se o resultado não bater, procure o passo em que os caminhos se separaram. Refazer os que errou daqui a alguns dias ajuda a fixar.

Quantas passadas o radix sort faz para ordenar \([1200, 35, 7, 98765]\)?

{{< details title="Gabarito" >}}
5 passadas, porque o maior número, 98765, tem 5 dígitos. Os outros são tratados como se tivessem zeros à esquerda (35 vira 00035).
{{< /details >}}

## Resumo

- Ordena os números dígito a dígito, do menos significativo para o mais significativo.
- Cada passada usa um counting sort estável com base pequena.
- A estabilidade é essencial: é ela que preserva o resultado das passadas anteriores.
- \(\Theta(d\,(n + b))\), que vira linear quando o número de dígitos é constante.
- Estável, não in-place, e só para chaves inteiras não negativas na versão básica.

## Notas

- [Ordenação Linear](https://joaoarthurbm.github.io/eda/posts/ordenacao-linear) — João Arthur Brunet (2019). O material trata do counting sort; o radix sort é uma extensão dele.
- [Introduction to Algorithms](https://mitpress.mit.edu/9780262046305/) — Cormen et al. (2022), capítulo sobre ordenação em tempo linear
