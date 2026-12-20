/* Turno Cero · src/gps.js — el GPS sobre la red que deja el craqueo (red-gps.json, el mismo formato
   del valle: mundo/tuberia/valle/red_gps.py de Run City). Busca la ruta más corta por las vías (A*), la sigue mientras el
   jugador avanza y se rehace si se sale. Dice la distancia en cuadras: en Medellín una cuadra mide unos
   80 m. Nada se pinta en el suelo (pedido del autor): la ruta se muestra con una flecha en la
   interfaz. Por ahora no mira el sentido de las vías: eso llega con el tránsito de un solo sentido (Eón). */
export const CUADRA_M = 80;
const PEATONAL_POR_DEFECTO = 3;   // en la red de Manhattan; la del valle lo dice en red.tipos

/* un montículo binario de [prioridad, nodo], para el A* */
class Monticulo {
  constructor() { this.p = []; this.n = []; }
  get tamano() { return this.p.length; }
  poner(prioridad, nodo) {
    const p = this.p, n = this.n; let i = p.length; p.push(prioridad); n.push(nodo);
    while (i > 0) { const j = (i - 1) >> 1; if (p[j] <= p[i]) break; [p[i], p[j]] = [p[j], p[i]]; [n[i], n[j]] = [n[j], n[i]]; i = j; }
  }
  sacar() {
    const p = this.p, n = this.n, top = n[0], ultP = p.pop(), ultN = n.pop();
    if (p.length) {
      p[0] = ultP; n[0] = ultN; let i = 0;
      for (;;) {
        const a = 2 * i + 1, b = a + 1; let m = i;
        if (a < p.length && p[a] < p[m]) m = a; if (b < p.length && p[b] < p[m]) m = b;
        if (m === i) break; [p[i], p[m]] = [p[m], p[i]]; [n[i], n[m]] = [n[m], n[i]]; i = m;
      }
    }
    return top;
  }
}

/** El GPS de una red: { hitos, ruta(origen, destino, { aPie }), nodos, vias }. */
export function crearGPS(red) {
  if (!red || !Array.isArray(red.vias) || !Number.isInteger(red.nodos) || red.nodos <= 0) throw new Error('La red del GPS no sirve');
  const N = red.nodos, px = new Float64Array(N).fill(NaN), pz = new Float64Array(N).fill(NaN), ady = Array.from({ length: N }, () => []);
  const vias = [];
  for (const v of red.vias) {
    if (!Array.isArray(v) || v.length < 7) continue;
    const [desde, hasta, nivel, ancho, tipo] = v;
    if (!(Number.isInteger(desde) && Number.isInteger(hasta) && desde >= 0 && hasta >= 0 && desde < N && hasta < N)) continue;
    const ps = [[v[5], v[6]]];
    for (let k = 7; k + 1 < v.length; k += 2) { const p = ps[ps.length - 1]; ps.push([p[0] + v[k], p[1] + v[k + 1]]); }
    let largo = 0;
    for (let k = 1; k < ps.length; k++) largo += Math.hypot(ps[k][0] - ps[k - 1][0], ps[k][1] - ps[k - 1][1]);
    const i = vias.length;
    vias.push({ desde, hasta, nivel, ancho, tipo, ps, largo: Math.max(largo, 0.1) });
    px[desde] = ps[0][0]; pz[desde] = ps[0][1]; px[hasta] = ps[ps.length - 1][0]; pz[hasta] = ps[ps.length - 1][1];
    ady[desde].push(i); ady[hasta].push(i);
  }
  const hitos = (Array.isArray(red.hitos) ? red.hitos : []).filter(h => Array.isArray(h) && h.length >= 4 && Number.isFinite(h[2]) && Number.isFinite(h[3]))
    .map(([id, nombre, x, z]) => ({ id: String(id), nombre: String(nombre), x, z }));
  const PEATONAL = Array.isArray(red.tipos) && red.tipos.includes('peatonal') ? red.tipos.indexOf('peatonal') : PEATONAL_POR_DEFECTO;
  const sirve = (i, aPie) => aPie || vias[i].tipo !== PEATONAL;
  function nodoCercano(x, z, aPie) {
    let mejor = -1, d = Infinity;
    for (let n = 0; n < N; n++) {
      if (!Number.isFinite(px[n]) || !ady[n].some(i => sirve(i, aPie))) continue;
      const e = (px[n] - x) ** 2 + (pz[n] - z) ** 2; if (e < d) { d = e; mejor = n; }
    }
    return mejor;
  }
  /** La ruta de `o` a `d` ({ x, z }): { puntos, acum, largo } o null si no hay camino. */
  function ruta(o, d, { aPie = false } = {}) {
    const a = nodoCercano(o.x, o.z, aPie), b = nodoCercano(d.x, d.z, aPie);
    if (a < 0 || b < 0) return null;
    const g = new Float64Array(N).fill(Infinity), de = new Int32Array(N).fill(-1), porVia = new Int32Array(N).fill(-1), cerrado = new Uint8Array(N);
    const h = n => Math.hypot(px[n] - px[b], pz[n] - pz[b]), abiertos = new Monticulo();
    g[a] = 0; abiertos.poner(h(a), a);
    while (abiertos.tamano) {
      const n = abiertos.sacar();
      if (cerrado[n]) continue; cerrado[n] = 1;
      if (n === b) break;
      for (const i of ady[n]) {
        if (!sirve(i, aPie)) continue;
        const v = vias[i], otro = v.desde === n ? v.hasta : v.desde, ng = g[n] + v.largo;
        if (ng < g[otro]) { g[otro] = ng; de[otro] = n; porVia[otro] = i; abiertos.poner(ng + h(otro), otro); }
      }
    }
    if (!Number.isFinite(g[b])) return null;
    const pasos = [];
    for (let n = b; n !== a; n = de[n]) pasos.push([porVia[n], de[n]]);
    pasos.reverse();
    const puntos = [[o.x, o.z]];
    const agregar = p => { const q = puntos[puntos.length - 1]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 0.5) puntos.push([p[0], p[1]]); };
    for (const [i, desde] of pasos) { const v = vias[i]; for (const p of v.desde === desde ? v.ps : [...v.ps].reverse()) agregar(p); }
    agregar([d.x, d.z]);
    if (puntos.length < 2) puntos.push([d.x, d.z]);
    const acum = [0];
    for (let k = 1; k < puntos.length; k++) acum.push(acum[k - 1] + Math.hypot(puntos[k][0] - puntos[k - 1][0], puntos[k][1] - puntos[k - 1][1]));
    return { puntos, acum, largo: acum[acum.length - 1] };
  }
  return { hitos, ruta, vias, nodos: N };
}

/** Dónde va el jugador en la ruta: { k (el segmento), fuera (m al eje), restante (m), tx, tz (el punto 35 m adelante) }. */
export function seguirRuta(r, x, z, previo = 1, { adelante = 35 } = {}) {
  const P = r.puntos, A = r.acum;
  let mejor = { d: Infinity, k: Math.max(1, previo), s: 0 };
  for (let k = Math.max(1, previo - 2); k < Math.min(P.length, previo + 40); k++) {
    const [x0, z0] = P[k - 1], [x1, z1] = P[k], dx = x1 - x0, dz = z1 - z0, l2 = dx * dx + dz * dz;
    const u = l2 > 0 ? Math.max(0, Math.min(1, ((x - x0) * dx + (z - z0) * dz) / l2)) : 0;
    const d = Math.hypot(x - x0 - dx * u, z - z0 - dz * u);
    if (d < mejor.d) mejor = { d, k, s: A[k - 1] + (A[k] - A[k - 1]) * u };
  }
  const meta = Math.min(r.largo, mejor.s + adelante);
  let j = mejor.k;
  while (j < P.length - 1 && A[j] < meta) j++;
  const tramo = A[j] - A[j - 1], u = tramo > 0 ? Math.max(0, Math.min(1, (meta - A[j - 1]) / tramo)) : 1;
  return { k: mejor.k, fuera: mejor.d, restante: Math.max(0, r.largo - mejor.s), tx: P[j - 1][0] + (P[j][0] - P[j - 1][0]) * u, tz: P[j - 1][1] + (P[j][1] - P[j - 1][1]) * u };
}

/** La distancia dicha como en la calle: «a 12 cuadras», «a 1 cuadra» o «a 60 m». */
export function enCuadras(m) {
  if (!Number.isFinite(m)) return '';
  if (m < CUADRA_M * 0.75) return `a ${Math.max(5, Math.round(m / 5) * 5)} m`;
  const c = Math.max(1, Math.round(m / CUADRA_M));
  return c === 1 ? 'a 1 cuadra' : `a ${c} cuadras`;
}
