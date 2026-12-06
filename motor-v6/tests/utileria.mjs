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

/* ---- el dibujo: una malla por tipo (5.6.1), con sus partes juntas, y solo se rehace lo que cambió ---- */
{
  const { CapaUtileria } = await import('../src/render/utileria.js');
  const u = new Utileria([{ id: 'a', tipo: 'cono', x: 0, z: 5 }, { id: 'b', tipo: 'caja', x: 20, z: 5 }, { id: 'c', tipo: 'matera', x: 40, z: 5 }, { id: 'd', tipo: 'cono', x: 60, z: 5 }]);
  const capa = new CapaUtileria(u);
  const mallas = capa.raiz.children;
  ok(mallas.length === 3 && mallas.every(m => m.isInstancedMesh) && new Set(mallas.map(m => m.material)).size === 1 && mallas[0].material.vertexColors,
    `tres mallas por instancias, una por tipo, con un solo material de colores por vértice (${mallas.length})`);
  ok(capa.lotes.cono[0].count === 2 && capa.lotes.caja[0].count === 1 && capa.lotes.matera[0].count === 1, 'una instancia por pieza');
  /* las partes, juntas en la geometría de su tipo: el cono con su base va del suelo a la punta, y cada parte trae su color */
  const caja3 = g => { g.computeBoundingBox(); return g.boundingBox; }, colores = g => { const c = g.attributes.color, v = new Set(); for (let i = 0; i < c.count; i++) v.add([c.getX(i), c.getY(i), c.getZ(i)].map(x => x.toFixed(3)).join()); return v.size; };
  const bc = caja3(capa.lotes.cono[0].geometry), bm = caja3(capa.lotes.matera[0].geometry);
  ok(Math.abs(bc.min.y + TIPOS_UTILERIA.cono.alto / 2) < 1e-3 && Math.abs(bc.max.y - TIPOS_UTILERIA.cono.alto / 2) < 1e-3, `el cono va de la base a la punta: de ${bc.min.y.toFixed(3)} a ${bc.max.y.toFixed(3)} m del centro`);
  ok(Math.abs(bm.min.y + TIPOS_UTILERIA.matera.alto / 2) < 1e-3 && Math.abs(bm.max.y - TIPOS_UTILERIA.matera.alto / 2) < 1e-3, `la matera con su arbusto, de ${bm.min.y.toFixed(3)} a ${bm.max.y.toFixed(3)} m`);
  ok(colores(capa.lotes.cono[0].geometry) === 3 && colores(capa.lotes.matera[0].geometry) === 2 && colores(capa.lotes.caja[0].geometry) === 1, 'los colores de las partes: naranja, blanco y la base del cono; la matera y su arbusto; la caja');
  /* el arbusto de la matera, facetado: sus triángulos tienen la misma normal en los tres vértices */
  { const g = capa.lotes.matera[0].geometry, n = g.attributes.normal, c = g.attributes.color, verde = new (capa.material.color.constructor)(0x4d7a3a); let planos = 0, total = 0;
    for (let i = 0; i < n.count; i += 3) if (Math.abs(c.getX(i) - verde.r) < 1e-4 && Math.abs(c.getY(i) - verde.g) < 1e-4) { total++; if ([1, 2].every(j => Math.abs(n.getX(i) - n.getX(i + j)) + Math.abs(n.getY(i) - n.getY(i + j)) + Math.abs(n.getZ(i) - n.getZ(i + j)) < 1e-6)) planos++; }
    ok(total === 80 && planos === total, `el arbusto es facetado: ${planos} de sus ${total} triángulos planos`); }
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

/* ---- las piezas entran y salen con los sectores: agregar() y quitar() ---- */
{
  const u = new Utileria([{ id: 'a', tipo: 'cono', x: 0, z: 5 }]);
  const [b] = u.agregar([{ id: 'b', tipo: 'caja', x: 0, z: 25 }]);
  ok(u.estado().piezas === 2 && b.i === 1 && u.porId.get('b') === b, 'agregar suma la pieza con su lugar');
  assert.throws(() => u.agregar([{ id: 'c', tipo: 'cono', x: 1, z: 1 }, { id: 'a', tipo: 'cono', x: 2, z: 2 }]), /inválida/);
  ok(u.estado().piezas === 2 && !u.porId.has('c'), 'un id repetido no suma nada, ni las piezas buenas de la misma lista');
  /* el jugador golpea las dos; quitar la que vuela la saca de la lista de las que vuelan */
  let z = 0; for (let i = 0; i < 60 * 2.2; i++) { z += 12 * dt; u.paso(dt, [{ x: 0, z, vx: 0, vz: 12 }]); }
  ok(u.lanzadas === 2 && u.vuelan.length + u.fuera.length === 2, `las dos salen (${u.lanzadas})`);
  u.tomarCambios();
  ok(u.quitar(['a', 'nadie']) === 1 && u.estado().piezas === 1 && u.piezas[0] === null, 'quitar suelta la pieza aunque vaya volando, y la que no existe se ignora');
  ok(!u.vuelan.some(q => q.id === 'a') && !u.fuera.some(q => q.id === 'a'), 'la quitada ya no vuela ni espera su vuelta');
  ok(JSON.stringify(u.tomarQuitadas()) === '[0]' && u.tomarQuitadas().length === 0, 'el dibujo se entera una sola vez del lugar que quedó libre');
  for (let i = 0; i < 60 * 10; i++) u.paso(dt, [{ x: 50, z: 50, vx: 0, vz: 0 }]);
  ok(b.estado === E.QUIETA && b.x === 0 && b.z === 25, 'la otra sigue su vida y vuelve a su casa');
  const [a2] = u.agregar([{ id: 'a', tipo: 'matera', x: 0, z: 40 }]);
  ok(a2.i === 0 && u.piezas[0] === a2 && u.estado().piezas === 2, 'una pieza nueva ocupa el lugar libre, y el id quitado se puede volver a usar');
  ok(u.rejilla.get(u._llave(0, 5)) === undefined, 'la celda de la quitada quedó vacía');
  z = 30; for (let i = 0; i < 60 * 2; i++) { z += 12 * dt; u.paso(dt, [{ x: 0, z, vx: 0, vz: 12 }]); }
  ok(a2.estado !== E.QUIETA && u.lanzadas === 3, 'y se puede golpear');
}

/* ---- el dibujo con piezas que entran y salen: reusa los lugares (el más bajo primero), crece sin cambiar de geometría
   ni de material, y la cuenta baja cuando se sueltan los de más arriba ---- */
{
  const { CapaUtileria } = await import('../src/render/utileria.js');
  const u = new Utileria([{ id: 'c0', tipo: 'cono', x: 0, z: 0 }, { id: 'c1', tipo: 'cono', x: 3, z: 0 }]);
  const capa = new CapaUtileria(u), geo = capa.lotes.cono[0].geometry, mat = capa.lotes.cono[0].material;
  const matriz = (malla, k) => { const m = new (capa._o.matrix.constructor)(); malla.getMatrixAt(k, m); return m.elements; };
  u.agregar(Array.from({ length: 30 }, (_, i) => ({ id: 'n' + i, tipo: 'cono', x: i * 2, z: 20 })));
  ok(capa.actualizar() === 30, 'treinta conos nuevos se dibujan');
  const cono = capa.lotes.cono[0];
  ok(cono.count === 32 && capa.capacidad.cono >= 32 && cono.instanceMatrix.count >= 32, `la malla creció (${capa.capacidad.cono} lugares, ${cono.count} en uso)`);
  ok(cono.geometry === geo && cono.material === mat && capa.raiz.children.length === 3, 'con la misma geometría y el mismo material, y siguen siendo tres mallas');
  ok(capa.lotes.caja[0].count === 0 && capa.lotes.matera[0].count === 0, 'un tipo sin piezas no se dibuja (cuenta cero)');
  ok(Math.abs(matriz(cono, 0)[13] - TIPOS_UTILERIA.cono.alto / 2) < 0.03, 'lo que ya estaba dibujado se conserva al crecer');
  const k5 = capa.lugar[u.porId.get('n5').i].k;
  u.quitar(['c1', 'n5', 'n6']);   // en este orden, el último que se suelta no es el más bajo
  ok(capa.actualizar() === 3, 'tres que se quitan');
  ok(matriz(cono, k5)[0] === 0 && matriz(cono, k5)[5] === 0 && matriz(cono, k5)[10] === 0, 'su lugar queda en escala cero, sin dibujarse');
  ok(cono.count === 32, 'la cuenta no baja: los lugares libres se reusan');
  u.agregar([{ id: 'm', tipo: 'matera', x: 9, z: 9 }, { id: 'n5', tipo: 'cono', x: 70, z: 20 }]);
  capa.actualizar();
  ok(cono.count === 32 && capa.lotes.matera[0].count === 1, 'el cono nuevo ocupa un lugar libre y la matera va en su malla');
  ok(capa.lugar[u.porId.get('n5').i].k === 1, 'el más bajo de los libres: el que dejó c1');
  ok(Math.abs(matriz(cono, capa.lugar[u.porId.get('n5').i].k)[12] - 70) < 1e-6, 'y queda donde debe');
  /* una pieza quitada y otra de otro tipo en su mismo lugar, en el mismo paso */
  const im = u.porId.get('m').i;
  u.quitar(['m']); const [caja] = u.agregar([{ id: 'k', tipo: 'caja', x: 5, z: 5 }]);
  capa.actualizar();
  ok(caja.i === im && capa.lugar[im].tipo === 'caja' && capa.lotes.caja[0].count === 1, 'la caja toma el lugar de la matera en la física, y su propio lugar en su malla');
  ok(matriz(capa.lotes.matera[0], 0)[0] === 0 && capa.lotes.matera[0].count === 0, 'y la matera quitada deja de verse: sin materas, su malla no se dibuja');
  /* los conos se van: si se suelta el de más arriba, la cuenta baja hasta el último tomado; sin conos, la malla no se dibuja */
  const arriba = [...u.porId.values()].filter(q => q.tipo === 'cono').sort((a, b) => capa.lugar[b.i].k - capa.lugar[a.i].k);
  ok(capa.lugar[arriba[0].i].k === 31, 'el cono de más arriba está en el lugar 31');
  u.quitar([arriba[0].id]); capa.actualizar();
  ok(cono.count === 31, `al quitar el de más arriba, la cuenta baja (${cono.count})`);
  u.quitar(arriba.slice(1, 6).map(q => q.id)); capa.actualizar();
  ok(cono.count === capa.lugar[arriba[6].i].k + 1 && capa.libres.cono.every(k => k < cono.count), `y sigue bajando hasta el último tomado (${cono.count}), sin libres de más arriba`);
  u.quitar([...u.porId.values()].filter(q => q.tipo === 'cono').map(q => q.id)); capa.actualizar();
  ok(cono.count === 0 && capa.libres.cono.length === 0 && capa.alto.cono === 0, 'sin conos, su malla no se dibuja');
  ok(capa.lotes.caja[0].count === 1, 'la caja sigue');
  u.agregar([{ id: 'otra', tipo: 'cono', x: 1, z: 1 }]); capa.actualizar();
  ok(cono.count === 1 && capa.lugar[u.porId.get('otra').i].k === 0 && Math.abs(matriz(cono, 0)[12] - 1) < 1e-6, 'un cono nuevo vuelve a empezar en el lugar 0');
  capa.cerrar();
  ok(capa.raiz.children.length === 0, 'al cerrar, suelta las mallas');
}

console.log(`✓ la utilería que sale volando (A‑P5, A‑P15): ${n} pruebas · el cono cae a ${cono.lejos.toFixed(1)} m y sube ${cono.alto.toFixed(2)} m a 10 m/s`);
