#!/usr/bin/env node
/* Motor City 6 · M3: la moto (ángulo de equilibrio, tope y caída), el vuelo (despega, vira coordinado, aterriza o choca) y la radio. */
import assert from 'node:assert/strict';
import { alabeoIdeal, giroMaximo, InclinacionMoto } from '../src/fisica/moto.js';
import { Aeronave } from '../src/fisica/vuelo.js';
import { Radio } from '../src/sonido/emisoras.js';
/* moto: a 20 m/s en una curva de 40 m de radio (ω = 0,5) se acuesta atan(20·0,5/9,81) ≈ 45,5° */
assert.ok(Math.abs(alabeoIdeal(20, 0.5) - 0.7948) < 1e-3);
const m = new InclinacionMoto(); let r; for (let i = 0; i < 240; i++) r = m.paso(1 / 60, 20, 0.5);
assert.ok(Math.abs(r.alabeo - 0.7948) < 0.02 && !r.caida, 'se acuesta al ángulo de equilibrio sin saltar: ' + r.alabeo);
const m2 = new InclinacionMoto(); r = m2.paso(1 / 60, 30, 1.5); assert.ok(r.omega <= giroMaximo(30) + 1e-9 && r.caida, 'pasado el tope recorta el giro y se cae');
/* vuelo: despega en pista, sube, vira y aterriza suave; en picada choca */
const a = new Aeronave(); for (let i = 0; i < 60 * 25; i++) a.paso(1 / 60, { acelerador: 1, cabeceo: i > 60 * 8 ? 0.5 : 0 });
assert.ok(!a.enSuelo && a.y > 20 && !a.choque, 'despega y sube: y=' + a.y.toFixed(1) + ' v=' + a.v.toFixed(1));
const r0 = a.rumbo; for (let i = 0; i < 60 * 5; i++) a.paso(1 / 60, { acelerador: 0.8, alabeo: 0.6 }); assert.ok(a.rumbo - r0 > 0.5, 'vira con el alabeo');
const b = new Aeronave({ y: 300, v: 45, enSuelo: false, cabeceo: -0.9 }); for (let i = 0; i < 60 * 30 && !b.choque; i++) b.paso(1 / 60, { acelerador: 1, cabeceo: -1 }); assert.ok(b.choque, 'en picada contra el suelo, choca');
/* radio: dos emisoras, la segunda sin canciones (procedural); cambiar funde y volver va por donde iba */
const R = new Radio([{ id: 'edm', pistas: [{ id: 'a', dur: 10 }, { id: 'b', dur: 20 }] }, { id: 'salsa', genero: 'salsa', pistas: [] }], { cruce: 1 });
R.paso(12); assert.equal(R.ahora().suena[0].pista.id, 'b'); assert.ok(Math.abs(R.ahora().suena[0].desde - 2) < 1e-9);
let s = R.cambiar(); assert.equal(s.suena.length, 2); assert.ok(s.suena[1].emisora === 'edm' && s.suena[0].procedural);
R.paso(1); assert.equal(R.ahora().suena.length, 1); R.cambiar(); R.paso(1); assert.equal(R.ahora().suena[0].pista.id, 'b', 'vuelve por donde iba (14 s → b)');
assert.deepEqual(R.apagar().suena, []);
console.log('✓ M3: moto (equilibrio, tope y caída), vuelo (despega, vira, choca en picada) y radio (al aire, fundido, procedural)');
