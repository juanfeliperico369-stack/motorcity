/* Pruebas del GPS común del motor (mundo/gps.js, F6.0 «lo común sube al motor»).
   1. Los casos de Run City (pruebas/gps-orbe.mjs), iguales.
   2. Que dé lo mismo que el GPS de Run City de antes, punto por punto: la referencia de abajo es su código (juego/src/
      gps-red.js, con el Dijkstra que recorre su conjunto y cerca() por todas las vías), y se compara con el nuevo en redes
      sintéticas: una cuadrícula entera, llena de empates exactos, otra torcida, con vías de sentido único, islas, vías en
      bucle y vías repetidas entre sectores.
   3. Lo nuevo: a pie, sin peatonales, el archivo compacto, el punto de adelante, las cuadras y que la búsqueda se detenga
      antes de recorrer toda la red. */
import assert from 'node:assert/strict';
import { RedGPS, progreso, instruccion, rutaRestante, puntoAdelante, enCuadras, puntosCompactos, CUADRA_M } from '../src/mundo/gps.js';

/* ── la referencia: el GPS de Run City antes de subir al motor ── */
const dR = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const largoR = p => p.slice(1).reduce((n, v, i) => n + dR(v, p[i]), 0);
function proyectarR(p, a, b) { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l)) : 0; const q = [a[0] + t * dx, a[1] + t * dy]; return { q, t, m: dR(p, q) }; }
class Referencia {
  constructor(sectores) {
    this.ady = new Map(); this.tramos = []; this.hitos = []; const ids = new Set();
    const add = (a, b, p) => { if (!this.ady.has(a)) this.ady.set(a, []); this.ady.get(a).push({ b, p, L: largoR(p) }); };
    for (const s of sectores) {
      for (const h of s.hitos || []) if (h.posicion && h.nombre && !this.hitos.some(x => x.id === h.id)) this.hitos.push({ id: h.id, nombre: h.nombre, p: h.posicion });
      for (const t of s.tramos || []) {
        if (t.red !== 'vial' || ids.has(t.id) || !t.desde || !t.hasta || t.puntos.length < 2) continue;
        ids.add(t.id); this.tramos.push(t); add(t.desde, t.hasta, t.puntos);
        if (t.sentido !== 'unico' && t.oneway !== true) add(t.hasta, t.desde, [...t.puntos].reverse());
      }
    }
  }
  cerca(p) { let m = null; for (const t of this.tramos) for (let i = 0; i < t.puntos.length - 1; i++) { const s = proyectarR(p, t.puntos[i], t.puntos[i + 1]); if (!m || s.m < m.m) m = { ...s, i, tramo: t }; } return m; }
  ruta(a, b) {
    const A = this.cerca(a), B = this.cerca(b); if (!A || !B || A.m > 80 || B.m > 80) return null;
    const uno = t => t.sentido === 'unico' || t.oneway === true, ta = A.tramo, tb = B.tramo;
    const salida = [{ b: ta.hasta, p: [A.q, ...ta.puntos.slice(A.i + 1)] }]; if (!uno(ta)) salida.push({ b: ta.desde, p: [A.q, ...ta.puntos.slice(0, A.i + 1).reverse()] });
    const llegada = [{ b: tb.desde, p: [...tb.puntos.slice(0, B.i + 1), B.q] }]; if (!uno(tb)) llegada.push({ b: tb.hasta, p: [...tb.puntos.slice(B.i + 1).reverse(), B.q] });
    let mejor = null;
    if (ta.id === tb.id) { const x = A.i + A.t, y = B.i + B.t; if (x <= y) mejor = [A.q, ...ta.puntos.slice(A.i + 1, B.i + 1), B.q]; else if (!uno(ta)) mejor = [B.q, ...ta.puntos.slice(B.i + 1, A.i + 1), A.q].reverse(); }
    const g = new Map(), prev = new Map(), q = new Set();
    for (const e of salida) { const L = largoR(e.p); if (L < (g.get(e.b) ?? Infinity)) { g.set(e.b, L); prev.set(e.b, { p: e.p, ant: null }); q.add(e.b); } }
    while (q.size) { let u = null, min = Infinity; for (const k of q) if (g.get(k) < min) { u = k; min = g.get(k); } q.delete(u);
      for (const e of this.ady.get(u) || []) { const L = min + e.L; if (L < (g.get(e.b) ?? Infinity)) { g.set(e.b, L); prev.set(e.b, { p: e.p, ant: u }); q.add(e.b); } } }
    for (const e of llegada) { if (!g.has(e.b) || g.get(e.b) + largoR(e.p) >= (mejor ? largoR(mejor) : Infinity)) continue; let u = e.b, partes = [e.p]; while (u !== null) { const v = prev.get(u); partes.unshift(v.p); u = v.ant; } mejor = partes.flat(); }
    if (!mejor) return null; const puntos = mejor.filter((p, i) => !i || dR(p, mejor[i - 1]) > 0.001);
    return { puntos, metros: largoR(puntos), acceso_inicio: A.m, acceso_destino: B.m, destino: B.q };
  }
}

/* ── 1. los casos de Run City ── */
const t = (id, a, b, pts) => ({ id, desde: a, hasta: b, puntos: pts, red: 'vial' });
const g = new RedGPS([{ tramos: [t('ab', 'a', 'b', [[0, 0], [100, 0]]), t('bc', 'b', 'c', [[100, 0], [100, 100]]), t('cd', 'c', 'd', [[100, 100], [0, 100]]), t('xy', 'x', 'y', [[500, 0], [600, 0]])] }]);
let r = g.ruta([20, 3], [80, 2]); assert.equal(r.metros, 60); assert.deepEqual(r.puntos, [[20, 0], [80, 0]]);
r = g.ruta([20, 0], [20, 100]); assert.equal(r.metros, 260); assert.deepEqual(r.destino, [20, 100]); assert.equal(progreso(r, [100, 50]).restante, 130);
assert.equal(g.ruta([20, 0], [550, 0]), null, 'una isla no se alcanza');
assert.equal(g.ruta([1000, 1000], [20, 0]), null, 'a más de 80 m de la red no hay ruta');
assert.equal(g.ruta([80, 0], [20, 0]).metros, 60);
const rr = g.ruta([20, 0], [20, 100]), a1 = progreso(rr, [70, 0]);
assert.equal(a1.avance, 50); assert.equal(a1.restante, 210); assert.deepEqual(rutaRestante(rr, a1)[0], [70, 0]);
assert.equal(instruccion(rr, [70, 0], Math.PI / 2, a1).tipo, 'izquierda');
assert.equal(instruccion(rr, [20, -20], 0, progreso(rr, [20, -20])).tipo, 'acceso');
assert.equal(instruccion(rr, [20, 100], 0).tipo, 'llegada');
const una = new RedGPS([{ tramos: [{ ...t('ab', 'a', 'b', [[0, 0], [100, 0]]), sentido: 'unico' }] }]);
assert.equal(una.ruta([80, 0], [20, 0]), null, 'contra el sentido único no hay ruta'); assert.equal(una.ruta([20, 0], [80, 0]).metros, 60);
console.log('GPS del motor: los casos de Run City aprobados');

/* ── 2. lo mismo que antes, punto por punto ── */
let semilla = 7; const azar = () => (semilla = (semilla * 1103515245 + 12345) % 2147483648) / 2147483648;
function cuadricula(n, paso, torcida) {
  const P = (i, j) => [i * paso + (torcida ? Math.round((azar() - 0.5) * paso * 0.4) : 0), j * paso + (torcida ? Math.round((azar() - 0.5) * paso * 0.4) : 0)];
  const pos = []; for (let i = 0; i < n; i++) { pos.push([]); for (let j = 0; j < n; j++) pos[i].push(P(i, j)); }
  const tramos = [], id = (i, j) => `n${i}_${j}`;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    if (i + 1 < n && azar() > 0.08) { const m = [(pos[i][j][0] + pos[i + 1][j][0]) / 2, (pos[i][j][1] + pos[i + 1][j][1]) / 2]; tramos.push({ ...t(`h${i}_${j}`, id(i, j), id(i + 1, j), [pos[i][j], m, pos[i + 1][j]]), ...(azar() < 0.15 ? { sentido: 'unico' } : {}) }); }
    if (j + 1 < n && azar() > 0.08) tramos.push({ ...t(`v${i}_${j}`, id(i, j), id(i, j + 1), [pos[i][j], pos[i][j + 1]]), ...(azar() < 0.1 ? { oneway: true } : {}) });
  }
  tramos.push(t('isla', 'i1', 'i2', [[-900, -900], [-800, -900]]));                       // una isla
  tramos.push(t('bucle', 'n0_0', 'n0_0', [pos[0][0], [pos[0][0][0] - 30, pos[0][0][1]], [pos[0][0][0] - 30, pos[0][0][1] - 30], pos[0][0]]));
  tramos.push(t('quieta', 'q1', 'n1_1', [pos[1][1], pos[1][1]]));                           // un tramo de largo cero
  /* repartidas en dos «sectores» que repiten algunas vías, como pasa en los bordes */
  const mitad = Math.floor(tramos.length / 2);
  return [{ tramos: tramos.slice(0, mitad + 20), hitos: [{ id: 'h1', nombre: 'Plaza', posicion: pos[2][2] }] }, { tramos: tramos.slice(mitad), hitos: [{ id: 'h1', nombre: 'Plaza', posicion: pos[2][2] }, { id: 'h2', nombre: 'Parque', posicion: pos[n - 2][n - 3] }] }];
}
let rutas = 0, conRuta = 0, cercas = 0;
for (const [n, paso, torcida] of [[14, 50, false], [12, 70, true], [16, 40, false]]) {
  const sectores = cuadricula(n, paso, torcida), ref = new Referencia(sectores), red = new RedGPS(sectores);
  assert.deepEqual(red.hitos, ref.hitos, 'los mismos hitos, sin repetir');
  assert.deepEqual(red.tramos.map(x => x.id), ref.tramos.map(x => x.id), 'las mismas vías, sin repetir');
  const lado = n * paso, punto = () => [(azar() * 1.3 - 0.15) * lado, (azar() * 1.3 - 0.15) * lado];
  for (let k = 0; k < 300; k++) {
    const p = k % 25 ? punto() : [-850 + azar() * 20, -905];
    const x = ref.cerca(p), y = red.cerca(p); cercas++;
    assert.deepEqual(y && { q: y.q, t: y.t, m: y.m, i: y.i, id: y.tramo.id }, x && { q: x.q, t: x.t, m: x.m, i: x.i, id: x.tramo.id }, 'cerca() igual en ' + p);
  }
  for (let k = 0; k < 150; k++) {
    const a = punto(), b = k % 10 ? punto() : (k % 20 ? ref.hitos[0].p : [-850, -899]);
    const x = ref.ruta(a, b), y = red.ruta(a, b); rutas++; if (x) conRuta++;
    assert.deepEqual(y, x, `la misma ruta de ${a} a ${b}`);
  }
}
assert.ok(conRuta >= rutas * 0.4, 'la comparación no queda vacía: hay camino en ' + conRuta + ' de ' + rutas + ' rutas');
console.log(`GPS del motor: igual al de antes en ${cercas} puntos cercanos y ${rutas} rutas (${conRuta} con camino), con empates exactos, sentido único, islas y bucles`);

/* ── 3. lo nuevo ── */
/* a pie se puede ir contra el sentido único, también por en medio de la ruta */
assert.equal(una.ruta([80, 0], [20, 0], { aPie: true }).metros, 60, 'a pie, contra el sentido único');
const calle = new RedGPS([{ tramos: [t('ab', 'a', 'b', [[0, 0], [100, 0]]), { ...t('bc', 'b', 'c', [[100, 0], [200, 0]]), sentido: 'unico' }, t('cd', 'c', 'd', [[200, 0], [300, 0]])] }]);
assert.equal(calle.ruta([250, 0], [50, 0]), null, 'en carro, la de un solo sentido no se toma al revés');
const caminando = calle.ruta([250, 0], [50, 0], { aPie: true });
assert.equal(caminando.metros, 200, 'a pie sí, por en medio'); assert.deepEqual(caminando.puntos, [[250, 0], [200, 0], [100, 0], [50, 0]]);
assert.equal(calle.ruta([50, 0], [250, 0]).metros, 200, 'y en su sentido, cualquiera');
/* un carro no va por las peatonales, aunque sean el atajo */
const mixta = new RedGPS([{ tramos: [
  { ...t('s0', 's', 'a', [[0, -100], [0, 0]]), tipo: 'local' },
  { ...t('pe', 'a', 'b', [[0, 0], [0, 100]]), tipo: 'peatonal' },                   // el atajo: 100 m
  { ...t('ca', 'a', 'b', [[0, 0], [-40, 50], [0, 100]]), tipo: 'avenida' },        // la vuelta: 128 m
  { ...t('l1', 'b', 'c', [[0, 100], [300, 100]]), tipo: 'avenida' }] }]);
const atajo = mixta.ruta([0, -50], [150, 100]), sinPeatonal = mixta.ruta([0, -50], [150, 100], { sinTipos: ['peatonal'] });
assert.equal(atajo.metros, 300, 'sin filtro, por el atajo');
assert.ok(Math.abs(sinPeatonal.metros - (50 + 2 * Math.hypot(40, 50) + 150)) < 1e-9, 'sin peatonales, por la avenida');
assert.ok(sinPeatonal.puntos.some(p => p[0] === -40), 'la ruta pasa por la curva de la avenida');
assert.ok(Math.abs(mixta.ruta([2, 50], [150, 100]).acceso_inicio - 2) < 1e-9, 'sin filtro, se entra por la peatonal');
assert.ok(mixta.ruta([2, 50], [150, 100], { sinTipos: ['peatonal'] }).acceso_inicio > 20, 'sin peatonales, se entra por la avenida');
assert.equal(mixta.ruta([0, -50], [150, 100], { sinTipos: new Set(['peatonal']) }).metros, sinPeatonal.metros, 'sinTipos también acepta un conjunto');
assert.equal(mixta.ruta([0, -50], [150, 100], { sinTipos: [] }).metros, 300, 'una lista vacía no quita nada');
assert.equal(mixta.ruta([5, 50], [5, 60], { sinTipos: ['peatonal', 'avenida', 'local'] }), null, 'sin ninguna vía no hay ruta');
/* el archivo compacto (red-gps.json) */
assert.deepEqual(puntosCompactos([9, 9, 5, 6, 10, 20, -3, 1], 2), [[5, 6], [15, 26], [12, 27]]);
const archivo = { version: 2, tipos: ['local', 'peatonal'], nodos: 3, vias: [[0, 1, 0, 8, 0, 0, 0, 100, 0], [1, 2, 0, 4, 1, 100, 0, 0, 50, 0, 50]], hitos: [['parque', 'El Parque', 100, 98]] };
const compacta = RedGPS.desdeArchivo(archivo);
assert.deepEqual(compacta.tramos.map(x => [x.id, x.desde, x.hasta, x.tipo, x.puntos.length]), [['g0', 'n0', 'n1', 'local', 2], ['g1', 'n1', 'n2', 'peatonal', 3]]);
assert.deepEqual(compacta.hitos, [{ id: 'parque', nombre: 'El Parque', p: [100, 98] }]);
assert.equal(compacta.ruta([0, 0], [100, 100]).metros, 200);
assert.equal(compacta.ruta([0, 0], [100, 60], { sinTipos: ['peatonal'] }).acceso_destino, 60, 'sin la peatonal, el destino queda a 60 m de la vía de carros…');
assert.equal(compacta.ruta([0, 0], [100, 100], { sinTipos: ['peatonal'] }), null, '…y a 100 m, más de 80, no hay ruta');
assert.equal(RedGPS.desdeArchivo({ tipos: [], vias: [] }).ruta([0, 0], [1, 1]), null, 'una red vacía no se rompe');
assert.equal(new RedGPS([]).cerca([0, 0]), null);
/* el punto de adelante y las cuadras */
const larga = g.ruta([20, 0], [20, 100]), pg = progreso(larga, [50, 0]);
assert.deepEqual(puntoAdelante(larga, pg, 35), [85, 0]);
assert.deepEqual(puntoAdelante(larga, pg, 60), [100, 10]);
assert.deepEqual(puntoAdelante(larga, pg, 9999), [20, 100], 'más allá del final, el destino');
assert.equal(CUADRA_M, 80);
assert.equal(enCuadras(960), 'a 12 cuadras'); assert.equal(enCuadras(80), 'a 1 cuadra'); assert.equal(enCuadras(42), 'a 40 m'); assert.equal(enCuadras(2), 'a 5 m');
assert.equal(enCuadras(300, 100), 'a 3 cuadras', 'otra ciudad, otra cuadra'); assert.equal(enCuadras(NaN), '');
/* la búsqueda se detiene: una ruta corta en una red grande no recorre toda la red */
const grande = new RedGPS(cuadricula(40, 50, false)), corta = grande.ruta([300, 300], [400, 300]);
assert.ok(corta && Math.abs(corta.metros - 100) < 1e-9);
assert.ok(grande.ultima.asentados < 60, `una ruta de 100 m asienta pocos nodos (${grande.ultima.asentados} de ${40 * 40})`);
/* y los búferes quedan limpios para la siguiente */
assert.deepEqual(grande.ruta([300, 300], [400, 300]), corta);
console.log('GPS del motor: a pie, sin peatonales, el archivo compacto, el punto de adelante, las cuadras y la parada temprana aprobados');
