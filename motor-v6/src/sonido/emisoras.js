/* Motor City 6 · la radio por emisoras (M3, 22-dic-2026). Solo la lógica: qué suena, cuándo cambia y con qué
 * volumen en el cruce. Quien la usa pone el audio (un <audio>, Web Audio o la música procedural de respaldo
 * mientras no haya canciones). Cada emisora sigue «al aire» aunque no la oigas: al volver, va por donde iba. */
export class Radio {
  /* emisoras: [{id, nombre, pistas: [{id, titulo, dur (s)}]}]; cruce: segundos del fundido entre emisoras */
  constructor(emisoras, { cruce = 0.6, inicio = 0 } = {}) {
    if (!Array.isArray(emisoras) || !emisoras.length || emisoras.some(e => !e.id || !Array.isArray(e.pistas))) throw TypeError('Radio: emisoras inválidas');
    this.E = emisoras; this.i = inicio; this.t = 0; this.cruce = cruce; this.fundido = 1; this.anterior = null; this.apagada = false;
  }
  get emisora() { return this.E[this.i]; }
  /* qué suena en la emisora e en el instante t (el reloj común): {pista, desde (s dentro de la pista)} o la procedural */
  alAire(e = this.emisora, t = this.t) {
    const P = e.pistas.filter(p => p.dur > 0); if (!P.length) return { pista: null, procedural: true, genero: e.genero || null, desde: 0 };
    const total = P.reduce((s, p) => s + p.dur, 0); let r = t % total;
    for (const p of P) { if (r < p.dur) return { pista: p, desde: r, procedural: false }; r -= p.dur; }
    return { pista: P[0], desde: 0, procedural: false };
  }
  cambiar(paso = 1) { this.anterior = this.i; this.i = (this.i + paso + this.E.length) % this.E.length; this.fundido = 0; this.apagada = false; return this.ahora(); }
  apagar() { this.apagada = true; return this.ahora(); }
  paso(dt) { this.t += dt; if (this.fundido < 1) this.fundido = Math.min(1, this.fundido + dt / Math.max(1e-3, this.cruce)); return this.ahora(); }
  /* lo que hay que sonar ahora: la emisora que entra (volumen fundido) y la que sale (1 − fundido) */
  ahora() {
    if (this.apagada) return { suena: [] };
    const s = [{ emisora: this.emisora.id, volumen: this.fundido, ...this.alAire() }];
    if (this.fundido < 1 && this.anterior !== null) s.push({ emisora: this.E[this.anterior].id, volumen: 1 - this.fundido, ...this.alAire(this.E[this.anterior]) });
    return { suena: s };
  }
}
