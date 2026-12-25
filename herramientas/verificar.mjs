#!/usr/bin/env node
/* MOTOR CITY · VERIFICAR · el chequeo rápido del motor (25‑dic‑2026), sin navegador ni datos, en segundos:
     node motor.mjs verificar
   1) la sintaxis de todo el código propio (js/, motor-v6/src, motor-v6/tests, herramientas, pruebas, juegos/getaway);
   2) que las versiones cuadren (VERSION.json ↔ js/00-nucleo.js; motor-v6/VERSION.json ↔ CAMBIOS.md);
   3) las conexiones de Motor City 6: cada import relativo de motor-v6/src apunta a un archivo que existe;
   4) la entrada estable, el contrato de la API y el contrato con Run City.
   Las pruebas largas (node motor.mjs prueba --navegador) quedan para cuando el autor las pida o para el cierre. */
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), mal = [], ok = [];
const arbol = (d, re) => { const b = path.join(R, d); if (!fs.existsSync(b)) return []; return fs.readdirSync(b, { withFileTypes: true }).flatMap(e => e.isDirectory() ? (['vendor', 'node_modules'].includes(e.name) ? [] : arbol(d + '/' + e.name, re)) : re.test(e.name) ? [d + '/' + e.name] : []); };
/* 1) sintaxis */
const archivos = [...arbol('js', /\.js$/), ...arbol('motor-v6/src', /\.m?js$/), ...arbol('motor-v6/tests', /\.m?js$/), ...arbol('herramientas', /\.m?js$/), ...arbol('pruebas', /\.m?js$/), ...arbol('juegos/getaway', /\.js$/).filter(f => f.split('/').length === 3), 'motor.mjs'];
let malSintaxis = 0;
for (const f of archivos) { const r = spawnSync(process.execPath, ['--check', path.join(R, f)], { encoding: 'utf8' }); if (r.status !== 0) { malSintaxis++; mal.push('sintaxis: ' + f + ' · ' + (r.stderr.split('\n').find(l => /Error/.test(l)) || '').trim()); } }
ok.push(archivos.length - malSintaxis + '/' + archivos.length + ' archivos con la sintaxis bien');
/* 2) versiones */
const leer = f => { try { return fs.readFileSync(path.join(R, f), 'utf8'); } catch (e) { return ''; } };
const v5 = (JSON.parse(leer('VERSION.json') || '{}')).version, n5 = (leer('js/00-nucleo.js').match(/version:\s*'([^']+)'/) || [])[1];
if (v5 !== n5) mal.push('versión: VERSION.json dice ' + v5 + ' y js/00-nucleo.js ' + n5); else ok.push('Motor City 5 en ' + v5);
const v6 = (JSON.parse(leer('motor-v6/VERSION.json') || '{}')).version;
if (v6 && !leer('motor-v6/CAMBIOS.md').includes('## ' + v6)) mal.push('versión: motor-v6/VERSION.json dice ' + v6 + ' y CAMBIOS.md no tiene su entrada'); else if (v6) ok.push('Motor City 6 en ' + v6);
const i6 = (leer('motor-v6/src/index.js').match(/VERSION\s*=\s*'([^']+)'/) || [])[1];
if (v6 && i6 !== v6) mal.push('versión: motor-v6/VERSION.json dice ' + v6 + ' y src/index.js ' + i6);
/* 3) conexiones de motor-v6/src */
let imports = 0;
for (const f of arbol('motor-v6/src', /\.m?js$/)) for (const m of leer(f).replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').matchAll(/(?:import|export)\s[^'"]*?from\s*['"](\.{1,2}\/[^'"]+)['"]|import\(\s*['"](\.{1,2}\/[^'"]+)['"]\s*\)/g)) {
  const destino = path.join(R, path.dirname(f), m[1] || m[2]); imports++;
  if (!fs.existsSync(destino)) mal.push('conexión: ' + f + ' importa ' + (m[1] || m[2]) + ', que no existe');
}
ok.push(imports + ' imports de Motor City 6 apuntan a archivos que existen');
/* 4) contratos */
for (const [nombre, args] of [['la entrada estable', ['motor-v6/tests/entrada.mjs']], ['el contrato de la API', ['herramientas/api-motor6.mjs', '--comprobar']], ['el contrato con Run City', ['motor-v6/tests/contrato-run-city.mjs']]]) {
  if (!fs.existsSync(path.join(R, args[0]))) continue;
  const r = spawnSync(process.execPath, args.map((a, i) => i ? a : path.join(R, a)), { cwd: R, encoding: 'utf8', timeout: 120000 });
  if (r.status === 0) ok.push(nombre); else mal.push(nombre + ': ' + ((r.stdout + r.stderr).trim().split('\n').slice(-2).join(' · ')));
}
console.log((mal.length ? '✗ El motor tiene ' + mal.length + ' problema(s):\n  - ' + mal.join('\n  - ') + '\n' : '') + (ok.length ? '✓ ' + ok.join('\n✓ ') : ''));
process.exit(mal.length ? 1 : 0);
