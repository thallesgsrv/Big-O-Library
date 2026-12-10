const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const SRC = fs.readFileSync(path.join(__dirname, '..', '..', 'themes', 'big-o-library', 'assets', 'viz', 'viz.js'), 'utf8');
const sandbox = { document: { readyState: 'complete', querySelectorAll: () => [] }, globalThis: null };
sandbox.globalThis = sandbox;
vm.createContext(sandbox);
vm.runInContext(SRC.replace('const init', 'globalThis.ALGOS = ALGOS; const init'), sandbox);
const ALGOS = sandbox.ALGOS;
const passos = nome => [...ALGOS[nome].run()];
const SORTS = ['selection', 'insertion', 'merge', 'quick', 'counting', 'radix', 'bubble', 'heap'];
const crescente = a => a.every((x, i) => i === 0 || a[i - 1] <= x);

test('todos os algoritmos registrados geram passos válidos', () => {
  const nomes = Object.keys(ALGOS);
  assert.ok(nomes.length >= 15, 'esperava ao menos 15 algoritmos, achou ' + nomes.length);
  for (const nome of nomes) {
    const A = ALGOS[nome], st = passos(nome);
    assert.ok(st.length >= 3, `${nome}: poucos passos (${st.length})`);
    assert.ok(st.length <= 400, `${nome}: passos demais (${st.length}); o motor calcula tudo antes de rodar`);
    st.forEach((s, k) => {
      assert.equal(typeof s.msg, 'string', `${nome}[${k}]: falta msg`);
      assert.ok(s.msg.length > 0, `${nome}[${k}]: msg vazia`);
      assert.ok(Number.isInteger(s.line) && s.line >= 0 && s.line < A.code.length,
        `${nome}[${k}]: line=${s.line} fora do pseudocódigo (${A.code.length} linhas)`);
    });
  }
});

test('cada gerador devolve cópias do estado (passos não compartilham o mesmo vetor)', () => {
  for (const nome of SORTS) {
    const st = passos(nome);
    const arrays = new Set(st.map(s => s.a));
    assert.equal(arrays.size, st.length, `${nome}: vetores compartilhados entre passos`);
  }
});

for (const nome of SORTS) {
  test(`${nome}: termina com o vetor ordenado e sem buracos`, () => {
    const st = passos(nome), ultimo = st.at(-1);
    const a = nome === 'counting' || nome === 'radix' ? ultimo.rows?.at(-1)?.vals ?? ultimo.a : ultimo.a;
    const vetor = (ultimo.a.every(x => x != null) ? ultimo.a : a);
    assert.ok(vetor.every(x => x != null), `${nome}: buraco no resultado final`);
    assert.ok(crescente(vetor), `${nome}: resultado final fora de ordem: ${vetor}`);
  });
}

test('bubble sort: para cedo quando uma rodada não troca nada', () => {
  const ult = passos('bubble').at(-1).msg;
  assert.match(ult, /Pronto/);
});

test('busca binária: acha o alvo 23 na posição 5 em 3 comparações', () => {
  const st = passos('binary'), ult = st.at(-1);
  assert.ok(ult.done);
  assert.match(ult.msg, /posição 5/);
  assert.match(ult.msg, /3 comparações/);
});

test('heap sort: o heap máximo está correto antes da fase de extração', () => {
  const st = passos('heap');
  const pronto = st.find(s => s.msg.startsWith('Heap máximo pronto'));
  assert.ok(pronto, 'não achou o passo "Heap máximo pronto"');
  const a = pronto.a;
  for (let i = 0; i < a.length; i++) {
    for (const f of [2 * i + 1, 2 * i + 2]) if (f < a.length) assert.ok(a[i] >= a[f], `violação do heap: v[${i}]=${a[i]} < v[${f}]=${a[f]}`);
  }
});

test('Dijkstra: distâncias finais corretas a partir de A', () => {
  const ult = passos('dijkstra').at(-1);
  assert.deepEqual({ ...ult.dist }, { A: 0, B: 7, C: 9, D: 20, E: 20, F: 11 });
});

test('BFS: níveis a partir de A', () => {
  const d = passos('bfs').at(-1).dist;
  assert.equal(d.A, 0);
  assert.equal(d.B, 1);
  assert.equal(d.C, 1);
  assert.equal(d.F, 1);
});

test('pilha: esvazia por completo e termina com a exceção do pop em pilha vazia', () => {
  const st = passos('pilha'), ult = st.at(-1);
  assert.ok(ult.done && ult.err);
  assert.ok(ult.cells.every(c => c == null), 'a pilha deveria terminar vazia');
  assert.equal(new Set(st.map(s => s.cells)).size, st.length, 'pilha: vetores compartilhados entre passos');
});

test('fila circular: o tail dá a volta no array e a fila termina vazia', () => {
  const st = passos('fila');
  assert.ok(st.some(s => /voltou para o começo/.test(s.msg)), 'o tail nunca deu a volta');
  assert.ok(st.some(s => /sobrescrito/.test(s.msg)), 'não mostrou a fila cheia sobrescrevendo');
  const ult = st.at(-1);
  assert.equal(ult.ptr.head, -1);
  assert.equal(ult.ptr.tail, -1);
  assert.equal(new Set(st.map(s => s.cells)).size, st.length, 'fila: vetores compartilhados entre passos');
});

test('tabela hash: colisões no balde 1, busca e remoção corretas', () => {
  const st = passos('hash');
  const antes = st.find(s => s.msg.startsWith('get(9301)') === false && s.T[1].length === 3);
  assert.ok(antes, 'o balde 1 deveria chegar a 3 chaves');
  const ult = st.at(-1);
  assert.equal(JSON.stringify(ult.T[1]), '[9301,8541]');
  assert.equal(JSON.stringify(ult.T[5]), '[7305,5415]');
  assert.ok(st.some(s => /devolve null/.test(s.msg)), 'a busca por 2651 deveria falhar');
  assert.equal(new Set(st.map(s => s.T)).size, st.length, 'hash: tabelas compartilhadas entre passos');
});

test('AVL: os quatro casos aparecem e a árvore final é balanceada e ordenada', () => {
  const st = passos('avl');
  for (const caso of ['esquerda-esquerda', 'direita-direita', 'esquerda-direita', 'direita-esquerda']) {
    assert.ok(st.some(s => s.msg.includes('Caso ' + caso)), 'faltou o caso ' + caso);
  }
  const alt = n => (n ? n.h : 0);
  const emOrdem = n => (n ? [...emOrdem(n.l), n.k, ...emOrdem(n.r)] : []);
  const confere = n => { if (!n) return; assert.ok(Math.abs(alt(n.l) - alt(n.r)) <= 1, `nó ${n.k} desbalanceado`); assert.equal(n.h, 1 + Math.max(alt(n.l), alt(n.r))); confere(n.l); confere(n.r); };
  const ult = st.at(-1);
  confere(ult.tree);
  assert.equal(emOrdem(ult.tree).join(','), '5,8,10,20,25,30,35,40,50');
  const comArvore = st.filter(s => s.tree);
  assert.equal(new Set(comArvore.map(s => s.tree)).size, comArvore.length, 'AVL: árvores compartilhadas entre passos');
});

test('rubro-negra: os três casos aparecem e as regras valem após cada inserção', () => {
  const st = passos('rubronegra');
  for (const caso of ['Caso 1', 'Caso 2', 'Caso 3']) {
    assert.ok(st.some(s => s.msg.startsWith(caso)), 'faltou o ' + caso);
  }
  const emOrdem = n => (n ? [...emOrdem(n.l), n.k, ...emOrdem(n.r)] : []);
  const semVermelhoSeguido = n => { if (!n) return; if (n.c === 'V') { assert.ok(!n.l || n.l.c === 'P', `vermelho ${n.k} com filho esquerdo vermelho`); assert.ok(!n.r || n.r.c === 'P', `vermelho ${n.k} com filho direito vermelho`); } semVermelhoSeguido(n.l); semVermelhoSeguido(n.r); };
  const altPreta = n => { if (!n) return 0; const e = altPreta(n.l), d = altPreta(n.r); assert.equal(e, d, `nó ${n.k}: alturas pretas diferentes`); return e + (n.c === 'P' ? 1 : 0); };
  const conferir = s => { assert.equal(s.tree.c, 'P', 'a raiz deveria ser preta'); semVermelhoSeguido(s.tree); altPreta(s.tree); };
  const inseridos = st.filter(s => /inserido\. Raiz preta/.test(s.msg));
  assert.equal(inseridos.length, 9, 'esperava 9 inserções concluídas');
  inseridos.forEach(conferir);
  const ult = st.at(-1);
  conferir(ult);
  assert.equal(emOrdem(ult.tree).join(','), '5,8,10,20,25,30,35,40,50');
  const comArvore = st.filter(s => s.tree);
  assert.equal(new Set(comArvore.map(s => s.tree)).size, comArvore.length, 'rubro-negra: árvores compartilhadas entre passos');
});
