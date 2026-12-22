/* M4 · la red del tráfico por partes: lo mismo que armarla entera, pero sector por sector, y la búsqueda por rejilla.
   Uso: node motor-v6/tests/red-por-partes.mjs */
import assert from 'node:assert/strict';
import { RedPorPartes, carrilesRectos } from '../src/fisica/red-por-partes.js';

/* una cuadrícula de calles de 120 m, partida en sectores de 4 × 4 manzanas */
const M = 120, N = 24, S = 4;
const nid = (i, j) => `n${i}_${j}`, sid = (i, j) => `S${Math.floor(i / S)}_${Math.floor(j / S)}`;
const sectores = new Map();
const sector = id => { let s = sectores.get(id); if (!s) sectores.set(id, s = { id, nodos: [], tramos: [] }); return s; };
for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
  const n = { id: nid(i, j), posicion: [i * M, j * M], altura_m: 0 }, s = sector(sid(Math.min(i, N - 1), Math.min(j, N - 1)));
  s.nodos.push(n);
  const via = (a, b, p, q) => ({ id: `t${a}-${b}`, red: 'vial', nivel: 0, carriles: 2, calzada_m: 7, desde: a, hasta: b, puntos: [p, q] });
  if (i < N) s.tramos.push(via(n.id, nid(i + 1, j), n.posicion, [(i + 1) * M, j * M]));
  if (j < N) s.tramos.push(via(n.id, nid(i, j + 1), n.posicion, [i * M, (j + 1) * M]));
}
/* un nodo de borde pertenece a un sector, y el vecino lo repite (como los sectores reales) */
for (const s of sectores.values()) for (const t of s.tramos) if (!s.nodos.some(n => n.id === t.hasta)) {
  const [i, j] = t.hasta.slice(1).split('_').map(Number); s.nodos.push({ id: t.hasta, posicion: [i * M, j * M], altura_m: 0 });
}
const todos = [...sectores.values()];

/* 1. Armada de una vez = armada por partes, en cualquier orden */
const entera = new RedPorPartes(); entera.sincronizar(todos);
const partes = new RedPorPartes(); for (const s of [...todos].reverse()) partes.sincronizar([...partes.sectores.keys()].map(k => sectores.get(k)).concat(s));
assert.deepEqual([...partes.red.carriles.keys()].sort(), [...entera.red.carriles.keys()].sort(), 'por partes da los mismos carriles');
assert.equal(entera.red.carriles.size, 2 * 2 * N * (N + 1), 'todas las calles dan sus dos carriles');

/* 2. Sale un sector: sus carriles se sueltan, salvo los que están en una ruta, que esperan a que la ruta termine */
const fuera = 'S2_2', suyos = entera.sectores.get(fuera).carriles, ruta = new Set([suyos[0]]);
assert.ok(entera.sincronizar(todos.filter(s => s.id !== fuera), ruta));
assert.ok(entera.red.carriles.has(suyos[0]) && !entera.red.carriles.has(suyos[1]), 'el carril en ruta se queda, los demás salen');
const c0 = entera.red.carriles.get(suyos[0]);
assert.ok(entera.red.nodos.has(c0.desde) && entera.red.nodos.has(c0.hasta), 'los nodos del carril en ruta se quedan');
entera.sincronizar(todos.filter(s => s.id !== fuera));
assert.ok(!entera.red.carriles.has(suyos[0]), 'terminada la ruta, se suelta');
assert.equal(entera.sincronizar(todos.filter(s => s.id !== fuera)), false, 'sin cambios no hace nada');
entera.sincronizar(todos);
assert.equal(entera.red.carriles.size, partes.red.carriles.size, 'al volver, la red queda entera');

/* 3. La rejilla da lo mismo que recorrerlo todo */
const fuerza = (x, z, r) => [...entera.red.carriles.values()].filter(c => { const u = Math.max(0, Math.min(c.largo, (x - c.x) * c.dx + (z - c.z) * c.dz)); return Math.hypot(c.x + c.dx * u - x, c.z + c.dz * u - z) <= r; }).map(c => c.id).sort();
for (const [x, z, r] of [[500, 700, 185], [0, 0, 60], [1333, 2101, 300], [-400, -400, 50]]) assert.deepEqual(entera.cerca(x, z, r).map(c => c.id), fuerza(x, z, r), `cerca(${x}, ${z}, ${r})`);
assert.deepEqual(entera.salidas(nid(3, 3)).map(c => c.hasta).sort(), [nid(2, 3), nid(3, 2), nid(3, 4), nid(4, 3)].sort(), 'las salidas de un cruce');

/* 4. Que entre un sector cuesta un sector, no la red entera */
const t0 = performance.now(); for (let k = 0; k < 50; k++) { entera.sincronizar(todos.filter(s => s.id !== fuera)); entera.sincronizar(todos); } const uno = (performance.now() - t0) / 100;
const t1 = performance.now(); for (let k = 0; k < 10; k++) new RedPorPartes().sincronizar(todos); const toda = (performance.now() - t1) / 10;
assert.ok(uno < toda, `un sector (${uno.toFixed(2)} ms) cuesta menos que armar todo (${toda.toFixed(2)} ms)`);

/* 4b. Un tramo de borde cuyo otro nodo llega con el sector vecino: espera y entra cuando llega */
const A = { id: 'A', nodos: [{ id: 'a', posicion: [0, 0], altura_m: 0 }], tramos: [{ id: 'ab', red: 'vial', nivel: 0, carriles: 2, calzada_m: 7, desde: 'a', hasta: 'b', puntos: [[0, 0], [100, 0]] }] };
const B = { id: 'B', nodos: [{ id: 'b', posicion: [100, 0], altura_m: 0 }], tramos: [] };
const borde = new RedPorPartes(); borde.sincronizar([A]); assert.equal(borde.red.carriles.size, 0);
borde.sincronizar([A, B]); assert.equal(borde.red.carriles.size, 2, 'el tramo de borde entra al llegar su nodo');
borde.sincronizar([B]); assert.equal(borde.red.carriles.size, 0, 'y sale con su sector');

/* 5. La regla del juego se puede cambiar; la de siempre rechaza lo que no es recto */
const curva = { id: 'c', red: 'vial', nivel: 0, carriles: 2, calzada_m: 7, desde: 'a', hasta: 'b', puntos: [[0, 0], [20, 3], [40, 0]] };
const nod = new Map([['a', { posicion: [0, 0], altura_m: 0 }], ['b', { posicion: [40, 0], altura_m: 0 }]]);
assert.equal(carrilesRectos(curva, { id: 'x' }, nod, new Set()).length, 0, 'una calle curva no da carriles rectos');
const solo = new RedPorPartes({ carrilesDe: (t, s, n, e) => carrilesRectos(t, s, n, e).filter(c => c.sentido === 1) }); solo.sincronizar(todos);
assert.equal(solo.red.carriles.size, entera.red.carriles.size / 2, 'carrilesDe propio');

console.log(`✓ red por partes: ${entera.red.carriles.size} carriles en ${todos.length} sectores; un sector entra o sale en ${uno.toFixed(2)} ms (armar todo: ${toda.toFixed(2)} ms); la rejilla da lo mismo que recorrerlo todo; los carriles en ruta esperan`);
