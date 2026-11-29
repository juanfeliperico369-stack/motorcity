/* El regulador de calidad (nucleo/calidad.js): baja el detalle, nunca la fluidez. Uso: node motor-v6/tests/calidad.mjs */
import assert from 'node:assert/strict';
import { Calidad } from '../src/nucleo/calidad.js';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const correr = (c, ms, seg) => { for (let t = 0; t < seg * 1000; t += ms) c.cuadro(ms); return c.valor; };
{ const vistos = [], c = new Calidad({ maximo: 1.5, alCambiar: v => vistos.push(v) });
  ok(c.valor === 1.5, 'empieza en el máximo del aparato');
  correr(c, 55, 20); ok(c.valor === 0.6 && vistos.join() === '1.25,1,0.85,0.7,0.6', 'si va lento baja de a un escalón hasta el piso: ' + vistos.join());
  correr(c, 12, 30); ok(c.valor === 1.5, 'si sobra, vuelve a subir hasta el máximo');
  const antes = c.cambios.length; correr(c, 28, 20); ok(c.cambios.length === antes, 'en la franja intermedia no cambia (no oscila)'); }
{ const c = new Calidad({ maximo: 1 }); ok(c.niveles[0] === 1 && c.valor === 1, 'en un aparato de densidad 1 no pasa de 1');
  correr(c, 12, 30); ok(c.valor === 1, 'ni aunque sobre'); }
{ const c = new Calidad({ maximo: 2.75 }); ok(c.valor === 1.5, 'en un celular de densidad 2,75 empieza en 1,5 (el tope del motor)'); }
{ const c = new Calidad(); c.cuadro(5000); c.cuadro(-3); ok(c.muestras.length === 0, 'las pausas largas y los valores raros no cuentan'); }
{ const c = new Calidad(); correr(c, 55, 1.1); const tras1 = c.valor; correr(c, 55, 1.5); ok(tras1 === 1.25 && c.valor === 1.25, 'después de cambiar espera 2 s antes del siguiente escalón'); }
console.log(`✓ el regulador de calidad: ${n} pruebas`);


import { PresupuestoVista } from '../src/nucleo/presupuesto-vista.js';
{
  const p = new PresupuestoVista();
  p.iniciar('maqueta');
  for (let i=0; i<600; i++) p.cuadro(20, 40, 30000000);
  const a = p.cerrar();
  assert.equal(a.cuadros, 600);
  assert.equal(a.fps, 50);
  assert.equal(a.p95Ms, 20);
  assert.equal(a.cumpleDibujo, true);
  assert.equal(a.cumpleFluidez, true);
  assert.equal(a.cumpleRAM, null);
  assert.equal(a.maxHeapJSBytes, 30000000);
  assert.equal(p.cuadro(10000, 90), false);
  p.iniciar('rumbo-cercano');
  for (let i=0; i<300; i++) p.cuadro(40, 46);
  const b = p.cerrar();
  assert.equal(b.fps, 25);
  assert.equal(b.cumpleFluidez, false);
  assert.equal(b.cumpleDibujo, false);
  assert.equal(b.maxHeapJSBytes, null);
  assert.equal(b.fraccionTardios, 1);
  p.iniciar('justa'); p.cuadro(20, 10);
  assert.equal(p.cerrar().cumpleFluidez, null);
  assert.throws(() => p.iniciar('inexistente'), RangeError);
  p.iniciar('maqueta');
  assert.throws(() => p.cuadro(NaN, 40), RangeError);
  assert.throws(() => p.cuadro(16, -1), RangeError);
  assert.throws(() => p.cuadro(16, 40, Infinity), RangeError);
  for (let i=0; i<500; i++) p.cuadro(i < 50 ? 100 : 16, 35);
  const c = p.cerrar();
  assert.ok(c.fps > 30 && c.p95Ms === 100);
  assert.equal(c.cumpleFluidez, false, 'no esconder tirones detrás del promedio');
}
{
  const p = new PresupuestoVista({maxMuestras:2});
  p.iniciar('maqueta'); p.cuadro(5000,1); p.cuadro(5000,2);
  assert.equal(p.cuadro(10,1), false);
  assert.equal(p.informe().cuadros,2);
  assert.equal(p.informe().cumpleFluidez,false);
}
console.log('✓ presupuesto por perspectiva: muestras, tirones, límites y separación heap/RAM');

// A-P14, opción experimental de regulación sensible a tirones.
{
 const original=new Calidad(), sensible=new Calidad({percentilLento:.95,lentoMs:1000/30,maxHistorial:3});
 for(let i=0;i<300;i++){const ms=i%10===0?70:20;original.cuadro(ms);sensible.cuadro(ms);}
 assert.equal(original.valor,1.5,'p75 conserva el comportamiento en la prueba');
 assert.ok(sensible.valor<1.5,'p95 detecta cuadros lentos repetidos');
 assert.ok(sensible.cambios.length<=3);
 assert.ok(sensible.cambios.every(c=>c.percentil===.95&&c.coste>=70));
 const v=sensible.valor;sensible.cuadro(40);sensible.reiniciarVentana();assert.equal(sensible.valor,v);assert.equal(sensible.muestras.length,0);assert.equal(sensible.holgados,0);
 correr(sensible,12,30);assert.equal(sensible.valor,1.5);assert.ok(sensible.cambios.length<=3);
 assert.throws(()=>new Calidad({percentilLento:NaN}),RangeError);
 assert.throws(()=>new Calidad({maxHistorial:0}),RangeError);
 const q=new Calidad();q.cuadro(.001);q.cuadro(Infinity);assert.equal(q.muestras.length,0);
}
console.log('✓ Calidad: p95 optativo, reinicio y memoria acotada');
