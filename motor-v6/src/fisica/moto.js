/* Motor City 6 · la moto que se inclina (M3, 22-dic-2026). Física de la curva, unidades SI.
 * Para girar con radio r a velocidad v, la moto se acuesta el ángulo que equilibra peso y fuerza centrífuga:
 * tan(θ) = v·ω / g (ω = velocidad de giro, rad/s). El ángulo va con un resorte (no salta) y tiene tope:
 * pasado el tope, la moto no puede girar más rápido (subviraje) y, si se fuerza, se va al suelo (caida = true).
 * Lo usan Turno Cero y cualquier juego con motos; el manejo sigue en manejo-carrera.js. */
const G = 9.81;
export const PERFIL_MOTO = { alabeoMax: 0.84, rigidez: 9, amortiguacion: 2 * Math.sqrt(9), margenCaida: 0.12, vMinInclina: 1.2 };
/* el ángulo de equilibrio para una velocidad y un giro */
export const alabeoIdeal = (v, omega) => Math.atan((Math.abs(v) * omega) / G);
/* el giro más rápido que permite el tope de inclinación a esa velocidad */
export const giroMaximo = (v, p = PERFIL_MOTO) => Math.abs(v) < 1e-3 ? Infinity : Math.tan(p.alabeoMax) * G / Math.abs(v);
export class InclinacionMoto {
  constructor(perfil = {}) { this.p = { ...PERFIL_MOTO, ...perfil }; this.alabeo = 0; this.vel = 0; this.caida = false; }
  /* v (m/s) y omega (rad/s, + a la derecha) de este paso: devuelve {alabeo, omega (recortado), caida} */
  paso(dt, v, omega) {
    const p = this.p, lim = giroMaximo(v, p), w = Math.max(-lim, Math.min(lim, omega));
    let meta = Math.abs(v) < p.vMinInclina ? 0 : alabeoIdeal(v, w);
    if (Math.abs(alabeoIdeal(v, omega)) > p.alabeoMax + p.margenCaida && Math.abs(v) > 8) this.caida = true;
    meta = Math.max(-p.alabeoMax, Math.min(p.alabeoMax, meta));
    const a = p.rigidez * (meta - this.alabeo) - p.amortiguacion * this.vel; this.vel += a * dt; this.alabeo += this.vel * dt;
    return { alabeo: this.alabeo, omega: w, caida: this.caida };
  }
  levantar() { this.caida = false; this.alabeo = 0; this.vel = 0; }
}
