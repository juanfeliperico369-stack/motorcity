import assert from 'node:assert/strict';
import { prepararTrayectoriaVial } from '../src/fisica/trayectoria-vial.js';
import { muestraVial } from '../src/fisica/trafico.js';
import { RedTrafico } from '../src/fisica/red-trafico.js';

// Las trayectorias rectas conservan exactamente su posición y casi el mismo
// rumbo, también al entrar y salir de la transición del cruce.
const recta = prepararTrayectoriaVial([[0, 0], [0, 100]]);
const base = { id: 'r', tramo: 'r', x: 0, z: 0, dx: 0, dz: 1, largo: 100, offset_m: -1.75, transicion_m: 10, y0: 5, y1: 15, nivel: 0, ancho_m: 3.5, desde: 'a', hasta: 'b' };
for (const sentido of [1, -1]) for (const s of [0, 2, 7, 11, 40, 80, 92, 98, 100]) {
  const a = muestraVial({ ...base, sentido }, s), b = muestraVial({ ...base, sentido, trayectoria: recta }, s);
  assert.ok(Math.hypot(a.x-b.x, a.z-b.z) < 1e-8); assert.equal(a.y, b.y);
  assert.ok(Math.abs(Math.atan2(Math.sin(a.rumbo-b.rumbo), Math.cos(a.rumbo-b.rumbo))) < .01, 'el rumbo recto se conserva');
}
const g = prepararTrayectoriaVial([[0, 0], [0, 40], [30, 70]]), largo = g.largo;
const carril = { ...base, id:'curva', tramo:'c', largo, trayectoria:g, sentido:1 };
const opuesto = { ...carril, id:'opuesto', sentido:-1, desde:'b', hasta:'a' };
assert.deepEqual([muestraVial(carril,0).x, muestraVial(carril,0).z], [0,0]);
assert.deepEqual([muestraVial(carril,largo).x, muestraVial(carril,largo).z], [30,70]);
for (let s=1; s<largo-1; s+=.5) {
  const a=muestraVial(carril,s),b=muestraVial(opuesto,largo-s);
  assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<1e-8);
  assert.ok(Math.abs(Math.cos(a.rumbo-b.rumbo)+1)<1e-8);
  assert.ok(Number.isFinite(a.y)&&Number.isFinite(a.rumbo));
}
const a=muestraVial(carril,40-1e-5),b=muestraVial(carril,40+1e-5);
assert.ok(Math.hypot(a.x-b.x,a.z-b.z)<.001, 'no hay salto en el vértice');
assert.throws(()=>muestraVial({...carril,largo:largo+1},5),/Longitud/);
const salida={...base,id:'salida',tramo:'salida',x:30,z:70,y0:15,y1:20,desde:'b',hasta:'c',sentido:1};
const red={carriles:new Map([['curva',carril],['salida',salida]]),nodos:new Map()},sim=new RedTrafico(red);
sim.agregar({id:'carro',ruta:['curva','salida'],s:15});
let previo=sim.estado().actores[0], fin;
for(let i=0;i<1800;i++){
  fin=sim.paso(1/60).actores[0];
  assert.ok(Math.hypot(fin.x-previo.x,fin.z-previo.z)<.3,'el carro avanza sin saltos');
  assert.ok(fin.distancia_m>=previo.distancia_m-1e-8,'el odómetro no retrocede'); previo=fin;
}
assert.ok(fin.terminado,'el carro alcanza el final permitido');
assert.equal(sim.cruces,1,'reserva y cruza al siguiente tramo');
console.log('✓ Carriles curvos: ambos sentidos, altura, transición, cruce y 1.800 pasos de tráfico');
