import assert from 'node:assert/strict';
import { prepararTrayectoriaVial, muestraTrayectoriaVial } from '../src/fisica/trayectoria-vial.js';
const g = prepararTrayectoriaVial([[0, 0], [0, 40], [30, 70]]);
assert.ok(Math.abs(g.largo - (40 + Math.hypot(30, 30))) < 1e-9);
for (const offset of [-1.75, 0, 1.75]) {
  const a = muestraTrayectoriaVial(g, 40 - 1e-5, offset), b = muestraTrayectoriaVial(g, 40 + 1e-5, offset);
  assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < .001, 'la trayectoria no salta en el vértice');
  const i = muestraTrayectoriaVial(g, 10, offset, 1), v = muestraTrayectoriaVial(g, g.largo - 10, offset, -1);
  assert.ok(Math.hypot(i.x - v.x, i.z - v.z) < 1e-9);
  assert.ok(Math.abs(Math.cos(i.rumbo - v.rumbo) + 1) < 1e-9, 'rumbo opuesto');
}
const inicio = muestraTrayectoriaVial(g, 0), fin = muestraTrayectoriaVial(g, g.largo);
assert.deepEqual([inicio.x, inicio.z, fin.x, fin.z], [0, 0, 30, 70]);
assert.throws(() => prepararTrayectoriaVial([[0, 0], [0, 0]]), /repetidos/);
assert.throws(() => prepararTrayectoriaVial([[0, 0], [1, 0], [0, 0]]), /sentido/);
assert.throws(() => muestraTrayectoriaVial(g, g.largo + 1), /inválida/);
console.log('✓ Geometría vial: distancia, extremos, continuidad, sentidos y entradas inválidas');
