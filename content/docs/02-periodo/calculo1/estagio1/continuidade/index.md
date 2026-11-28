---
title: Continuidade
weight: 3
description: Definição, tipos de descontinuidade, propriedades e o Teorema do Valor Intermediário.
autores:
  - thallesgsrv
date: 2026-10-01
---

## 1. A ideia: desenhar sem tirar o lápis

Uma função é **contínua** quando seu gráfico pode ser traçado sem levantar o lápis. Se há um **buraco**, um **salto** ou uma **explosão** (assíntota), há descontinuidade.

Ao final você deve conseguir:

- explicar continuidade com a imagem do lápis e com a definição em três condições;
- classificar uma descontinuidade (removível, de salto ou infinita);
- reconhecer funções contínuas sem precisar testar;
- achar o valor que torna uma função contínua;
- usar o Teorema do Valor Intermediário.

> [!NOTE]
> **Antes de começar, ajuda ter à mão:**
>
> - a página de [Limites](../limites/), principalmente os limites laterais.

## 2. Definição

\(f\) é contínua em \(x=a\) quando:

$$
\boxed{\lim_{x\to a}f(x)=f(a)}
$$

Isso exige três coisas **ao mesmo tempo**:

1. \(f(a)\) existe;
2. \(\lim_{x\to a}f(x)\) existe (os laterais existem e são iguais);
3. os dois são **iguais**.

Se uma falha, há descontinuidade.

## 3. Tipos de descontinuidade

| Tipo | O que acontece | Exemplo |
| --- | --- | --- |
| **Removível** | O limite existe, mas \(f(a)\) não existe ou é diferente | \(\frac{x^2-1}{x-1}\) em \(x=1\) |
| **Salto** | Laterais existem e são diferentes | \(\frac{\lvert x\rvert}{x}\) em \(0\) |
| **Infinita** | Pelo menos um lado vai a \(\pm\infty\) | \(\frac1x\) em \(0\) |

"Removível" porque dá para consertar redefinindo o valor no ponto. No primeiro exemplo, definir \(f(1)=2\) torna a função contínua.

![Três gráficos: descontinuidade removível (buraco), de salto e infinita](tipos-descontinuidade.webp)

## 4. Quem já é contínua (sem precisar testar)

- Polinômios, \(e^x\), \(\operatorname{sen}\), \(\cos\) e raízes: contínuas em todo o seu domínio.
- Funções racionais, \(\operatorname{tg}\), \(\ln\): contínuas **onde estão definidas**.
- Somas, produtos, quocientes (denominador \(\ne0\)) e composições de contínuas são contínuas.

Por isso, em pontos do domínio dessas funções, **limite = substituição direta**.

## 5. Receita: achar o valor que torna a função contínua

1. Calcule os limites laterais no ponto.
2. **Iguale** os laterais (e ao valor da função no ponto).
3. Resolva a equação para a constante.

**Exemplo 1.** Para que valor de \(c\) a função abaixo é contínua em \(x=2\)?

$$
f(x)=\begin{cases}x^2-1,&x<2\\ c\,x+1,&x\ge2\end{cases}
$$

1. Esquerda: \(\lim_{x\to2^-}(x^2-1)=4-1=3\).
2. Direita (e valor): \(c\cdot2+1=2c+1\).
3. Igualando: \(2c+1=3\). Subtraia \(1\): \(2c=2\). Divida: \(\boxed{c=1}\).

**Exemplo 2 (removível).** \(f(x)=\dfrac{x^2-9}{x-3}\) para \(x\ne3\). Como \(\dfrac{(x-3)(x+3)}{x-3}=x+3\) perto de \(3\), o limite é \(6\). Definindo \(f(3)=6\), a função vira contínua.

Até aqui, tranquilo? A receita é sempre a mesma: os limites laterais têm que ser iguais entre si e ao valor da função.

## 6. Teorema do Valor Intermediário (TVI)

> Se \(f\) é **contínua** em \([a,b]\) e \(N\) é qualquer número entre \(f(a)\) e \(f(b)\), então existe \(c\in[a,b]\) com \(f(c)=N\).

**Intuição:** para ir do térreo ao 10º andar de elevador sem pular, você passa por todos os andares do meio. Uma função contínua não "pula" valores.

![Gráfico de x³+x-1 passando de -1 em x=0 a 1 em x=1 e cruzando o eixo x em cerca de 0,68](tvi.webp)

**Uso clássico (existência de raiz):** se \(f\) é contínua e \(f(a)\), \(f(b)\) têm **sinais opostos**, existe uma raiz em \((a,b)\), pois \(0\) está entre os dois valores.

**Exemplo 3.** \(f(x)=x^3+x-1\) tem raiz em \((0,1)\)?

- \(f(0)=0+0-1=-1<0\) e \(f(1)=1+1-1=1>0\).
- \(f\) é contínua (polinômio). Pelo TVI, existe \(c\in(0,1)\) com \(f(c)=0\).

> [!WARNING]
> O TVI **exige continuidade no intervalo todo**. Com \(f(x)=\frac1x\): \(f(-1)=-1\) e \(f(1)=1\), mas **não há** raiz: \(f\) não é contínua em \(0\).

## 7. Exercícios


Bora praticar! Resolva no papel antes de abrir o gabarito: tentar primeiro fixa mais do que ler a solução pronta. Se travar, volte à receita e tente de novo antes de espiar.

**Exercício 1.** \(f\) é contínua em \(x=1\), com \(f(x)=\dfrac{x^2-1}{x-1}\) para \(x\ne1\) e \(f(1)=3\)?

{{< details title="Gabarito" >}}
\(\lim_{x\to1}\frac{(x-1)(x+1)}{x-1}=\lim(x+1)=2\), mas \(f(1)=3\). São diferentes: **não** é contínua (descontinuidade removível).
{{< /details >}}

**Exercício 2.** Ache \(k\) para \(f(x)=\begin{cases}kx,&x\le1\\x^2+1,&x>1\end{cases}\) ser contínua em \(1\).

{{< details title="Gabarito" >}}
Esquerda (e valor): \(k\cdot1=k\). Direita: \(1+1=2\). Igualando, \(\boxed{k=2}\).
{{< /details >}}

**Exercício 3.** Classifique a descontinuidade de \(g(x)=\dfrac1{x-2}\) em \(x=2\).

{{< details title="Gabarito" >}}
**Infinita**: \(-\infty\) à esquerda e \(+\infty\) à direita (assíntota vertical).
{{< /details >}}

**Exercício 4.** Mostre que \(x^3=2x+1\) tem solução em \([1,2]\).

{{< details title="Gabarito" >}}
1. Passe tudo para um lado: \(f(x)=x^3-2x-1\), contínua.
2. \(f(1)=1-2-1=-2<0\) e \(f(2)=8-4-1=3>0\).
3. Pelo TVI, existe \(c\in(1,2)\) com \(f(c)=0\), ou seja, \(c^3=2c+1\).
{{< /details >}}

**Exercício 5.** Onde \(h(x)=\dfrac{x}{x^2-1}\) é contínua?

{{< details title="Gabarito" >}}
É racional: contínua em todo o domínio. O denominador zera em \(x=\pm1\). Resposta: \(\mathbb R\setminus\{-1,1\}\).
{{< /details >}}
