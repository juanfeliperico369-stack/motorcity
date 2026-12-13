/* Prueba del manejo de carreras (src/fisica/manejo-carrera.js), sin navegador: la estela, el derrape, el nitro, el modo
   adelantamiento, las llantas, los pits y el tándem, con valores que se pueden calcular a mano. */
import assert from 'node:assert/strict';
import { crearManejo, rebufo, pasoManejo, aplicarDinamica, aplicarArcade, sacudir, PERFILES, NITRO, ADELANTAR, PITS, LARGO } from '../src/fisica/manejo-carrera.js';
const dt = 1 / 60, cerca = (a, b, t, m) => assert.ok(Math.abs(a - b) <= t, `${m}: ${a} ≠ ${b} ± ${t}`);
const carro = (x, z, v = 40, rumbo = 0) => ({ x, z, v, rumbo });

/* 1. la estela: detrás y alineado, sí; al lado, atrás, en contra o quieto, no; más fuerte de cerca */
{
  const yo = carro(0, 0), a10 = rebufo(yo, [carro(0, 10)], 'calle'), a25 = rebufo(yo, [carro(0, 25)], 'calle');
  assert.ok(a10.atras > 0.2 && a10.atras <= PERFILES.calle.rebufo, 'a 10 m detrás se siente la estela: ' + a10.atras);
  assert.ok(a25.atras > 0 && a25.atras < a10.atras, 'a 25 m, menos que a 10 m');
  assert.equal(a10.lider, 0);
  for (const [o, m] of [[carro(4, 10), 'a 4 m de lado'], [carro(0, -10), 'detrás de mí'], [carro(0, 10, 40, Math.PI), 'en contra'], [carro(0, 10, 2), 'casi quieto'], [carro(0, 50), 'muy lejos']])
    assert.equal(rebufo(yo, [o], 'calle').atras, 0, m + ': sin estela');
  /* rumbo 90°: adelante es +x */
  assert.ok(rebufo(carro(0, 0, 40, Math.PI / 2), [carro(10, 0, 40, Math.PI / 2)], 'calle').atras > 0.2, 'la estela sigue el rumbo');
}
/* 2. la física del tope: con la estela, la misma potencia llega ∛(1/(1−f)) más lejos (P = c·v³) */
{
  const m = crearManejo('calle'), r = rebufo(carro(0, 0), [carro(0, 8)], 'calle'), x = pasoManejo(m, { v: 40 }, {}, dt, { rebufo: r });
  cerca(x.aire, 1 - r.atras, 1e-12, 'el aire baja lo que quita la estela');
  cerca(x.vmax, Math.cbrt(1 / (1 - r.atras)), 1e-12, 'el tope sube ∛(1/aire)');
  let v = 0, vR = 0; const pot = 30, c = 0.0045;   // un integrador de potencia constante: a = pot/v − c·v²
  for (let i = 0; i < 60 * 120; i++) { v += (pot / Math.max(v, 1) - c * v * v) * dt; vR += (pot / Math.max(vR, 1) - c * x.aire * vR * vR) * dt; }
  cerca(vR / v, x.vmax, 0.01, 'la velocidad final con la estela');
}
/* 3. el derrape: con el freno de mano, girando y rápido; gira más cerrado, pierde un poco y llena el nitro */
{
  const m = crearManejo('calle'), n0 = m.nitro;
  let x; for (let i = 0; i < 60; i++) x = pasoManejo(m, { v: 20, w: 0.5 }, { frenoMano: true, giro: 0.8 }, dt);
  assert.ok(m.derrapando && m.derrape > 0.99, 'derrapa');
  assert.ok(x.agarre > 1.7 && x.radio < 0.7 && x.alfa > 1.7 && x.giro > 1.7 && x.pierde > 1.1, 'gira más cerrado y pierde un poco');
  cerca(m.nitro - n0, NITRO.derrape_s, 0.01, 'un segundo derrapando llena la barra');
  assert.ok(m.deriva > 0.4 && m.puntos > 9, 'la cola se va hacia afuera y suma puntos');
  const quieto = crearManejo('calle'); pasoManejo(quieto, { v: 5 }, { frenoMano: true, giro: 1 }, dt);
  assert.equal(quieto.derrapando, false, 'despacio no derrapa');
  for (let i = 0; i < 120; i++) x = pasoManejo(m, { v: 20 }, { giro: 0.8 }, dt);
  assert.ok(m.derrape < 0.01 && x.giro < 1.01, 'al soltar el freno de mano vuelve a agarrar');
  assert.equal(pasoManejo(crearManejo('pista'), { v: 20 }, { frenoMano: true, giro: 1 }, dt).giro, 1, 'en la pista no hay derrape de calle');
}
/* 4. el nitro: cuesta 0,3, dura 2,2 s y da más potencia; sin barra no sale */
{
  const m = crearManejo('calle'); m.nitro = 0.5;
  let x = pasoManejo(m, { v: 30 }, { nitro: true }, dt);
  assert.ok(x.eventos.includes('nitro') && x.potencia === NITRO.potencia, 'sale el nitro');
  cerca(m.nitro, 0.2, 1e-12, 'la barra baja 0,3');
  cerca(x.vmax, Math.cbrt(NITRO.potencia), 1e-12, 'el tope sube con la potencia');
  for (let t = 0; t < NITRO.dura_s + 0.1; t += dt) x = pasoManejo(m, { v: 30 }, {}, dt);
  assert.equal(x.potencia, 1, 'se acaba a los 2,2 s');
  x = pasoManejo(m, { v: 30 }, { nitro: true }, dt);
  assert.ok(!x.eventos.includes('nitro'), 'con 0,2 de barra no sale');
  const casi = pasoManejo(m, { v: 30 }, {}, dt, { casi: true });
  assert.ok(casi.eventos.includes('casi') && m.nitro > 0.3, 'pasar cerca sin tocar llena la barra');
}
/* 5. el modo adelantamiento: a menos de 1 s en la detección y no en la primera vuelta; se gasta en la zona */
{
  const m = crearManejo('pista');
  assert.ok(!pasoManejo(m, { v: 60 }, {}, dt, { deteccion: true, brecha_s: 0.5, vuelta: 1 }).eventos.includes('adelantar-listo'), 'en la primera vuelta no');
  assert.ok(!pasoManejo(m, { v: 60 }, {}, dt, { deteccion: true, brecha_s: 1.2, vuelta: 2 }).eventos.length, 'a más de 1 s no');
  assert.ok(pasoManejo(m, { v: 60 }, {}, dt, { deteccion: true, brecha_s: 0.8, vuelta: 2 }).eventos.includes('adelantar-listo'), 'a 0,8 s sí');
  assert.equal(pasoManejo(m, { v: 60 }, {}, dt, {}).potencia > 1, false, 'fuera de la zona no se usa');
  let x = pasoManejo(m, { v: 60 }, {}, dt, { zona: true });
  assert.ok(m.adelantar.activo && x.potencia > 1.1 && x.aire < 1, 'en la zona, con las ayudas, se usa solo');
  let t = dt; while (m.adelantar.activo && t < 10) { x = pasoManejo(m, { v: 60 }, {}, dt, { zona: true }); t += dt; }
  cerca(t, ADELANTAR.energia_J / ADELANTAR.gasto_W, 0.05, 'la energía dura lo que da 0,5 MJ');
  assert.ok(x.eventos.includes('adelantar-fin') && !m.adelantar.listo, 'y se acaba');
  const sin = crearManejo('pista', { ayudas: false });
  pasoManejo(sin, { v: 60 }, {}, dt, { deteccion: true, brecha_s: 0.5, vuelta: 3 });
  assert.equal(pasoManejo(sin, { v: 60 }, {}, dt, { zona: true }).potencia, 1, 'sin ayudas espera el botón');
  assert.ok(pasoManejo(sin, { v: 60 }, { adelantar: true }, dt, { zona: true }).potencia > 1, 'con el botón sale');
}
/* 6. las llantas y los pits: la blanda agarra más y se gasta más rápido; en el box se cambian; en el carril, 80 km/h */
{
  const b = crearManejo('pista', { compuesto: 'blanda', ayudas: false }), d = crearManejo('pista', { compuesto: 'dura', ayudas: false });
  const x0b = pasoManejo(b, { v: 50, lat: 0, agarreMax: 15 }, {}, dt), x0d = pasoManejo(d, { v: 50, lat: 0, agarreMax: 15 }, {}, dt);
  assert.ok(x0b.agarre > x0d.agarre, 'la blanda agarra más');
  for (let i = 0; i < 60 * 60; i++) { pasoManejo(b, { v: 50, lat: 8, agarreMax: 15 }, {}, dt); pasoManejo(d, { v: 50, lat: 8, agarreMax: 15 }, {}, dt); }
  assert.ok(b.desgaste > d.desgaste * 2.5 && b.desgaste > 0.4, 'y se gasta más rápido: ' + b.desgaste.toFixed(2) + ' contra ' + d.desgaste.toFixed(2));
  const x1b = pasoManejo(b, { v: 50, lat: 0, agarreMax: 15 }, {}, dt);
  assert.ok(x1b.agarre < x0b.agarre, 'gastada agarra menos');
  const curva = crearManejo('pista', { ayudas: false }), recta = crearManejo('pista', { ayudas: false });
  for (let i = 0; i < 600; i++) { pasoManejo(curva, { v: 40, lat: 12, agarreMax: 15 }, {}, dt); pasoManejo(recta, { v: 40, lat: 0, agarreMax: 15 }, {}, dt); }
  assert.ok(curva.desgaste > recta.desgaste * 1.8, 'las curvas gastan más que la recta');
  assert.equal(pasoManejo(b, { v: 30 }, {}, dt, { pits: true }).limite, PITS.limite, 'en el carril de los pits, 80 km/h');
  let ev = []; for (let t = 0; t < PITS.cambio_s + 0.05; t += dt) ev = ev.concat(pasoManejo(b, { v: 0 }, { compuesto: 'media' }, dt, { pits: true, box: true }).eventos);
  assert.ok(ev.includes('llantas') && b.desgaste === 0 && b.compuesto === 'media', 'en el box se cambian en 2,4 s');
}
/* 7. el óvalo: el tándem va más rápido; llegar muy rápido es un golpe; el de al lado y un poco atrás te quita aire */
{
  const yo = carro(0, 0, 50), lider = carro(0, LARGO, 49.5), r = rebufo(yo, [lider], 'ovalo');
  assert.ok(r.tandem && r.tandem.i === 0, 'pegado a la cola: tándem');
  const x = pasoManejo(crearManejo('ovalo'), { v: 50 }, {}, dt, { rebufo: r });
  assert.ok(x.aire <= 0.55 + 1e-9 && !x.eventos.includes('golpe'), 'el de atrás casi no siente el aire');
  assert.ok(rebufo(lider, [yo], 'ovalo').cola > 0, 'y el de adelante también gana');
  const g = rebufo(carro(0, 0, 56), [carro(0, LARGO, 50)], 'ovalo');
  assert.ok(pasoManejo(crearManejo('ovalo'), { v: 56 }, {}, dt, { rebufo: g }).eventos.includes('golpe'), 'a 6 m/s de más es un golpe');
  const lado = rebufo(carro(0, 0, 50), [carro(2.6, -2, 50)], 'ovalo');
  assert.ok(lado.lado > 0 && pasoManejo(crearManejo('ovalo'), { v: 50 }, {}, dt, { rebufo: lado }).aire > 1, 'te quitan aire de lado');
  assert.equal(rebufo(carro(0, 0, 50), [carro(2.6, -2, 50)], 'calle').lado, 0, 'en la calle no hay rebufo de lado');
  const s = sacudir(crearManejo('ovalo')), sano = pasoManejo(crearManejo('ovalo'), { v: 40 }, {}, dt).agarre;
  cerca(pasoManejo(s, { v: 40 }, {}, dt).agarre, 0.7 * sano, 1e-6, 'el golpe recibido quita el 30 % del agarre');
}
/* 8. la pista: la carga aerodinámica da más agarre rápido; el aire sucio quita en la estela */
{
  const m = crearManejo('pista', { ayudas: false });
  const lento = pasoManejo(m, { v: 15 }, {}, dt).agarre, rapido = pasoManejo(crearManejo('pista', { ayudas: false }), { v: 70 }, {}, dt).agarre;
  assert.ok(rapido > lento * 1.8, 'la carga: ' + lento.toFixed(2) + ' → ' + rapido.toFixed(2));
  const r = rebufo(carro(0, 0, 60), [carro(0, 8, 60)], 'pista');
  assert.ok(pasoManejo(crearManejo('pista', { ayudas: false }), { v: 60 }, {}, dt, { rebufo: r }).agarre < pasoManejo(crearManejo('pista', { ayudas: false }), { v: 60 }, {}, dt).agarre, 'el aire sucio');
}
/* 9. las ayudas: cerca del límite del agarre, el control de tracción baja la potencia */
{
  assert.ok(pasoManejo(crearManejo('calle'), { v: 20, lat: 9.8, agarreMax: 10 }, {}, dt).potencia < 0.75, 'con las ayudas');
  assert.equal(pasoManejo(crearManejo('calle', { ayudas: false }), { v: 20, lat: 9.8, agarreMax: 10 }, {}, dt).potencia, 1, 'sin ellas');
}
/* 10. aplicar a los perfiles de los juegos */
{
  const x = { potencia: 1.8, vmax: 1.2, aire: 0.7, agarre: 1.5, radio: 0.8, alfa: 1.4, giro: 1.6, pierde: 1, limite: Infinity };
  const D = aplicarDinamica({ vmax: 50, acel: 6, aire: 0.001, agarre: 9, radio: 6, alfa: 3, roce: 0.3, id: 'deportivo' }, x);
  assert.deepEqual(D, { vmax: 50 * 1.2, acel: 6 * 1.8, aire: 0.001 * 0.7, agarre: 9 * 1.5, radio: 6 * 0.8, alfa: 3 * 1.4, roce: 0.3 + 1, id: 'deportivo' });
  assert.equal(aplicarDinamica({ vmax: 50, acel: 6, aire: 0.001, agarre: 9, radio: 6, alfa: 3, roce: 0.3 }, { ...x, limite: PITS.limite }).vmax, PITS.limite, 'el límite de los pits manda');
  assert.deepEqual(aplicarArcade({ velocidadMax: 20, manejo: 1, pie: false }, x), { velocidadMax: 24, manejo: 1.6, pie: false });
  assert.throws(() => crearManejo('rally'), RangeError); assert.throws(() => crearManejo('calle', { compuesto: 'lluvia' }), RangeError);
}
console.log('✓ el manejo de carreras: la estela y su tope, el derrape, el nitro, el modo adelantamiento, las llantas, los pits, el tándem, el lado, la carga y las ayudas');
