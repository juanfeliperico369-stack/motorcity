/* Turno Cero · juego/src/manhattan.js — lo propio de Manhattan sobre el motor: la paleta, cómo se ve cada edificio, los
   árboles de los parques, los barrios, el agua y las zonas de respeto.
   - Los edificios llegan con su altura real (el 98 % medida en los datos abiertos) pero sin color. vestirSector() les da
     el aspecto de la ciudad según su uso y su altura: el vidrio de las torres, la caliza y la arenisca de los edificios de
     antes de la guerra, el ladrillo de los de pocos pisos y la piedra parda de las casas en hilera. El color sale del id
     (siempre el mismo) y las partes de un mismo edificio comparten el tono.
   - Los árboles salen de los parques que trae cada sector (sus polígonos), lejos de las vías y de los edificios, y nunca
     sobre el agua ni en un parque elevado (el High Line va sobre un viaducto: sus árboles caerían a la calle).
   - El agua: donde el relieve queda bajo el nivel del índice menos 0,1 m (el Hudson, el East River y la bahía).
   Nada se pinta en el suelo (pedido del autor del 25‑nov). */
import { dentroPoligono } from '../../../../motor-v6/src/camara/geometria.js';

/* la paleta de la zona: el suelo es el de una ciudad (concreto y andenes), no un pasto */
export const PALETAS = new Map([['zona_01', Object.freeze({ id: 'zona_01', suelo: '#8e8d86', fachadas: ['#cbbfa8'], follaje_arbol: '#58763d' })]]);

/** Un número de 0 a 1 que siempre es el mismo para el mismo texto (FNV‑1a de 32 bits). */
export function tono(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0) / 4294967296;
}
const elegir = (lista, t) => lista[Math.min(lista.length - 1, Math.floor(t * lista.length))];
const VIDRIO = ['#5f7a8c', '#71889a', '#4d6476', '#8697a3', '#6a7f7c', '#55687a'];
const PIEDRA = ['#cbbfa8', '#b8a88f', '#d6ccb9', '#a99a85', '#c2b49a', '#bdb4a6'];
const PARDA = ['#6e4a3a', '#7a5444', '#5e4034', '#84604c'];
const BODEGA = ['#8d8a84', '#7f7b74', '#9a958c'];

/** El aspecto de un edificio (o de una parte): fachada, color y techo, si los datos no los traen. */
export function vestir(o) {
  if (!o || o.color || o.fachada) return o;
  const t = tono(String(o.parte_de || o.id)), t2 = tono(String(o.id) + '·'), h = o.altura_m || 0;
  o.tono = t2;
  if (o.uso === 'hito') { o.color = o.respeto ? '#4a4f55' : elegir(PIEDRA, t); o.fachada = 'revoque'; }
  else if (o.uso === 'casa') { if (t < 0.5) o.fachada = 'ladrillo'; else { o.color = elegir(PARDA, t2); o.fachada = 'casa'; } }
  else if (o.uso === 'bodega') { o.color = elegir(BODEGA, t); o.fachada = 'bodega'; }
  else if (h >= 70 || (h >= 45 && t < 0.3)) { o.color = elegir(VIDRIO, t); o.fachada = 'vidrio'; o.techo = 'plano'; }
  else if (h >= 22) { if (t < 0.4) o.fachada = 'ladrillo'; else { o.color = elegir(PIEDRA, t); o.fachada = 'revoque'; } }
  else if (t < 0.6) o.fachada = 'ladrillo';
  else { o.color = elegir(PIEDRA, t); o.fachada = 'revoque'; }
  return o;
}
/** Viste todos los edificios de un sector recién cargado (antes de que el motor arme sus lotes). */
export function vestirSector(s) { for (const o of s?.objetos || []) vestir(o); return s; }

/** El nivel bajo el cual el relieve es agua. */
export const nivelAgua = indice => (Number.isFinite(indice?.agua_por_relieve?.nivel_m) ? indice.agua_por_relieve.nivel_m : -0.05) - 0.1;

/** La altura del relieve de un sector en (x, z), bilineal, como la dibuja el motor (o NaN fuera del sector). */
export function alturaEnSector(s, x, z) {
  const r = s?.relieve, T = s?.tamano_m;
  if (!r || !Array.isArray(r.alturas_m) || !(r.nx > 1) || !(r.nz > 1) || !Array.isArray(s.origen)) return NaN;
  const u = (x - s.origen[0]) / T * (r.nx - 1), v = (z - s.origen[1]) / T * (r.nz - 1);
  if (!(u >= 0 && v >= 0 && u <= r.nx - 1 && v <= r.nz - 1)) return NaN;
  const i = Math.min(r.nx - 2, Math.floor(u)), j = Math.min(r.nz - 2, Math.floor(v)), fu = u - i, fv = v - j, A = r.alturas_m, n = r.nx;
  const a = A[j * n + i], b = A[j * n + i + 1], c = A[(j + 1) * n + i], d = A[(j + 1) * n + i + 1];
  return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv;
}

const distSegmento = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
const SIN_ARBOLES = /high line|viaducto|muelle|pier/i;
/** Los árboles de los parques del sector: [{ x, y, z, tipo, escala }] (el motor los dibuja en instancias). */
export function arbolesDeParques(s, agua = -0.15, { separacion = 11, maximo = 160 } = {}) {
  const out = [];
  if (!s || !Array.isArray(s.hitos)) return out;
  const cajas = (s.objetos || []).map(o => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of o.huella || []) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    return [x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5];
  });
  const vias = (s.tramos || []).filter(t => Array.isArray(t.puntos)).map(t => ({ ps: t.puntos, medio: (t.ancho_m || 8) / 2 + 1.5 }));
  for (const p of s.hitos) {
    if (out.length >= maximo) break;
    if (p?.tipo !== 'parque' || !Array.isArray(p.poligono) || p.poligono.length < 3 || (p.area_m2 || 0) < 1500 || SIN_ARBOLES.test(p.nombre || '')) continue;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of p.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let gx = x0 + separacion / 2; gx < x1 && out.length < maximo; gx += separacion) {
      for (let gz = z0 + separacion / 2; gz < z1 && out.length < maximo; gz += separacion) {
        const h1 = tono(`${p.id}:${gx}:${gz}`), h2 = tono(`${gz}:${gx}:${p.id}`);
        const x = gx + (h1 - 0.5) * separacion * 0.6, z = gz + (h2 - 0.5) * separacion * 0.6;
        if (h1 * h2 > 0.62 || !dentroPoligono(x, z, p.poligono)) continue;      // claros en el parque: no todo es bosque
        if (cajas.some(c => x > c[0] && x < c[2] && z > c[1] && z < c[3])) continue;
        if (vias.some(v => { for (let i = 1; i < v.ps.length; i++) if (distSegmento(x, z, v.ps[i - 1][0], v.ps[i - 1][1], v.ps[i][0], v.ps[i][1]) < v.medio) return true; return false; })) continue;
        const y = alturaEnSector(s, x, z);
        if (!Number.isFinite(y) || y < agua + 0.3) continue;
        out.push({ x, y, z, tipo: h1 < 0.85 ? 0 : 1, escala: 0.85 + h2 * 0.45 });
      }
    }
  }
  return out;
}

/** Los barrios del índice (polígonos), para decir en cuál está el jugador. */
export function crearBarrios(lista = []) {
  const barrios = lista.filter(b => Array.isArray(b?.poligono) && b.poligono.length >= 3).map(b => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of b.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    return { nombre: b.nombre, poligono: b.poligono, caja: [x0, z0, x1, z1] };
  });
  let ultimo = null;
  return {
    /** El nombre del barrio en (x, z), o null. Mira primero el último (casi siempre es el mismo). */
    en(x, z) {
      const dentro = b => x >= b.caja[0] && x <= b.caja[2] && z >= b.caja[1] && z <= b.caja[3] && dentroPoligono(x, z, b.poligono);
      if (ultimo && dentro(ultimo)) return ultimo.nombre;
      ultimo = barrios.find(dentro) || null;
      return ultimo?.nombre || null;
    },
    get total() { return barrios.length; },
  };
}

/** Las zonas de respeto (el Memorial del 11 de Septiembre): la caja de cada objeto con `respeto`, con 25 m alrededor. */
export function zonasDeRespeto(objetos, margen = 25) {
  const porGrupo = new Map();
  for (const o of objetos) {
    if (!o?.respeto || !Array.isArray(o.huella)) continue;
    const k = o.parte_de || o.id, z = porGrupo.get(k) || { nombre: o.nombre || 'Memorial', caja: [Infinity, Infinity, -Infinity, -Infinity] };
    for (const [x, zz] of o.huella) { z.caja[0] = Math.min(z.caja[0], x); z.caja[1] = Math.min(z.caja[1], zz); z.caja[2] = Math.max(z.caja[2], x); z.caja[3] = Math.max(z.caja[3], zz); }
    porGrupo.set(k, z);
  }
  return [...porGrupo.values()].map(z => ({ nombre: z.nombre, caja: [z.caja[0] - margen, z.caja[1] - margen, z.caja[2] + margen, z.caja[3] + margen] }));
}
export const enZona = (zonas, x, z) => zonas.find(q => x >= q.caja[0] && x <= q.caja[2] && z >= q.caja[1] && z <= q.caja[3]) || null;
