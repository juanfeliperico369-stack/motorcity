#!/usr/bin/env node
/* MOTOR CITY · el código fuente completo en un HTML que se lee (pedido del repositorio Todo, 17-dic-2026: «un HTML que presente el código fuente completo»)
   node herramientas/codigo-html.mjs   →  dist/MOTOR-CITY-CODIGO.html
   Reúne, tal cual y sin minificar, el código propio del proyecto:
     - el motor Motor City 5 (js/, sin js/vendor: three.js es de terceros, MIT, y va aparte con su licencia);
     - Motor City 6 (motor-v6/src/);
     - la demo de Turno Cero (juegos/getaway/*.js);
     - las herramientas (herramientas/*.mjs).
   Es un documento para leer: no se ejecuta nada de lo que muestra. Funciona sin internet, en el celular y en el computador.
   El juego que se juega es otro archivo: dist/juegos/getaway.html. */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const V = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8')).version;
const arbol = (d, filtro) => { const b = path.join(RAIZ, d); if (!fs.existsSync(b)) return []; return fs.readdirSync(b, { withFileTypes: true }).flatMap(e => { const q = d + '/' + e.name; return e.isDirectory() ? (e.name === 'vendor' || e.name === 'node_modules' ? [] : arbol(q, filtro)) : filtro(e.name) ? [q] : []; }).sort(); };
const GRUPOS = [
  ['Motor City 5 · el motor (js/)', arbol('js', n => n.endsWith('.js'))],
  ['Motor City 6 · el 3D (motor-v6/src/)', arbol('motor-v6/src', n => /\.(js|mjs|glsl)$/.test(n))],
  ['Turno Cero · la demo (juegos/getaway/)', arbol('juegos/getaway', n => n.endsWith('.js')).filter(f => f.split('/').length === 3)],
  ['Herramientas (herramientas/)', arbol('herramientas', n => n.endsWith('.mjs')).filter(f => f.split('/').length === 2)]
];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const id = f => 'f-' + f.replace(/[^\w]+/g, '-');
let total = 0, lineas = 0; const indice = [], cuerpo = [];
for (const [titulo, archivos] of GRUPOS) {
  indice.push(`<h2>${esc(titulo)} · ${archivos.length} archivos</h2><ul>`);
  for (const f of archivos) {
    const t = fs.readFileSync(path.join(RAIZ, f), 'utf8'), n = t.split('\n').length, h = crypto.createHash('sha256').update(t).digest('hex').slice(0, 16);
    total += Buffer.byteLength(t); lineas += n;
    indice.push(`<li><a href="#${id(f)}">${esc(f)}</a> <small>${n} líneas</small></li>`);
    cuerpo.push(`<section id="${id(f)}"><h3>${esc(f)}</h3><p class="m">${n} líneas · sha256 ${h}… · <a href="#arriba">↑ índice</a></p><pre>${esc(t)}</pre></section>`);
  }
  indice.push('</ul>');
}
const html = `<!doctype html><html lang="es-CO"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Motor City ${V} · código fuente</title>
<style>:root{--f:#fbfaf7;--t:#1d1c1a;--s:#6b675f;--b:#e4e0d8;--a:#0b6b5c;--p:#f2efe8}@media (prefers-color-scheme:dark){:root{--f:#151514;--t:#e9e6df;--s:#a29d93;--b:#2c2b28;--a:#5cc6b2;--p:#1d1c1a}}
body{margin:0;background:var(--f);color:var(--t);font:16px/1.5 system-ui,sans-serif}main{max-width:1100px;margin:0 auto;padding:16px}a{color:var(--a)}
h1{font-size:1.6rem;margin:.4em 0}h2{font-size:1.15rem;margin:1.4em 0 .3em}h3{font-size:1rem;margin:2em 0 .2em;font-family:ui-monospace,monospace;overflow-wrap:anywhere}
ul{columns:2 22rem;padding-left:1.1em}small,.m{color:var(--s);font-size:.85rem}.m{margin:0 0 .4em}
pre{background:var(--p);border:1px solid var(--b);border-radius:6px;padding:10px;overflow:auto;font:12.5px/1.45 ui-monospace,Menlo,Consolas,monospace;tab-size:2;max-height:80vh}</style></head>
<body><main id="arriba"><h1>Motor City ${V} · el código fuente completo</h1>
<p>Este documento <b>solo muestra</b> el código propio del proyecto, sin minificar, para leerlo o revisarlo. No ejecuta nada. El juego se juega en <code>dist/juegos/getaway.html</code>.</p>
<p class="m">${GRUPOS.reduce((a, g) => a + g[1].length, 0)} archivos · ${lineas.toLocaleString('es-CO')} líneas · ${(total / 1048576).toFixed(2)} MB. No incluye <code>js/vendor/</code> (three.js 0.170, de terceros, MIT; su licencia está en <code>js/vendor/LICENSE-three.txt</code>), los datos de los mapas ni el arte. Autor y derechos: <code>AVISO-LEGAL.md</code> y <code>docs/propiedad-intelectual/</code>.</p>
${indice.join('\n')}
${cuerpo.join('\n')}
</main></body></html>`;
fs.mkdirSync(path.join(RAIZ, 'dist'), { recursive: true });
fs.writeFileSync(path.join(RAIZ, 'dist', 'MOTOR-CITY-CODIGO.html'), html);
console.log(`✓ dist/MOTOR-CITY-CODIGO.html · ${GRUPOS.reduce((a, g) => a + g[1].length, 0)} archivos · ${lineas} líneas · ${(Buffer.byteLength(html) / 1048576).toFixed(2)} MB`);
