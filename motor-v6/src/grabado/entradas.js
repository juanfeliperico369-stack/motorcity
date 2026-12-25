/* Motor City 6 · grabado/entradas.js — el fantasma exacto (6.3.0, 25-dic-2026).
 * El grabado de grabado.js guarda posiciones cada 1/20 s y las interpola: sirve para ver, no para competir al
 * milímetro. Aquí se graban las ENTRADAS del jugador en cada paso fijo de la física (nucleo/bucle.js). Con el mismo
 * arranque y el mismo paso, volver a darle esas entradas a la misma física reproduce la carrera paso por paso.
 * - Cada entrada es un número cuantizado: los ejes (-1..1) a 1/127 y los botones a 0/1, así lo que se guarda es
 *   exactamente lo que se simula (la física recibe el valor cuantizado también al grabar).
 * - Se guardan solo los cambios (paso, valor): una vuelta de 3 min a 60 Hz cabe en unos pocos KB.
 * - aTexto() y desdeTexto() la vuelven cadena para el guardado o para compartir un récord; lleva una huella
 *   (FNV-1a) para rechazar una cadena dañada.
 * Sin three ni navegador. */
const EJE = 127, MAX_CANALES = 16;
const cuantizar = (tipo, v) => tipo === 'boton' ? (v ? 1 : 0) : Math.round(Math.max(-1, Math.min(1, +v || 0)) * EJE);
const valor = (tipo, q) => tipo === 'boton' ? q === 1 : q / EJE;
const huella = s => { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36); };

function validarCanales(canales) {
  if (!canales || typeof canales !== 'object') throw TypeError('Entradas: canales inválidos');
  const nombres = Object.keys(canales);
  if (!nombres.length || nombres.length > MAX_CANALES) throw RangeError('Entradas: de 1 a ' + MAX_CANALES + ' canales');
  for (const n of nombres) {
    if (!/^[a-z][a-zA-Z0-9]{0,15}$/.test(n)) throw TypeError('Entradas: nombre de canal inválido: ' + n);
    if (canales[n] !== 'eje' && canales[n] !== 'boton') throw TypeError('Entradas: el canal ' + n + ' debe ser eje o boton');
  }
  return nombres;
}

export class GrabadoraEntradas {
  /* canales: { giro: 'eje', acelerar: 'eje', nitro: 'boton' }; paso: el del bucle (1/60 por defecto); semilla: la del
     mundo, para que el fantasma solo se corra en la misma pista y con el mismo azar */
  constructor({ canales, paso = 1 / 60, semilla = 0, maxPasos = 60 * 60 * 30, datos = {} } = {}) {
    this.nombres = validarCanales(canales); this.canales = { ...canales };
    if (!(paso > 0 && paso <= 0.1) || !Number.isInteger(maxPasos) || maxPasos < 1) throw RangeError('Entradas: paso o maxPasos inválidos');
    Object.assign(this, { paso, semilla: semilla >>> 0, maxPasos, datos, n: 0, lleno: false });
    this.cambios = this.nombres.map(() => []); this._ultimo = this.nombres.map(() => null);
  }
  /* en cada paso fijo: recibe las entradas crudas y devuelve las cuantizadas, que son las que debe usar la física */
  registrar(crudas = {}) {
    const q = {};
    for (let c = 0; c < this.nombres.length; c++) {
      const nombre = this.nombres[c], tipo = this.canales[nombre], v = cuantizar(tipo, crudas[nombre]);
      if (!this.lleno && v !== this._ultimo[c]) { this.cambios[c].push(this.n, v); this._ultimo[c] = v; }
      q[nombre] = valor(tipo, v);
    }
    if (this.n < this.maxPasos) this.n++; else this.lleno = true;
    return q;
  }
  cerrar() { return new RepeticionEntradas({ canales: this.canales, paso: this.paso, semilla: this.semilla, n: this.n, cambios: this.cambios.map(a => a.slice()), datos: this.datos }); }
}
export class RepeticionEntradas {
  constructor({ canales, paso, semilla = 0, n, cambios, datos = {} }) {
    this.nombres = validarCanales(canales); this.canales = { ...canales };
    if (!(paso > 0) || !Number.isInteger(n) || n < 0 || !Array.isArray(cambios) || cambios.length !== this.nombres.length) throw TypeError('Entradas: repetición inválida');
    Object.assign(this, { paso, semilla: semilla >>> 0, n, cambios, datos, duracion: n * paso });
  }
  /* las entradas del paso i (0..n-1); fuera de rango da las del último paso */
  entradas(i) {
    const q = {}, k = Math.max(0, Math.min(i | 0, this.n - 1));
    for (let c = 0; c < this.nombres.length; c++) {
      const a = this.cambios[c], tipo = this.canales[this.nombres[c]];
      let lo = 0, hi = a.length / 2 - 1, v = 0;               /* búsqueda binaria del último cambio con paso ≤ k */
      while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m * 2] <= k) { v = a[m * 2 + 1]; lo = m + 1; } else hi = m - 1; }
      q[this.nombres[c]] = valor(tipo, v);
    }
    return q;
  }
  aTexto() {
    const cuerpo = JSON.stringify({ v: 1, c: this.canales, p: this.paso, s: this.semilla, n: this.n, k: this.cambios, d: this.datos });
    return 'MCE1.' + huella(cuerpo) + '.' + cuerpo;
  }
  static desdeTexto(txt) {
    if (typeof txt !== 'string' || !txt.startsWith('MCE1.')) throw TypeError('Entradas: no es un fantasma de Motor City');
    const i = txt.indexOf('.', 5), h = txt.slice(5, i), cuerpo = txt.slice(i + 1);
    if (i < 0 || huella(cuerpo) !== h) throw TypeError('Entradas: el fantasma está dañado');
    const o = JSON.parse(cuerpo);
    if (o.v !== 1) throw TypeError('Entradas: versión de fantasma desconocida');
    return new RepeticionEntradas({ canales: o.c, paso: o.p, semilla: o.s, n: o.n, cambios: o.k, datos: o.d || {} });
  }
}

/* Corre el fantasma junto al jugador: en cada paso fijo da las entradas que el fantasma tuvo en ese paso.
   termino: ya se le acabaron las entradas (cruzó la meta en su carrera). */
export class ReproductorEntradas {
  constructor(rep) { if (!(rep instanceof RepeticionEntradas)) throw TypeError('Entradas: se espera una RepeticionEntradas'); this.rep = rep; this.i = 0; }
  get termino() { return this.i >= this.rep.n; }
  paso() { const q = this.rep.entradas(this.i); if (this.i < this.rep.n) this.i++; return q; }
  reiniciar() { this.i = 0; return this; }
  /* compatible con la partida: mismo paso de física y misma semilla */
  compatible(paso, semilla = 0) { return Math.abs(paso - this.rep.paso) < 1e-12 && (semilla >>> 0) === this.rep.semilla; }
}
