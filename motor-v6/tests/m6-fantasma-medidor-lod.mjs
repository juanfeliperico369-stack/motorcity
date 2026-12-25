/* Motor City 6.3.0 · el fantasma exacto, el medidor de cuadro y el detalle según la distancia.
   node motor-v6/tests/m6-fantasma-medidor-lod.mjs */
import { GrabadoraEntradas, RepeticionEntradas, ReproductorEntradas } from '../src/grabado/entradas.js';
import { MedidorCuadro } from '../src/nucleo/medidor.js';
import { LodDistancia } from '../src/render/lod.js';
import { Bucle } from '../src/nucleo/bucle.js';

let ok = 0, mal = 0;
const prueba = (nombre, cond) => { if (cond) ok++; else { mal++; console.error('✗ ' + nombre); } };
const lanza = f => { try { f(); return false; } catch (e) { return true; } };

/* ── 1. El fantasma: la misma física con las entradas grabadas llega al mismo estado, bit por bit ── */
const fisica = () => ({ x: 0, z: 0, rumbo: 0, v: 0 });
const avanzar = (c, e, dt) => {      /* un carro arcade con no linealidades (para que un error mínimo se note) */
  const empuje = e.acelerar * 9 - (e.frenar ? 14 : 0) - c.v * 0.12 - Math.sign(c.v) * c.v * c.v * 0.004;
  c.v = Math.max(0, c.v + empuje * dt * (e.nitro ? 1.6 : 1));
  c.rumbo += e.giro * dt * Math.min(1.8, c.v * 0.09) * (1 - Math.min(0.5, c.v / 120));
  c.x += Math.sin(c.rumbo) * c.v * dt; c.z += Math.cos(c.rumbo) * c.v * dt;
};
const canales = { giro: 'eje', acelerar: 'eje', frenar: 'boton', nitro: 'boton' };
const g = new GrabadoraEntradas({ canales, paso: 1 / 60, semilla: 1234 });
const jugador = fisica();
let azar = 7; const rnd = () => (azar = (azar * 1103515245 + 12345) >>> 0) / 4294967296;
const bucle = new Bucle({ actualizar: dt => {
  const crudas = { giro: Math.sin(bucle.pasos * 0.031) * 0.93 + (rnd() - 0.5) * 0.01, acelerar: rnd() < 0.9 ? 1 : 0.37, frenar: bucle.pasos % 400 > 380, nitro: bucle.pasos % 600 < 45 };
  avanzar(jugador, g.registrar(crudas), dt);
} });
for (let ms = 0; ms <= 90000; ms += 1000 / 47) bucle.cuadro(ms);   /* 90 s a 47 cuadros por segundo (no coincide con 60) */
const rep = g.cerrar();
prueba('grabó cada paso del bucle', rep.n === bucle.pasos && rep.n > 5000);

const txt = rep.aTexto(), rep2 = RepeticionEntradas.desdeTexto(txt);
prueba('el texto del fantasma es corto (solo cambios)', txt.length < 60000);
const fantasma = fisica(), r = new ReproductorEntradas(rep2);
prueba('compatible con la misma partida', r.compatible(1 / 60, 1234) && !r.compatible(1 / 60, 99) && !r.compatible(1 / 30, 1234));
while (!r.termino) avanzar(fantasma, r.paso(), 1 / 60);
prueba('el fantasma llega exactamente al mismo punto', fantasma.x === jugador.x && fantasma.z === jugador.z && fantasma.rumbo === jugador.rumbo && fantasma.v === jugador.v);
prueba('el carro sí se movió', Math.hypot(jugador.x, jugador.z) > 100);
prueba('un fantasma dañado se rechaza', lanza(() => RepeticionEntradas.desdeTexto(txt.replace('"n":', '"n":1'))) && lanza(() => RepeticionEntradas.desdeTexto('hola')));
prueba('canales inválidos se rechazan', lanza(() => new GrabadoraEntradas({ canales: { giro: 'palanca' } })) && lanza(() => new GrabadoraEntradas({ canales: {} })));
const q = new GrabadoraEntradas({ canales: { giro: 'eje' } }).registrar({ giro: 3 });
prueba('los ejes se recortan a -1..1 y se cuantizan', q.giro === 1);
prueba('fuera de rango da el último paso', JSON.stringify(rep2.entradas(1e9)) === JSON.stringify(rep2.entradas(rep2.n - 1)));

/* ── 2. El medidor de cuadro ── */
let reloj = 0;
const m = new MedidorCuadro({ ventana: 120, reloj: () => reloj });
for (let k = 0; k < 300; k++) {
  m.inicio();
  m.marca('fisica'); reloj += 3; m.fin('fisica');
  m.marca('dibujo'); reloj += k % 50 === 49 ? 60 : 12; m.fin('dibujo');
  m.cierre();
}
const s = m.resumen();
prueba('la ventana guarda los últimos 120 cuadros', s.cuadros === 120 && m.total === 300);
prueba('la mediana es la del cuadro normal', s.p50 === 15);
prueba('el p99 ve el tirón', s.peor === 63 && s.p99 === 63);
prueba('cuenta los tirones', m.tirones >= 4 && m.tirones <= 6);
prueba('el tramo que más pesa es el dibujo', s.pesado === 'dibujo' && s.tramos.fisica === 3);
prueba('una pausa larga no cuenta', (() => { const n = m.total; m.inicio(); reloj += 5000; m.cierre(); return m.total === n; })());
prueba('texto para el HUD', /fps · p50 15\.0 · p95 .* ms · tirones \d+ · dibujo/.test(m.texto()));

/* ── 3. El detalle según la distancia ── */
const lod = new LodDistancia({ niveles: [40, 120, 300], histeresis: 0.1, paso: 2 });
const pos = []; for (let i = 0; i < 1000; i++) pos.push(i, 0, 0);   /* una fila de copias a 0, 1, 2… 999 m */
lod.copias(pos).actualizar(0, 0, 0);
let rs = lod.resumen();
prueba('reparte por nivel', rs.porNivel[0] === 41 && rs.porNivel[1] === 80 && rs.porNivel[2] === 180 && rs.ocultas === 699);
prueba('no repasa si la cámara casi no se movió', lod.actualizar(1, 0, 0) === false);
lod.actualizar(-3, 0, 0, true);   /* la copia 40 queda a 43 m: pasó el borde de 40 pero no el margen (44) */
prueba('histéresis: no cambia dentro del margen', lod.nivel[40] === 0);
prueba('histéresis: cambia al pasar el margen', lod.nivel[42] === 1);   /* a 45 m > 44 */
lod.actualizar(0, 0, 0, true);    /* de vuelta: la 42 a 42 m no baja hasta estar a menos de 36 m */
prueba('histéresis también al acercarse', lod.nivel[42] === 1 && lod.nivel[35] === 0);
lod.actualizar(-6, 0, 0, true);
prueba('sin parpadeo con la cámara quieta', lod.cambios === (lod.actualizar(-6, 0, 0, true), lod.cambios));
prueba('nivel lejano de un salto', new LodDistancia({ niveles: [40, 120, 300] }).nivelPara(200, 0) === 2);
const mallas = [0, 1, 2].map(() => ({ escritas: [], count: -1, instanceMatrix: {}, setMatrixAt(j, mm) { this.escritas[j] = mm.i; } }));
lod.aplicar(mallas, (i, mm) => { mm.i = i; }, {});
prueba('escribe las matrices y el número de copias', mallas.every((ml, k) => ml.count === lod.de(k).length && ml.instanceMatrix.needsUpdate) && mallas[0].escritas[0] === lod.de(0)[0]);
prueba('niveles inválidos se rechazan', lanza(() => new LodDistancia({ niveles: [50, 20] })) && lanza(() => new LodDistancia({ histeresis: 0.7 })));

console.log((mal ? '✗ ' : '✓ ') + ok + ' de ' + (ok + mal) + ' (fantasma exacto, medidor de cuadro y LOD)');
process.exit(mal ? 1 : 0);
