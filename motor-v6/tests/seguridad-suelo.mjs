/* La red de seguridad del suelo (fisica/seguridad.js): el muro de pendiente y el último punto seguro de la vía.
   Run City, pedido del autor del 7‑dic, § 3.1: «una pendiente máxima por vehículo (más allá, una pared que desliza,
   choquePared; nunca una rampa al vacío) y una vuelta al último punto seguro de la vía». */
import assert from 'node:assert/strict';
import { muroDePendiente, pendienteMaxima, PENDIENTE_MAXIMA, PuntoSeguro } from '../src/fisica/seguridad.js';
import { choquePared, pasoArcade } from '../src/fisica/arcade.js';

/* el banco: una vía de 8 m de ancho por x = 0 (de |x| ≤ 4), sobre un terraplén; a los lados el suelo cae 3 m en 2 m (150 %).
   Más allá de x = 40 sube una ladera del 60 % (para ver el tope de cada vehículo) */
const suelo = (x, z) => {
  const ax = Math.abs(x);
  if (ax <= 4) return { h: 10, via: true };
  if (ax <= 6) return { h: 10 - (ax - 4) * 1.5, via: false };
  if (x > 40) return { h: 7 + (x - 40) * 0.6, via: false };
  return { h: 7, via: false };
};

/* 1. lo de siempre: en la vía y en el plano, libre; un andén de 0,2 m no es pared */
{
  const r = muroDePendiente({ desde: [0, 0], quiso: [0.1, 0.18], suelo, limite: 0.4 });
  assert.equal(r.muro, false); assert.deepEqual(r.quedo, [0.1, 0.18]);
  const anden = (x, z) => ({ h: x > 1 ? 0.2 : 0, via: false });
  assert.equal(muroDePendiente({ desde: [0.9, 0], quiso: [1.1, 0], suelo: anden, limite: 0.3 }).muro, false);
}
/* 2. el borde con caída: salir de la vía hacia la caída es una pared; el paso queda a lo largo del borde (z), sin salir en x */
{
  const r = muroDePendiente({ desde: [3.6, 0], quiso: [3.75, 0.1], suelo, limite: 0.45 });
  assert.equal(r.muro, true); assert.ok(r.pendiente > 0.45, 'midió la caída (la pendiente del suelo que frenó)');
  assert.ok(Math.abs(r.quedo[0] - 3.6) < 1e-9, 'no avanza hacia la caída'); assert.ok(Math.abs(r.quedo[1] - 0.1) < 1e-9, 'sigue por el borde');
}
/* 3. el tope de cada vehículo: la ladera del 60 % la sube a pie, no en bici ni en carro */
{
  const desde = [41, 0], quiso = [41.15, 0];
  assert.equal(muroDePendiente({ desde, quiso, suelo, limite: pendienteMaxima('foot') }).muro, false);
  assert.equal(muroDePendiente({ desde, quiso, suelo, limite: pendienteMaxima('bike') }).muro, true);
  assert.equal(muroDePendiente({ desde, quiso, suelo, limite: pendienteMaxima('auto') }).muro, true);
  assert.equal(muroDePendiente({ desde, quiso, suelo, limite: pendienteMaxima('jetpack') }).muro, false);
  assert.equal(pendienteMaxima('desconocido'), 0.4);
  assert.ok(Object.values(PENDIENTE_MAXIMA).every(v => v >= 0.3), 'nadie queda sin subir una calle del 30 %');
}
/* 4. ya en la ladera empinada (la bici en el 60 %): puede bajar, no subir */
{
  assert.equal(muroDePendiente({ desde: [45, 0], quiso: [44.85, 0], suelo, limite: 0.4 }).muro, false, 'baja');
  assert.equal(muroDePendiente({ desde: [45, 0], quiso: [45.15, 0], suelo, limite: 0.4 }).muro, true, 'no sube');
}
/* 5. el suelo que no ha llegado (el sector sin cargar) es pared, sin deslizar: nadie cae al vacío */
{
  const hueco = (x, z) => x > 2 ? null : { h: 5, via: true };
  const r = muroDePendiente({ desde: [1.5, 0], quiso: [1.7, 0.05], suelo: hueco, limite: 0.9 });
  assert.equal(r.muro, true); assert.deepEqual(r.quedo, [1.5, 0]);
  assert.equal(muroDePendiente({ desde: [0.5, 0], quiso: [0.7, 0], suelo: hueco, limite: 0.9 }).muro, false, 'lejos del hueco, libre');
}
/* 6. la vía se anda aunque el relieve bajo ella sea empinado (una calle en la ladera: el relieve de 10 m bajo la cinta cae al
   60 %), y a la vía se entra desde el suelo de al lado; pero un escalón de 3 m hasta la vía es una pared */
{
  const ladera = (x, z) => ({ h: x * 0.6, via: Math.abs(x) <= 4 });
  assert.equal(muroDePendiente({ desde: [3, 0], quiso: [3, 0.18], suelo: ladera, limite: 0.3 }).muro, false, 'por la calle de la ladera');
  const plano = (x, z) => ({ h: 7, via: x < 5.5 });
  assert.equal(muroDePendiente({ desde: [6, 0], quiso: [5.85, 0], suelo: plano, limite: 0.3 }).muro, false, 'entra a la vía');
  const escalon = (x, z) => x < 5.5 ? { h: 10, via: true } : { h: 7, via: false };
  assert.equal(muroDePendiente({ desde: [6.2, 0], quiso: [6.05, 0], suelo: escalon, limite: 0.9 }).muro, true, 'el escalón de 3 m');
}
/* 7. la prueba de manejo: una bici a 11 m/s va en diagonal (30°) hacia el borde, 60 s con la palanca hacia la caída.
   Nunca sale de la vía (|x| ≤ 4 + su paso), con choquePared desliza por el borde sin frenar en seco */
{
  let e = { x: 0, z: 0, velocidad: 11, rumbo: Math.PI / 6 }, roce = 0, max = 0, golpes = 0;
  const dt = 1 / 60, VMAX = 11;
  for (let i = 0; i < 60 * 60; i++) {
    const n = pasoArcade(e, { avance: 1, giro: 0 }, dt, { velocidadMax: VMAX });
    const m = muroDePendiente({ desde: [e.x, e.z], quiso: [n.x, n.z], suelo, limite: pendienteMaxima('bike') });
    const ch = choquePared({ desde: [e.x, e.z], quiso: [n.x, n.z], quedo: m.quedo, velocidad: n.velocidad, rumbo: n.rumbo, rozando: roce > 0, velocidadMax: VMAX, dt });
    if (ch.golpe) golpes++;
    roce = ch.tipo === 'libre' ? Math.max(0, roce - dt) : 0.15;
    e = { x: m.quedo[0], z: m.quedo[1], velocidad: ch.tipo === 'libre' ? n.velocidad : ch.velocidad, rumbo: ch.tipo === 'libre' ? n.rumbo : ch.rumbo };
    max = Math.max(max, Math.abs(e.x));
  }
  assert.ok(max <= 4.3, `no se fue por el borde: |x| máx ${max.toFixed(2)} m`);
  assert.ok(e.z > 400, `siguió por el borde: ${e.z.toFixed(0)} m`); assert.ok(e.velocidad > 0.7 * 11 - 1e-9, `a buena velocidad: ${e.velocidad.toFixed(2)} m/s`);
  assert.equal(golpes, 0, 'de refilón no hay golpe');
}
/* 7b. (5.9.1) la bajada del 42 % (la Calle 56FE de Trece de Noviembre): la vía de 7 m baja por la línea de máxima pendiente y la
   ladera de al lado cae igual (45 %). Arrimarse al borde no es una pared; pero si al lado el suelo cae de lado (una ladera del 60 %
   que se va hacia afuera), sí, y en la calle plana el tope sigue siendo el del vehículo */
{
  const bajada = (x, z) => ({ h: 100 - 0.42 * z - (Math.abs(x) > 3.5 ? 0.03 * z : 0), via: Math.abs(x) <= 3.5 });
  const r = muroDePendiente({ desde: [3.4, 10], quiso: [3.55, 10.2], suelo: bajada, limite: pendienteMaxima('scooter') });
  assert.equal(r.muro, false, 'el borde de la bajada no es una pared');
  const cae = (x, z) => ({ h: 100 - 0.42 * z - Math.max(0, Math.abs(x) - 3.5) * 0.6, via: Math.abs(x) <= 3.5 });
  assert.equal(muroDePendiente({ desde: [3.4, 10], quiso: [3.6, 10.1], suelo: cae, limite: pendienteMaxima('auto') }).muro, true, 'la ladera que cae de lado sí');
  const plana = (x, z) => ({ h: Math.abs(x) <= 3.5 ? 50 : 50 - 0.42 * (z - 10), via: Math.abs(x) <= 3.5 });   // sin escalón en z = 10
  assert.equal(muroDePendiente({ desde: [3.4, 10], quiso: [3.55, 10.2], suelo: plana, limite: pendienteMaxima('scooter') }).muro, true, 'desde la calle plana, el tope del vehículo');
}
/* 8. el punto seguro: guarda la vía cada medio segundo; el atasco son 3 s empujando sin avanzar; vuelve a 3 m o más */
{
  const ps = new PuntoSeguro(), dt = 1 / 60;
  for (let i = 0; i <= 120; i++) ps.anotar({ x: 0, z: i * 0.1, y: 10 }, { seguro: true, empuja: true, dt });   // 12 m por la vía en 2 s
  assert.ok(ps.puntos.length >= 4, 'guardó la vía'); assert.equal(ps.atascado(), false);
  for (let i = 0; i < 60 * 2.9; i++) ps.anotar({ x: 7, z: 12, y: 7 }, { seguro: false, empuja: true, dt });
  assert.equal(ps.atascado(), false, 'todavía no');
  for (let i = 0; i < 10; i++) ps.anotar({ x: 7, z: 12, y: 7 }, { seguro: false, empuja: true, dt });
  assert.equal(ps.atascado(), true, 'atascado tras 3 s');
  const p = ps.ultimo([7, 12]); assert.ok(p && Math.hypot(p.x - 7, p.z - 12) >= 3 && p.y === 10, 'vuelve a la vía');
  ps.reiniciar(); assert.equal(ps.atascado(), false);
  assert.equal(ps.atascado({ y: 10 - 26 }), true, 'la caída al vacío');
  ps.anotar({ x: 7, z: 12, y: 7 }, { seguro: false, empuja: false, dt }); assert.equal(ps.atascado(), false, 'sin empujar no hay atasco');
}
assert.throws(() => muroDePendiente({ desde: [0, 0], quiso: [NaN, 0], suelo, limite: 0.4 }), RangeError);
console.log('✓ la red de seguridad del suelo: el borde con caída es una pared que desliza (60 s a 11 m/s contra él, sin salir), el tope de cada vehículo, el suelo sin cargar, y la vuelta al último punto seguro de la vía');
