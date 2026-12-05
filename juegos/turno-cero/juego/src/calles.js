/* Turno Cero · juego/src/calles.js — las vías de los sectores cargados, en una rejilla, para tres cosas:
   - bajo(x, z, terreno): las superficies de vía bajo un punto, a la altura en que el motor las dibuja (mundo/sectores-3d.js,
     cinta()): la rasante entre las alturas de sus nodos, y si no es un puente (nivel ≤ 0), nunca por debajo del terreno.
     Lo que se ve es lo que se pisa, también sobre el puente o la vía elevada.
   - cercana(x, z, radio): la vía más cercana, con su nombre (para la interfaz).
   - alAzar(x, z, min, max, azar): un punto junto al andén de una vía de carros, para estacionar.
   Los tramos de un sector pueden terminar en un nodo de un sector vecino (sus dependencias): un tramo entra a la rejilla
   cuando están cargados sus dos nodos. Se rehace cuando cambia lo cargado (mundo.revision), como los obstáculos. */
const fin = Number.isFinite;

export class Calles {
  constructor({ celda = 24 } = {}) { this.celda = celda; this.rejilla = new Map(); this.tramos = 0; this.segmentos = 0; }
  _clave(i, j) { return i + ',' + j; }
  /** Rehace la rejilla con los sectores cargados (ya decodificados al formato 1). */
  reconstruir(sectores) {
    this.rejilla.clear(); this.tramos = 0; this.segmentos = 0;
    const lista = [...sectores].filter(Boolean), nodos = new Map();
    for (const s of lista) for (const n of s.nodos || []) nodos.set(n.id, n);
    const c = this.celda;
    for (const s of lista) for (const t of s.tramos || []) {
      const a = nodos.get(t.desde), b = nodos.get(t.hasta), ps = t.puntos;
      if (!a || !b || !fin(a.altura_m) || !fin(b.altura_m) || !Array.isArray(ps) || ps.length < 2 || !(t.ancho_m > 0)) continue;
      const dist = [0];
      for (let i = 1; i < ps.length; i++) dist.push(dist[i - 1] + Math.hypot(ps[i][0] - ps[i - 1][0], ps[i][1] - ps[i - 1][1]));
      const total = dist.at(-1);
      if (!(total > 0)) continue;
      const via = {
        id: t.id, nombre: t.nombre || '', red: t.red, tipo: t.tipo, nivel: t.nivel | 0, medio: t.ancho_m / 2,
        calzada: fin(t.calzada_m) ? t.calzada_m : t.ancho_m, sentido: t.sentido || null, restringido: !!t.restringido,
        ya: a.altura_m, yb: b.altura_m, total, sube: t.red === 'ciclovia' ? 0.035 : 0.02,
      };
      this.tramos++;
      for (let i = 1; i < ps.length; i++) {
        const [x0, z0] = ps[i - 1], [x1, z1] = ps[i], largo = dist[i] - dist[i - 1];
        if (!(largo > 0)) continue;
        const seg = { via, x0, z0, x1, z1, s0: dist[i - 1], largo };
        const m = via.medio;
        for (let gi = Math.floor((Math.min(x0, x1) - m) / c); gi <= Math.floor((Math.max(x0, x1) + m) / c); gi++)
          for (let gj = Math.floor((Math.min(z0, z1) - m) / c); gj <= Math.floor((Math.max(z0, z1) + m) / c); gj++) {
            const k = this._clave(gi, gj); let l = this.rejilla.get(k); if (!l) this.rejilla.set(k, l = []); l.push(seg);
          }
        this.segmentos++;
      }
    }
    return this;
  }
  /* la proyección de (x, z) sobre un segmento: { d (distancia al eje), s (metros desde el comienzo del tramo), px, pz } */
  _proyectar(seg, x, z) {
    const dx = seg.x1 - seg.x0, dz = seg.z1 - seg.z0, l2 = dx * dx + dz * dz;
    const u = l2 > 0 ? Math.max(0, Math.min(1, ((x - seg.x0) * dx + (z - seg.z0) * dz) / l2)) : 0;
    const px = seg.x0 + dx * u, pz = seg.z0 + dz * u;
    return { d: Math.hypot(x - px, z - pz), s: seg.s0 + seg.largo * u, px, pz };
  }
  _cerca(x, z) { return this.rejilla.get(this._clave(Math.floor(x / this.celda), Math.floor(z / this.celda))) || []; }
  /** Las superficies de vía bajo (x, z): [{ y, nivel, via }]. terreno: la altura del relieve ahí (o undefined). */
  bajo(x, z, terreno) {
    const out = [];
    for (const seg of this._cerca(x, z)) {
      const v = seg.via, p = this._proyectar(seg, x, z);
      if (p.d > v.medio) continue;
      const lin = v.ya + (v.yb - v.ya) * p.s / v.total + v.sube;
      const y = v.nivel > 0 || !fin(terreno) ? lin : Math.max(lin, terreno + v.sube);
      /* un mismo tramo cuenta una vez (en su codo, dos segmentos tocan el punto): se queda la altura más baja */
      const previa = out.findIndex(o => o.via === v);
      if (previa >= 0) { if (y < out[previa].y) out[previa].y = y; continue; }
      out.push({ y, nivel: v.nivel, via: v });
    }
    return out;
  }
  /** La vía más cercana a (x, z) a menos de `radio` metros: { via, d, px, pz, rumbo } o null. */
  cercana(x, z, radio = 20, filtro = null) {
    let mejor = null;
    const c = this.celda, r = Math.ceil(radio / c);
    const i0 = Math.floor(x / c), j0 = Math.floor(z / c), vistos = new Set();
    for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) for (const seg of this.rejilla.get(this._clave(i, j)) || []) {
      if (vistos.has(seg)) continue; vistos.add(seg);
      if (filtro && !filtro(seg.via)) continue;
      const p = this._proyectar(seg, x, z);
      if (p.d <= radio && (!mejor || p.d < mejor.d)) mejor = { via: seg.via, d: p.d, px: p.px, pz: p.pz, rumbo: Math.atan2(seg.x1 - seg.x0, seg.z1 - seg.z0) };
    }
    return mejor;
  }
  /** Un punto junto al andén de una vía de carros, a entre `min` y `max` metros de (x, z), lejos de las esquinas (10 m):
   *  { x, z, rumbo, via, lado } o null. El rumbo va con el tránsito: en las de un solo sentido, el del tramo; en las de
   *  doble, cada lado con el suyo (se maneja por la derecha). */
  alAzar(x, z, min, max, azar = Math.random, ancho = 1.85) {
    for (let intento = 0; intento < 10; intento++) {
      const ang = azar() * Math.PI * 2, r = min + azar() * (max - min), qx = x + Math.sin(ang) * r, qz = z + Math.cos(ang) * r;
      const lista = this._cerca(qx, qz);
      if (!lista.length) continue;
      const seg = lista[Math.floor(azar() * lista.length)], v = seg.via;
      if (v.red !== 'vial' || v.nivel !== 0 || v.restringido || v.tipo === 'peatonal' || v.tipo === 'carretera') continue;
      const u = azar(), s = seg.s0 + seg.largo * u;
      if (s < 10 || s > v.total - 10) continue;
      const off = v.calzada / 2 - ancho / 2 - 0.25;
      if (off < 1.2) continue;
      const dirx = (seg.x1 - seg.x0) / seg.largo, dirz = (seg.z1 - seg.z0) / seg.largo, cx = seg.x0 + (seg.x1 - seg.x0) * u, cz = seg.z0 + (seg.z1 - seg.z0) * u;
      const lado = azar() < 0.5 ? 1 : -1;                 // 1: a la derecha del sentido de los puntos; −1: a la izquierda
      const px = cx + dirz * off * lado, pz = cz - dirx * off * lado;
      const d = Math.hypot(px - x, pz - z);
      if (d < min || d > max) continue;
      const adelante = Math.atan2(dirx, dirz);
      const rumbo = v.sentido === 'hasta_desde' ? adelante + Math.PI : v.sentido ? adelante : (lado > 0 ? adelante : adelante + Math.PI);
      return { x: px, z: pz, rumbo, via: v, lado };
    }
    return null;
  }
}
