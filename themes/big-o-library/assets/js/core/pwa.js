/* Registra o service worker (só no site publicado): deixa o site instalável e as páginas já visitadas abrem offline. */
{{ if hugo.IsProduction -}}
if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register({{ "sw.js" | relURL | jsonify }}, { scope: {{ "" | relURL | jsonify }} }).catch(function () {});
  });
}
{{- end }}
