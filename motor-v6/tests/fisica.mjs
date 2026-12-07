import assert from 'node:assert/strict';
import { pasoArcade, VELOCIDADES, MULTIPLICADORES, velocidadVehiculo } from '../src/fisica/arcade.js';
const dt = 1 / 60;
function sim(cuerpo, entrada, n, opciones) { for (let i = 0; i < n; i++) cuerpo = pasoArcade(cuerpo, entrada, dt, opciones); return cuerpo; }
for (const id of Object.keys(MULTIPLICADORES)) {
  const max = velocidadVehiculo(id), cfg = { velocidadMax: max };
  const acelerado = sim({}, { avance: 1 }, 108, cfg);
  assert.ok(Math.abs(acelerado.velocidad - max) < 1e-9, `${id}: aceleración`);
  assert.ok(Math.abs(sim(acelerado, { freno: true }, 42, cfg).velocidad) < 1e-9, `${id}: frenada`);
  assert.ok(Math.abs(sim(acelerado, {}, 81, cfg).velocidad) < 1e-9, `${id}: rodar`);
}
const pie = sim({}, { avance: 1 }, 15, { velocidadMax: VELOCIDADES.caminar, pie: true });
assert.ok(Math.abs(pie.velocidad - 3.5) < 1e-9);
const gira = sim({ velocidad: 5.5 }, { avance: .5, giro: 1 }, 30, {});
assert.ok(Math.abs(gira.rumbo - Math.PI / 2) < 1e-9);
assert.ok(pasoArcade({ velocidad: 5.5 }, { avance: .5, giro: 1 }, dt).rumbo > 0);
assert.throws(() => velocidadVehiculo('desconocido'), RangeError);
console.log(`✓ ${Object.keys(MULTIPLICADORES).length} vehículos: acelerar 1,8 s, frenar 0,7 s y rodar 1,35 s; giro y pie`);

// Los 17 identificadores y valores son el contrato de RunRunZero/src/data.js.
assert.deepEqual(MULTIPLICADORES, { foot: .62, quad: .8, inline: .86, skate: .84, long: .88, scooter: .85, uni: .83, bike: .96, trike: .88, ebike: 1, escooter: .98, euc: 1, moped: 1.06, moto: 1.14, auto: 1.18, camion: 1.05, jetpack: 1.1 });
assert.ok(Math.abs(velocidadVehiculo('bike') - 11) < 1e-12);
assert.ok(Math.abs(velocidadVehiculo('foot') - 11 * .62 / .96) < 1e-12);
for (const id of Object.keys(MULTIPLICADORES)) {
  const max = velocidadVehiculo(id), cfg = { velocidadMax: max };
  assert.ok(Math.abs(sim({}, { avance: 1 }, 54, cfg).velocidad - max / 2) < 1e-9, id);
  assert.ok(Math.abs(sim({ velocidad: max }, { freno: true }, 21, cfg).velocidad - max / 2) < 1e-9, id);
  assert.ok(Math.abs(sim({ velocidad: max }, {}, 27, cfg).velocidad - max * 2 / 3) < 1e-9, id);
}
// En 2 s alcanza 10 m/s a los 1,8 s: 9 m acelerando + 2 m uniforme.
assert.ok(Math.abs(pasoArcade({}, { avance: 1 }, 2, { velocidadMax: 10 }).z - 11) < 1e-12);
// En una frenada de 2 s solo se mueve durante los primeros 0,7 s.
assert.ok(Math.abs(pasoArcade({ velocidad: 10 }, { freno: true }, 2, { velocidadMax: 10 }).z - 3.5) < 1e-12);
assert.equal(pasoArcade({ velocidad: 10 }, {}, 0, { velocidadMax: 10 }).z, 0);
assert.throws(() => pasoArcade({}, {}, -1), RangeError);
/* A‑P9: por encima del máximo no hay error; la velocidad baja suave hacia el máximo (14 → 11 m/s en menos de medio segundo
   con la rampa de 1,8 s) y nunca por debajo de la meta */
{
  let c = pasoArcade({ velocidad: 14 }, { avance: 1 }, 1 / 60, { velocidadMax: 11 });
  assert.ok(c.velocidad < 14 && c.velocidad > 11, 'baja un poco en el primer paso: ' + c.velocidad);
  for (let i = 0; i < 30; i++) c = pasoArcade(c, { avance: 1 }, 1 / 60, { velocidadMax: 11 });
  assert.ok(Math.abs(c.velocidad - 11) < 1e-9, 'en medio segundo llega al máximo: ' + c.velocidad);
  assert.ok(pasoArcade({ velocidad: 14 }, { freno: true }, 1 / 60, { velocidadMax: 11 }).velocidad < pasoArcade({ velocidad: 14 }, { avance: 1 }, 1 / 60, { velocidadMax: 11 }).velocidad, 'frenando baja más rápido');
  assert.throws(() => pasoArcade({ velocidad: -1 }, {}, 1 / 60), RangeError);
}

const { crearRecorrido, avanzarRecorrido } = await import('../src/fisica/recorrido.js');
const ruta = crearRecorrido([{ x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 }, { x: 3, y: 4, z: 10 }]);
assert.equal(ruta.longitud, 15);
assert.deepEqual(avanzarRecorrido(ruta, 0, 2, 2.5), { s: 5, x: 3, y: 4, z: 0, extremo: false });
assert.deepEqual(avanzarRecorrido(ruta, 5, 2, 2), { s: 9, x: 3, y: 4, z: 4, extremo: false });
assert.deepEqual(avanzarRecorrido(ruta, 9, -2, 3), { s: 3, x: 1.7999999999999998, y: 2.4, z: 0, extremo: false });
assert.equal(avanzarRecorrido(ruta, 14, 10, 5).s, 15);
assert.equal(avanzarRecorrido(ruta, 1, -10, 5).s, 0);
assert.throws(() => crearRecorrido([{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }]), RangeError);
assert.throws(() => avanzarRecorrido(ruta, 0, 1, -1), RangeError);
console.log('✓ perfiles de carrera, curvas intermedias, saturación y recorrido 3D');

/* A‑P3 · el choque que desliza (choquePared): una pared en z = 0 (lo sólido, z < 0) y un cuerpo de 0,4 m que la busca con
   el ángulo θ, a toda marcha en bici (11 m/s) y sin tocar el giro. La pared lo saca como lo hace el mundo (resolver). */
{
  const { choquePared, CHOQUE_PARED } = await import('../src/fisica/arcade.js');
  const R = 0.4, VMAX = 11, resolver = (x, z) => z < R ? [x, R + 0.01] : [x, z];
  const ang = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  function contraLaPared(thetaGrados, v0 = VMAX, segundos = 1) {
    const th = thetaGrados * Math.PI / 180;
    let e = { x: 0, z: R + 0.01 + 0.3, velocidad: v0, rumbo: Math.atan2(Math.cos(th), -Math.sin(th)) }, roce = 0;
    const r = { impacto: null, golpes: 0, zMin: Infinity, vMaxContacto: 0, bajoTrasImpacto: false, tipos: new Set() };
    for (let i = 0; i < segundos * 60; i++) {
      const n = pasoArcade(e, { avance: 1, giro: 0 }, dt, { velocidadMax: VMAX });
      const quedo = resolver(n.x, n.z);
      const ch = choquePared({ desde: [e.x, e.z], quiso: [n.x, n.z], quedo, velocidad: n.velocidad, rumbo: n.rumbo, rozando: roce > 0, velocidadMax: VMAX, dt });
      r.tipos.add(ch.tipo);
      if (ch.tipo !== 'libre') {
        if (!r.impacto) r.impacto = { antes: n.velocidad, despues: ch.velocidad, tipo: ch.tipo, angulo: ch.angulo * 180 / Math.PI };
        else { if (ch.velocidad < e.velocidad - 1e-9 && ch.tipo === 'roce') r.bajoTrasImpacto = true; r.vMaxContacto = Math.max(r.vMaxContacto, ch.velocidad); }
        if (ch.golpe) r.golpes++;
        roce = 0.15;
      } else roce = Math.max(0, roce - dt);
      e = { ...n, x: quedo[0], z: quedo[1], velocidad: ch.velocidad, rumbo: ch.rumbo };
      r.zMin = Math.min(r.zMin, e.z);
    }
    return { ...r, fin: e };
  }
  /* de refilón: conserva el 70 % o más, sin golpe, sigue de largo por el borde y nunca entra en la pared */
  for (const g of [10, 30, 50, 59]) {
    const r = contraLaPared(g);
    assert.equal(r.impacto.tipo, 'roce', `${g}°: es un roce`);
    assert.ok(Math.abs(r.impacto.angulo - g) < 0.5, `${g}°: mide el ángulo (${r.impacto.angulo.toFixed(2)}°)`);
    assert.ok(r.impacto.despues >= 0.7 * r.impacto.antes - 1e-9, `${g}°: conserva el 70 % (${r.impacto.despues.toFixed(2)} de ${r.impacto.antes.toFixed(2)})`);
    assert.ok(Math.abs(r.impacto.despues - r.impacto.antes * Math.max(0.7, Math.cos(g * Math.PI / 180))) < 1e-9, `${g}°: 70 % o cos θ, lo que sea más`);
    assert.equal(r.golpes, 0, `${g}°: de refilón no hay golpe (ni caída)`);
    assert.ok(!r.bajoTrasImpacto, `${g}°: mientras roza no se cobra otra vez`);
    assert.ok(r.zMin >= R, `${g}°: nunca entra en la pared (z mínimo ${r.zMin.toFixed(3)})`);
    assert.ok(Math.abs(ang(r.fin.rumbo, Math.PI / 2)) < 2 * Math.PI / 180, `${g}°: en un segundo ya va a lo largo del borde (rumbo ${(r.fin.rumbo * 180 / Math.PI).toFixed(1)}°)`);
    assert.ok(r.fin.x > 0.7 * VMAX * 0.75, `${g}°: siguió de largo por el borde (${r.fin.x.toFixed(2)} m en 1 s)`);
    assert.ok(r.fin.velocidad > 0.95 * VMAX, `${g}°: vuelve a toda marcha (${r.fin.velocidad.toFixed(2)} m/s)`);
  }
  /* de frente: queda lo que va por el borde, es un golpe a más de 8,5 m/s y empujando no se acumulan pérdidas ni se gana */
  for (const g of [61, 70, 90]) {
    const r = contraLaPared(g), c = Math.cos(g * Math.PI / 180);
    assert.equal(r.impacto.tipo, 'frontal', `${g}°: es de frente`);
    assert.ok(Math.abs(r.impacto.despues - r.impacto.antes * c) < 1e-9, `${g}°: queda v·cos θ (${r.impacto.despues.toFixed(2)})`);
    assert.equal(r.golpes, 1, `${g}°: un solo golpe al tocarla a toda marcha`);
    assert.ok(r.vMaxContacto <= VMAX * c + 1e-9, `${g}°: empujando, la rapidez no pasa de velocidadMax·cos θ (${r.vMaxContacto.toFixed(2)})`);
    assert.ok(r.zMin >= R, `${g}°: nunca entra en la pared`);
    /* a 90° no avanza por el borde: entre toque y toque (la pared lo deja a 1 cm) apenas arranca, y al tocarla vuelve a 0 */
    if (g === 90) assert.ok(Math.abs(r.fin.x) < 0.01 && r.vMaxContacto < 1e-9 && r.fin.velocidad < 1, `90°: de frente se queda quieto (x ${r.fin.x.toFixed(3)}, v ${r.fin.velocidad.toFixed(2)})`);
    if (g === 70) assert.ok(r.fin.x > 0.5 && r.fin.x < VMAX * c * c + 0.2, `70°: se arrastra despacio por el borde (${r.fin.x.toFixed(2)} m en 1 s)`);
  }
  assert.equal(contraLaPared(90, 6).golpes, 0, 'a 6 m/s, de frente, no es golpe');
  /* el umbral del golpe, justo al tocar de frente (en la simulación el cuerpo acelera antes de llegar a la pared) */
  const deFrente = v => choquePared({ desde: [0, 0.42], quiso: [0, 0.39], quedo: [0, 0.41], velocidad: v, rumbo: Math.PI });
  assert.equal(deFrente(8.4).golpe, false, 'a 8,4 m/s, de frente, no es golpe');
  assert.equal(deFrente(8.6).golpe, true, 'a 8,6 m/s sí');
  assert.equal(choquePared({ desde: [0, 0.42], quiso: [0, 0.39], quedo: [0, 0.41], velocidad: 11, rumbo: Math.PI, rozando: true }).golpe, false, 'empujando la misma pared no se repite el golpe');
  /* lejos de la pared no pasa nada */
  {
    const ch = choquePared({ desde: [0, 2], quiso: [0.18, 2], quedo: [0.18, 2], velocidad: 11, rumbo: Math.PI / 2 });
    assert.deepEqual(ch, { tipo: 'libre', velocidad: 11, rumbo: Math.PI / 2, angulo: 0, golpe: false });
  }
  /* el empujón que no va contra el avance (por ejemplo, alejándose de una esquina) no frena */
  {
    const ch = choquePared({ desde: [0, 0.405], quiso: [0, 0.5], quedo: [0, 0.6], velocidad: 5, rumbo: 0 });
    assert.equal(ch.tipo, 'roce'); assert.equal(ch.velocidad, 5); assert.equal(ch.golpe, false);
  }
  assert.throws(() => choquePared({ desde: [0, 0], quiso: [NaN, 0], quedo: [0, 0], velocidad: 1 }), RangeError);
  assert.throws(() => choquePared({ desde: [0, 0], quiso: [1, 0], quedo: [1, 0], velocidad: -1 }), RangeError);
  assert.equal(CHOQUE_PARED.refilon, Math.PI / 3); assert.equal(CHOQUE_PARED.conserva, 0.7);
  console.log('✓ A‑P3: de refilón (< 60°) conserva el 70 % o más y sigue por el borde; de frente queda v·cos θ, golpe a más de 8,5 m/s, sin acumular pérdidas');
}
