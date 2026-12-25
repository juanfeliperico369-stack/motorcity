/* Motor City 6 · nucleo/medidor.js — el medidor de cuadro integrado (6.3.0, 25-dic-2026).
 * Cuánto tarda cada cuadro y en qué se va: los juegos marcan tramos (física, tráfico, dibujo…) y el medidor
 * da percentiles de una ventana corrida, los tirones y el tramo que más pesa. Sirve para el HUD de depuración,
 * para las pruebas de rendimiento y para que el regulador de calidad (calidad.js) sepa qué bajar.
 * - Anillo fijo (sin basura por cuadro): la ventana guarda los últimos N cuadros.
 * - Tirón: un cuadro de más de 1,5 veces la mediana y por encima de 1000/30 ms.
 * - Sin DOM ni Three: recibe el «ahora» en ms (performance.now() en el juego, a mano en las pruebas). */
const ahoraPorDefecto = () => (globalThis.performance ? globalThis.performance.now() : Date.now());
const percentil = (orden, p) => orden.length ? orden[Math.min(orden.length - 1, Math.max(0, Math.ceil(orden.length * p) - 1))] : 0;

export class MedidorCuadro {
  constructor({ ventana = 240, reloj = ahoraPorDefecto, maxTramos = 16 } = {}) {
    if (!Number.isInteger(ventana) || ventana < 8 || ventana > 7200) throw RangeError('Medidor: ventana de 8 a 7200 cuadros');
    Object.assign(this, { ventana, reloj, maxTramos, cuadros: new Float64Array(ventana), i: 0, n: 0, total: 0, tirones: 0, _inicio: null, _abiertos: new Map() });
    this.tramos = new Map();     /* nombre → { anillo, suma } con los ms de ese tramo por cuadro */
  }
  /* al empezar el cuadro */
  inicio(ahora = this.reloj()) { this._inicio = ahora; for (const t of this.tramos.values()) t.actual = 0; this._abiertos.clear(); }
  /* medir un tramo: medidor.marca('fisica') … medidor.fin('fisica'); se puede repetir en un cuadro (se suma) */
  marca(nombre, ahora = this.reloj()) { if (this._inicio !== null) this._abiertos.set(nombre, ahora); }
  fin(nombre, ahora = this.reloj()) {
    const t0 = this._abiertos.get(nombre); if (t0 === undefined) return;
    this._abiertos.delete(nombre);
    let t = this.tramos.get(nombre);
    if (!t) { if (this.tramos.size >= this.maxTramos) return; t = { anillo: new Float64Array(this.ventana), actual: 0 }; this.tramos.set(nombre, t); }
    t.actual += Math.max(0, ahora - t0);
  }
  /* al terminar el cuadro; devuelve sus ms. Una pausa o una vuelta de otra app (> 1 s) no cuenta. */
  cierre(ahora = this.reloj()) {
    if (this._inicio === null) return 0;
    const ms = Math.max(0, ahora - this._inicio); this._inicio = null;
    if (ms > 1000) return ms;
    if (this.total % 30 === 0 && this.n >= 8) this._med = this.resumen().p50;   /* la mediana se refresca cada 30 cuadros */
    const med = this._med || 0;
    if (med && ms > Math.max(1000 / 30, med * 1.5)) this.tirones++;
    this.cuadros[this.i] = ms;
    for (const t of this.tramos.values()) t.anillo[this.i] = t.actual;
    this.i = (this.i + 1) % this.ventana; this.n = Math.min(this.n + 1, this.ventana); this.total++;
    return ms;
  }
  /* un cuadro ya medido por fuera (por ejemplo el dt del bucle) */
  registrar(ms) { const t = this.reloj(); this._inicio = t - ms; return this.cierre(t); }
  reiniciar() { this.i = 0; this.n = 0; this.tirones = 0; this._med = 0; this._inicio = null; for (const t of this.tramos.values()) t.anillo.fill(0); }
  resumen() {
    const v = Array.from(this.cuadros.subarray(0, this.n)).sort((a, b) => a - b);
    const suma = v.reduce((s, x) => s + x, 0), media = this.n ? suma / this.n : 0;
    const tramos = {};
    let pesado = null, max = -1;
    for (const [nombre, t] of this.tramos) {
      let s = 0; for (let k = 0; k < this.n; k++) s += t.anillo[k];
      const m = this.n ? s / this.n : 0; tramos[nombre] = +m.toFixed(3);
      if (m > max) { max = m; pesado = nombre; }
    }
    return { cuadros: this.n, media, fps: media ? 1000 / media : 0, p50: percentil(v, 0.5), p95: percentil(v, 0.95), p99: percentil(v, 0.99), peor: v.length ? v[v.length - 1] : 0, tirones: this.tirones, tramos, pesado };
  }
  /* una línea para el HUD de depuración */
  texto() {
    const r = this.resumen(), f = x => x.toFixed(1);
    return f(r.fps) + ' fps · p50 ' + f(r.p50) + ' · p95 ' + f(r.p95) + ' ms · tirones ' + r.tirones + (r.pesado ? ' · ' + r.pesado + ' ' + f(r.tramos[r.pesado]) + ' ms' : '');
  }
}
