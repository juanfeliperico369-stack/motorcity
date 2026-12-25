/* Motor City 6 · nucleo/detalle-distancia.js — MENOS DETALLE A LA DISTANCIA (M4 del plan único, 25‑dic‑2026).
   Prende y apaga capas de detalle (mobiliario, utilería, fachadas, gente…) según lo lejos que estén de la cámara:
   - cada capa tiene su distancia; más allá se apaga, y vuelve a prender un 15 % más cerca (histéresis, para que no parpadee);
   - el regulador de calidad (nucleo/calidad.js) puede encoger todas las distancias con `escala` (0,5 a 1);
   - revisa pocos objetos por cuadro (`porCuadro`), en ronda, para que nunca cueste un tirón.
   Sin Three ni DOM: un objeto es cualquier cosa con `position` {x, z} (o x, z) y `visible`; sirve igual para un Group de Three. */

const DISTANCIAS = Object.freeze({ gente: 90, utileria: 70, mobiliario: 110, fachadas: 220, trafico: 260 });

export class DetalleDistancia {
  constructor({ distancias = DISTANCIAS, histeresis = 0.15, porCuadro = 400, escala = 1 } = {}) {
    if (!(histeresis >= 0 && histeresis < 0.5) || !Number.isInteger(porCuadro) || porCuadro < 1) throw new RangeError('Configuración de detalle inválida');
    this.distancias = { ...distancias }; this.histeresis = histeresis; this.porCuadro = porCuadro;
    this.escala = 1; this.ajustarEscala(escala);
    this.objetos = []; this.cursor = 0; this.cambios = 0;
  }
  /** Registra un objeto en una capa. Devuelve una función para soltarlo. */
  agregar(obj, capa) {
    if (!obj || !(capa in this.distancias)) throw new RangeError('Capa de detalle desconocida: ' + capa);
    const e = { obj, capa }; this.objetos.push(e);
    return () => { const i = this.objetos.indexOf(e); if (i >= 0) { this.objetos.splice(i, 1); if (this.cursor > i) this.cursor--; } };
  }
  /** La calidad encoge o devuelve las distancias (0,5 a 1). */
  ajustarEscala(escala) { this.escala = Math.min(1, Math.max(0.5, Number.isFinite(escala) ? escala : 1)); return this.escala; }
  /** Revisa hasta `porCuadro` objetos desde la cámara (x, z). Devuelve cuántos cambiaron en este cuadro. */
  actualizar(cx, cz) {
    const n = this.objetos.length; if (!n || !Number.isFinite(cx) || !Number.isFinite(cz)) return 0;
    let cambiados = 0;
    for (let k = 0, m = Math.min(n, this.porCuadro); k < m; k++) {
      if (this.cursor >= n) this.cursor = 0;
      const { obj, capa } = this.objetos[this.cursor++], p = obj.position || obj;
      const d = Math.hypot((p.x ?? 0) - cx, (p.z ?? 0) - cz), lim = this.distancias[capa] * this.escala;
      const ver = obj.visible ? d <= lim : d <= lim * (1 - this.histeresis);
      if (ver !== !!obj.visible) { obj.visible = ver; cambiados++; }
    }
    this.cambios += cambiados; return cambiados;
  }
  /** Cuántos objetos hay prendidos por capa (para el medidor). */
  resumen() { const r = {}; for (const { obj, capa } of this.objetos) { const c = r[capa] ||= { total: 0, visibles: 0 }; c.total++; if (obj.visible) c.visibles++; } return r; }
}

export { DISTANCIAS };
