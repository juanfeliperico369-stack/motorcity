#!/usr/bin/env node
/* Motor City 6 · el grabado: grabar, reproducir con interpolación, ángulos por el camino corto, texto ida y vuelta, reproductor. */
import assert from 'node:assert/strict';
import { Grabadora, Repeticion, Reproductor } from '../src/grabado/grabado.js';
const g = new Grabadora({ hz: 20 }).actor('yo', { color: '#e33' }).actor('rival');
let t = 0; const estado = id => id === 'yo' ? { x: 10 * t, y: 1, z: 0, rumbo: Math.PI - 0.1 + t, v: 10 } : { x: 0, y: 0, z: 5 * t, rumbo: 0, v: 5 };
for (let i = 0; i < 120; i++) { g.paso(1 / 60, estado); t += 1 / 60; if (i === 60) g.evento('nitro', { quien: 'yo' }); }
const r = g.cerrar();
assert.equal(r.n, 41); assert.ok(Math.abs(r.duracion - 2) < 1e-9);
const m = r.muestra('yo', 1); assert.ok(Math.abs(m.x - 10 * 1) < 0.25, 'posición interpolada ' + m.x);
const a = r.muestra('yo', 0.025); assert.ok(Math.abs(Math.sin(a.rumbo) - Math.sin(Math.PI - 0.1 + 0.025)) < 0.05, 'ángulo por el camino corto');
assert.equal(r.eventosEntre(0, 2).length, 1);
const r2 = Repeticion.desdeTexto(r.aTexto()); assert.deepEqual(r2.ids(), ['yo', 'rival']); assert.equal(r2.muestra('rival', 1).z.toFixed(3), r.muestra('rival', 1).z.toFixed(3));
const p = new Reproductor(r2).velocidad(0.5); p.paso(1); assert.equal(p.t, 0.5); p.velocidad(-1); p.paso(10); assert.ok(p.terminado && p.t === 0);
assert.ok(p.irAEvento('nitro') && Math.abs(p.t - 61 / 60) < 1 / 20);
assert.throws(() => Repeticion.desdeTexto('{"v":2}\nAA=='), SyntaxError);
console.log('✓ grabado: 41 muestras a 20 Hz, interpolación, ángulos, eventos, texto ida y vuelta y reproductor (lento, atrás, saltar)');
