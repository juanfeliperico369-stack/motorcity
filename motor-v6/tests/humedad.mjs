#!/usr/bin/env node
/* Motor City 6 · las superficies mojadas: se mojan con la lluvia, oscurecen lo poroso y no el vidrio, brillan, y se secan despacio. */
import assert from 'node:assert/strict';
import { Humedad } from '../src/render/humedad.js';
const h = new Humedad();
const asfalto = h.registrar({ color: { r: 0.3, g: 0.3, b: 0.3 }, roughness: 0.95, envMapIntensity: 1 }, 'asfalto');
const vidrio = h.registrar({ color: { r: 0.6, g: 0.7, b: 0.8 }, roughness: 0.05, envMapIntensity: 1 }, 'vidrio');
for (let t = 0; t < 180; t++) h.actualizar(1, 1);   // 3 min de aguacero
assert.ok(h.nivel > 0.9, 'en 3 min de aguacero queda empapado: ' + h.nivel.toFixed(2));
assert.ok(asfalto.color.r < 0.3 * 0.62 && asfalto.color.r > 0.3 * 0.55, 'el asfalto mojado pierde ~40 % de brillo: ' + asfalto.color.r.toFixed(3));
assert.ok(asfalto.roughness < 0.2, 'el asfalto mojado casi refleja: rugosidad ' + asfalto.roughness.toFixed(2));
assert.ok(asfalto.envMapIntensity > 2, 'y refleja más el cielo: ' + asfalto.envMapIntensity.toFixed(2));
assert.equal(vidrio.color.r, 0.6, 'el vidrio no se oscurece'); assert.ok(vidrio.roughness <= 0.05 + 1e-9, 'ni se pone más áspero');
const empapado = h.nivel; for (let t = 0; t < 300; t++) h.actualizar(1, 0);
assert.ok(h.nivel < empapado && h.nivel > 0.6 * empapado, '5 min después de escampar sigue bastante mojado: ' + h.nivel.toFixed(2));
const conSol = new Humedad(); conSol.nivel = 1; const sinSol = new Humedad(); sinSol.nivel = 1;
for (let t = 0; t < 600; t++) { conSol.actualizar(1, 0, 1); sinSol.actualizar(1, 0, 0); }
assert.ok(conSol.nivel < sinSol.nivel, 'con sol se seca más rápido');
for (let t = 0; t < 20000; t++) h.actualizar(1, 0);
assert.equal(h.nivel, 0, 'al final queda seco'); assert.equal(asfalto.color.r, 0.3, 'y el asfalto vuelve a su color'); assert.equal(asfalto.roughness, 0.95, 'y a su rugosidad');
let escrituras = 0; const contado = { color: { setRGB() { escrituras++; } }, roughness: 1 }; const h2 = new Humedad(); h2.registrar(contado, 'concreto');
h2.actualizar(1, 0); const antes = escrituras; for (let t = 0; t < 100; t++) h2.actualizar(0.016, 0); assert.equal(escrituras, antes, 'seco y sin lluvia no reescribe nada por cuadro');
assert.throws(() => h.registrar({}, 'lava'), RangeError);
console.log('✓ Superficies mojadas: el asfalto se oscurece ~40 % y refleja, el vidrio no cambia, se seca en minutos (más con sol) y no cuesta por cuadro');
