/* Motor City 6 · la red del tráfico por partes (M4).
 * Mantiene {nodos, carriles} (lo que leen RedTrafico, RutasViales y CapaTrafico) al día sector por sector:
 * - sincronizar(sectores) solo procesa los sectores que entraron o salieron desde la última vez; los demás no se tocan;
 * - un carril que todavía está en la ruta de un actor no se suelta aunque su sector salga (como _depurarRed de Run City);
 * - cerca(x, z, radio) busca carriles en una cuadrícula de 64 m, sin recorrerlos todos.
 * La regla que decide qué tramo da carriles es del juego (carrilesDe); por omisión, carrilesRectos: calzadas de doble
 * sentido y dos carriles, rectas (desviación ≤ 15 cm), sin ciclovía lateral exclusiva. Coordenadas SI, x este y z norte. */
const CELDA = 64;
const clave = (i, j) => i * 100003 + j;

/* La regla de siempre de Run City (ampliarRedRecta), por tramo. Devuelve los dos carriles o [] */
export function carrilesRectos(t, s, nodos, exclusivos) {
  if (t.red !== 'vial' || t.nivel !== 0 || t.carriles !== 2 || t.tipo === 'peatonal' || t.tipo === 'glorieta' || t.sentido || t.oneway || exclusivos.has(t.id) || !Number.isFinite(t.calzada_m) || t.calzada_m < 5.2 || !t.puntos || t.puntos.length < 2) return [];
  const a = nodos.get(t.desde), b = nodos.get(t.hasta); if (!a || !b) return [];
  const [x, z] = t.puntos[0], q = t.puntos.at(-1), vx = q[0] - x, vz = q[1] - z, largo = Math.hypot(vx, vz);
  if (largo < 35 || Math.hypot(x - a.posicion[0], z - a.posicion[1]) > .05 || Math.hypot(q[0] - b.posicion[0], q[1] - b.posicion[1]) > .05) return [];
  const dx = vx / largo, dz = vz / largo; let anterior = -1;
  if (t.puntos.some(p => { const u = (p[0] - x) * dx + (p[1] - z) * dz, d = Math.abs((p[0] - x) * dz - (p[1] - z) * dx), malo = d > .15 || u < anterior - 1e-6 || u > largo + 1e-6; anterior = u; return malo; })) return [];
  const ancho = t.calzada_m / 2;
  return [1, -1].map(sentido => ({ id: t.id + ':' + sentido, tramo: t.id, sentido, ancho_m: ancho, offset_m: -sentido * ancho / 2, x, z, dx, dz, largo, y0: a.altura_m, y1: b.altura_m, nivel: 0, desde: sentido === 1 ? t.desde : t.hasta, hasta: sentido === 1 ? t.hasta : t.desde, transicion_m: Math.min(10, largo * .2), sector: s.id }));
}

export class RedPorPartes {
  constructor({ carrilesDe = carrilesRectos } = {}) {
    if (typeof carrilesDe !== 'function') throw new TypeError('carrilesDe debe ser una función');
    this.carrilesDe = carrilesDe; this.red = { nodos: new Map(), carriles: new Map() };
    this.sectores = new Map();      // id → {nodos:[ids], carriles:[ids]}
    this.usosNodo = new Map();      // id de nodo → cuántos sectores lo traen
    this.pendientes = new Set();    // carriles de sectores que salieron, retenidos por una ruta
    this.rejilla = new Map(); this.revision = 0;
    this.esperan = [];              // tramos de borde cuyo otro nodo todavía no llega: {t, s, exclusivos}
  }
  _celdas(c) {   // las celdas que toca el carril, de punta a punta
    const x1 = c.x + c.dx * c.largo, z1 = c.z + c.dz * c.largo, out = [];
    for (let i = Math.floor(Math.min(c.x, x1) / CELDA); i <= Math.floor(Math.max(c.x, x1) / CELDA); i++)
      for (let j = Math.floor(Math.min(c.z, z1) / CELDA); j <= Math.floor(Math.max(c.z, z1) / CELDA); j++) out.push(clave(i, j));
    return out;
  }
  _alta(c) { this.red.carriles.set(c.id, c); for (const k of this._celdas(c)) { let l = this.rejilla.get(k); if (!l) this.rejilla.set(k, l = new Set()); l.add(c.id); } }
  _baja(id) {
    const c = this.red.carriles.get(id); if (!c) return;
    for (const k of this._celdas(c)) { const l = this.rejilla.get(k); if (l) { l.delete(id); if (!l.size) this.rejilla.delete(k); } }
    this.red.carriles.delete(id);
  }
  /* sectores: iterable con los sectores cargados ({id, nodos, tramos}). enUso: ids de carril que siguen en alguna ruta */
  sincronizar(sectores, enUso = new Set()) {
    const ahora = new Map(); for (const s of sectores) ahora.set(s.id, s);
    let cambio = false;
    for (const id of [...this.sectores.keys()]) if (!ahora.has(id)) { this._quitar(id, enUso); cambio = true; }
    const nuevos = [...ahora.values()].filter(s => !this.sectores.has(s.id));
    for (const s of nuevos) for (const n of s.nodos) { this.red.nodos.set(n.id, n); this.usosNodo.set(n.id, (this.usosNodo.get(n.id) || 0) + 1); }
    for (const s of nuevos) {   // los nodos de todos los nuevos ya están: un tramo de borde encuentra su nodo vecino
      const exclusivos = new Set(s.tramos.filter(t => t.red === 'ciclovia' && t.circulacion?.tipo === 'lateral').map(t => t.circulacion.vial));
      const ids = [];
      for (const t of s.tramos) {
        if (!this.red.nodos.has(t.desde) || !this.red.nodos.has(t.hasta)) { this.esperan.push({ t, s, exclusivos }); continue; }
        this._sumar(t, s, exclusivos, ids);
      }
      this.sectores.set(s.id, { nodos: s.nodos.map(n => n.id), carriles: ids }); cambio = true;
    }
    if (nuevos.length && this.esperan.length) {   // llegó el sector vecino: los tramos de borde que esperaban su nodo
      this.esperan = this.esperan.filter(e => {
        if (!this.red.nodos.has(e.t.desde) || !this.red.nodos.has(e.t.hasta)) return true;
        this._sumar(e.t, e.s, e.exclusivos, this.sectores.get(e.s.id).carriles); return false;
      });
    }
    for (const id of [...this.pendientes]) if (!enUso.has(id)) { this.pendientes.delete(id); this._baja(id); cambio = true; }
    if (cambio) this.revision++;
    return cambio;
  }
  _sumar(t, s, exclusivos, ids) {
    for (const c of this.carrilesDe(t, s, this.red.nodos, exclusivos)) {
      if (this.red.carriles.has(c.id)) { this.pendientes.delete(c.id); continue; }
      this._alta(c); ids.push(c.id);
    }
  }
  _quitar(id, enUso) {
    const s = this.sectores.get(id); this.sectores.delete(id); this.esperan = this.esperan.filter(e => e.s.id !== id);
    for (const c of s.carriles) { if (enUso.has(c)) this.pendientes.add(c); else this._baja(c); }
    for (const n of s.nodos) {
      const u = (this.usosNodo.get(n) || 1) - 1;
      if (u > 0) { this.usosNodo.set(n, u); continue; }
      this.usosNodo.delete(n);
      const usado = [...this.pendientes].some(c => { const k = this.red.carriles.get(c); return k && (k.desde === n || k.hasta === n); });
      if (!usado) this.red.nodos.delete(n);
    }
  }
  /* los carriles con alguna parte a menos de radio metros de (x, z), por la rejilla */
  cerca(x, z, radio) {
    const out = [], vistos = new Set();
    for (let i = Math.floor((x - radio) / CELDA); i <= Math.floor((x + radio) / CELDA); i++)
      for (let j = Math.floor((z - radio) / CELDA); j <= Math.floor((z + radio) / CELDA); j++)
        for (const id of this.rejilla.get(clave(i, j)) || []) {
          if (vistos.has(id)) continue; vistos.add(id);
          const c = this.red.carriles.get(id), u = Math.max(0, Math.min(c.largo, (x - c.x) * c.dx + (z - c.z) * c.dz));
          if (Math.hypot(c.x + c.dx * u - x, c.z + c.dz * u - z) <= radio) out.push(c);
        }
    return out.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  }
  /* los carriles que salen de un nodo (para armar rutas sin recorrer toda la red) */
  salidas(nodo) {
    const n = this.red.nodos.get(nodo); if (!n) return [];
    return this.cerca(n.posicion[0], n.posicion[1], 0.5).filter(c => c.desde === nodo);
  }
}
