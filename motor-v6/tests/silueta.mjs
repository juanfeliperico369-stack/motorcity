/* La silueta lejana (render/silueta.js, O2‑A3): el terreno de toda la isla en una malla, con los pueblos lejanos en
   volúmenes, bajo el relieve de los sectores; y MundoSectores la arma si el índice la trae. Con Three real en Node.
   Uso: node motor-v6/tests/silueta.mjs */
import assert from 'node:assert/strict';
import * as THREE from '../src/render/three.js';
import { crearSilueta, soltarSilueta, motivoSiluetaInvalida } from '../src/render/silueta.js';
import { MundoSectores } from '../src/mundo/sectores-3d.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const base = { x0: 0, z0: 0, paso: 50, nx: 4, nz: 3, alturas_m: [-3, 0.5, 2, 1, 4, 30, 120, 5, 6, 200, 240, 8] };

/* 1. los datos que no sirven se dicen, y no se dibuja nada raro */
for (const [malo, que] of [[null, 'sin datos'], [{ ...base, paso: 0 }, 'paso 0'], [{ ...base, nx: 1 }, 'rejilla de 1'], [{ ...base, alturas_m: [1, 2] }, 'alturas cortas'], [{ ...base, alturas_m: base.alturas_m.map((h, i) => i === 3 ? NaN : h) }, 'una altura NaN'], [{ ...base, bloques: [{ x: 0, z: 0, ancho: 10, largo: 10, alto: -1 }] }, 'un bloque sin alto'],
  [{ ...base, tintas: [] }, 'tintas vacías'], [{ ...base, tintas: [[0, '#888888'], [0, '#999999']] }, 'tintas sin orden'], [{ ...base, tintas: [[0, 'gris']] }, 'una tinta sin color'],
  [{ ...base, colores: { muro: 'rojo' } }, 'un muro sin color']])
  ok(motivoSiluetaInvalida(malo) !== null, 'no sirve: ' + que);
ok(motivoSiluetaInvalida(base) === null, 'la rejilla de 4 × 3 sirve');
assert.throws(() => crearSilueta({ ...base, paso: -1 }), /Silueta inválida/); n++;

/* 2. la malla: una sola, 0,6 m bajo el relieve, mirando hacia arriba, con sus bloques mirando hacia afuera */
const bloque = { x: 75, z: 50, ancho: 20, largo: 30, alto: 12, base: 5 };
const m = crearSilueta({ ...base, bloques: [bloque] }, { origen: [0, 0, 0] });
ok(m.isMesh && m.name === 'silueta' && !m.castShadow, 'una sola malla, que no proyecta sombra');
const g = m.geometry, p = g.attributes.position.array, I = g.index.array;
ok(g.attributes.position.count === 12 + 5 * 4 && I.length / 3 === 2 * 3 * 2 + 5 * 2, `12 vértices del terreno y 5 caras del bloque (${I.length / 3} triángulos)`);
ok([0, 1, 2, 3].every(k => Math.abs(p[k * 3 + 1] - (base.alturas_m[k] - 0.6)) < 1e-6), 'el terreno va 0,6 m bajo el relieve: los sectores la tapan donde cargaron');
const normal = t => { const a = new THREE.Vector3().fromArray(p, I[t * 3] * 3), b = new THREE.Vector3().fromArray(p, I[t * 3 + 1] * 3), c = new THREE.Vector3().fromArray(p, I[t * 3 + 2] * 3); return b.sub(a).cross(c.sub(a)).normalize(); };
ok(Array.from({ length: 12 }, (_, t) => normal(t)).every(v => v.y > 0), 'los triángulos del terreno miran hacia arriba (se ven de día)');
const centro = new THREE.Vector3(75, 11, 50);
ok(Array.from({ length: 10 }, (_, k) => 12 + k).every(t => { const a = new THREE.Vector3().fromArray(p, I[t * 3] * 3); return normal(t).dot(a.clone().sub(centro)) > 0; }), 'las caras del bloque miran hacia afuera');
ok(m.userData.silueta.celdas === 6 && m.userData.silueta.bloques === 1, 'cuenta sus celdas y sus bloques');
soltarSilueta(m); n++;

/* 2b. una ciudad grande trae sus colores: la tierra urbana en gris, el agua en su azul y los muros de concreto */
{
  const ciudad = crearSilueta({ ...base, tintas: [[-1e9, '#2f5566'], [0, '#8b8f86'], [30, '#5f7048']], colores: { muro: '#a9adb0', techo: '#4f5459' }, bloques: [bloque] });
  const C = ciudad.geometry.attributes.color.array, color = k => new THREE.Color(C[k * 3], C[k * 3 + 1], C[k * 3 + 2]).getHexString();
  ok(color(0) === '2f5566' && color(1) === '8b8f86' && color(5) === '5f7048', 'el agua, la tierra urbana y la loma con las tintas de la ciudad');
  ok(color(12) === 'a9adb0' && color(12 + 16) === '4f5459', 'los bloques con los muros y los techos de la ciudad');
  soltarSilueta(ciudad);
  const orbe = crearSilueta({ ...base, bloques: [bloque] }), O = orbe.geometry.attributes.color.array;
  ok(new THREE.Color(O[3], O[4], O[5]).getHexString() === 'cdbf98', 'sin tintas, como Orbe: la playa');
  soltarSilueta(orbe);
}

/* 3. el presupuesto: Orbe II entera, cada 40 m, cabe en una llamada y menos de 32 000 triángulos */
const nx = 138, nz = 113, grande = crearSilueta({ x0: 0, z0: 0, paso: 40, nx, nz, alturas_m: new Array(nx * nz).fill(10) });
ok(grande.geometry.index.count / 3 < 32000, `Orbe II a 40 m: ${grande.geometry.index.count / 3} triángulos en una llamada`);
soltarSilueta(grande);

/* 4. MundoSectores la arma sola si el índice la trae, la dice en su estado y la suelta al cerrar */
const indice = { version: 1, tamano_m: 250, sectores: [{ id: 'a', x: 125, z: 125, url: 'a.json', dependencias: [] }] };
class W { constructor() { this.e = {}; } addEventListener(k, f) { this.e[k] = f; } removeEventListener() {} postMessage() {} terminate() {} }
{
  const mundo = new MundoSectores({ indice: { ...indice, silueta: base }, opcionesCarga: { baseURL: 'https://x.test/i.json', trabajador: new W() } });
  ok(mundo.raiz.children.some(c => c.name === 'silueta') && mundo.estado().silueta.celdas === 6, 'con silueta en el índice, el mundo la dibuja');
  mundo.cerrar(); ok(mundo.silueta === null, 'y la suelta al cerrar');
}
{
  const mundo = new MundoSectores({ indice: { ...indice, silueta: { ...base, nz: 9 } }, opcionesCarga: { baseURL: 'https://x.test/i.json', trabajador: new W() } });
  ok(!mundo.raiz.children.some(c => c.name === 'silueta') && /rejilla|alturas/.test(mundo.estado().silueta.invalida), 'una silueta mala no se dibuja y se dice por qué');
  mundo.cerrar();
}
{
  const mundo = new MundoSectores({ indice, opcionesCarga: { baseURL: 'https://x.test/i.json', trabajador: new W() } });
  ok(mundo.estado().silueta === null && !mundo.raiz.children.some(c => c.name === 'silueta'), 'sin silueta en el índice, todo sigue como antes');
  mundo.cerrar();
}
console.log(`✓ la silueta lejana: ${n} pruebas`);
