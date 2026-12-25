#!/usr/bin/env node
/* Motor City 6 · suciedad y desgaste: la base se oscurece en tono pardo, arriba queda limpio, los chorreones bajan desde el techo
   y son los mismos con la misma semilla. */
import assert from 'node:assert/strict';
import { ensuciarBase, chorreones } from '../src/render/desgaste.js';
const muro = () => { const pos = [], col = []; for (let x = 0; x <= 12; x += 0.25) for (let y = 0; y <= 10; y += 0.5) { pos.push(x, y, 0); col.push(0.8, 0.7, 0.6); }
  return { attributes: { position: { array: new Float32Array(pos) }, color: { array: new Float32Array(col), needsUpdate: false } } }; };
const a = ensuciarBase(muro(), { fuerza: 0.35 }), c = a.attributes.color.array, p = a.attributes.position.array;
const en = y => { for (let i = 0; i < p.length; i += 3) if (Math.abs(p[i + 1] - y) < 1e-6) return [c[i], c[i + 1], c[i + 2]]; };
const [r0, g0, b0] = en(0), [r5] = en(5);
assert.ok(r0 < 0.8 * 0.75, 'el pie del muro se oscurece: ' + r0.toFixed(3)); assert.equal(r5, Math.fround(0.8), 'a 5 m queda limpio');
assert.ok(r0 / 0.8 > b0 / 0.6, 'el rojo cae menos que el azul: un pardo, no un gris'); assert.ok(a.attributes.color.needsUpdate, 'avisa a Three que cambió');
const x1 = chorreones(muro(), { semilla: 7 }).attributes.color.array, x2 = chorreones(muro(), { semilla: 7 }).attributes.color.array, x3 = chorreones(muro(), { semilla: 8 }).attributes.color.array;
assert.deepEqual(x1, x2, 'la misma semilla da los mismos chorreones'); assert.notDeepEqual(x1, x3, 'otra semilla, otros');
let tocadosArriba = 0, tocadosAbajo = 0; for (let i = 0; i < p.length; i += 3) if (x1[i] < Math.fround(0.8)) (p[i + 1] > 6 ? tocadosArriba++ : tocadosAbajo++);
assert.ok(tocadosArriba > 0 && tocadosAbajo === 0, 'bajan solo los 4 m de arriba: ' + tocadosArriba + ' vértices');
assert.throws(() => ensuciarBase({ attributes: {} }), RangeError);
console.log('✓ Desgaste: la base pardea y lo alto queda limpio; los chorreones bajan desde el techo y dependen de la semilla');
