/* Motor City 6 · render/humedad.js — LAS SUPERFICIES MOJADAS (acabado realista, 25‑dic‑2026).
   Con la lluvia, el asfalto, los andenes y las fachadas se oscurecen, brillan y reflejan; al escampar se secan despacio.
   La física de fondo (aproximada, para juego):
   - un material poroso mojado se oscurece porque el agua llena los poros y baja el contraste de índice de refracción
     (Lekner y Dorf, «Why some things are darker when wet», Applied Optics 27(7), 1988): el asfalto pierde ~40 % de brillo
     difuso, el concreto ~30 % y el metal o el vidrio casi nada;
   - la película de agua vuelve la superficie casi espejo: la rugosidad baja hacia ~0,1 y crece el reflejo del cielo;
   - se moja en ~1 min de aguacero y se seca en ~15 min (más rápido con sol), en forma exponencial.
   Sin DOM ni shaders propios: ajusta los parámetros de MeshStandardMaterial (color, roughness, envMapIntensity) y sirve con
   cualquier objeto que tenga esos campos. Solo reescribe cuando el nivel cambia de verdad, así que no cuesta por cuadro. */

const POROSIDAD = Object.freeze({ asfalto: 1, adoquin: 0.85, concreto: 0.75, ladrillo: 0.8, pasto: 0.5, tierra: 0.9, metal: 0.05, vidrio: 0 });

export class Humedad {
  constructor({ mojarse_s = 60, secarse_s = 900, umbral = 0.01 } = {}) {
    if (!(mojarse_s > 0) || !(secarse_s > 0)) throw new RangeError('Tiempos de humedad inválidos');
    Object.assign(this, { mojarse_s, secarse_s, umbral, nivel: 0, aplicado: -1, materiales: [] });
  }
  /** Registra un material con su tipo (asfalto, concreto…) o una porosidad de 0 a 1. Guarda sus valores secos. */
  registrar(mat, tipo = 'concreto') {
    const poroso = typeof tipo === 'number' ? Math.min(1, Math.max(0, tipo)) : POROSIDAD[tipo];
    if (poroso === undefined) throw new RangeError('Tipo de superficie desconocido: ' + tipo);
    const c = mat.color || { r: 1, g: 1, b: 1 };
    this.materiales.push({ mat, poroso, r: c.r, g: c.g, b: c.b, rugosidad: mat.roughness ?? 1, reflejo: mat.envMapIntensity ?? 1 });
    this.aplicado = -1; return mat;
  }
  /** Avanza el tiempo: lluvia de 0 (seco) a 1 (aguacero); sol de 0 a 1 acelera el secado hasta el doble. */
  actualizar(dt, lluvia = 0, sol = 0) {
    if (!(dt > 0)) return this.nivel;
    const l = Math.min(1, Math.max(0, lluvia));
    if (l > this.nivel) this.nivel += (l - this.nivel) * (1 - Math.exp(-dt / this.mojarse_s));
    else this.nivel *= Math.exp(-dt * (1 + Math.min(1, Math.max(0, sol))) / this.secarse_s);
    if (this.nivel < 1e-4) this.nivel = 0;
    if (Math.abs(this.nivel - this.aplicado) >= this.umbral || (this.nivel === 0 && this.aplicado !== 0)) this.aplicar();
    return this.nivel;
  }
  /** Lleva cada material a su estado mojado según el nivel actual. */
  aplicar() {
    const h = this.nivel;
    for (const m of this.materiales) {
      const oscuro = 1 - 0.42 * m.poroso * h, mat = m.mat;
      if (mat.color) { if (typeof mat.color.setRGB === 'function') mat.color.setRGB(m.r * oscuro, m.g * oscuro, m.b * oscuro); else Object.assign(mat.color, { r: m.r * oscuro, g: m.g * oscuro, b: m.b * oscuro }); }
      if ('roughness' in mat) mat.roughness = m.rugosidad + (Math.min(m.rugosidad, 0.1 + 0.15 * (1 - m.poroso)) - m.rugosidad) * h;
      if ('envMapIntensity' in mat) mat.envMapIntensity = m.reflejo * (1 + 1.6 * h * (0.4 + 0.6 * m.poroso));
    }
    this.aplicado = h;
  }
  /** Devuelve cada material a seco y deja de seguirlos. */
  soltar() { this.nivel = 0; this.aplicar(); this.materiales = []; }
}

export { POROSIDAD };
