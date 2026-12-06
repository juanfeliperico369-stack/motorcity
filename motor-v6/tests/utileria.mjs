/* Motor City 6 · la utilería liviana de PAKO 2 (A‑P5 y A‑P15): conos, cajas y materas que salen volando con un impulso
   barato y vuelven a su lugar. En el paso fijo del bucle, sin Math.random:
   - quieta no se mueve sola; rozarla despacio no la lanza; a 10 m/s sale hacia adelante y hacia arriba, gira, cae,
     rebota, se arrastra, se acuesta y, quieta 1,2 s, se encoge y desaparece;
   - la caja y la matera, más pesadas, llegan menos lejos que el cono;
   - nunca queda debajo del suelo, también en una ladera;
   - vuelve a su casa a los 6 s creciendo, pero no mientras haya alguien encima;
   - la piscina tiene tope: con 60 piezas golpeadas, nunca vuelan más de 24 a la vez;
   - quieta no cuesta: con 2000 piezas, cada paso revisa solo las de las celdas vecinas;
   - es determinista: dos corridas iguales dan lo mismo. */
import assert from 'node:assert/strict';
import { Utileria, TIPOS_UTILERIA, PERFIL_UTILERIA as P, ESTADOS_UTILERIA as E } from '../src/fisica/utileria.js';

const dt = 1 / 60;
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

/* el jugador va en línea recta por z a la rapidez v, desde z0; devuelve lo que pasó con la pieza 'p' */
function golpe(tipo, v, { terreno = null, segundos = 4 } = {}) {
  const u = new Utileria([{ id: 'p', tipo, x: 0, z: 5 }], { terreno });
  const q = u.piezas[0]; let z = 0, lanzada = null, alto = 0, bajoSuelo = 0, golpes = 0, quietaEn = null, encogeEn = null, ausenteEn = null, inclinacion = 0;
  for (let i = 0; i < 60 * segundos; i++) {
    z += v * dt;
    golpes += u.paso(dt, [{ x: 0, z, vx: 0, vz: v, radio: 0.4 }]).length;
    if (lanzada === null && q.estado === E.VUELA) lanzada = i * dt;
    alto = Math.max(alto, q.y - (terreno ? terreno(q.x, q.z) : 0));
    if (q.y < (terreno ? terreno(q.x, q.z) : 0) - 1e-9) bajoSuelo++;
    if (quietaEn === null && q.estado === E.VUELA && q.quieta > 0) { quietaEn = i * dt; inclinacion = q.inclinacion; }
    if (encogeEn === null && q.estado === E.ENCOGE) encogeEn = i * dt;
    if (ausenteEn === null && q.estado === E.AUSENTE) ausenteEn = i * dt;
  }
  return { u, q, lanzada, alto, bajoSuelo, golpes, quietaEn, encogeEn, ausenteEn, inclinacion, lejos: Math.hypot(q.x - q.casa.x, q.z - q.casa.z) };
}

/* ---- quieta no se mueve; rozarla despacio no la lanza ---- */
{
  const u = new Utileria([{ id: 'c', tipo: 'cono', x: 0, z: 0 }]);
  for (let i = 0; i < 120; i++) u.paso(dt, []);
  ok(u.piezas[0].estado === E.QUIETA && u.piezas[0].x === 0 && u.piezas[0].z === 0, 'quieta, sin nadie, no se mueve');
  let z = -2; for (let i = 0; i < 240; i++) { z += 1 * dt; u.paso(dt, [{ x: 0, z, vx: 0, vz: 1, radio: 0.4 }]); }
  ok(u.piezas[0].estado === E.QUIETA, 'pasar encima a 1 m/s (caminando) no la lanza');
}

/* ---- a 10 m/s: sale volando hacia adelante, cae, se acuesta, se encoge y desaparece ---- */
const cono = golpe('cono', 10);
{
  ok(cono.golpes === 1 && cono.lanzada !== null, `el cono sale volando una sola vez (${cono.golpes} golpe)`);
  ok(cono.alto > 0.3 && cono.alto < 2.5, `sube un poco (${cono.alto.toFixed(2)} m)`);
  ok(cono.q.z - cono.q.casa.z > 3, `y sale hacia adelante, por donde iba el golpe (${(cono.q.z - cono.q.casa.z).toFixed(1)} m)`);
  ok(cono.lejos > 4 && cono.lejos < 20, `cae a ${cono.lejos.toFixed(1)} m de su casa`);
  ok(cono.bajoSuelo === 0, 'nunca queda debajo del suelo');
  ok(cono.quietaEn !== null && Math.abs(Math.abs(cono.inclinacion) - Math.PI / 2) < 1e-9, 'se queda quieto acostado de lado');
  ok(cono.encogeEn !== null && cono.encogeEn - cono.quietaEn >= P.quietaSeg - 0.02 && cono.encogeEn - cono.quietaEn <= P.quietaSeg + 0.05, `quieto ${P.quietaSeg} s, se encoge (${(cono.encogeEn - cono.quietaEn).toFixed(2)} s)`);
  ok(cono.ausenteEn !== null && cono.ausenteEn - cono.encogeEn <= P.encogerSeg + 0.05, `y desaparece en ${P.encogerSeg} s`);
}

/* ---- más pesada, menos lejos ---- */
{
  const caja = golpe('caja', 10), matera = golpe('matera', 10);
  ok(caja.lanzada !== null && matera.lanzada !== null, 'la caja y la matera también salen');
  ok(caja.lejos < cono.lejos && matera.lejos < caja.lejos, `el cono llega más lejos (${cono.lejos.toFixed(1)} m) que la caja (${caja.lejos.toFixed(1)} m) y la caja más que la matera (${matera.lejos.toFixed(1)} m)`);
  const r = Math.round(caja.inclinacion / (Math.PI / 2));
  ok(Math.abs(caja.inclinacion - r * Math.PI / 2) < 1e-9, 'la caja queda sobre una de sus caras');
}

/* ---- en una ladera, nunca debajo del suelo ---- */
{
  const ladera = (x, z) => 0.35 * z + 0.1 * x;
  const l = golpe('cono', 14, { terreno: ladera });
  ok(l.lanzada !== null && l.bajoSuelo === 0, `en una ladera del 35 %, a 14 m/s, nunca queda debajo del suelo (alto ${l.alto.toFixed(2)} m)`);
}

/* ---- vuelve a su casa, creciendo, pero no con alguien encima ---- */
{
  const u = new Utileria([{ id: 'v', tipo: 'cono', x: 0, z: 5 }]), q = u.piezas[0];
  let z = 0; for (let i = 0; i < 60; i++) { z += 10 * dt; u.paso(dt, [{ x: 0, z, vx: 0, vz: 10 }]); }
  ok(q.estado === E.VUELA, 'golpeado');
  let t = 0; while (q.estado !== E.AUSENTE && t < 10) { u.paso(dt, []); t += dt; }
  ok(q.estado === E.AUSENTE, `desaparece (${t.toFixed(1)} s)`);
  /* alguien parado en su casa: no vuelve */
  for (let i = 0; i < 60 * (P.vueltaSeg + 2); i++) u.paso(dt, [{ x: 0.5, z: 5, vx: 0, vz: 0 }]);
  ok(q.estado === E.AUSENTE, 'con alguien encima de su casa, no vuelve');
  /* se va: vuelve creciendo */
  u.paso(dt, [{ x: 30, z: 30, vx: 0, vz: 0 }]);
  ok(q.estado === E.CRECE && q.x === 0 && q.z === 5 && q.escala < 0.2, 'al irse, vuelve a su casa creciendo');
  for (let i = 0; i < 60; i++) u.paso(dt, []);
  ok(q.estado === E.QUIETA && q.escala === 1 && q.inclinacion === 0, 'y queda de pie como estaba');
  ok(u.estado().quietas === 1 && u.estado().lanzadas === 1, 'el estado lo cuenta');
}

/* ---- la piscina tiene tope ---- */
{
  const piezas = Array.from({ length: 60 }, (_, i) => ({ id: 'f' + i, tipo: i % 3 === 0 ? 'caja' : 'cono', x: (i % 2) * 0.3, z: 2 + i * 1.5 }));
  const u = new Utileria(piezas);
  let z = 0, maximo = 0;
  for (let i = 0; i < 60 * 8; i++) { z += 12 * dt; u.paso(dt, [{ x: 0, z, vx: 0, vz: 12, radio: 0.6 }]); maximo = Math.max(maximo, u.vuelan.length); }
  ok(u.lanzadas >= 55, `una carrera por una fila de 60 piezas las golpea casi todas (${u.lanzadas})`);
  ok(maximo <= P.tope, `nunca vuelan más de ${P.tope} a la vez (máximo ${maximo})`);
}

/* ---- quieta no cuesta: solo se revisan las de las celdas vecinas ---- */
{
  const piezas = []; for (let i = 0; i < 2000; i++) piezas.push({ id: 'm' + i, tipo: ['cono', 'caja', 'matera'][i % 3], x: (i % 50) * 9.7, z: Math.floor(i / 50) * 9.3 });
  const u = new Utileria(piezas);
  let peor = 0, x = 3, z = 3;
  for (let i = 0; i < 60 * 20; i++) { x += 8 * dt; z += 6 * dt; u.paso(dt, [{ x, z, vx: 8, vz: 6 }, { x: 200, z: 100, vx: -10, vz: 0 }]); peor = Math.max(peor, u.revisadas); }
  ok(peor <= 40, `con 2000 piezas y dos que se mueven, un paso revisa como mucho ${peor} (las de las celdas vecinas)`);
}

/* ---- determinista ---- */
{
  const a = golpe('cono', 11.5), b = golpe('cono', 11.5);
  ok(a.q.x === b.q.x && a.q.z === b.q.z && a.q.inclinacion === b.q.inclinacion && a.ausenteEn === b.ausenteEn, 'dos corridas iguales dan lo mismo');
  assert.throws(() => new Utileria([{ id: 'x', tipo: 'piano', x: 0, z: 0 }]), /inválida/);
  assert.throws(() => new Utileria([{ id: 'x', tipo: 'cono', x: 0, z: 0 }, { id: 'x', tipo: 'caja', x: 1, z: 1 }]), /inválida/);
  ok(Object.keys(TIPOS_UTILERIA).length === 3, 'tres tipos: cono, caja y matera');
}

/* ---- el dibujo: una malla por parte, y solo se rehace lo que cambió ---- */
{
  const { CapaUtileria } = await import('../src/render/utileria.js');
  const u = new Utileria([{ id: 'a', tipo: 'cono', x: 0, z: 5 }, { id: 'b', tipo: 'caja', x: 20, z: 5 }, { id: 'c', tipo: 'matera', x: 40, z: 5 }, { id: 'd', tipo: 'cono', x: 60, z: 5 }]);
  const capa = new CapaUtileria(u);
  const mallas = capa.raiz.children;
  ok(mallas.length === 5 && mallas.every(m => m.isInstancedMesh), `cinco mallas por instancias: el cono y su base, la caja, la matera y su arbusto (${mallas.length})`);
  ok(capa.lotes.cono[0].count === 2 && capa.lotes.caja[0].count === 1 && capa.lotes.matera[1].count === 1, 'una instancia por pieza');
  const matriz = (malla, k) => { const m = new (capa._o.matrix.constructor)(); malla.getMatrixAt(k, m); return m.elements.slice(); };
  const antesA = matriz(capa.lotes.cono[0], 0), antesD = matriz(capa.lotes.cono[0], 1);
  ok(Math.abs(antesA[13] - TIPOS_UTILERIA.cono.alto / 2) < 0.03, `de pie, el cono está apoyado en el suelo (centro a ${antesA[13].toFixed(2)} m)`);
  ok(capa.actualizar() === 0, 'sin golpes, no se rehace nada');
  let z = 0; for (let i = 0; i < 40; i++) { z += 10 * dt; u.paso(dt, [{ x: 0, z, vx: 0, vz: 10 }]); }
  const rehechas = capa.actualizar();
  ok(rehechas === 1, `tras el golpe se rehace solo el cono golpeado (${rehechas})`);
  ok(JSON.stringify(matriz(capa.lotes.cono[0], 0)) !== JSON.stringify(antesA) && JSON.stringify(matriz(capa.lotes.cono[0], 1)) === JSON.stringify(antesD), 'su matriz cambió y la del otro cono no');
  capa.cerrar();
  ok(capa.raiz.children.length === 0 && capa.actualizar() === 0, 'al cerrar, suelta las mallas');
}

console.log(`✓ la utilería que sale volando (A‑P5, A‑P15): ${n} pruebas · el cono cae a ${cono.lejos.toFixed(1)} m y sube ${cono.alto.toFixed(2)} m a 10 m/s`);
