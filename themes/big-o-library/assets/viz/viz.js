(function () {
  const fmt = x => (x === Infinity ? '∞' : x == null ? '–' : x);

  const GRAFO = {
    nodes: [{id:'A',x:60,y:150},{id:'B',x:190,y:50},{id:'C',x:210,y:170},
            {id:'D',x:380,y:60},{id:'E',x:500,y:150},{id:'F',x:340,y:250}],
    edges: [['A','B',7],['A','C',9],['A','F',14],['B','C',10],['B','D',15],
            ['C','D',11],['C','F',2],['D','E',6],['E','F',9]]
  };

  function* dijkstra(g, s) {
    const dist = {}, prev = {}, adj = {}, vis = new Set(), pq = [];
    g.nodes.forEach(n => { dist[n.id] = Infinity; adj[n.id] = []; });
    g.edges.forEach(([a, b, w]) => { adj[a].push([b, w]); adj[b].push([a, w]); });
    dist[s] = 0;
    const snap = (line, msg, x = {}) => ({ line, msg, dist: {...dist}, prev: {...prev},
      vis: new Set(vis), pq: pq.slice().sort((a, b) => a[0] - b[0]).map(p => `(${p[0]}, ${p[1]})`), ...x });
    yield snap(0, `Todas as distâncias começam em ∞; a origem ${s} vale 0.`);
    pq.push([0, s]);
    yield snap(1, `A fila recebe (0, ${s}).`);
    while (pq.length) {
      yield snap(2, 'A fila não está vazia: ainda há trabalho.');
      pq.sort((a, b) => a[0] - b[0]);
      const [d, u] = pq.shift();
      yield snap(3, `Extrai o menor da fila: ${u} com distância ${d}.`, { u });
      if (vis.has(u)) { yield snap(4, `${u} já foi visitado; entrada velha, ignora.`, { u }); continue; }
      yield snap(4, `${u} ainda não foi visitado.`, { u });
      vis.add(u);
      yield snap(5, `Marca ${u} como visitado: sua distância ${d} é definitiva.`, { u });
      for (const [v, w] of adj[u]) {
        yield snap(6, `Olha a aresta ${u}–${v} (peso ${w}).`, { u, v });
        const alt = dist[u] + w;
        if (alt < dist[v]) {
          yield snap(7, `${dist[u]} + ${w} = ${alt} < ${fmt(dist[v])}: caminho melhor!`, { u, v });
          dist[v] = alt; prev[v] = u; pq.push([alt, v]);
          yield snap(8, `Atualiza dist[${v}] = ${alt} e insere na fila.`, { u, v });
        } else {
          yield snap(7, `${dist[u]} + ${w} = ${alt} ≥ ${fmt(dist[v])}: não melhora.`, { u, v });
        }
      }
    }
    yield snap(2, 'Fila vazia. As arestas verdes formam os caminhos mínimos a partir de A.', { done: true });
  }


  function* bfs(g, s) {
    const adj = {}, nivel = {}, prev = {}, vis = new Set(), fila = [s];
    g.nodes.forEach(n => { adj[n.id] = []; nivel[n.id] = null; });
    g.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    nivel[s] = 0;
    const snap = (line, msg, x = {}) => ({ line, msg, dist: {...nivel}, prev: {...prev}, vis: new Set(vis), pq: [...fila], ...x });
    yield snap(0, `A fila começa com ${s} (nível 0).`);
    while (fila.length) {
      yield snap(1, 'A fila não está vazia.');
      const u = fila.shift(); vis.add(u);
      yield snap(2, `Remove ${u} do início da fila.`, { u });
      for (const v of adj[u]) {
        yield snap(3, `Olha o vizinho ${v}.`, { u, v });
        if (nivel[v] == null) {
          yield snap(4, `${v} é novo.`, { u, v });
          nivel[v] = nivel[u] + 1; prev[v] = u; fila.push(v);
          yield snap(5, `${v} recebe nível ${nivel[v]} e entra no fim da fila.`, { u, v });
        } else yield snap(4, `${v} já foi descoberto: ignora.`, { u, v });
      }
    }
    yield snap(1, 'Fila vazia. Cada vértice foi alcançado pelo menor número de arestas.', { done: true });
  }

  function* dfs(g, s) {
    const adj = {}, disc = {}, prev = {}, vis = new Set(), pilha = []; let t = 0;
    g.nodes.forEach(n => { adj[n.id] = []; disc[n.id] = null; });
    g.edges.forEach(([a, b]) => { adj[a].push(b); adj[b].push(a); });
    const snap = (line, msg, x = {}) => ({ line, msg, dist: {...disc}, prev: {...prev}, vis: new Set(vis), pq: [...pilha], ...x });
    yield snap(0, 'tempo = 0. Chama DFS na origem.');
    function* visit(u) {
      pilha.unshift(u); disc[u] = ++t;
      yield snap(2, `Visita ${u} (tempo ${t}) e empilha a chamada.`, { u });
      for (const v of adj[u]) {
        yield snap(3, `Olha o vizinho ${v}.`, { u, v });
        if (disc[v] == null) {
          yield snap(4, `${v} é novo: desce por ele.`, { u, v });
          prev[v] = u; yield* visit(v);
        } else yield snap(4, `${v} já foi visitado: ignora.`, { u, v });
      }
      vis.add(u);
      yield snap(6, `${u} esgotou os vizinhos: volta (backtrack).`, { u });
      pilha.shift();
    }
    yield* visit(s);
    yield snap(0, 'Pilha vazia. Fim da busca em profundidade.', { done: true });
  }

  const LCAG = {
    nodes: [{id:'A',x:280,y:24},{id:'B',x:170,y:76},{id:'C',x:400,y:76},{id:'D',x:100,y:128},{id:'E',x:240,y:128},
            {id:'F',x:60,y:180},{id:'G',x:150,y:180},{id:'J',x:240,y:180},{id:'H',x:30,y:232},{id:'I',x:100,y:232}],
    edges: [['A','B'],['A','C'],['B','D'],['B','E'],['D','F'],['D','G'],['E','J'],['F','H'],['F','I']]
  };

  function* lca(g, u0, v0) {
    const K = 3, par = { A: 'A' }, dep = { A: 0 };
    g.edges.forEach(([p, c]) => { par[c] = p; dep[c] = dep[p] + 1; });
    const up = [par];
    for (let k = 1; k < K; k++) { up[k] = {}; g.nodes.forEach(n => { up[k][n.id] = up[k-1][up[k-1][n.id]]; }); }
    const rows = g.nodes.map(n => `${n.id}: ${up.map(t => t[n.id]).join(' ')}`);
    let u = u0, v = v0;
    const snap = (line, msg, x = {}) => ({ line, msg, dist: {...dep}, prev: {}, vis: new Set(), pq: rows, u, v, ...x });
    yield snap(0, `Pré-processa up[k][v] = ancestral 2^k níveis acima (a raiz aponta para si). Consulta: LCA(${u}, ${v}).`);
    if (dep[u] < dep[v]) { [u, v] = [v, u]; yield snap(1, 'u precisa ser o mais profundo: troca u e v.'); }
    else yield snap(1, `prof[${u}] = ${dep[u]} ≥ prof[${v}] = ${dep[v]}: não troca.`);
    for (let k = K - 1; k >= 0; k--) {
      if (dep[u] - (1 << k) >= dep[v]) {
        u = up[k][u];
        yield snap(2, `k=${k}: subir ${1 << k} nível(is) não passa de v: u sobe para ${u}.`);
      } else yield snap(2, `k=${k}: subir ${1 << k} nível(is) passaria do nível de v: não sobe.`);
    }
    if (u === v) { yield snap(3, `u = v = ${u}: esse é o LCA.`, { vis: new Set([u]), done: true }); return; }
    yield snap(3, `Mesmo nível (${dep[u]}) e u ≠ v (${u} ≠ ${v}): agora sobem juntos.`);
    for (let k = K - 1; k >= 0; k--) {
      const a = up[k][u], b = up[k][v];
      yield snap(4, `k=${k}: up[${k}][${u}] = ${a} e up[${k}][${v}] = ${b}.`);
      if (a !== b) { u = a; v = b; yield snap(5, `Diferentes: pula os dois. u = ${u}, v = ${v}.`); }
      else yield snap(5, `Iguais (${a}): pode ser o LCA ou estar acima dele; não pula.`);
    }
    const ans = up[0][u];
    yield snap(6, `O pai de u é o LCA: ${ans}.`, { u: ans, v: null, vis: new Set([ans]), done: true });
  }

  const A8 = [5, 3, 8, 6, 2, 7, 4, 1];
  function segBase() {
    const L = [], R = [], sum = Array(16).fill(null), lz = Array(16).fill(0);
    (function setr(i, l, r) { L[i] = l; R[i] = r; if (l < r) { const m = (l + r) >> 1; setr(2*i, l, m); setr(2*i+1, m+1, r); } })(1, 0, 7);
    const snap = (line, msg, x = {}) => ({ line, msg, L, R, sum: [...sum], lz: [...lz], take: new Set(), chg: new Set(), op: '–', res: '–', ...x });
    return { L, R, sum, lz, snap };
  }

  function* segtree() {
    const { L, R, sum, snap } = segBase();
    yield snap(0, 'Cada nó guardará a soma do seu intervalo [l, r]. Ainda não calculamos nada.', { op: 'build' });
    function* build(i, l, r) {
      if (l === r) { sum[i] = A8[l]; yield snap(1, `Folha [${l}]: soma = ${A8[l]}.`, { cur: i, chg: new Set([i]), op: 'build' }); return; }
      const m = (l + r) >> 1; yield* build(2*i, l, m); yield* build(2*i+1, m+1, r);
      sum[i] = sum[2*i] + sum[2*i+1];
      yield snap(2, `[${l},${r}] = ${sum[2*i]} + ${sum[2*i+1]} = ${sum[i]}.`, { cur: i, chg: new Set([i]), op: 'build' });
    }
    yield* build(1, 0, 7);
    function* query(ql, qr) {
      let acc = 0; const took = new Set(), op = `soma[${ql},${qr}]`;
      function* q(i) {
        const l = L[i], r = R[i], b = () => ({ cur: i, take: new Set(took), op, res: acc });
        yield snap(3, `Visita [${l},${r}] para a consulta [${ql},${qr}].`, b());
        if (qr < l || r < ql) { yield snap(4, `[${l},${r}] está fora: devolve 0.`, b()); return; }
        if (ql <= l && r <= qr) { acc += sum[i]; took.add(i); yield snap(5, `[${l},${r}] está dentro: soma ${sum[i]}. Acumulado: ${acc}.`, b()); return; }
        yield snap(6, `[${l},${r}] cobre só parte: desce nos dois filhos.`, b());
        yield* q(2*i); yield* q(2*i+1);
      }
      yield* q(1);
      yield snap(5, `Resultado: soma[${ql},${qr}] = ${acc}.`, { take: new Set(took), op, res: acc });
    }
    yield* query(2, 6);
    function* update(i, p, v) {
      const op = `a[${p}] = ${v}`;
      yield snap(7, `Desce em direção à folha [${p}] (passando por [${L[i]},${R[i]}]).`, { cur: i, op });
      if (L[i] === R[i]) { sum[i] = v; yield snap(8, `Folha [${p}] agora vale ${v}.`, { cur: i, chg: new Set([i]), op }); return; }
      const m = (L[i] + R[i]) >> 1; yield* update(p <= m ? 2*i : 2*i+1, p, v);
      sum[i] = sum[2*i] + sum[2*i+1];
      yield snap(9, `Na volta, recalcula [${L[i]},${R[i]}] = ${sum[2*i]} + ${sum[2*i+1]} = ${sum[i]}.`, { cur: i, chg: new Set([i]), op });
    }
    yield* update(1, 3, 10);
    yield* query(2, 6);
  }

  function* lazy() {
    const { L, R, sum, lz, snap } = segBase();
    const size = i => R[i] - L[i] + 1;
    (function b(i) { if (L[i] === R[i]) sum[i] = A8[L[i]]; else { b(2*i); b(2*i+1); sum[i] = sum[2*i] + sum[2*i+1]; } })(1);
    yield snap(0, `Árvore já construída com [${A8}]. O selo "+v" vai marcar uma atualização pendente no nó.`);
    function* push(i, op) {
      if (!lz[i] || L[i] === R[i]) return;
      const z = lz[i];
      for (const c of [2*i, 2*i+1]) { sum[c] += z * size(c); lz[c] += z; }
      lz[i] = 0;
      yield snap(6, `Empurra +${z} de [${L[i]},${R[i]}] para os dois filhos antes de descer.`, { cur: i, chg: new Set([i, 2*i, 2*i+1]), op });
    }
    function* update(ql, qr, v) {
      const op = `a[${ql}..${qr}] += ${v}`;
      function* u(i) {
        const l = L[i], r = R[i];
        yield snap(1, `Visita [${l},${r}] para somar ${v} em [${ql},${qr}].`, { cur: i, op });
        if (qr < l || r < ql) { yield snap(2, `[${l},${r}] está fora: nada a fazer.`, { cur: i, op }); return; }
        if (ql <= l && r <= qr) {
          sum[i] += v * size(i); lz[i] += v;
          yield snap(3, `[${l},${r}] está dentro: soma += ${v}×${size(i)} e fica pendente +${v} (não desce!).`, { cur: i, chg: new Set([i]), op });
          return;
        }
        yield snap(4, `[${l},${r}] cobre só parte: empurra pendências e desce.`, { cur: i, op });
        yield* push(i, op); yield* u(2*i); yield* u(2*i+1);
        sum[i] = sum[2*i] + sum[2*i+1];
        yield snap(5, `Na volta, recalcula [${l},${r}] = ${sum[2*i]} + ${sum[2*i+1]} = ${sum[i]}.`, { cur: i, chg: new Set([i]), op });
      }
      yield* u(1);
    }
    yield* update(2, 5, 3);
    function* query(ql, qr) {
      let acc = 0; const took = new Set(), op = `soma[${ql},${qr}]`;
      function* q(i) {
        const l = L[i], r = R[i], b = () => ({ cur: i, take: new Set(took), op, res: acc });
        yield snap(7, `Visita [${l},${r}] para a consulta [${ql},${qr}].`, b());
        if (qr < l || r < ql) { yield snap(7, `[${l},${r}] está fora: devolve 0.`, b()); return; }
        if (ql <= l && r <= qr) { acc += sum[i]; took.add(i); yield snap(7, `[${l},${r}] está dentro: soma ${sum[i]} (já inclui pendências). Acumulado: ${acc}.`, b()); return; }
        yield snap(8, `[${l},${r}] cobre só parte: empurra pendências e soma os filhos.`, b());
        yield* push(i, op); yield* q(2*i); yield* q(2*i+1);
      }
      yield* q(1);
      yield snap(7, `Resultado: soma[${ql},${qr}] = ${acc}.`, { take: new Set(took), op, res: acc });
    }
    yield* query(3, 6);
  }

  const faixa = (x, y) => (x > y ? 'vazio' : x === y ? `[${x}]` : `[${x}..${y}]`);

  function* selection() {
    const a = [29, 10, 14, 37, 13], n = a.length, sorted = new Set();
    let cmpN = 0, swN = 0, menorV = null;
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], sorted: new Set(sorted),
      p1: menorV == null ? [] : [`menor até agora: ${menorV}`], p2: [`comparações: ${cmpN}`, `trocas: ${swN}`], ...x });
    yield snap(0, 'Vamos ordenar [29, 10, 14, 37, 13]. A cada rodada, procuramos o menor elemento do trecho que ainda não está ordenado e o colocamos no começo dele.');
    for (let i = 0; i < n - 1; i++) {
      let menor = i; menorV = a[i];
      yield snap(1, `Rodada ${i + 1}: vamos preencher a posição ${i}. Por enquanto o menor é ${a[i]}, o primeiro do trecho.`, { ptr: { i }, cur: new Set([i]) });
      for (let j = i + 1; j < n; j++) {
        cmpN++;
        const antes = a[menor], achou = a[j] < antes;
        if (achou) { menor = j; menorV = a[j]; }
        yield snap(3, achou ? `${a[j]} < ${antes}: achamos um menor! Guarda o índice ${j}.` : `${a[j]} < ${antes}? Não. O menor continua sendo ${antes}.`,
          { ptr: { i, j, menor }, cur: new Set([menor]), cmp: achou ? new Set() : new Set([j]) });
      }
      sorted.add(i);
      if (menor !== i) {
        const x = a[i], y = a[menor];
        [a[i], a[menor]] = [a[menor], a[i]]; swN++;
        yield snap(4, `Fim da varredura. Troca ${x} (posição ${i}) com ${y} (posição ${menor}): agora ${y} está no lugar definitivo.`, { cmp: new Set([i, menor]) });
      } else {
        yield snap(4, `Fim da varredura. ${a[i]} já era o menor do trecho: fica onde está, sem troca.`, { cur: new Set([i]) });
      }
    }
    sorted.add(n - 1); menorV = null;
    yield snap(0, `Pronto! Foram ${cmpN} comparações (sempre n(n-1)/2 = ${n * (n - 1) / 2}, mesmo se o vetor já estivesse ordenado) e só ${swN} trocas.`, { done: true });
  }

  function* insertion() {
    const a = [5, 2, 4, 6, 1, 3], n = a.length;
    let cmpN = 0, shN = 0, chave = null;
    const pref = e => new Set(Array.from({ length: e + 1 }, (_, k) => k));
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], p1: chave == null ? [] : [`chave = ${chave}`],
      p2: [`comparações: ${cmpN}`, `deslocamentos: ${shN}`], ...x });
    yield snap(0, 'Vamos ordenar [5, 2, 4, 6, 1, 3]. O primeiro elemento sozinho já é um trecho ordenado; vamos encaixar os próximos, um por vez.', { sorted: new Set([0]) });
    for (let i = 1; i < n; i++) {
      chave = a[i]; let j = i - 1; a[i] = null;
      yield snap(1, `Pega a chave ${chave} (posição ${i}) e abre um buraco. À esquerda dele, o trecho já está ordenado.`, { sorted: pref(i), float: { idx: i, val: chave }, ptr: { j } });
      while (j >= 0) {
        cmpN++;
        if (a[j] > chave) {
          shN++; a[j + 1] = a[j]; a[j] = null;
          yield snap(3, `${a[j + 1]} > ${chave}: o ${a[j + 1]} desliza uma casa para a direita.`, { sorted: pref(i), float: { idx: j, val: chave }, ptr: { j: j - 1 } });
          j--;
        } else {
          yield snap(2, `${a[j]} ≤ ${chave}: a chave não passa dele. O buraco está no lugar certo.`, { sorted: pref(i), float: { idx: j + 1, val: chave }, ptr: { j }, cmp: new Set([j]) });
          break;
        }
      }
      if (j < 0) yield snap(2, 'Chegou ao começo do vetor: o buraco está na posição 0.', { sorted: pref(i), float: { idx: 0, val: chave } });
      a[j + 1] = chave;
      yield snap(4, `Solta a chave ${chave} na posição ${j + 1}. Agora o trecho [0..${i}] está ordenado.`, { sorted: pref(i), cur: new Set([j + 1]) });
    }
    chave = null;
    yield snap(0, `Pronto! ${cmpN} comparações e ${shN} deslocamentos. Em um vetor que já estivesse ordenado seriam só ${n - 1} comparações e nenhum deslocamento.`, { sorted: pref(n - 1), done: true });
  }

  function* merge() {
    const a = [7, 3, 9, 1, 5, 8, 2, 6], n = a.length, done = new Set();
    let cmpN = 0, aux = [], inter = null;
    const auxRow = (l, hi) => ({ name: 'aux (resultado parcial do merge)',
      vals: Array.from({ length: n }, (_, k) => (k >= l && k - l < aux.length ? aux[k - l] : null)), hi });
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], sorted: new Set(done),
      p1: inter ? [`intervalo [${inter[0]}..${inter[1]}]`] : [], p2: [`comparações: ${cmpN}`], ...x });
    yield snap(0, 'Vamos ordenar [7, 3, 9, 1, 5, 8, 2, 6]. Primeiro dividimos até sobrarem pedaços de um elemento (que já estão ordenados); depois vamos juntando.');
    function* mg(l, m, r) {
      aux = []; let i = l, j = m + 1; inter = [l, r];
      const base = { rng: [l, r], mid: m };
      yield snap(4, `Merge: junta [${a.slice(l, m + 1)}] e [${a.slice(m + 1, r + 1)}], que já estão ordenados. Um "dedo" (i, j) em cada lado.`, { ...base, ptr: { i, j }, rows: [auxRow(l)] });
      while (i <= m && j <= r) {
        cmpN++;
        const left = a[i] <= a[j], pi = i, pj = j;
        const msg = left ? `${a[i]} ≤ ${a[j]}: copia ${a[i]}, da esquerda.` : `${a[i]} > ${a[j]}: copia ${a[j]}, da direita.`;
        aux.push(left ? a[i] : a[j]); if (left) i++; else j++;
        yield snap(5, msg, { ...base, ptr: { i: pi, j: pj }, cmp: new Set([pi, pj]), rows: [auxRow(l, new Set([l + aux.length - 1]))] });
      }
      while (i <= m) {
        const pi = i; aux.push(a[i]); i++;
        yield snap(6, `A direita acabou. Copia o ${a[pi]}, que sobrou na esquerda.`, { ...base, ptr: { i: pi }, cur: new Set([pi]), rows: [auxRow(l, new Set([l + aux.length - 1]))] });
      }
      while (j <= r) {
        const pj = j; aux.push(a[j]); j++;
        yield snap(6, `A esquerda acabou. Copia o ${a[pj]}, que sobrou na direita.`, { ...base, ptr: { j: pj }, cur: new Set([pj]), rows: [auxRow(l, new Set([l + aux.length - 1]))] });
      }
      for (let k = 0; k < aux.length; k++) a[l + k] = aux[k];
      for (let k = l; k <= r; k++) done.add(k);
      yield snap(7, `Copia o resultado de volta para o vetor: [${l}..${r}] agora está ordenado: [${aux}].`, { rng: [l, r], rows: [auxRow(l)] });
    }
    function* ms(l, r) {
      if (l >= r) return;
      const m = (l + r) >> 1; inter = [l, r];
      yield snap(2, `Divide [${l}..${r}] no meio: esquerda [${l}..${m}] e direita [${m + 1}..${r}]. Cada metade será ordenada recursivamente.`, { rng: [l, r], mid: m });
      yield* ms(l, m); yield* ms(m + 1, r); yield* mg(l, m, r);
    }
    yield* ms(0, n - 1); inter = null;
    yield snap(0, `Pronto! ${cmpN} comparações. Qualquer que fosse a ordem inicial, o trabalho seria praticamente o mesmo: n log n.`, { done: true });
  }

  function* quick() {
    const a = [8, 3, 6, 2, 9, 1, 5], n = a.length, sorted = new Set();
    let cmpN = 0, swN = 0, pivo = null;
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], sorted: new Set(sorted),
      p1: pivo == null ? [] : [`pivô = ${pivo}`], p2: [`comparações: ${cmpN}`, `trocas: ${swN}`], ...x });
    const troca = (x, y) => { if (x !== y) { [a[x], a[y]] = [a[y], a[x]]; swN++; } };
    yield snap(0, 'Vamos ordenar [8, 3, 6, 2, 9, 1, 5]. Em cada pedaço, escolhemos o último elemento como pivô e o levamos para a posição definitiva.');
    function* part(l, r) {
      pivo = a[r]; let i = l - 1;
      yield snap(4, `Particiona [${l}..${r}]. O pivô é o último elemento: ${pivo}. O j vai varrer o trecho; o i marca o fim da região dos menores ou iguais.`, { rng: [l, r], ptr: { i, j: l }, cur: new Set([r]) });
      for (let j = l; j < r; j++) {
        cmpN++;
        if (a[j] <= pivo) {
          i++; const x = a[i], y = a[j];
          troca(i, j);
          yield snap(6, i === j ? `${y} ≤ ${pivo}: é pequeno. i vai para ${i}; o elemento já está na fronteira, então a troca é consigo mesmo.`
            : `${y} ≤ ${pivo}: é pequeno! i vai para ${i} e troca ${x} com ${y}: o ${y} entra na região dos menores.`,
            { rng: [l, r], ptr: { i, j }, cur: new Set([r]), cmp: new Set([i, j]) });
        } else {
          yield snap(6, `${a[j]} ≤ ${pivo}? Não, é maior. Fica onde está, à direita da região dos menores.`, { rng: [l, r], ptr: { i, j }, cur: new Set([r]), cmp: new Set([j]) });
        }
      }
      troca(i + 1, r); sorted.add(i + 1);
      yield snap(7, `Fim do laço. Troca o pivô ${pivo} com a posição ${i + 1}: ele está no lugar definitivo. À esquerda só há valores ≤ ${pivo}; à direita, só maiores.`, { rng: [l, r], cur: new Set([i + 1]) });
      return i + 1;
    }
    function* qs(l, r) {
      if (l > r) return;
      if (l === r) { sorted.add(l); pivo = null; yield snap(1, `O trecho [${l}] tem um elemento só: já está no lugar.`, { rng: [l, r] }); return; }
      const p = yield* part(l, r);
      yield snap(3, `Pivô no lugar. Agora repetimos na esquerda (${faixa(l, p - 1)}) e na direita (${faixa(p + 1, r)}).`, { rng: [l, r] });
      yield* qs(l, p - 1); yield* qs(p + 1, r);
    }
    yield* qs(0, n - 1); pivo = null;
    yield snap(0, `Pronto! ${cmpN} comparações e ${swN} trocas. Cada pivô foi parar na sua posição final e o vetor ficou ordenado.`, { done: true });
  }

  function* counting() {
    const a = [4, 1, 3, 4, 3, 0, 1, 4], n = a.length, k = 4;
    const cont = Array(k + 1).fill(0), saida = Array(n).fill(null), fade = new Set();
    let fase = 'contar', nome = 'cont (quantas vezes cada valor aparece)';
    const rows = (hc = new Set(), hs = new Set()) => [{ name: nome, vals: [...cont], hi: hc, ix: true }, { name: 'saída', vals: [...saida], hi: hs }];
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], fade: new Set(fade), p1: [`fase: ${fase}`], p2: [`n = ${n}`, `k = ${k}`], rows: rows(), ...x });
    yield snap(0, `Vamos ordenar [4, 1, 3, 4, 3, 0, 1, 4]. Sabemos que os valores vão de 0 a ${k}, então criamos um contador para cada valor possível, todos em zero.`);
    for (let i = 0; i < n; i++) {
      cont[a[i]]++;
      yield snap(1, `Lê ${a[i]}: cont[${a[i]}] vira ${cont[a[i]]}.`, { cur: new Set([i]), rows: rows(new Set([a[i]])) });
    }
    fase = 'acumular'; nome = 'cont (acumulada: quantos elementos são ≤ valor)';
    yield snap(2, 'Contagem pronta. Agora somamos cada posição com a anterior. Assim, cont[v] passa a dizer quantos elementos são menores ou iguais a v.');
    for (let i = 1; i <= k; i++) {
      const antes = cont[i]; cont[i] += cont[i - 1];
      yield snap(2, `cont[${i}] = ${antes} + ${cont[i - 1]} = ${cont[i]}: existem ${cont[i]} elementos ≤ ${i}, então o último ${i} termina na posição ${cont[i] - 1}.`, { rows: rows(new Set([i])) });
    }
    fase = 'distribuir';
    yield snap(3, 'Agora percorremos o vetor de trás para frente. Isso mantém, entre valores iguais, a ordem original (estabilidade).');
    for (let i = n - 1; i >= 0; i--) {
      const x = a[i]; cont[x]--; const pos = cont[x]; saida[pos] = x;
      yield snap(4, `v[${i}] = ${x}: cont[${x}] diminui para ${pos}, então o ${x} vai para a posição ${pos} da saída.`, { cur: new Set([i]), rows: rows(new Set([x]), new Set([pos])) });
      fade.add(i);
    }
    yield snap(0, 'A saída está pronta: cada elemento foi direto para a sua posição, sem nenhuma comparação entre elementos. Custo: n + k.',
      { a: [...saida], sorted: new Set(saida.map((_, i) => i)), fade: new Set(), done: true });
  }

  function* radix() {
    let a = [531, 82, 405, 217, 90, 346];
    const n = a.length, dig = (x, e) => Math.floor(x / e) % 10;
    const nomes = ['unidades', 'dezenas', 'centenas'];
    const quem = ['o último dígito (unidades)', 'o dígito do meio (dezenas)', 'o primeiro dígito (centenas)'];
    yield { line: 0, msg: 'Vamos ordenar [531, 82, 405, 217, 90, 346] dígito por dígito, do menos para o mais significativo. Cada passada é um counting sort só sobre aquele dígito.', a: [...a], p1: [], p2: ['3 passadas'] };
    for (let p = 0, e = 1; p < 3; p++, e *= 10) {
      const cont = Array(10).fill(0), saida = Array(n).fill(null), fade = new Set(); let acum = false;
      const digs = a.map(x => dig(x, e));
      const rows = (hc = new Set(), hs = new Set(), dg = digs) => [{ name: `dígito das ${nomes[p]}`, vals: dg },
        { name: acum ? 'cont (acumulada)' : 'cont (quantos têm cada dígito)', vals: [...cont], hi: hc, ix: true }, { name: 'saída', vals: [...saida], hi: hs }];
      const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], fade: new Set(fade), p1: [`dígito: ${nomes[p]}`], p2: [`passada ${p + 1} de 3`], rows: rows(), ...x });
      yield snap(0, `Passada ${p + 1}: olhamos só ${quem[p]} de cada número. Quem não tem esse dígito conta como 0.`);
      for (let i = 0; i < n; i++) {
        const d = digs[i]; cont[d]++;
        yield snap(1, `${a[i]} tem dígito ${d}: cont[${d}] vira ${cont[d]}.`, { cur: new Set([i]), rows: rows(new Set([d])) });
      }
      for (let i = 1; i < 10; i++) cont[i] += cont[i - 1];
      acum = true;
      yield snap(2, 'Somas acumuladas: cont[d] diz quantos elementos têm dígito ≤ d, ou seja, onde termina o grupo de cada dígito na saída.');
      for (let i = n - 1; i >= 0; i--) {
        const d = digs[i]; cont[d]--; const pos = cont[d]; saida[pos] = a[i];
        yield snap(4, `${a[i]} (dígito ${d}) vai para a posição ${pos}. Vamos de trás para frente para manter a ordem dos que têm o mesmo dígito.`, { cur: new Set([i]), rows: rows(new Set([d]), new Set([pos])) });
        fade.add(i);
      }
      a = [...saida];
      yield snap(5, `Fim da passada ${p + 1}: ordenado pelas ${nomes[p]}${p < 2 ? '. Quem empatou continua na ordem da passada anterior.' : '.'}`,
        { fade: new Set(), sorted: p === 2 ? new Set(a.map((_, i) => i)) : undefined, rows: rows(new Set(), new Set(), a.map(x => dig(x, e))) });
    }
    yield { line: 0, msg: 'Pronto! O vetor está ordenado sem comparar números entre si: 3 passadas, cada uma custando n + 10.', a: [...a], sorted: new Set(a.map((_, i) => i)), p1: [], p2: ['3 passadas'], done: true };
  }

  function* bubble() {
    const a = [5, 1, 4, 2, 8, 3], n = a.length, sorted = new Set();
    let cmpN = 0, swN = 0, rod = 0;
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], sorted: new Set(sorted),
      p1: rod ? [`rodada ${rod}`] : [], p2: [`comparações: ${cmpN}`, `trocas: ${swN}`], ...x });
    yield snap(0, 'Vamos ordenar [5, 1, 4, 2, 8, 3]. Em cada rodada comparamos vizinhos e trocamos os que estão fora de ordem: o maior elemento "borbulha" até o fim do trecho.');
    for (let i = 0; i < n - 1; i++) {
      rod = i + 1; let trocou = false;
      yield snap(1, `Rodada ${rod}: ainda não houve troca. Vamos comparar os pares das posições 0 até ${n - 1 - i}.`);
      for (let j = 0; j < n - 1 - i; j++) {
        cmpN++;
        const x = a[j], y = a[j + 1], ptr = { j, 'j+1': j + 1 };
        if (x > y) {
          yield snap(3, `${x} > ${y}: estão fora de ordem.`, { ptr, cmp: new Set([j, j + 1]) });
          a[j] = y; a[j + 1] = x; swN++; trocou = true;
          yield snap(3, `Troca feita: ${y} vem antes de ${x}.`, { ptr, cmp: new Set([j, j + 1]) });
        } else {
          yield snap(3, `${x} > ${y}? Não. Já estão em ordem, segue em frente.`, { ptr, cur: new Set([j, j + 1]) });
        }
      }
      sorted.add(n - 1 - i);
      if (!trocou) {
        for (let k = 0; k < n; k++) sorted.add(k);
        yield snap(4, `A rodada ${rod} terminou sem nenhuma troca: o vetor já está ordenado e podemos parar antes da hora.`, { done: true });
        yield snap(0, `Pronto! ${cmpN} comparações e ${swN} trocas. Se o vetor já viesse ordenado, bastaria uma rodada: ${n - 1} comparações e nenhuma troca.`, { done: true });
        return;
      }
      yield snap(4, `Fim da rodada ${rod}: ${a[n - 1 - i]} está no lugar definitivo (posição ${n - 1 - i}).`, { cur: new Set([n - 1 - i]) });
    }
    sorted.add(0);
    yield snap(0, `Pronto! ${cmpN} comparações e ${swN} trocas.`, { done: true });
  }

  function* heap() {
    const a = [4, 10, 3, 5, 1, 8, 7], n = a.length, sorted = new Set();
    let tam = n, cmpN = 0, swN = 0, fase = 'construção';
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], sorted: new Set(sorted), rng: [0, tam - 1],
      p1: [`fase: ${fase}`, `tamanho do heap: ${tam}`], p2: [`comparações: ${cmpN}`, `trocas: ${swN}`], ...x });
    function* afunda(i, t) {
      while (true) {
        const l = 2 * i + 1, r = 2 * i + 2; let m = i;
        const filhos = { esq: l < t ? l : null, dir: r < t ? r : null };
        yield snap(4, `afunda(${i}): o pai é ${a[i]}; filhos: ${l < t ? a[l] : '–'} e ${r < t ? a[r] : '–'}.`, { ptr: { pai: i, ...filhos }, cur: new Set([i]) });
        if (l < t) { cmpN++; if (a[l] > a[m]) m = l; }
        if (r < t) { cmpN++; if (a[r] > a[m]) m = r; }
        if (m === i) {
          yield snap(5, `${a[i]} já é maior ou igual aos filhos: está no lugar certo e o heap está restaurado aqui.`, { ptr: { pai: i }, cur: new Set([i]) });
          return;
        }
        yield snap(5, `O maior entre pai e filhos é ${a[m]} (posição ${m}).`, { ptr: { pai: i, maior: m }, cmp: new Set([i, m]) });
        [a[i], a[m]] = [a[m], a[i]]; swN++;
        yield snap(6, `Troca: ${a[i]} sobe e ${a[m]} desce. Continua afundando a partir da posição ${m}.`, { ptr: { pai: m }, cmp: new Set([i, m]) });
        i = m;
      }
    }
    yield snap(0, 'Vamos ordenar [4, 10, 3, 5, 1, 8, 7]. Primeiro transformamos o vetor em um heap máximo (todo pai é maior ou igual aos filhos, que ficam em 2i+1 e 2i+2); depois tiramos o maior elemento, um por vez.');
    for (let i = (n >> 1) - 1; i >= 0; i--) yield* afunda(i, tam);
    fase = 'extração';
    yield snap(0, `Heap máximo pronto: o maior elemento (${a[0]}) está na posição 0.`, { cur: new Set([0]) });
    for (let fim = n - 1; fim >= 1; fim--) {
      yield snap(2, `Troca o maior (${a[0]}) com o último elemento do heap (${a[fim]}).`, { ptr: { raiz: 0, fim }, cmp: new Set([0, fim]) });
      [a[0], a[fim]] = [a[fim], a[0]]; swN++; sorted.add(fim); tam = fim;
      yield snap(2, `${a[fim]} está no lugar definitivo (posição ${fim}). O heap agora tem ${tam} elemento${tam > 1 ? 's' : ''}.`, { ptr: { fim }, cur: new Set([fim]) });
      if (tam > 1) {
        yield snap(3, `A nova raiz ${a[0]} pode violar o heap: vamos afundá-la.`, { ptr: { raiz: 0 }, cur: new Set([0]) });
        yield* afunda(0, tam);
      }
    }
    sorted.add(0); tam = n; fase = 'pronto';
    yield snap(0, `Pronto! ${cmpN} comparações e ${swN} trocas. O custo é O(n log n) mesmo no pior caso, e sem vetor auxiliar.`, { rng: [0, n - 1], done: true });
  }

  function* binary() {
    const a = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91], n = a.length, alvo = 23;
    let esq = 0, dir = n - 1, comp = 0;
    const snap = (line, msg, x = {}) => ({ line, msg, a: [...a], rng: [esq, dir],
      p1: [`alvo: ${alvo}`], p2: [`comparações: ${comp}`, `candidatos: ${dir >= esq ? dir - esq + 1 : 0}`], ...x });
    yield snap(0, `Procuramos o ${alvo} em um vetor ordenado de ${n} elementos. A cada passo olhamos o elemento do meio e descartamos metade dos candidatos.`, { ptr: { esq, dir } });
    while (esq <= dir) {
      const meio = (esq + dir) >> 1; comp++;
      yield snap(1, `Candidatos: posições ${esq} a ${dir}. Meio = (${esq} + ${dir}) / 2 = ${meio}, que guarda ${a[meio]}.`, { ptr: { esq, meio, dir }, cur: new Set([meio]) });
      if (a[meio] === alvo) {
        yield snap(2, `${a[meio]} = ${alvo}: achamos na posição ${meio}, com ${comp} comparações. Uma busca linear precisaria de ${meio + 1}.`, { ptr: { meio }, sorted: new Set([meio]), done: true });
        return;
      }
      if (a[meio] < alvo) {
        yield snap(3, `${a[meio]} < ${alvo}: como o vetor está ordenado, o alvo só pode estar à direita. Descartamos as posições ${esq} a ${meio}.`, { ptr: { esq, meio, dir }, cmp: new Set([meio]) });
        esq = meio + 1;
      } else {
        yield snap(4, `${a[meio]} > ${alvo}: o alvo só pode estar à esquerda. Descartamos as posições ${meio} a ${dir}.`, { ptr: { esq, meio, dir }, cmp: new Set([meio]) });
        dir = meio - 1;
      }
    }
    yield snap(5, `Não sobrou nenhum candidato: ${alvo} não está no vetor.`, { done: true });
  }

  /* ───── estruturas de dados: pilha, fila circular, tabela hash e AVL ───── */
  function* pilha() {
    const cap = 5, el = Array(cap).fill(null); let topo = -1;
    const snap = (line, msg, x = {}) => ({ line, msg, cells: [...el], ptr: { topo }, dim: new Set(),
      p1: [`topo = ${topo}`, `tamanho = ${topo + 1}`], p2: [`capacidade = ${cap}`], ...x });
    const push = function* (v) {
      yield snap(0, `push("${v}"): a pilha está cheia? tamanho ${topo + 1} < capacidade ${cap}, então há espaço.`);
      topo++; yield snap(1, `O topo avança para ${topo} (antes de usar o índice: ++topo).`, { ptr: { topo }, hi: new Set([topo]) });
      el[topo] = v; yield snap(2, `"${v}" é guardado na posição ${topo}. É o novo topo.`, { hi: new Set([topo]) });
    };
    const pop = function* () {
      if (topo < 0) { yield snap(3, 'pop(): a pilha está vazia, então não há o que remover. O método lança uma exceção.', { err: true }); return; }
      const v = el[topo];
      yield snap(4, `pop(): guarda o elemento do topo ("${v}") para devolver no final.`, { cur: new Set([topo]) });
      el[topo] = null; yield snap(5, `A posição ${topo} é limpa (null).`, { cur: new Set([topo]) });
      topo--; yield snap(6, `O topo volta para ${topo}. O pop devolveu "${v}".`, { ptr: { topo } });
    };
    yield snap(0, 'Pilha de capacidade 5 em um array. O topo começa em -1: a pilha está vazia. Último a entrar, primeiro a sair.');
    for (const v of ['a', 'b', 'c']) yield* push(v);
    yield snap(7, `peek(): devolve "${el[topo]}" (posição ${topo}) sem remover. Nada muda.`, { cur: new Set([topo]) });
    yield* pop();
    yield* push('d');
    yield* pop(); yield* pop(); yield* pop();
    yield snap(3, 'Tentamos mais um pop() com a pilha vazia: topo = -1. Sem a verificação, leríamos elementos[-1] e o programa quebraria.', { err: true, done: true });
  }

  function* filaCircular() {
    const cap = 3, f = Array(cap).fill(null); let head = -1, tail = -1, size = 0;
    const live = () => { const s = new Set(); for (let k = 0, i = head; k < size; k++, i = (i + 1) % cap) s.add(i); return s; };
    const snap = (line, msg, x = {}) => { const lv = live(); return { line, msg, cells: [...f], ptr: { head, tail },
      dim: new Set(f.map((_, k) => k).filter(k => f[k] != null && !lv.has(k))), p1: [`head = ${head}`, `tail = ${tail}`], p2: [`size = ${size}`, `capacidade = ${cap}`], ...x }; };
    const add = function* (v) {
      const cheia = size >= cap;
      yield snap(0, `addLast("${v}"): ${cheia ? 'a fila está cheia (size = capacidade): o mais antigo vai ser sobrescrito.' : `há espaço (size ${size} < ${cap}).`}`);
      if (!cheia) { size++; yield snap(1, `size passa a ${size}.`); }
      else { head = (head + 1) % cap; yield snap(2, `Cheia: head anda para (head + 1) % ${cap} = ${head}, liberando a vaga do mais antigo.`, { cmp: new Set([head]) }); }
      if (head === -1) { head = 0; yield snap(3, 'Primeira adição: head sai do -1 e vai para 0.', { cmp: new Set([0]) }); }
      const ant = tail; tail = (tail + 1) % cap;
      yield snap(4, `tail anda: (${ant} + 1) % ${cap} = ${tail}${ant + 1 >= cap && ant >= 0 ? ' (passou do fim e voltou para o começo!)' : ''}.`, { cmp: new Set([tail]) });
      f[tail] = v; yield snap(5, `"${v}" é guardado na posição ${tail}.`, { hi: new Set([tail]) });
    };
    const rem = function* () {
      if (size === 0) { yield snap(6, 'removeFirst(): fila vazia, lança exceção.', { err: true }); return; }
      const v = f[head];
      yield snap(7, `removeFirst(): guarda o elemento do início ("${v}", posição ${head}).`, { cur: new Set([head]) });
      if (head === tail) { head = -1; tail = -1; size--; yield snap(8, `Era o único elemento: head e tail voltam a -1 e a fila fica vazia. Devolve "${v}".`); }
      else { const ant = head; head = (head + 1) % cap; size--; yield snap(9, `head anda: (${ant} + 1) % ${cap} = ${head}. size = ${size}. Devolve "${v}". Nenhum elemento foi deslocado: custo O(1).`, { cmp: new Set([head]) }); }
    };
    yield snap(0, 'Fila circular de capacidade 3. head e tail começam em -1: a fila está vazia. Primeiro a entrar, primeiro a sair, usando o resto da divisão para dar a volta no array.');
    for (const v of ['a', 'b', 'c']) yield* add(v);
    yield* rem(); yield* add('d'); yield* rem(); yield* add('e'); yield* add('f');
    yield* rem(); yield* rem(); yield* rem();
    yield snap(8, 'Fila vazia de novo. Todas as operações custaram O(1): nenhum shift, só contas com %.', { done: true });
  }

  function* hash() {
    const m = 10, T = Array.from({ length: m }, () => []);
    let cmps = 0, ult = '–';
    const snap = (line, msg, x = {}) => ({ line, msg, T: T.map(l => [...l]), p1: [`último hash: ${ult}`, `baldes: ${m}`], p2: [`comparações: ${cmps}`, `chaves: ${T.reduce((s, l) => s + l.length, 0)}`], ...x });
    const hh = k => k % m;
    const put = function* (k) {
      const b = hh(k); ult = `${k} % ${m} = ${b}`;
      yield snap(0, `put(${k}): hash = ${k} % ${m} = ${b}. Vamos ao balde ${b}.`, { b });
      for (const x of T[b]) { cmps++; yield snap(2, `Compara ${x} com ${k}: chaves diferentes (mesmo balde, chaves distintas: é uma colisão).`, { b, hot: x }); }
      T[b].push(k);
      yield snap(4, `Chave nova: ${k} entra no fim da lista do balde ${b}.${T[b].length > 1 ? ` Agora o balde tem ${T[b].length} chaves.` : ''}`, { b, ok: k });
    };
    const get = function* (k) {
      const b = hh(k); ult = `${k} % ${m} = ${b}`;
      yield snap(5, `get(${k}): hash = ${k} % ${m} = ${b}. Procuramos só no balde ${b}.`, { b });
      for (const x of T[b]) {
        cmps++;
        if (x === k) { yield snap(7, `${x} = ${k}: achamos! Só olhamos ${T[b].indexOf(x) + 1} chave(s), não a tabela inteira.`, { b, ok: x }); return; }
        yield snap(7, `${x} ≠ ${k}: segue para o próximo da lista.`, { b, hot: x });
      }
      yield snap(8, `Fim da lista do balde ${b} sem achar ${k}: devolve null. ${T[b].length ? `Foram ${T[b].length} comparações.` : 'O balde estava vazio: 0 comparações.'}`, { b });
    };
    const rem = function* (k) {
      const b = hh(k); ult = `${k} % ${m} = ${b}`;
      yield snap(9, `remove(${k}): hash = ${k} % ${m} = ${b}.`, { b });
      for (let i = 0; i < T[b].length; i++) {
        const x = T[b][i]; cmps++;
        if (x === k) { yield snap(10, `${x} = ${k}: achamos na posição ${i} da lista.`, { b, ok: x }); T[b].splice(i, 1); yield snap(10, `${k} é tirado da lista. Os vizinhos se religam.`, { b }); return; }
        yield snap(10, `${x} ≠ ${k}: segue.`, { b, hot: x });
      }
    };
    yield snap(0, 'Tabela hash com 10 baldes e encadeamento. A função de hash é chave % 10. Cada balde guarda uma lista, então chaves que colidem moram juntas.');
    for (const k of [4821, 9301, 7305, 5415, 8541]) yield* put(k);
    yield* get(9301); yield* get(2651); yield* rem(4821);
    yield snap(0, 'Os baldes 0 a 9 são calculados direto pela chave: o acesso ao balde é O(1). O custo extra é percorrer a lista do balde, que é curta enquanto as chaves se espalham bem.', { done: true });
  }

  function* avl() {
    const SEQ = [30, 20, 10, 40, 50, 25, 5, 35, 8];
    let root = null, rot = 0, chave = '–';
    const h = n => (n ? n.h : 0), fbOf = n => h(n.l) - h(n.r), upd = n => { n.h = 1 + Math.max(h(n.l), h(n.r)); };
    const cl = n => (n ? { k: n.k, h: n.h, l: cl(n.l), r: cl(n.r) } : null);
    const snap = (line, msg, x = {}) => ({ line, msg, tree: cl(root), p1: [`inserindo: ${chave}`], p2: [`altura da árvore: ${h(root)}`, `rotações: ${rot}`], ...x });
    const rotR = y => { const x = y.l; y.l = x.r; x.r = y; upd(y); upd(x); return x; };
    const rotL = x => { const y = x.r; x.r = y.l; y.l = x; upd(x); upd(y); return y; };
    const relink = (path, i, sub) => { if (i === 0) root = sub; else if (path[i - 1].l === path[i]) path[i - 1].l = sub; else path[i - 1].r = sub; };
    function* ins(k) {
      chave = k; const path = []; let cur = root;
      yield snap(0, `Inserir ${k}. Primeiro, como numa árvore binária de busca: descemos comparando.`);
      while (cur) {
        path.push(cur);
        const esq = k < cur.k;
        yield snap(esq ? 2 : 3, `${k} ${esq ? '<' : '>'} ${cur.k}: vai para a ${esq ? 'esquerda' : 'direita'}.`, { cur: new Set([cur.k]) });
        if (esq) { if (!cur.l) break; cur = cur.l; } else { if (!cur.r) break; cur = cur.r; }
      }
      const n = { k, h: 1, l: null, r: null };
      if (!path.length) root = n; else if (k < path[path.length - 1].k) path[path.length - 1].l = n; else path[path.length - 1].r = n;
      path.push(n);
      yield snap(1, `Posição livre: ${k} vira uma folha (altura 1).`, { ok: new Set([k]) });
      for (let i = path.length - 2; i >= 0; i--) {
        const no = path[i]; upd(no); const fb = fbOf(no);
        if (Math.abs(fb) <= 1) continue;
        const pesadoEsq = fb > 1, f = pesadoEsq ? no.l : no.r, ff = fbOf(f);
        const caso = pesadoEsq ? (ff >= 0 ? 'esquerda-esquerda' : 'esquerda-direita') : (ff <= 0 ? 'direita-direita' : 'direita-esquerda');
        const lado = x => (x > 0 ? 'esquerda' : x < 0 ? 'direita' : (pesadoEsq ? 'esquerda' : 'direita'));
        yield snap(5, `Subindo, o nó ${no.k} tem fb = ${fb > 0 ? '+' : ''}${fb}: desbalanceou! O lado ${pesadoEsq ? 'esquerdo' : 'direito'} está pesado e o filho ${f.k} pende para a ${lado(ff)}. Caso ${caso}.`, { hot: new Set([no.k]), bad: new Set([no.k]) });
        if (caso === 'esquerda-direita') { no.l = rotL(f); rot++; yield snap(6, `Rotação dupla, parte 1: rotação à esquerda em ${f.k}, que transforma o caso em esquerda-esquerda.`, { hot: new Set([f.k]) }); }
        if (caso === 'direita-esquerda') { no.r = rotR(f); rot++; yield snap(6, `Rotação dupla, parte 1: rotação à direita em ${f.k}, que transforma o caso em direita-direita.`, { hot: new Set([f.k]) }); }
        const sub = pesadoEsq ? rotR(no) : rotL(no); rot++; relink(path, i, sub);
        yield snap(6, `Rotação à ${pesadoEsq ? 'direita' : 'esquerda'} em ${no.k}: ${sub.k} sobe e vira a raiz desta subárvore. As alturas voltam a ficar equilibradas.`, { ok: new Set([sub.k]) });
        for (let j = i - 1; j >= 0; j--) upd(path[j]);
        break;
      }
      yield snap(7, `${k} inserido. Todos os nós têm |fb| ≤ 1 e a altura é ${h(root)}.`, { ok: new Set([k]) });
    }
    yield snap(0, 'Árvore AVL: uma árvore de busca em que, para todo nó, as alturas das subárvores diferem em no máximo 1 (fb = altura(esq) − altura(dir)). Vamos inserir ' + SEQ.slice(0, -1).join(', ') + ' e ' + SEQ.at(-1) + '.');
    for (const k of SEQ) yield* ins(k);
    yield snap(7, `Pronto: ${SEQ.length} chaves, altura ${h(root)} e ${rot} rotações. Uma BST comum com essas inserções em ordem crescente viraria uma lista; a AVL manteve a altura em O(log n).`, { done: true });
  }

  function* rubronegra() {
    const SEQ = [30, 20, 10, 40, 50, 25, 5, 35, 8];
    let root = null, rot = 0, rec = 0, chave = '–';
    const alt = n => (n ? 1 + Math.max(alt(n.l), alt(n.r)) : -1);
    const ap = n => { let c = 0; for (; n; n = n.l) if (n.c === 'P') c++; return c; };
    const cl = n => (n ? { k: n.k, c: n.c, l: cl(n.l), r: cl(n.r) } : null);
    const nome = c => (c === 'V' ? 'vermelho' : 'preto');
    const snap = (line, msg, x = {}) => ({ line, msg, tree: cl(root), p1: [`inserindo: ${chave}`],
      p2: [`altura da árvore: ${root ? alt(root) : '–'}`, `altura preta: ${ap(root)}`, `rotações: ${rot}`, `nós recoloridos: ${rec}`], ...x });
    const substituir = (x, y) => { y.p = x.p; if (!x.p) root = y; else if (x === x.p.l) x.p.l = y; else x.p.r = y; };
    const rotR = x => { const y = x.l; substituir(x, y); x.l = y.r; if (y.r) y.r.p = x; y.r = x; x.p = y; rot++; };
    const rotL = x => { const y = x.r; substituir(x, y); x.r = y.l; if (y.l) y.l.p = x; y.l = x; x.p = y; rot++; };
    function* ins(k) {
      chave = k; let cur = root, pai = null;
      yield snap(0, `Inserir ${k}. Primeiro, como numa árvore binária de busca: descemos comparando.`);
      while (cur) {
        pai = cur; const esq = k < cur.k;
        yield snap(0, `${k} ${esq ? '<' : '>'} ${cur.k}: vai para a ${esq ? 'esquerda' : 'direita'}.`, { cur: new Set([cur.k]) });
        cur = esq ? cur.l : cur.r;
      }
      let z = { k, c: 'V', l: null, r: null, p: pai };
      if (!pai) root = z; else if (k < pai.k) pai.l = z; else pai.r = z;
      if (!pai) {
        yield snap(1, `Árvore vazia: ${k} vira a raiz. Todo nó novo nasce vermelho.`, { ok: new Set([k]) });
      } else {
        yield snap(1, `Posição livre: ${k} vira uma folha vermelha. Nó novo é sempre vermelho: assim a altura preta não muda.`, { ok: new Set([k]) });
      }
      while (z !== root && z.p.c === 'V') {
        let y = z.p; const x = y.p, t = x.l === y ? x.r : x.l;
        yield snap(2, `${z.k} e o pai ${y.k} são vermelhos: dois vermelhos seguidos, violação! O avô é ${x.k} (preto) e o tio é ${t ? `${t.k} (${nome(t.c)})` : 'null (conta como preto)'}.`,
          { hot: new Set([z.k, y.k]), cur: new Set(t ? [x.k, t.k] : [x.k]) });
        if (t && t.c === 'V') {
          y.c = 'P'; t.c = 'P'; x.c = 'V'; rec += 3;
          yield snap(3, `Caso 1: tio ${t.k} vermelho. Pai ${y.k} e tio ${t.k} ficam pretos e o avô ${x.k} fica vermelho. Só recolorimos, sem rotação. O avô pode ter ficado ao lado de outro vermelho, então repetimos a partir dele.`,
            { ok: new Set([y.k, t.k]), cur: new Set([x.k]) });
          z = x;
        } else {
          const esqPai = y === x.l;
          if (esqPai ? z === y.r : z === y.l) {
            const zk = z.k, yk = y.k;
            if (esqPai) rotL(y); else rotR(y);
            z = y; y = z.p;
            yield snap(4, `Caso 2: tio preto e ${zk} em triângulo em relação ao avô ${x.k}. Rotação à ${esqPai ? 'esquerda' : 'direita'} em ${yk}: o ${zk} sobe e o caso vira uma linha (caso 3). Cores intactas.`,
              { hot: new Set([y.k, z.k]) });
          }
          const yk = y.k, xk = x.k;
          if (esqPai) rotR(x); else rotL(x);
          y.c = 'P'; x.c = 'V'; rec += 2;
          yield snap(5, `Caso 3: tio preto e os três em linha. Rotação à ${esqPai ? 'direita' : 'esquerda'} em ${xk}: ${yk} sobe, fica preto e ${xk} desce e fica vermelho. Não há mais vermelhos seguidos, então paramos.`,
            { ok: new Set([y.k]) });
          break;
        }
      }
      if (root.c === 'V') {
        root.c = 'P'; rec++;
        yield snap(6, `A raiz ${root.k} ficou vermelha. Pintamos de preto: todos os caminhos ganham um nó preto, então continuam com a mesma altura preta.`, { ok: new Set([root.k]) });
      }
      yield snap(6, `${k} inserido. Raiz preta, nenhum vermelho com filho vermelho e todo caminho com a mesma altura preta (${ap(root)}).`, { ok: new Set([k]) });
    }
    yield snap(0, 'Árvore rubro-negra (PV): uma árvore de busca em que cada nó é vermelho (V) ou preto (P). A raiz é preta, vermelho não tem filho vermelho e todo caminho até um null tem o mesmo número de pretos. Vamos inserir ' + SEQ.slice(0, -1).join(', ') + ' e ' + SEQ.at(-1) + ', a mesma entrada da AVL.');
    for (const k of SEQ) yield* ins(k);
    yield snap(6, `Pronto: ${SEQ.length} chaves, altura ${alt(root)}, ${rot} rotações e ${rec} nós recoloridos. A altura fica em O(log n): o caminho mais longo nunca passa do dobro do mais curto.`, { done: true });
  }

  const ALGOS = {
    dijkstra: {
      t1: 'Fila de prioridade', t2: 'Distâncias', graph: GRAFO, run: () => dijkstra(GRAFO, 'A'),
      code: [[0,'dist[todos] ← ∞; dist[origem] ← 0'],[0,'PQ ← {(0, origem)}'],
        [0,'enquanto PQ não estiver vazia:'],[1,'(d, u) ← extrai o menor de PQ'],
        [1,'se u já foi visitado: continue'],[1,'marca u como visitado'],
        [1,'para cada vizinho v de u, com peso w:'],[2,'se dist[u] + w < dist[v]:'],
        [3,'dist[v] ← dist[u] + w; PQ.insere(dist[v], v)']]
    },
    bfs: {
      nw: true, t1: 'Fila (início à esquerda)', t2: 'Nível', graph: GRAFO, run: () => bfs(GRAFO, 'A'),
      code: [[0,'fila ← [origem]; nível[origem] ← 0'],[0,'enquanto fila não estiver vazia:'],
        [1,'u ← remove o primeiro da fila'],[1,'para cada vizinho v de u:'],
        [2,'se v ainda não foi descoberto:'],[3,'nível[v] ← nível[u] + 1; fila.adiciona(v)']]
    },
    dfs: {
      nw: true, t1: 'Pilha de chamadas (topo à esquerda)', t2: 'Tempo de descoberta', graph: GRAFO, run: () => dfs(GRAFO, 'A'),
      code: [[0,'tempo ← 0; DFS(origem)'],[0,'DFS(u):'],[1,'descoberta[u] ← ++tempo'],
        [1,'para cada vizinho v de u:'],[2,'se v ainda não foi visitado:'],[3,'DFS(v)'],[1,'u terminou: volta']]
    },
    segtree: {
      kind: 'segtree', run: segtree,
      code: [[0,'árvore[i] guarda a soma do intervalo [l, r]'],[0,'build: se l = r: árvore[i] ← a[l]'],
        [1,'senão: árvore[i] ← árvore[2i] + árvore[2i+1]'],[0,'soma(i, l, r, ql, qr):'],
        [1,'se [l, r] está fora de [ql, qr]: retorna 0'],[1,'se [l, r] está dentro: retorna árvore[i]'],
        [1,'senão: soma(filho esq) + soma(filho dir)'],[0,'atualiza(i, p, v): desce até a folha p'],
        [1,'se folha: árvore[i] ← v'],[1,'na volta: árvore[i] ← árvore[2i] + árvore[2i+1]']]
    },
    lazy: {
      kind: 'segtree', run: lazy,
      code: [[0,'lazy[i] = valor pendente para todo o intervalo de i'],[0,'atualiza(i, l, r, ql, qr, v):'],
        [1,'se fora: retorna'],[1,'se dentro: árvore[i] += v × tamanho; lazy[i] += v; retorna'],
        [1,'senão: empurra(i); atualiza os dois filhos'],[1,'árvore[i] ← árvore[2i] + árvore[2i+1]'],
        [0,'empurra(i): passa lazy[i] aos filhos e zera lazy[i]'],[0,'soma(i, l, r, ql, qr): fora → 0; dentro → árvore[i]'],
        [1,'senão: empurra(i); soma(esq) + soma(dir)']]
    },
    lca: {
      nw: true, nomin: true, t1: 'up[0] up[1] up[2] de cada nó', t2: 'Profundidade', graph: LCAG, run: () => lca(LCAG, 'H', 'J'),
      code: [[0,'up[0][v] ← pai[v]; up[k][v] ← up[k-1][ up[k-1][v] ]'],[0,'se prof[u] < prof[v]: troca(u, v)'],
        [0,'para k de K-1 até 0: se prof[u] - 2^k ≥ prof[v]: u ← up[k][u]'],[0,'se u = v: retorna u'],
        [0,'para k de K-1 até 0:'],[1,'se up[k][u] ≠ up[k][v]: u ← up[k][u]; v ← up[k][v]'],[0,'retorna up[0][u]']]
    },
    selection: {
      kind: 'array', t1: 'Menor encontrado', t2: 'Operações', run: selection,
      code: [[0,'para i de 0 até n-2:'],[1,'menor ← i'],[1,'para j de i+1 até n-1:'],[2,'se v[j] < v[menor]: menor ← j'],[1,'troca(v[i], v[menor])']]
    },
    insertion: {
      kind: 'array', t1: 'Chave', t2: 'Operações', run: insertion,
      code: [[0,'para i de 1 até n-1:'],[1,'chave ← v[i]; j ← i-1'],[1,'enquanto j ≥ 0 e v[j] > chave:'],[2,'v[j+1] ← v[j]; j ← j-1'],[1,'v[j+1] ← chave']]
    },
    bubble: {
      kind: 'array', t1: 'Rodada', t2: 'Operações', run: bubble,
      code: [[0,'para i de 0 até n-2:'],[1,'trocou ← falso'],[1,'para j de 0 até n-2-i:'],
        [2,'se v[j] > v[j+1]: troca(v[j], v[j+1]); trocou ← verdadeiro'],[1,'se não trocou: para (já está ordenado)']]
    },
    heap: {
      kind: 'array', t1: 'Situação do heap', t2: 'Operações', run: heap,
      code: [[0,'constrói o heap máximo: para i de n/2-1 até 0: afunda(i, n)'],[0,'para fim de n-1 até 1:'],
        [1,'troca(v[0], v[fim])   (o maior vai para o final)'],[1,'afunda(0, fim)   (restaura o heap em v[0..fim-1])'],
        [0,'afunda(i, tam):  filhos em 2i+1 e 2i+2'],[1,'maior ← o maior entre v[i] e seus filhos'],
        [1,'se maior ≠ i: troca(v[i], v[maior]); afunda(maior, tam)']]
    },
    binary: {
      kind: 'array', t1: 'Alvo', t2: 'Contagem', run: binary,
      code: [[0,'esq ← 0; dir ← n-1'],[0,'enquanto esq ≤ dir:   meio ← (esq + dir) / 2'],[1,'se v[meio] = alvo: retorna meio'],
        [1,'se v[meio] < alvo: esq ← meio + 1'],[1,'senão: dir ← meio - 1'],[0,'retorna -1   (não encontrou)']]
    },
    merge: {
      kind: 'array', t1: 'Trecho atual', t2: 'Operações', run: merge,
      code: [[0,'mergeSort(esq, dir):'],[1,'se esq ≥ dir: retorna (um elemento já está ordenado)'],[1,'meio ← (esq + dir) / 2'],
        [1,'mergeSort(esq, meio); mergeSort(meio+1, dir); merge(esq, meio, dir)'],[0,'merge(esq, meio, dir):  i ← esq; j ← meio+1'],
        [1,'enquanto i ≤ meio e j ≤ dir: copia o menor para aux (v[i] ≤ v[j] → esquerda)'],[1,'copia para aux o que sobrou de qualquer lado'],
        [1,'copia aux de volta para v[esq..dir]']]
    },
    quick: {
      kind: 'array', t1: 'Pivô', t2: 'Operações', run: quick,
      code: [[0,'quickSort(esq, dir):'],[1,'se esq < dir:'],[2,'p ← particiona(esq, dir)'],[2,'quickSort(esq, p-1); quickSort(p+1, dir)'],
        [0,'particiona(esq, dir):  pivô ← v[dir]; i ← esq-1'],[1,'para j de esq até dir-1:'],[2,'se v[j] ≤ pivô: i++; troca(v[i], v[j])'],
        [1,'troca(v[i+1], v[dir]); retorna i+1']]
    },
    counting: {
      kind: 'array', t1: 'Fase', t2: 'Tamanhos', run: counting,
      code: [[0,'cont[0..k] ← 0'],[0,'para cada x em v: cont[x]++'],[0,'para i de 1 até k: cont[i] += cont[i-1]'],
        [0,'para i de n-1 até 0 (de trás para frente):'],[1,'cont[v[i]]--; saida[cont[v[i]]] ← v[i]']]
    },
    radix: {
      kind: 'array', t1: 'Dígito da passada', t2: 'Passada', run: radix,
      code: [[0,'para cada dígito, do menos significativo ao mais:'],[1,'conta quantos elementos têm cada dígito d: cont[d]++'],
        [1,'cont[i] += cont[i-1] (somas acumuladas)'],[1,'para i de n-1 até 0 (de trás para frente):'],
        [2,'cont[d]--; saida[cont[d]] ← v[i]   (d = dígito de v[i])'],[1,'v ← saida']]
    },
    pilha: {
      kind: 'cells', h: 170, t1: 'Estado', t2: 'Capacidade', run: pilha,
      code: [[0,'push(x): se a pilha está cheia: lança exceção'],[1,'topo ← topo + 1'],[1,'elementos[topo] ← x'],
        [0,'pop(): se a pilha está vazia: lança exceção'],[1,'elemento ← elementos[topo]'],[1,'elementos[topo] ← null'],
        [1,'topo ← topo − 1; devolve elemento'],[0,'peek(): devolve elementos[topo] (sem remover)']]
    },
    fila: {
      kind: 'cells', h: 170, t1: 'Índices', t2: 'Tamanho', run: filaCircular,
      code: [[0,'addLast(x): se a fila não está cheia:'],[1,'size ← size + 1'],
        [0,'senão: head ← (head + 1) % capacidade   (sobrescreve o mais antigo)'],[0,'se head = −1: head ← 0'],
        [0,'tail ← (tail + 1) % capacidade'],[0,'fila[tail] ← x'],
        [0,'removeFirst(): se size = 0: lança exceção'],[1,'valor ← fila[head]'],
        [1,'se head = tail: head ← −1; tail ← −1   (ficou vazia)'],[1,'senão: head ← (head + 1) % capacidade; size ← size − 1']]
    },
    hash: {
      kind: 'hash', h: 292, t1: 'Última conta', t2: 'Custo até agora', run: hash,
      code: [[0,'put(k): b ← k % capacidade   (função de hash)'],[1,'lista ← tabela[b]'],
        [1,'para cada x na lista: se x = k, atualiza e para'],[1,'(nenhuma chave igual a k na lista)'],[1,'lista.adiciona(k)'],
        [0,'get(k): b ← k % capacidade; lista ← tabela[b]'],[1,'para cada x na lista:'],[2,'se x = k: devolve x'],[1,'devolve null'],
        [0,'remove(k): b ← k % capacidade; lista ← tabela[b]'],[1,'para cada x na lista: se x = k, tira da lista e devolve']]
    },
    avl: {
      kind: 'avl', h: 330, t1: 'Operação', t2: 'Árvore', run: avl,
      code: [[0,'insere(k): desce a partir da raiz'],[1,'ao achar posição livre: cria a folha k (altura 1)'],
        [1,'se k < no.chave: vai para a esquerda'],[1,'senão: vai para a direita'],
        [0,'subindo: altura(no) ← 1 + max(altura(esq), altura(dir))'],
        [1,'fb ← altura(esq) − altura(dir); se |fb| > 1: desbalanceou'],[1,'corrige com rotação simples ou dupla'],
        [0,'ao final, todo nó tem |fb| ≤ 1']]
    },
    rubronegra: {
      kind: 'rb', h: 330, t1: 'Operação', t2: 'Árvore', run: rubronegra,
      code: [[0,'insere(k): desce a partir da raiz, como na BST'],[1,'ao achar posição livre: cria a folha z, pintada de vermelho'],
        [0,'enquanto o pai de z é vermelho (dois vermelhos seguidos):'],
        [1,'caso 1, tio vermelho: pai e tio ficam pretos, avô fica vermelho; z ← avô'],
        [1,'caso 2, tio preto e z em triângulo: rotação em y (vira o caso 3)'],
        [1,'caso 3, tio preto e z em linha: rotação em x; y fica preto, x fica vermelho'],
        [0,'a raiz é sempre pintada de preto']]
    }
  };

  function mount(el) {
    const A = ALGOS[el.dataset.algo];
    if (!A) { el.textContent = 'Algoritmo não encontrado: ' + el.dataset.algo; return; }
    const steps = [...A.run()], g = A.graph;
    const isArr = A.kind === 'array';
    const vmax = isArr ? Math.max(...steps.flatMap(s => s.a).filter(x => x != null)) : 1;
    const H = isArr ? 216 + Math.max(...steps.map(s => (s.rows || []).length)) * 62 : (A.h || 300);
    let i = 0, timer = null;
    const NOMES = { dijkstra: 'Dijkstra', bfs: 'busca em largura', dfs: 'busca em profundidade', segtree: 'árvore de segmentos',
      lazy: 'propagação preguiçosa', lca: 'ancestral comum mais baixo', selection: 'selection sort', insertion: 'insertion sort',
      merge: 'merge sort', quick: 'quick sort', counting: 'counting sort', radix: 'radix sort', bubble: 'bubble sort',
      heap: 'heap sort', binary: 'busca binária', pilha: 'pilha em array', fila: 'fila circular',
      hash: 'tabela hash com encadeamento', avl: 'árvore AVL', rubronegra: 'árvore rubro-negra' };
    const nome = NOMES[el.dataset.algo] || el.dataset.algo;
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Visualização interativa: ' + nome);
    el.tabIndex = 0;
    el.innerHTML = `<div class="viz-top"><svg viewBox="0 0 560 ${H}" role="img" aria-label="Ilustração do passo atual de ${nome}. A explicação em texto está logo abaixo."></svg>
      <div class="viz-side"><div><b class="t1"></b><div class="pq"></div></div>
      <div><b class="t2"></b><div class="dd"></div></div></div></div>
      <div class="msg" role="status" aria-live="polite" aria-atomic="true"></div>
      <ol class="code" aria-label="Pseudocódigo">${A.code.map(([n, t]) => `<li style="padding-left:calc(2.4em + ${n * 18}px)">${t}</li>`).join('')}</ol>
      <div class="ctl"><button type="button" data-a="r" aria-label="Reiniciar" title="Reiniciar (Home)">⏮</button><button type="button" data-a="b" aria-label="Passo anterior" title="Passo anterior (←)">◀</button>
      <button type="button" data-a="p" aria-label="Executar" title="Executar (espaço)">▶</button><button type="button" data-a="f" aria-label="Próximo passo" title="Próximo passo (→)">▶|</button>
      <span class="cnt"></span><label>velocidade <input type="range" min="1" max="10" value="5"></label></div>
      <p class="hint">Dica: com a visualização em foco, use ← e → para navegar nos passos, espaço para executar ou pausar e Home para reiniciar.</p>`;
    const $ = s => el.querySelector(s), lis = el.querySelectorAll('.code li');
    const pos = g ? Object.fromEntries(g.nodes.map(n => [n.id, n])) : {};

    function draw() {
      const s = steps[i], D = { segtree: drawSeg, cells: drawCells, hash: drawHash, avl: drawAvl, rb: drawRb };
      (D[A.kind] || (isArr ? drawArr : drawGraph))(s); common(s);
    }
    const chips2 = l => (l && l.length ? l.map(p => `<span class="chip">${p}</span>`).join('') : '<i>–</i>');
    const side = s => { $('.t1').textContent = A.t1; $('.t2').textContent = A.t2; $('.pq').innerHTML = chips2(s.p1); $('.dd').innerHTML = chips2(s.p2); };
    /* vetor com células (pilha e fila circular): cells, ptr, hi/cur/cmp (destaques), dim (fora da fila), err */
    function drawCells(s) {
      const n = s.cells.length, slot = Math.min(86, 520 / n), y = 58, ch = 54; let h = '';
      if (s.err) h += `<text class="bp" style="fill:var(--hot)" x="280" y="30">exceção lançada</text>`;
      const pm = {};
      Object.entries(s.ptr || {}).forEach(([nm, k]) => { if (k != null && k >= 0 && k < n) (pm[k] = pm[k] || []).push(nm); });
      s.cells.forEach((v, k) => {
        const dim = s.dim && s.dim.has(k);
        const cls = ['cell', (s.hi && s.hi.has(k)) || (s.cmp && s.cmp.has(k)) ? 'hi' : '', s.cur && s.cur.has(k) ? 'cur' : '', dim ? 'dim' : ''].join(' ');
        h += `<rect class="${cls}" x="${20 + slot * k + 3}" y="${y}" width="${slot - 6}" height="${ch}" rx="6"/>`;
        if (v != null) h += `<text class="cl bv ${dim ? 'fade' : ''}" x="${20 + slot * (k + .5)}" y="${y + ch / 2 + 5}">${v}</text>`;
        h += `<text class="bi" x="${20 + slot * (k + .5)}" y="${y + ch + 16}">${k}</text>`;
        if (pm[k]) h += `<text class="bp" x="${20 + slot * (k + .5)}" y="${y + ch + 34}">${pm[k].join(',')}</text>`;
      });
      $('svg').innerHTML = h; side(s);
    }
    /* tabela hash com encadeamento: T (lista de listas), b (balde em foco), hot (chave comparada), ok (chave achada/inserida) */
    function drawHash(s) {
      let h = ''; const rh = 26;
      s.T.forEach((lista, b) => {
        const y = 12 + b * rh;
        h += `<rect class="cell ${s.b === b ? 'cur' : ''}" x="20" y="${y}" width="36" height="${rh - 6}" rx="4"/><text class="cl" x="38" y="${y + 14}">${b}</text>`;
        lista.forEach((k, j) => {
          const x = 84 + j * 78;
          h += `<line class="e" x1="${j ? x - 24 : 56}" y1="${y + 10}" x2="${x}" y2="${y + 10}"/>`;
          h += `<rect class="cell ${s.hot === k ? 'hi' : ''} ${s.ok === k ? 'ok' : ''}" x="${x}" y="${y}" width="54" height="${rh - 6}" rx="4"/><text class="cl" x="${x + 27}" y="${y + 14}">${k}</text>`;
        });
      });
      $('svg').innerHTML = h; side(s);
    }
    /* árvore AVL: tree ({k,h,l,r}), cur/hot/ok (conjuntos de chaves) */
    function drawAvl(s) {
      const ns = [], hh = n => (n ? n.h : 0);
      (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n.i = ns.length; n.d = d; ns.push(n); walk(n.r, d + 1); })(s.tree, 0);
      const sp = Math.min(56, 500 / Math.max(1, ns.length - 1)), X = n => 30 + n.i * sp, Y = n => 34 + n.d * 62; let h = '';
      if (!ns.length) h = `<text class="w" x="280" y="150">árvore vazia</text>`;
      ns.forEach(n => [n.l, n.r].forEach(c => { if (c) h += `<line class="e" x1="${X(n)}" y1="${Y(n)}" x2="${X(c)}" y2="${Y(c)}"/>`; }));
      ns.forEach(n => {
        const fb = hh(n.l) - hh(n.r);
        const c = ['n', s.ok && s.ok.has(n.k) ? 'vis' : '', s.cur && s.cur.has(n.k) ? 'cur' : '', s.hot && s.hot.has(n.k) ? 'tgt' : ''].join(' ');
        h += `<g class="${c}"><circle cx="${X(n)}" cy="${Y(n)}" r="18"/><text class="l" x="${X(n)}" y="${Y(n) + 5}">${n.k}</text>
          <text class="d ${Math.abs(fb) > 1 ? 'bad' : ''}" x="${X(n)}" y="${Y(n) + 33}">fb=${fb > 0 ? '+' : ''}${fb}</text></g>`;
      });
      $('svg').innerHTML = h; side(s);
    }
    /* árvore rubro-negra: tree ({k,c,l,r}, c = 'V' ou 'P'), hot/cur/ok (conjuntos de chaves, desenhados como anéis) */
    function drawRb(s) {
      const ns = [];
      (function walk(n, d) { if (!n) return; walk(n.l, d + 1); n.i = ns.length; n.d = d; ns.push(n); walk(n.r, d + 1); })(s.tree, 0);
      const sp = Math.min(56, 500 / Math.max(1, ns.length - 1)), X = n => 30 + n.i * sp, Y = n => 34 + n.d * 62; let h = '';
      if (!ns.length) h = `<text class="w" x="280" y="150">árvore vazia</text>`;
      ns.forEach(n => [n.l, n.r].forEach(c => { if (c) h += `<line class="e" x1="${X(n)}" y1="${Y(n)}" x2="${X(c)}" y2="${Y(c)}"/>`; }));
      ns.forEach(n => {
        const ring = s.hot && s.hot.has(n.k) ? 'tgt' : s.cur && s.cur.has(n.k) ? 'cur' : s.ok && s.ok.has(n.k) ? 'ok' : '';
        h += `<g class="n ${n.c === 'V' ? 'rbv' : 'rbp'}">${ring ? `<circle class="ring ${ring}" cx="${X(n)}" cy="${Y(n)}" r="24"/>` : ''}<circle cx="${X(n)}" cy="${Y(n)}" r="18"/>
          <text class="l" x="${X(n)}" y="${Y(n) + 5}">${n.k}</text><text class="d" x="${X(n)}" y="${Y(n) + 36}">${n.c}</text></g>`;
      });
      $('svg').innerHTML = h; side(s);
    }
    function drawArr(s) {
      const n = s.a.length, slot = Math.min(60, 520 / n), bw = slot * 0.7, base = 170, X = k => 20 + slot * (k + .5);
      const hh = v => 12 + (v / vmax) * 118, fade = s.fade || new Set(), rng = s.rng;
      let h = '';
      s.a.forEach((v, k) => {
        if (v == null) return;
        const cls = ['bar', s.sorted && s.sorted.has(k) ? 'ok' : '', s.cur && s.cur.has(k) ? 'cur' : '', s.cmp && s.cmp.has(k) ? 'cmp' : ''].join(' ');
        const dim = fade.has(k) || (rng && (k < rng[0] || k > rng[1]));
        h += `<g class="${dim ? 'fade' : ''}"><rect class="${cls}" x="${X(k) - bw / 2}" y="${base - hh(v)}" width="${bw}" height="${hh(v)}" rx="3"/><text class="bv" x="${X(k)}" y="${base - hh(v) - 5}">${v}</text></g>`;
      });
      if (s.float) {
        const f = s.float;
        h += `<g><rect class="bar cur" x="${X(f.idx) - bw / 2}" y="${base - hh(f.val) - 16}" width="${bw}" height="${hh(f.val)}" rx="3"/><text class="bv" x="${X(f.idx)}" y="${base - hh(f.val) - 21}">${f.val}</text></g>`;
      }
      if (s.mid != null) h += `<line class="sep" x1="${20 + slot * (s.mid + 1)}" x2="${20 + slot * (s.mid + 1)}" y1="12" y2="${base + 4}"/>`;
      const pm = {};
      Object.entries(s.ptr || {}).forEach(([nm, k]) => { if (k != null && k >= 0 && k < n) (pm[k] = pm[k] || []).push(nm); });
      for (let k = 0; k < n; k++) {
        h += `<text class="bi" x="${X(k)}" y="${base + 15}">${k}</text>`;
        if (pm[k]) h += `<text class="bp" x="${X(k)}" y="${base + 31}">${pm[k].join(',')}</text>`;
      }
      let y0 = base + 52;
      (s.rows || []).forEach(r => {
        const len = r.vals.length, w = len === n ? slot : Math.min(50, 520 / len);
        h += `<text class="rn" x="20" y="${y0}">${r.name}</text>`;
        r.vals.forEach((v, k) => {
          const x = 20 + w * k;
          h += `<rect class="cell ${r.hi && r.hi.has(k) ? 'hi' : ''}" x="${x + 2}" y="${y0 + 6}" width="${w - 4}" height="26" rx="4"/><text class="cl" x="${x + w / 2}" y="${y0 + 24}">${v == null ? '' : v}</text>`;
          if (r.ix) h += `<text class="bi" x="${x + w / 2}" y="${y0 + 45}">${k}</text>`;
        });
        y0 += 62;
      });
      $('svg').innerHTML = h;
      $('.t1').textContent = A.t1; $('.t2').textContent = A.t2;
      const chips = l => (l && l.length ? l.map(p => `<span class="chip">${p}</span>`).join('') : '<i>–</i>');
      $('.pq').innerHTML = chips(s.p1); $('.dd').innerHTML = chips(s.p2);
    }
    function drawSeg(s) {
      const X = i => 40 + ((s.L[i] + s.R[i]) / 2 + 0.5) * 60, Y = i => 36 + (31 - Math.clz32(i)) * 66;
      let h = '';
      for (let k = 2; k <= 15; k++) h += `<line class="e" x1="${X(k >> 1)}" y1="${Y(k >> 1)}" x2="${X(k)}" y2="${Y(k)}"/>`;
      for (let k = 1; k <= 15; k++) {
        const c = ['n', s.take.has(k) ? 'vis' : '', s.cur === k ? 'cur' : '', s.chg.has(k) ? 'tgt' : ''].join(' ');
        h += `<g class="${c}"><circle cx="${X(k)}" cy="${Y(k)}" r="20"/><text class="l" x="${X(k)}" y="${Y(k) + 5}">${s.sum[k] == null ? '?' : s.sum[k]}</text>
          <text class="d" x="${X(k)}" y="${Y(k) + 34}">[${s.L[k]},${s.R[k]}]</text>
          ${s.lz[k] ? `<text class="w" style="fill:var(--hot);font-weight:700" x="${X(k) + 24}" y="${Y(k) - 12}">+${s.lz[k]}</text>` : ''}</g>`;
      }
      $('svg').innerHTML = h;
      $('.t1').textContent = 'Operação'; $('.pq').innerHTML = `<span class="chip">${s.op}</span>`;
      $('.t2').textContent = 'Resultado'; $('.dd').innerHTML = `<span class="chip">${s.res}</span>`;
    }
    function drawGraph(s) {
      let h = ''; $('.t1').textContent = A.t1; $('.t2').textContent = A.t2;
      g.edges.forEach(([a, b, w]) => {
        const act = (s.u === a && s.v === b) || (s.u === b && s.v === a);
        const tree = s.prev[a] === b || s.prev[b] === a;
        h += `<line class="e ${act ? 'act' : tree ? 'tree' : ''}" x1="${pos[a].x}" y1="${pos[a].y}" x2="${pos[b].x}" y2="${pos[b].y}"/>
          <text class="w" x="${(pos[a].x + pos[b].x) / 2}" y="${(pos[a].y + pos[b].y) / 2 - 6}">${A.nw ? '' : w}</text>`;
      });
      g.nodes.forEach(n => {
        const c = ['n', s.vis.has(n.id) ? 'vis' : '', s.u === n.id ? 'cur' : '', s.v === n.id ? 'tgt' : ''].join(' ');
        h += `<g class="${c}"><circle cx="${n.x}" cy="${n.y}" r="22"/><text class="l" x="${n.x}" y="${n.y + 5}">${n.id}</text>
          <text class="d" x="${n.x}" y="${n.y + 38}">${fmt(s.dist[n.id])}</text></g>`;
      });
      $('svg').innerHTML = h;
      $('.pq').innerHTML = s.pq.length ? s.pq.map((p, k) => `<span class="chip ${k || A.nomin ? '' : 'min'}">${p}</span>`).join('') : '<i>vazia</i>';
      $('.dd').innerHTML = g.nodes.map(n => `<span class="chip">${n.id}: ${fmt(s.dist[n.id])}</span>`).join('');
    }
    function common(s) {
      $('.msg').textContent = s.msg;
      lis.forEach((li, k) => li.classList.toggle('on', k === s.line));
      $('.cnt').textContent = `passo ${i + 1}/${steps.length}`;
    }
    const btnP = el.querySelector('[data-a=p]'), msgEl = $('.msg');
    const setPlayUI = on => {
      btnP.textContent = on ? '⏸' : '▶';
      btnP.setAttribute('aria-label', on ? 'Pausar' : 'Executar');
      btnP.title = on ? 'Pausar (espaço)' : 'Executar (espaço)';
      msgEl.setAttribute('aria-live', on ? 'off' : 'polite');
    };
    const stop = () => { clearInterval(timer); timer = null; setPlayUI(false); };
    const go = d => { i = Math.max(0, Math.min(steps.length - 1, i + d)); draw(); };
    function play() {
      if (timer) return stop();
      if (i >= steps.length - 1) i = 0;
      setPlayUI(true);
      const ms = 1100 - $('input').value * 100;
      timer = setInterval(() => { if (i >= steps.length - 1) return stop(); go(1); }, ms);
    }
    el.addEventListener('click', e => {
      const b = e.target.closest && e.target.closest('button[data-a]');
      const a = b && b.dataset.a; if (!a) return;
      if (a === 'p') play(); else { stop(); if (a === 'r') { i = 0; draw(); } else go(a === 'f' ? 1 : -1); }
    });
    el.addEventListener('keydown', e => {
      if (e.target !== el || e.altKey || e.ctrlKey || e.metaKey) return;
      const k = e.key;
      if (k === 'ArrowRight') { stop(); go(1); }
      else if (k === 'ArrowLeft') { stop(); go(-1); }
      else if (k === 'Home') { stop(); i = 0; draw(); }
      else if (k === 'End') { stop(); i = steps.length - 1; draw(); }
      else if (k === ' ' || k === 'Spacebar') play();
      else return;
      e.preventDefault();
    });
    $('input').addEventListener('input', () => { if (timer) { stop(); play(); } });
    draw();
  }
  const init = () => document.querySelectorAll('.viz[data-algo]').forEach(el => {
    try { mount(el); } catch (e) { el.textContent = 'Erro na visualização: ' + e.message; }
  });
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
