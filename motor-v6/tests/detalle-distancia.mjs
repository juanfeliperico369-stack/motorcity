#!/usr/bin/env node
/* Motor City 6 · menos detalle a la distancia (M4): se apaga lejos, prende cerca con histéresis, la calidad encoge las distancias
   y nunca revisa más de `porCuadro` objetos por cuadro. */
import assert from 'node:assert/strict';
import { DetalleDistancia } from '../src/nucleo/detalle-distancia.js';
const d = new DetalleDistancia({ porCuadro: 1000 });
const banca = { position: { x: 100, z: 0 }, visible: true }, edificio = { position: { x: 200, z: 0 }, visible: true };
d.agregar(banca, 'mobiliario'); d.agregar(edificio, 'fachadas');
d.actualizar(0, 0);
assert.equal(banca.visible, true, 'a 100 m la banca (límite 110) se ve'); assert.equal(edificio.visible, true, 'a 200 m la fachada (límite 220) se ve');
d.actualizar(-20, 0);
assert.equal(banca.visible, false, 'a 120 m la banca se apaga');
d.actualizar(-5, 0);
assert.equal(banca.visible, false, 'a 105 m sigue apagada: la histéresis pide acercarse hasta 93,5 m');
d.actualizar(10, 0);
assert.equal(banca.visible, true, 'a 90 m vuelve a prender');
d.ajustarEscala(0.5); d.actualizar(0, 0);
assert.equal(edificio.visible, false, 'con la calidad a la mitad, la fachada a 200 m (límite 110) se apaga');
assert.equal(d.ajustarEscala(0.1), 0.5, 'la escala no baja de 0,5');
const muchos = new DetalleDistancia({ porCuadro: 50 }); for (let i = 0; i < 500; i++) muchos.agregar({ x: 1000, z: 0, visible: true }, 'gente');
assert.equal(muchos.actualizar(0, 0), 50, 'revisa solo 50 por cuadro');
for (let i = 0; i < 9; i++) muchos.actualizar(0, 0);
assert.equal(muchos.resumen().gente.visibles, 0, 'en 10 cuadros revisó los 500');
const soltar = muchos.agregar({ x: 0, z: 0, visible: false }, 'gente'); soltar(); assert.equal(muchos.resumen().gente.total, 500, 'soltar quita el objeto');
assert.throws(() => d.agregar({}, 'nubes'), RangeError);
console.log('✓ Detalle a la distancia: apaga lejos, prende cerca sin parpadear, la calidad lo encoge y revisa por partes');
