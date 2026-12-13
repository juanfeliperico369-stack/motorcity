#!/usr/bin/env node
/* =====================================================================
   MOTOR CITY · el historial de la obra (6-dic-2026, pedido del autor: «ve documentando todos los trabajos desde las
   anteriores versiones de EnCicla y El Metro hasta los nuevos videojuegos y el motor, en un historial de lo que se ha
   hecho, para así determinar mis derechos y lo que se puede dar a los derechos de autor de Colombia»).

   Arma docs/propiedad-intelectual/06-ANEXO-CRONOLOGIA.md con lo que dicen git y GitHub, sin escribir nada a mano:
     - de cada repositorio: el primer commit, los commits y las uniones de main, y quién los firmó (por clase, sin nombres);
     - cada versión de cada obra: su fecha, su commit y lo que trajo (el mensaje del commit que la abrió);
     - cada release publicada: su fecha, su APK y la huella SHA-256 que da GitHub (la misma de `sha256sum`).
   La explicación (qué es tuyo, qué se registra y cómo) está en el documento 5, que se escribe a mano.

   Uso, desde motorcity/ con los cinco repositorios uno al lado del otro (como en las sesiones del proyecto):
     node motor.mjs historial                    arma el anexo (pide las releases con `gh api`, si está)
     node motor.mjs historial --sin-releases     solo con git, sin internet
     node motor.mjs historial --repos DIR        la carpeta que tiene los cinco repositorios (por defecto, la de motorcity)
     node motor.mjs historial --salida ARCHIVO   otro archivo de salida (por defecto, el anexo 6)

   Reglas:
     - Nunca escribe nombres de personas ni correos: el repositorio es público. Los commits se cuentan por clase
       («con tu cuenta», Claude, ChatGPT o Codex, Gemini o Antigravity).
     - Lee todas las ramas (--all) para hallar el primer commit y la primera vez que aparece cada versión: así entran
       las versiones que se hicieron en una rama antes de unirse.
   ===================================================================== */
import { spawnSync } from 'node:child_process';
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';

const MOTOR = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const args = process.argv.slice(2);
const opcion = (n, d) => { const i = args.indexOf(n); return i < 0 ? d : args[i + 1]; };
const REPOS = path.resolve(opcion('--repos', path.dirname(MOTOR)));
const SALIDA = path.resolve(opcion('--salida', path.join(MOTOR, 'docs', 'propiedad-intelectual', '06-ANEXO-CRONOLOGIA.md')));
const conReleases = !args.includes('--sin-releases');
const DUENO = 'juanfeliperico369-stack';

/* Cada repositorio, su obra y cómo se reconoce en el mensaje de un commit la versión que abre.
   Los patrones van anclados al comienzo del mensaje para no confundir, por ejemplo, «EnCicla 2.1.0: … con Motor City 4.5»
   con una versión del motor. */
const OBRAS = [
  { repo: 'BicicletasUno', obra: 'Juega EnCicla', patrones: [/^(?:Juega EnCicla |EnCicla )?v?(\d+\.\d+(?:\.\d+)?)\b/] },
  { repo: 'MetroZero', obra: 'El Metro', patrones: [/^(?:El Metro )?v?(\d+\.\d+(?:\.\d+)?)\b/] },
  { repo: 'RunRunZero', obra: 'Run Scooter', patrones: [/^(?:Run Scooter )?v?(\d+\.\d+(?:\.\d+)?)\b/], inicial: { version: '1.0.0', patron: /^Run Scooter: motor 3D/ } },
  { repo: 'motorcity', obra: 'Motor City (con Motor City 6 en motor-v6/ y Turno Cero en juegos/getaway/)', patrones: [/^(?:Motor City )?(\d+\.\d+(?:\.\d+)?)\b/, /^Unir .* en Motor City (\d+\.\d+(?:\.\d+)?)\b/] },
  { repo: 'Run-City', obra: 'Run City', patrones: [/(?:^|: |el #\d+: )Run City (\d+\.\d+(?:\.\d+)?)\b/, /^Run City (\d+\.\d+(?:\.\d+)?)\b/, /^(\d+\.\d+\.\d+) «/],
    /* 13-dic: la 0.32.0 se abrió en un commit que no la nombra; su primera aparición sale de VERSION.json en main. */
    archivoVersion: 'VERSION.json' },
];

const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`git ${a.join(' ')}: ${r.stderr}`); return r.stdout; };
const existe = (dir, ref) => spawnSync('git', ['-C', dir, 'rev-parse', '--verify', '--quiet', ref], { encoding: 'utf8' }).status === 0;
const corto = (s, n = 150) => { s = s.replace(/\|/g, '/').trim(); return s.length > n ? s.slice(0, n - 1).trimEnd() + '…' : s; };
const normal = v => v.split('.').length === 2 ? v + '.0' : v;
const comparar = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i] - y[i]; return 0; };

/* La clase de quien firmó el commit, sin guardar su nombre. */
function clase(nombre) {
  if (/^claude$/i.test(nombre)) return 'Claude';
  if (/openai|gpt|codex|chatgpt/i.test(nombre)) return 'ChatGPT o Codex';
  if (/gemini|antigravity|google/i.test(nombre)) return 'Gemini o Antigravity';
  if (/\[bot\]$|github-actions/i.test(nombre)) return 'robot de GitHub';
  return 'con tu cuenta';
}

function leerRepo(o) {
  const dir = path.join(REPOS, o.repo);
  if (!fs.existsSync(path.join(dir, '.git'))) return { ...o, falta: true };
  const ref = ['origin/main', 'main', 'HEAD'].find(r => existe(dir, r));
  const lineas = t => t.split('\n').filter(Boolean);
  const todos = lineas(git(dir, 'log', '--all', '--reverse', '--date=iso-strict', '--format=%H\t%ad\t%an\t%s'))
    .map(l => { const [h, fecha, autor, ...s] = l.split('\t'); return { h, fecha, autor, s: s.join('\t') }; });
  const enMain = lineas(git(dir, 'log', ref, '--format=%H\t%an\t%P'));
  const clases = {};
  for (const l of enMain) { const [, autor, padres] = l.split('\t'); if (padres.split(' ').length > 1) continue; const c = clase(autor); clases[c] = (clases[c] || 0) + 1; }
  /* Las uniones que entraron a main (la primera línea de padres): las de los PR. Se cuenta cuántas hizo tu cuenta. */
  const alMain = lineas(git(dir, 'log', ref, '--first-parent', '--merges', '--format=%an'));
  const uniones = alMain.length, unionesTuyas = alMain.filter(a => clase(a) === 'con tu cuenta').length;
  /* La primera aparición de cada versión, en cualquier rama; los «en curso» no abren versión. */
  const versiones = new Map();
  for (const c of todos) {
    if (/en curso/i.test(c.s) || /^Merge /.test(c.s) || /^Publicar /.test(c.s)) continue;
    let v = null;
    if (o.inicial && o.inicial.patron.test(c.s)) v = o.inicial.version;
    for (const p of o.patrones) { if (v) break; const m = c.s.match(p); if (m) v = m[1]; }
    if (v) v = normal(v);
    if (v && !versiones.has(v)) versiones.set(v, { version: v, fecha: c.fecha.slice(0, 10), h: c.h.slice(0, 7), que: c.s });
  }
  /* Las versiones que ningún mensaje nombra, pero que sí cambiaron el archivo de versión de main (13-dic, la 0.32.0 de
     Run City): su fecha y su mensaje son los del primer commit de main en que el archivo las trae. */
  if (o.archivoVersion) {
    for (const h of lineas(git(dir, 'log', ref, '--reverse', '--format=%H', '--', o.archivoVersion))) {
      let v = null; try { v = JSON.parse(git(dir, 'show', `${h}:${o.archivoVersion}`)).version; } catch { continue; }
      if (typeof v !== 'string' || !/^\d+\.\d+(?:\.\d+)?$/.test(v)) continue;
      v = normal(v); if (versiones.has(v)) continue;
      const [fecha, ...s] = git(dir, 'log', '-1', '--date=iso-strict', '--format=%ad\t%s', h).trim().split('\t');
      versiones.set(v, { version: v, fecha: fecha.slice(0, 10), h: h.slice(0, 7), que: `(${o.archivoVersion}) ${s.join('\t')}` });
    }
  }
  const tags = lineas(git(dir, 'for-each-ref', '--sort=creatordate', '--format=%(refname:short)\t%(creatordate:short)', 'refs/tags'))
    .map(l => { const [t, f] = l.split('\t'); return { t, f }; });
  /* Las versiones que solo están en una etiqueta (por ejemplo, la 4.5.0 del motor, publicada como release sin un commit que
     la nombre): su fecha y su mensaje son los del commit de la etiqueta. */
  for (const { t } of tags) {
    const m = t.match(/^v?(\d+\.\d+\.\d+)(?:-[0-9a-f]{7,})?$/); if (!m || versiones.has(m[1])) continue;
    const [h, fecha, ...s] = git(dir, 'log', '-1', '--date=iso-strict', '--format=%H\t%ad\t%s', t).trim().split('\t');
    versiones.set(m[1], { version: m[1], fecha: fecha.slice(0, 10), h: h.slice(0, 7), que: `(etiqueta ${t}) ${s.join('\t')}` });
  }
  const ultimo = lineas(git(dir, 'log', ref, '-1', '--date=iso-strict', '--format=%H\t%ad'))[0].split('\t');
  return {
    ...o, ref, primero: todos[0], commits: enMain.length, uniones, unionesTuyas, clases, tags,
    versiones: [...versiones.values()].sort((a, b) => comparar(a.version, b.version)),
    ultimo: { h: ultimo[0], fecha: ultimo[1] },
  };
}

/* Las releases de GitHub con sus archivos y la huella que calcula GitHub (digest «sha256:…»). */
function leerReleases(repo) {
  const r = spawnSync('gh', ['api', '--paginate', `repos/${DUENO}/${repo}/releases?per_page=100`, '--jq', '.[] | {tag: .tag_name, fecha: .published_at, nombre: .name, archivos: [.assets[] | {n: .name, b: .size, d: .digest}]}'], { encoding: 'utf8', maxBuffer: 1 << 26 });
  if (r.status !== 0) return null;
  return r.stdout.split('\n').filter(Boolean).map(l => JSON.parse(l)).sort((a, b) => (a.fecha || '').localeCompare(b.fecha || ''));
}

const datos = OBRAS.map(leerRepo);
const releases = {};
let sinGh = false;
if (conReleases) for (const d of datos) { if (d.falta) continue; const r = leerReleases(d.repo); if (r === null) { sinGh = true; break; } releases[d.repo] = r; }
/* Las versiones que solo aparecen como release (por ejemplo, la 4.5.0 y la 4.6.x del motor, cuyas etiquetas no siempre
   están en la copia local): su fecha es la de publicación y su mensaje, el título de la release. */
for (const d of datos) {
  if (d.falta || !releases[d.repo]) continue;
  const ya = new Set(d.versiones.map(v => v.version));
  for (const r of releases[d.repo]) {
    const m = r.tag.match(/^v?(\d+\.\d+\.\d+)(?:-[0-9a-f]{7,})?$/);
    if (!m || ya.has(m[1])) continue;
    ya.add(m[1]); d.versiones.push({ version: m[1], fecha: (r.fecha || '').slice(0, 10), h: r.tag, que: `(release ${r.tag}) ${r.nombre || ''}` });
  }
  d.versiones.sort((a, b) => comparar(a.version, b.version));
}

const md = [];
const ahora = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
md.push('# 6 · Anexo: la cronología de cada obra, sacada de git y de GitHub', '');
md.push(`> **Archivo generado** por \`node motor.mjs historial\` (herramientas/historial-obra.mjs) el ${ahora}. No lo edites a mano: vuelve a correr el comando. Lo que significa, lo que es tuyo y lo que se lleva a la DNDA está en el [documento 5](05-HISTORIAL-DE-LA-OBRA.md).`);
md.push('>');
md.push('> **Cómo se lee.** Las fechas son las de git, en UTC o en la zona del equipo que hizo el commit. «Primera aparición» es el primer commit, en cualquier rama, cuyo mensaje abre esa versión. Las huellas SHA‑256 son las que GitHub calcula para cada archivo de una release; se comprueban con `sha256sum ARCHIVO` (en Windows, `certutil -hashfile ARCHIVO SHA256`).');
md.push('>');
md.push('> **Quién firmó cada commit.** Se cuenta por clase y sin nombres. «Con tu cuenta» reúne lo que subiste tú, las entregas de otras IA que trajiste a mano y lo que una IA subió desde tu equipo con tu identidad. Las uniones se cuentan aparte: las que entraron a la rama principal son las de los PR, y la tabla dice cuántas hizo tu cuenta al aprobarlas. La firma muestra quién **subió** un cambio, no quién lo **pensó**: la dirección creativa está en tus pedidos (documento 5, § 5.4).');
if (sinGh) md.push('>', '> **Sin releases:** `gh` no estaba disponible o no respondió, así que este anexo trae solo lo de git. Vuelve a correrlo con `gh` para sumar las huellas de las APK.');
if (!conReleases) md.push('>', '> **Sin releases:** se corrió con `--sin-releases`, así que este anexo trae solo lo de git.');
md.push('');

md.push('## 6.1 El resumen', '');
md.push('| Repositorio | Obra | Primer commit | Commits en main | Uniones a main (hechas con tu cuenta) | Versiones | Releases | Último commit de main |');
md.push('|---|---|---|---|---|---|---|---|');
for (const d of datos) {
  if (d.falta) { md.push(`| ${d.repo} | ${d.obra} | (no está en ${REPOS}) | | | | | |`); continue; }
  const rel = releases[d.repo]; const conApk = rel ? rel.filter(r => r.archivos.some(a => /\.apk$/i.test(a.n))).length : null;
  md.push(`| \`${d.repo}\` | ${d.obra} | ${d.primero.fecha.slice(0, 10)} (\`${d.primero.h.slice(0, 7)}\`) | ${d.commits} | ${d.uniones} (${d.unionesTuyas}) | ${d.versiones.length} (${d.versiones[0]?.version || '—'} → ${d.versiones.at(-1)?.version || '—'}) | ${rel ? `${rel.length} (${conApk} con APK)` : '—'} | ${d.ultimo.fecha.slice(0, 10)} (\`${d.ultimo.h.slice(0, 7)}\`) |`);
}
md.push('');
md.push('**Quién firmó los commits de main** (sin contar ninguna unión):', '');
md.push('| Repositorio | ' + ['con tu cuenta', 'Claude', 'ChatGPT o Codex', 'Gemini o Antigravity', 'robot de GitHub'].join(' | ') + ' |');
md.push('|---|---|---|---|---|---|');
for (const d of datos) if (!d.falta) md.push(`| \`${d.repo}\` | ` + ['con tu cuenta', 'Claude', 'ChatGPT o Codex', 'Gemini o Antigravity', 'robot de GitHub'].map(c => d.clases[c] || 0).join(' | ') + ' |');
md.push('');

let n = 2;
for (const d of datos) {
  if (d.falta) continue;
  md.push(`## 6.${n++} ${d.obra} · \`${d.repo}\``, '');
  md.push(`- **Primer commit:** ${d.primero.fecha} (\`${d.primero.h}\`), «${corto(d.primero.s, 90)}».`);
  md.push(`- **Hoy:** ${d.commits} commits en \`${d.ref}\`; ${d.uniones} uniones entraron a la rama principal, ${d.unionesTuyas} de ellas hechas con tu cuenta; el último commit, ${d.ultimo.fecha} (\`${d.ultimo.h}\`).`);
  if (d.tags.length) md.push(`- **Etiquetas:** ${d.tags.length}, de ${d.tags[0].t} (${d.tags[0].f}) a ${d.tags.at(-1).t} (${d.tags.at(-1).f}).`);
  md.push('');
  if (d.versiones.length) {
    md.push('**Las versiones** (primera aparición de cada una):', '');
    md.push('| Versión | Fecha | Commit | Lo que trajo (el mensaje del commit) |', '|---|---|---|---|');
    for (const v of d.versiones) md.push(`| ${v.version} | ${v.fecha} | \`${v.h}\` | ${corto(v.que)} |`);
    md.push('');
  }
  const rel = releases[d.repo];
  if (rel && rel.length) {
    md.push('**Las releases publicadas en GitHub**, con la huella de cada APK:', '');
    md.push('| Release | Publicada | Archivo | Bytes | SHA‑256 |', '|---|---|---|---|---|');
    for (const r of rel) {
      const apks = r.archivos.filter(a => /\.(apk|aab)$/i.test(a.n));
      if (!apks.length) { md.push(`| ${r.tag} | ${(r.fecha || '').slice(0, 10)} | (sin APK: ${r.archivos.map(a => a.n).join(', ') || 'sin archivos'}) | | |`); continue; }
      for (const a of apks) md.push(`| ${r.tag} | ${(r.fecha || '').slice(0, 10)} | ${a.n} | ${a.b} | \`${(a.d || '').replace(/^sha256:/, '') || '(GitHub no la da)'}\` |`);
    }
    md.push('');
  } else if (conReleases && !sinGh) md.push('Sin releases en GitHub: se publica en GitHub Pages desde el repositorio.', '');
}

md.push('---', '', `Generado con ${datos.filter(d => !d.falta).length} de ${datos.length} repositorios${conReleases && !sinGh ? ' y sus releases' : ''}. Para rehacerlo: \`node motor.mjs historial\`.`, '');
fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
fs.writeFileSync(SALIDA, md.join('\n'));
console.log('✓ historial:', path.relative(process.cwd(), SALIDA), '·', datos.filter(d => !d.falta).map(d => `${d.repo} ${d.versiones.length} versiones`).join(' · '), conReleases && !sinGh ? '· con releases' : '· sin releases');
