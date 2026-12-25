/* Motor City 6 · render/desgaste.js — LA SUCIEDAD Y EL DESGASTE DE LAS FACHADAS (acabado realista, 25‑dic‑2026).
   Una ciudad de verdad no está limpia: la base de los muros se ensucia con el salpique de la lluvia y el humo del tráfico
   (más oscura y algo más cálida en el primer metro y medio), y debajo de las aristas altas bajan chorreones. Aquí se pinta
   en los colores de vértice de la geometría, una sola vez al armarla: no cuesta nada por cuadro ni necesita texturas.
   - `ensuciarBase(geo, {suelo, alto, fuerza})`: oscurece según la altura sobre el suelo, con una curva suave;
   - `chorreones(geo, {techo, largo, fuerza, semilla})`: franjas verticales más oscuras que bajan desde el techo, por semilla,
     así cada edificio se ve distinto pero siempre igual entre partidas.
   Sin Three ni DOM: `geo` es cualquier cosa con attributes.position.array y attributes.color.array (como un BufferGeometry). */

const suave = t => t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
const azar = s => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
const arrays = geo => {
  const p = geo?.attributes?.position?.array, c = geo?.attributes?.color?.array;
  if (!p || !c || c.length !== p.length) throw new RangeError('La geometría necesita posición y color del mismo tamaño');
  return [p, c];
};
const marcar = geo => { if (geo.attributes.color) geo.attributes.color.needsUpdate = true; };

/** Oscurece la base: `fuerza` (0 a 1) es lo que pierde justo en el suelo; a `alto` metros ya no se nota. Tono sucio cálido. */
export function ensuciarBase(geo, { suelo = 0, alto = 1.6, fuerza = 0.35 } = {}) {
  const [p, c] = arrays(geo);
  for (let i = 0; i < p.length; i += 3) {
    const k = fuerza * (1 - suave((p[i + 1] - suelo) / alto));
    if (k <= 0) continue;
    c[i] *= 1 - k * 0.85; c[i + 1] *= 1 - k * 0.95; c[i + 2] *= 1 - k;   // el rojo cae menos: queda un pardo, no un gris
  }
  marcar(geo); return geo;
}

/** Chorreones desde el techo: franjas de `ancho` metros cada `cada` metros (en la coordenada horizontal mayor del muro). */
export function chorreones(geo, { techo, largo = 4, fuerza = 0.18, cada = 3.5, ancho = 0.6, semilla = 1 } = {}) {
  const [p, c] = arrays(geo), r = azar(semilla >>> 0 || 1);
  if (!Number.isFinite(techo)) { techo = -Infinity; for (let i = 1; i < p.length; i += 3) techo = Math.max(techo, p[i]); }
  const fase = r() * cada, intensidades = Array.from({ length: 64 }, () => 0.4 + 0.6 * r());
  for (let i = 0; i < p.length; i += 3) {
    const bajo = techo - p[i + 1]; if (bajo < 0 || bajo > largo) continue;
    const u = Math.abs(p[i]) > Math.abs(p[i + 2]) ? p[i] : p[i + 2], franja = Math.floor((u + fase) / cada), d = Math.abs(((u + fase) % cada + cada) % cada - cada / 2);
    if (d > ancho / 2) continue;
    const k = fuerza * intensidades[((franja % 64) + 64) % 64] * (1 - bajo / largo) * (1 - d / (ancho / 2));
    c[i] *= 1 - k; c[i + 1] *= 1 - k; c[i + 2] *= 1 - k * 0.9;
  }
  marcar(geo); return geo;
}
