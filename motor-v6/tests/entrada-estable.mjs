#!/usr/bin/env node
/* Motor City 6 · la entrada estable (src/index.js) carga entera en Node y trae sus siete grupos (M2, 22‑dic‑2026). */
const m = await import('../src/index.js'), esperado = { camara: 3, entrada: 3, fisica: 8, mundo: 8, nucleo: 4, render: 4, sonido: 2 }, mal = [];
for (const [g, n] of Object.entries(esperado)) { const o = m[g]; if (!o || !Object.isFrozen(o)) mal.push(g + ': no está o no es fijo'); else if (Object.keys(o).length < n) mal.push(g + ': trae ' + Object.keys(o).length + ' de ' + n); }
console.log(mal.length ? '✗ Entrada estable: ' + mal.join('; ') : '✓ Entrada estable: ' + Object.entries(m).map(([g, o]) => g + ' ' + Object.keys(o).length).join(', '));
process.exit(mal.length ? 1 : 0);
