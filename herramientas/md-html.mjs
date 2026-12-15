/* Motor City · de markdown a una sola página HTML, sin librerías ni internet (la usa herramientas/documento.mjs).
   Es la misma de Run-City/herramientas/biblia.mjs: títulos, párrafos, listas anidadas, citas, tablas, código (el largo, plegado),
   enlaces, negrita y cursiva; con índice, tema claro y oscuro y lectura cómoda a 412 px. */
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enLinea = s => { const cod = []; s = s.replace(/(`+)([^`]|[^`][\s\S]*?[^`])\1(?!`)/g, (_, __, c) => { cod.push(c.trim()); return '\u0000' + (cod.length - 1) + '\u0000'; });
  s = esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*([^*\s][^*]*?)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(((?:https?:\/\/|#|\.{0,2}\/)[^)\s]*)\)/g, '<a href="$2">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, '$1<a href="$2">$2</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => '<code>' + esc(cod[+i]) + '</code>'); };
const ids = new Map(), indice = [];
const idDe = t => { let b = t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'seccion';
  const n = ids.get(b) || 0; ids.set(b, n + 1); return n ? b + '-' + n : b; };
const celdas = l => l.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
function html(texto) {
  const L = texto.split('\n'), out = []; let i = 0;
  const lista = (ind) => { const tipo = /^\s*\d+\.\s/.test(L[i]) ? 'ol' : 'ul'; out.push('<' + tipo + '>');
    while (i < L.length) { const m = L[i].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/); if (!m || m[1].length < ind) break;
      if (m[1].length > ind) { lista(m[1].length); continue; }
      let item = m[3]; i++;
      while (i < L.length && L[i].trim() && !/^\s*([-*+]|\d+\.)\s/.test(L[i]) && /^\s{2,}/.test(L[i])) item += ' ' + L[i++].trim();
      out.push('<li>' + enLinea(item));
      if (i < L.length) { const n = L[i].match(/^(\s*)([-*+]|\d+\.)\s/); if (n && n[1].length > ind) lista(n[1].length); }
      out.push('</li>'); }
    out.push('</' + tipo + '>'); };
  while (i < L.length) { const l = L[i];
    const v = l.match(/^\s*(`{3,}|~{3,})\s*([\w-]*)/);
    if (v) { const cierre = v[1]; const bloque = []; i++; while (i < L.length && !L[i].trim().startsWith(cierre)) bloque.push(L[i++]); i++;
      const c = '<pre><code>' + esc(bloque.join('\n')) + '</code></pre>';
      out.push(bloque.length > 40 ? '<details><summary>Código (' + bloque.length + ' líneas)</summary>' + c + '</details>' : c); continue; }
    if (/^<!--.*-->\s*$/.test(l)) { i++; continue; }
    const h = l.match(/^(#{1,6})\s+(.*)$/);
    if (h) { const n = h[1].length, t = enLinea(h[2]), id = idDe(h[2]); if (n <= 2) indice.push([n, id, t]); out.push(`<h${n} id="${id}">${t}</h${n}>`); i++; continue; }
    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
    if (/^\s*\|/.test(l) && i + 1 < L.length && /^\s*\|?\s*:?-{2,}/.test(L[i + 1])) { const cab = celdas(l); i += 2; const filas = [];
      while (i < L.length && /^\s*\|/.test(L[i])) filas.push(celdas(L[i++]));
      out.push('<div class="tabla"><table><thead><tr>' + cab.map(c => '<th>' + enLinea(c) + '</th>').join('') + '</tr></thead><tbody>' + filas.map(f => '<tr>' + f.map(c => '<td>' + enLinea(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>'); continue; }
    if (/^\s*>/.test(l)) { const b = []; while (i < L.length && /^\s*>/.test(L[i])) b.push(L[i++].replace(/^\s*>\s?/, '')); out.push('<blockquote>' + html(b.join('\n')) + '</blockquote>'); continue; }
    if (/^\s*([-*+]|\d+\.)\s+/.test(l)) { lista(l.match(/^\s*/)[0].length); continue; }
    if (!l.trim()) { i++; continue; }
    const p = [l.trim()]; i++;
    while (i < L.length && L[i].trim() && !/^\s*(#{1,6}\s|>|\||([-*+]|\d+\.)\s|`{3,}|~{3,}|(-{3,}|\*{3,})\s*$)/.test(L[i])) p.push(L[i++].trim());
    out.push('<p>' + enLinea(p.join(' ')) + '</p>'); }
  return out.join('\n'); }

export function mdAHtml(md, { titulo, subtitulo }) {
  ids.clear(); indice.length = 0;
  const cuerpo = html(md);
  const toc = indice.map(([n, id, t]) => `<li class="n${n}"><a href="#${id}">${t}</a></li>`).join('');
  return `<!doctype html>
<html lang="es-CO">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:">
<title>${esc(titulo)}</title>
<style>
:root{--fondo:#fbf8f3;--texto:#22201c;--suave:#6b655c;--linea:#e2dbcf;--acento:#2e9d55;--ladrillo:#b4552d;--codigo:#f1ece3}
@media (prefers-color-scheme:dark){:root{--fondo:#16181a;--texto:#ece7de;--suave:#a39d93;--linea:#33363a;--acento:#5cc983;--ladrillo:#e08a5f;--codigo:#202326}}
*{box-sizing:border-box}html{-webkit-text-size-adjust:100%;overflow-x:hidden}
body{margin:0;background:var(--fondo);color:var(--texto);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
.envoltura{max-width:980px;margin:0 auto;padding:24px 16px 80px}
header{border-bottom:3px solid var(--ladrillo);margin-bottom:24px;padding-bottom:12px}
header h1{margin:0;font-size:1.9rem}header p{margin:.3rem 0 0;color:var(--suave)}
nav{background:var(--codigo);border:1px solid var(--linea);border-radius:10px;padding:8px 16px;margin:0 0 28px}
nav summary{cursor:pointer;font-weight:700;padding:6px 0;min-height:44px;display:flex;align-items:center}
nav ul{list-style:none;padding:0;margin:0 0 8px;columns:2 18rem}nav li{break-inside:avoid;padding:2px 0}nav li.n2{padding-left:1rem;font-size:.93rem}
a{color:var(--acento);overflow-wrap:anywhere}h1,h2,h3,h4{line-height:1.25;scroll-margin-top:12px}h1{border-top:1px solid var(--linea);padding-top:24px;margin-top:40px}
h2{margin-top:2rem}code{background:var(--codigo);border-radius:4px;padding:.1em .3em;font-size:.88em;overflow-wrap:anywhere}
pre{background:var(--codigo);border:1px solid var(--linea);border-radius:8px;padding:12px;overflow:auto;font-size:.82rem;line-height:1.45}pre code{background:none;padding:0;overflow-wrap:normal}
details{margin:12px 0}details>summary{cursor:pointer;color:var(--suave);min-height:44px;display:flex;align-items:center}
blockquote{margin:16px 0;padding:4px 16px;border-left:4px solid var(--acento);background:var(--codigo);border-radius:0 8px 8px 0}
.tabla{overflow-x:auto;margin:16px 0}table{border-collapse:collapse;min-width:100%;font-size:.93rem}
th,td{border:1px solid var(--linea);padding:6px 9px;text-align:left;vertical-align:top}th{background:var(--codigo)}
hr{border:0;border-top:1px solid var(--linea);margin:32px 0}
</style>
</head>
<body>
<div class="envoltura">
<header><h1>${esc(titulo)}</h1><p>${esc(subtitulo)}</p></header>
<nav><details open><summary>Índice</summary><ul>${toc}</ul></details></nav>
<main>
${cuerpo}
</main>
</div>
</body>
</html>
`;
}
