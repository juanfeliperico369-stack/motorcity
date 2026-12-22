#!/usr/bin/env node
/* Motor City 6 · prueba de contrato con Run City (M2 del plan único, 22‑dic‑2026).
   motor-v6/contrato-run-city.json dice qué módulos de motor-v6/src importa Run City y qué nombres usa de cada uno
   (se saca de Run-City con: node motor-v6/tests/contrato-run-city.mjs --actualizar RUTA_A_RUN_CITY).
   La prueba es estática (lee los export de cada archivo): si un cambio al motor borra o renombra algo que Run City usa, falla aquí,
   antes de que Run City traiga el motor. Corre en Node sin navegador ni datos. */
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const V6 = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), C = path.join(V6, 'contrato-run-city.json');
const exportsDe = t => { const s = new Set(); t = t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
  for (const m of t.matchAll(/export\s+(?:async\s+)?(?:function\*?|const|let|var|class)\s+([\w$]+)/g)) s.add(m[1]);
  for (const m of t.matchAll(/export\s+default\b/g)) s.add('default');
  for (const m of t.matchAll(/export\s*\{([^}]*)\}/g)) for (const p of m[1].split(',')) { const n = p.trim().split(/\s+as\s+/).pop().trim(); if (n) s.add(n); }
  for (const m of t.matchAll(/export\s+(?:const|let|var)\s*\{([^}]*)\}/g)) for (const p of m[1].split(',')) { const n = p.trim().split(':').pop().trim(); if (n) s.add(n); }
  return s; };
if (process.argv[2] === '--actualizar') {
  const R = path.resolve(process.argv[3] || '../Run-City'), uso = {}, re = /import\s*(?:(\w+)\s*,?\s*)?(?:\*\s+as\s+\w+|\{([^}]*)\})?\s*from\s*['"](?:\.\.\/)+motor\/(src\/[^'"]+)['"]/g;
  const recorrer = d => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'node_modules' && e.name !== 'motor') recorrer(p); } else if (/\.m?js$/.test(e.name)) for (const m of fs.readFileSync(p, 'utf8').matchAll(re)) { const u = uso[m[3]] ||= new Set(); if (m[1]) u.add('default'); if (m[2]) for (const n of m[2].split(',')) { const k = n.trim().split(/\s+as\s+/)[0].trim(); if (k) u.add(k); } } } };
  for (const d of ['juego', 'comun', 'herramientas', 'pruebas']) recorrer(path.join(R, d));
  fs.writeFileSync(C, JSON.stringify(Object.fromEntries(Object.keys(uso).sort().map(k => [k, [...uso[k]].sort()])), null, 1) + '\n');
  console.log('✓ contrato actualizado desde ' + R + ': ' + Object.keys(uso).length + ' módulos'); process.exit(0);
}
const contrato = JSON.parse(fs.readFileSync(C, 'utf8')), mal = []; let nombres = 0;
for (const [mod, usados] of Object.entries(contrato)) {
  const f = path.join(V6, mod); if (!fs.existsSync(f)) { mal.push(mod + ': ya no existe'); continue; }
  const ex = exportsDe(fs.readFileSync(f, 'utf8'));
  for (const n of usados) { nombres++; if (!ex.has(n)) mal.push(mod + ': falta «' + n + '»'); }
}
console.log(mal.length ? '✗ El contrato con Run City se rompió:\n  ' + mal.join('\n  ') + '\n  Si el cambio es a propósito, avisa en el buzón de Run-City antes de unirlo.' : '✓ Contrato con Run City: ' + Object.keys(contrato).length + ' módulos y ' + nombres + ' nombres siguen ahí');
process.exit(mal.length ? 1 : 0);
