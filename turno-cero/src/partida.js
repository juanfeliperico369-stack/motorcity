/* Turno Cero · src/partida.js — la partida, con el guardado versionado del motor (nucleo/guardado.js), en «turnocero.v1».
   Guarda dónde quedaste, en qué ibas (a pie o el vehículo, con su color) y el destino del GPS. No guarda datos personales.
   Los límites salen del índice del mundo: lo que quede por fuera (o dentro de un edificio, que se revisa al cargar) vuelve
   al Parque El Poblado. Cuando el mundo crezca (la T2, el valle entero), el marco del valle es el mismo y las posiciones
   guardadas siguen sirviendo. */
import { Almacen } from '../../motor-v6/src/nucleo/guardado.js';

export const CLAVE = 'turnocero.v1';
export const MUNDO = 'valle';
const MUNDOS = new Set([MUNDO]);
const limitesValidos = l => Array.isArray(l) && l.length === 4 && l.every(Number.isFinite) && l[2] > l[0] && l[3] > l[1];
const texto = (v, max) => (typeof v === 'string' && v.length > 0 && v.length <= max ? v : null);

/** La partida limpia, o null si no sirve. */
export function validarPartida(d, ids, limites) {
  if (!limitesValidos(limites) || !d || !MUNDOS.has(d.mundo)) return null;
  const [x0, z0, x1, z1] = limites;
  if (![d.x, d.z, d.rumbo].every(Number.isFinite) || d.x < x0 || d.x >= x1 || d.z < z0 || d.z >= z1) return null;
  if (!ids.includes(d.vehiculo)) return null;
  const color = /^#[0-9a-f]{6}$/i.test(d.color || '') ? d.color : null;
  return {
    mundo: MUNDO, x: d.x, z: d.z, rumbo: Math.atan2(Math.sin(d.rumbo), Math.cos(d.rumbo)), vehiculo: d.vehiculo, color,
    destino: texto(d.destino, 80), recorrido: Number.isFinite(d.recorrido) && d.recorrido >= 0 ? d.recorrido : 0,
  };
}

export function partida(ids, { limites, almacenamiento } = {}) {
  const almacen = new Almacen({ clave: CLAVE, version: 1, almacenamiento, validar: d => validarPartida(d, ids, limites) });
  return {
    leer: () => almacen.leer(),
    escribir: d => almacen.escribir(d),
    get persistente() { return almacen.persistente; },
  };
}
