/* Service worker do Big-O-Library (gerado pelo Hugo, ver hugo.yaml).
   Estratégia: páginas "rede primeiro" (sempre a versão nova, e a última visitada funciona offline);
   arquivos do site "do cache, atualizando em segundo plano". Só atende o próprio site. */
const BASE = {{ "" | relURL | jsonify }};
const CACHE = 'bol-{{ now.Unix }}';
const MAX_ITENS = 250;
const BASICO = [BASE, BASE + 'docs/', BASE + 'manifest.webmanifest', BASE + 'favicon.svg'];
const OFFLINE = '<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sem conexão</title>' +
  '<body style="font-family:system-ui,sans-serif;max-width:32rem;margin:15vh auto;padding:0 1rem;line-height:1.5"><h1>Sem conexão</h1>' +
  '<p>Esta página ainda não foi aberta neste aparelho, então não está guardada para uso offline. Volte quando tiver internet.</p>' +
  '<p><a href="' + BASE + '">Ir para o início</a></p></body></html>';

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASICO)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bol-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function guardar(req, res) {
  if (!res || !res.ok || res.type === 'opaque') return;
  const c = await caches.open(CACHE);
  await c.put(req, res.clone());
  const ks = await c.keys();
  if (ks.length > MAX_ITENS) await Promise.all(ks.slice(0, ks.length - MAX_ITENS).map(k => c.delete(k)));
}

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin || !url.pathname.startsWith(BASE)) return;
  if (url.pathname === BASE + 'sw.js') return;

  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req).then(res => { e.waitUntil(guardar(req, res.clone())); return res; })
        .catch(async () => (await caches.match(req)) || new Response(OFFLINE, { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }))
    );
    return;
  }

  e.respondWith(
    caches.match(req).then(emCache => {
      const rede = fetch(req).then(res => { e.waitUntil(guardar(req, res.clone())); return res; });
      return emCache || rede;
    }).catch(() => Response.error())
  );
});
