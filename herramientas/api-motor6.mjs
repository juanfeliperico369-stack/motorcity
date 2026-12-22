#!/usr/bin/env node
/* Motor City 6 · la API pública (M2). Lee sin ejecutar (sin three ni navegador) qué exporta cada módulo de
   motor-v6/src y lo guarda en motor-v6/API.json. Ese archivo es el contrato: Run City, Turno Cero, EnCicla 3D y
   El Metro 3D importan estos módulos por su ruta. Quitar un nombre de aquí rompe a un juego.
   node herramientas/api-motor6.mjs            → escribe API.json
   node herramientas/api-motor6.mjs --comprobar → falla si algún nombre del contrato desapareció (para la CI) */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'motor-v6'), SRC = path.join(RAIZ, 'src'), ARCH = path.join(RAIZ, 'API.json');
const listar = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? listar(path.join(d, e.name)) : e.name.endsWith('.js') ? [path.join(d, e.name)] : []);
export function exportsDe(codigo) {
  const n = new Set(), sin = codigo.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of sin.matchAll(/^\s*export\s+(?:default\s+)?(?:async\s+)?(?:function\*?|class|const|let|var)\s+([A-Za-z_$][\w$]*)/gm)) n.add(m[1]);
  for (const m of sin.matchAll(/^\s*export\s+default\b/gm)) n.add('default');
  for (const m of sin.matchAll(/^\s*export\s*\{([^}]*)\}/gm)) for (const p of m[1].split(',')) { const t = p.trim().split(/\s+as\s+/).pop().trim(); if (t) n.add(t); }
  for (const m of sin.matchAll(/^\s*export\s*\*\s*from\s*['"]([^'"]+)['"]/gm)) n.add('*' + m[1]);
  for (const m of sin.matchAll(/^\s*export\s*\*\s*as\s+([\w$]+)/gm)) n.add(m[1]);
  return [...n].sort();
}
const actual = {}; for (const f of listar(SRC).sort()) actual[path.relative(RAIZ, f).split(path.sep).join('/')] = exportsDe(fs.readFileSync(f, 'utf8'));
if (process.argv.includes('--comprobar')) {
  const C = JSON.parse(fs.readFileSync(ARCH, 'utf8')), rotos = [];
  for (const [m, nombres] of Object.entries(C.modulos)) { if (!actual[m]) { rotos.push(m + ' (el módulo ya no existe)'); continue; } for (const x of nombres) if (!actual[m].includes(x)) rotos.push(m + ' · ' + x); }
  if (rotos.length) { console.error('✗ Contrato de Motor City 6 roto (' + rotos.length + '): ' + rotos.slice(0, 20).join(' | ') + '\n  Si fue a propósito, sube la versión mayor, avisa en coord/buzon/ y regenera con node herramientas/api-motor6.mjs'); process.exit(1); }
  const nuevos = Object.keys(actual).filter(m => !C.modulos[m]).length;
  console.log('✓ Contrato de Motor City 6 ' + C.version + ': ' + Object.keys(C.modulos).length + ' módulos intactos' + (nuevos ? ' (+' + nuevos + ' nuevos sin contrato todavía)' : ''));
} else {
  const v = JSON.parse(fs.readFileSync(path.join(RAIZ, 'VERSION.json'), 'utf8')).version;
  fs.writeFileSync(ARCH, JSON.stringify({ version: v, nota: 'Contrato público de Motor City 6: lo que exporta cada módulo. Lo genera herramientas/api-motor6.mjs; lo comprueba --comprobar en la CI.', modulos: actual }, null, 1) + '\n');
  console.log('✓ motor-v6/API.json · ' + Object.keys(actual).length + ' módulos · versión ' + v);
}
