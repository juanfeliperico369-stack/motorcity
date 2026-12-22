/* Motor City 6 · el vuelo arcade (M3, 22-dic-2026). Avioneta o avión, unidades SI, sin disparos.
 * Sustentación L = ½·ρ·v²·S·CL, arrastre D = ½·ρ·v²·S·CD, empuje por acelerador y peso. El giro sale del alabeo
 * (viraje coordinado: ω = g·tan(alabeo)/v). Por debajo de vPerdida se pierde sustentación (la nariz cae).
 * Con el suelo (alturaSuelo(x, z)) aterriza si llega suave y nivelado; si no, choca. */
const G = 9.81, RHO = 1.1;   /* aire de Medellín, ~1.500 m */
export const AVIONETA = { masa: 750, S: 14, CL: 0.9, CD: 0.045, empujeMax: 3200, vPerdida: 22, vMax: 70, cabeceoMax: 0.6, alabeoMax: 1.0, tasa: 1.4 };
export class Aeronave {
  constructor(est = {}, perfil = AVIONETA) { this.p = { ...AVIONETA, ...perfil }; Object.assign(this, { x: 0, y: 0, z: 0, rumbo: 0, cabeceo: 0, alabeo: 0, v: 0, enSuelo: true, choque: false }, est); }
  /* c: {acelerador 0..1, cabeceo -1..1, alabeo -1..1}; alturaSuelo(x,z) en m */
  paso(dt, c, alturaSuelo = () => 0) {
    if (this.choque) return this; const p = this.p, q = 0.5 * RHO * this.v * this.v;
    const empuje = p.empujeMax * Math.max(0, Math.min(1, c.acelerador ?? 0)), arrastre = q * p.S * p.CD;
    this.v = Math.max(0, Math.min(p.vMax * 1.15, this.v + (empuje - arrastre - p.masa * G * Math.sin(this.cabeceo)) / p.masa * dt));
    const sust = this.v < p.vPerdida * 0.6 ? 0 : q * p.S * p.CL * Math.min(1, this.v / p.vPerdida), perdida = !this.enSuelo && this.v < p.vPerdida;
    const meta = n => Math.max(-1, Math.min(1, n ?? 0));
    this.alabeo += (meta(c.alabeo) * p.alabeoMax - this.alabeo) * Math.min(1, p.tasa * dt);
    const cabMeta = perdida ? -0.35 : meta(c.cabeceo) * p.cabeceoMax;
    this.cabeceo += (cabMeta - this.cabeceo) * Math.min(1, p.tasa * dt);
    if (this.enSuelo) { this.alabeo *= 0.8; if (this.v < p.vPerdida || this.cabeceo < 0) this.cabeceo = Math.max(this.cabeceo, 0) * (this.v < p.vPerdida ? 0 : 1); }
    if (this.v > 1) this.rumbo += G * Math.tan(this.alabeo) / Math.max(this.v, p.vPerdida) * dt * (this.enSuelo ? 0 : 1) + (this.enSuelo ? meta(c.alabeo) * 0.6 * dt : 0);
    const vy = this.v * Math.sin(this.cabeceo) + (sust * Math.cos(this.alabeo) / p.masa - G) * dt * (this.enSuelo ? 0 : 1);
    this.x += Math.sin(this.rumbo) * Math.cos(this.cabeceo) * this.v * dt; this.z += Math.cos(this.rumbo) * Math.cos(this.cabeceo) * this.v * dt; this.y += vy * dt;
    const suelo = alturaSuelo(this.x, this.z);
    if (this.y <= suelo) { const suave = vy > -3 && Math.abs(this.alabeo) < 0.25 && this.cabeceo > -0.15; this.y = suelo; if (!this.enSuelo && !suave) this.choque = true; this.enSuelo = true; }
    else if (this.y > suelo + 0.5) this.enSuelo = false;
    return this;
  }
}
