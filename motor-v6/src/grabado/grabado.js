/* Motor City 6 · el grabado de una carrera (M3, 22-dic-2026).
 * Graba como datos, no como video: por cada actor, cada 1/hz s, la posición, el rumbo, la inclinación y la velocidad.
 * Se reproduce interpolando (lineal en la posición, por el camino corto en los ángulos), a cualquier velocidad y hacia
 * atrás, y se guarda en una cadena compacta (Float32 + base64) para el guardado o para compartir un récord.
 * Sin three ni navegador: lo dibuja quien lo use (la vista cenital 3D de Turno Cero, un fantasma de Run Scooter…). */
const CAMPOS = ['x', 'y', 'z', 'rumbo', 'cabeceo', 'alabeo', 'v'], NC = CAMPOS.length, TAU = Math.PI * 2;
const angulo = (a, b, f) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU; return a + d * f; };

export class Grabadora {
  constructor({ hz = 20, maxSeg = 900 } = {}) {
    if (!(hz > 0 && hz <= 120) || !(maxSeg > 0)) throw RangeError('Grabadora: hz o maxSeg inválidos');
    this.hz = hz; this.max = Math.ceil(hz * maxSeg) + 1; this.actores = new Map(); this.eventos = []; this.t = 0; this._acum = 0; this.n = 0; this.lleno = false;
  }
  /* registra un actor (el jugador, un rival); el orden de alta es el orden del archivo */
  actor(id, datos = {}) { if (typeof id !== 'string' || !id) throw TypeError('Grabadora: id inválido'); if (!this.actores.has(id)) this.actores.set(id, { id, datos, buf: new Float32Array(this.max * NC), desde: this.n }); return this; }
  /* un hecho con hora (la meta, un choque, el nitro): se muestra en la línea de tiempo */
  evento(tipo, datos = {}) { this.eventos.push({ t: this.t, tipo, ...datos }); }
  /* avanza dt segundos; leer(id) da {x,y,z,rumbo,cabeceo,alabeo,v} del actor en este instante */
  paso(dt, leer) {
    if (!Number.isFinite(dt) || dt < 0) throw RangeError('Grabadora: dt inválido');
    if (this.n === 0 && this.t === 0) this._muestra(leer);   /* la muestra 0 es el arranque: el segundo 0 de la repetición es el de la carrera */
    this.t += dt; this._acum += dt; const h = 1 / this.hz;
    while (this._acum >= h - 1e-9) { this._acum -= h; this._muestra(leer); }
  }
  _muestra(leer) {
    if (this.n >= this.max) { this.lleno = true; return; }
    for (const a of this.actores.values()) { const e = leer(a.id) || {}, o = this.n * NC; for (let k = 0; k < NC; k++) { const v = e[CAMPOS[k]]; a.buf[o + k] = Number.isFinite(v) ? v : (this.n > a.desde ? a.buf[o - NC + k] : 0); } }
    this.n++;
  }
  /* la carrera terminada: una Repeticion lista para mirar */
  cerrar() { return new Repeticion({ hz: this.hz, n: this.n, actores: [...this.actores.values()].map(a => ({ id: a.id, datos: a.datos, desde: a.desde, buf: a.buf.slice(0, this.n * NC) })), eventos: this.eventos.slice() }); }
}

export class Repeticion {
  constructor({ hz, n, actores, eventos = [] }) { this.hz = hz; this.n = n; this.actores = actores; this.eventos = eventos; this.duracion = n > 1 ? (n - 1) / hz : 0; }
  ids() { return this.actores.map(a => a.id); }
  /* el estado de un actor en el segundo t (se recorta a la duración) */
  muestra(id, t) {
    const a = this.actores.find(q => q.id === id); if (!a || !this.n) return null;
    const f = Math.min(Math.max(t, 0), this.duracion) * this.hz, i = Math.min(Math.floor(f), this.n - 1), j = Math.min(i + 1, this.n - 1), u = f - i, A = a.buf, r = {};
    for (let k = 0; k < NC; k++) { const p = A[i * NC + k], q = A[j * NC + k]; r[CAMPOS[k]] = k >= 3 && k <= 5 ? angulo(p, q, u) : p + (q - p) * u; }
    r.activo = i >= a.desde; return r;
  }
  /* todos los actores en t: para dibujar un cuadro */
  cuadro(t) { return this.actores.map(a => ({ id: a.id, ...this.muestra(a.id, t) })); }
  eventosEntre(t0, t1) { return this.eventos.filter(e => e.t >= Math.min(t0, t1) && e.t < Math.max(t0, t1)); }
  /* a texto compacto: cabecera JSON + los datos en base64 (Float32, little endian) */
  aTexto() {
    const total = this.actores.reduce((s, a) => s + a.buf.length, 0), todo = new Float32Array(total); let o = 0;
    for (const a of this.actores) { todo.set(a.buf, o); o += a.buf.length; }
    const bytes = new Uint8Array(todo.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    const cab = { v: 1, hz: this.hz, n: this.n, campos: CAMPOS, actores: this.actores.map(a => ({ id: a.id, datos: a.datos, desde: a.desde })), eventos: this.eventos };
    return JSON.stringify(cab) + '\n' + btoa(bin);
  }
  static desdeTexto(txt) {
    const corte = txt.indexOf('\n'); if (corte < 0) throw SyntaxError('Repetición sin datos');
    const cab = JSON.parse(txt.slice(0, corte)); if (cab.v !== 1 || cab.campos?.length !== NC) throw SyntaxError('Repetición de otra versión');
    const bin = atob(txt.slice(corte + 1)), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const todo = new Float32Array(bytes.buffer), largo = cab.n * NC; if (todo.length !== largo * cab.actores.length) throw SyntaxError('Repetición incompleta');
    return new Repeticion({ hz: cab.hz, n: cab.n, eventos: cab.eventos || [], actores: cab.actores.map((a, i) => ({ ...a, buf: todo.slice(i * largo, (i + 1) * largo) })) });
  }
}

/* el reloj del reproductor: play, pausa, cámara lenta, hacia atrás y saltar a un evento */
export class Reproductor {
  constructor(rep) { this.rep = rep; this.t = 0; this.vel = 1; this.pausa = false; }
  paso(dt) { if (!this.pausa) this.t = Math.min(Math.max(this.t + dt * this.vel, 0), this.rep.duracion); return this.rep.cuadro(this.t); }
  velocidad(v) { this.vel = Math.max(-4, Math.min(4, v)); return this; }
  ir(t) { this.t = Math.min(Math.max(t, 0), this.rep.duracion); return this; }
  irAEvento(tipo, desde = this.t) { const e = this.rep.eventos.find(q => q.tipo === tipo && q.t > desde + 1e-6); if (e) this.ir(e.t); return e || null; }
  get terminado() { return this.vel >= 0 ? this.t >= this.rep.duracion : this.t <= 0; }
}
