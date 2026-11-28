(function () {
  var CTA = /^contribui/;
  var roots = document.querySelectorAll('[data-bo-fold]');
  var SEM_ROLAGEM = function () { document.documentElement.setAttribute('data-bo-rolagem', 'ok'); };
  if (!roots.length) { SEM_ROLAGEM(); return; }
  var all = [];

  roots.forEach(function (root) {
    /* O Hugo já entrega o HTML dobrado (layouts/_partials/bo-fold.html): só adotamos as seções.
       O código abaixo é o plano B, para HTML sem <details>. */
    var prontas = root.querySelectorAll(':scope > details.bo-sec');
    if (prontas.length) {
      Array.prototype.forEach.call(prontas, function (d) { all.push(d); });
      return;
    }
    var body = null;
    Array.prototype.slice.call(root.children).forEach(function (el) {
      if (el.tagName === 'H2') {
        var d = document.createElement('details');
        d.className = 'bo-sec' + (CTA.test(el.id) ? ' bo-sec-cta' : '');
        if (all.length === 0) d.open = true;

        var s = document.createElement('summary');
        var cmd = document.createElement('span');
        cmd.className = 'bo-cmd';
        cmd.setAttribute('aria-hidden', 'true');
        cmd.textContent = '$ cat ' + (el.id || el.textContent).trim().toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '') + '.md';

        el.querySelectorAll('a.subheading-anchor').forEach(function (a) { a.remove(); });

        root.insertBefore(d, el);
        s.appendChild(cmd);
        s.appendChild(el);
        d.appendChild(s);
        body = document.createElement('div');
        body.className = 'bo-sec-body';
        d.appendChild(body);
        all.push(d);
      } else if (body) {
        body.appendChild(el);
      }
    });
  });
  if (!all.length) { SEM_ROLAGEM(); return; }

  function reveal() {
    if (!location.hash) return;
    var t;
    try { t = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) { return; }
    var d = t && t.closest('details.bo-sec');
    if (d && !d.open) { d.open = true; t.scrollIntoView(); }
  }
  reveal();
  window.addEventListener('hashchange', reveal);

  var was = [];
  window.addEventListener('beforeprint', function () {
    was = all.map(function (d) { return d.open; });
    all.forEach(function (d) { d.open = true; });
  });
  window.addEventListener('afterprint', function () {
    all.forEach(function (d, i) { d.open = was[i]; });
  });

  /* Marca como rolável (tabindex + aria) só o que de fato transborda.
     O CSS usa content-visibility:auto: o que está fora da tela tem tamanho de reserva, não o real, então
     só dá para medir o que já foi renderizado. O resto espera num IntersectionObserver e é medido quando
     chega perto da tela. As leituras de cada lote vêm antes das escritas (um layout só) e os lotes rodam
     em tempo ocioso, para não travar o celular. */
  var TEM_CV = typeof Element.prototype.checkVisibility === 'function';
  function renderizado(el) {
    if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false; /* seção fechada */
    return TEM_CV ? el.checkVisibility({ contentVisibilityAuto: true }) : false;
  }
  function transborda(el) { return el.scrollWidth > el.clientWidth + 1; }
  function remover(el) {
    el.removeAttribute('data-bo-rola');
    el.removeAttribute('tabindex');
    el.removeAttribute('role');
    el.removeAttribute('aria-label');
  }
  function aplicar(el) {
    el.setAttribute('data-bo-rola', '');
    el.tabIndex = 0;
    if (el.tagName === 'TABLE') {
      el.setAttribute('aria-label', el.getAttribute('aria-label') || 'Tabela, role na horizontal para ver tudo');
    } else {
      el.setAttribute('role', 'group');
      el.setAttribute('aria-label', 'Equação, role na horizontal para ver tudo');
    }
  }
  var visto = typeof WeakSet === 'function' ? new WeakSet() : null;
  var fila = [], agendado = false, LOTE = 40;
  var ocioso = window.requestIdleCallback || function (f) { return setTimeout(f, 50); };
  var espera = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      espera.unobserve(e.target);
      if (visto) visto.delete(e.target);
      requestAnimationFrame(function () { enfileirar([e.target]); });
    });
  }, { rootMargin: '0px' }) : null;
  function pronto() { document.documentElement.setAttribute('data-bo-rolagem', 'ok'); }
  function processar() {
    agendado = false;
    var lote = fila.splice(0, LOTE);
    var medidas = lote.map(function (el) {
      if (!renderizado(el)) return null;
      return transborda(el);
    });
    lote.forEach(function (el, i) {
      if (medidas[i] === true) aplicar(el);
      else if (medidas[i] === false && el.hasAttribute('data-bo-rola')) remover(el);
      else if (medidas[i] === null) { if (visto) visto.delete(el); if (espera) espera.observe(el); }
    });
    if (fila.length) { agendado = true; ocioso(processar); } else pronto();
  }
  function enfileirar(itens) {
    for (var i = 0; i < itens.length; i++) {
      var el = itens[i];
      if (visto) { if (visto.has(el)) continue; visto.add(el); }
      fila.push(el);
    }
    if (fila.length) document.documentElement.removeAttribute('data-bo-rolagem');
    if (fila.length && !agendado) { agendado = true; ocioso(processar); }
  }
  function marcarRolagem(root) { enfileirar(root.querySelectorAll('table, .katex-display')); }
  function remedir() {
    if (visto) visto = new WeakSet();
    marcarRolagem(document.querySelector('.content') || document.body);
    if (!fila.length) pronto();
  }
  all.forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) marcarRolagem(d); });
  });
  window.addEventListener('load', function () {
    remedir();
    /* As fontes do KaTeX chegam depois do load e alargam tabelas e equações: medir de novo. */
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remedir);
  });
  var tRedim;
  window.addEventListener('resize', function () { clearTimeout(tRedim); tRedim = setTimeout(remedir, 200); });
})();
