/* Motor City 6 · render/pbr.js — texturas PBR hechas en el momento, sin imágenes: color (albedo), relieve (mapa de normales),
   rugosidad y oclusión de los rincones, todas periódicas (sin costura) y salidas de la misma altura procedural, así el
   brillo, la sombra fina y el relieve coinciden. Los tonos son los de la ciudad (ladrillo de ladera, panete, asfalto
   gastado), no un catálogo genérico.
     const t = texturaPBR('ladrillo', { tam: 256 });          // { mapa, normal, rugosidad, oclusion, tipo }
     aplicarPBR(materialEstandar, 'ladrillo', { repetir: [4, 2] });
   Una textura por tipo y tamaño se guarda en memoria (no se rehace). Liberar: soltarPBR(). */
import * as THREE from './three.js';
import { fbm2, celdas2, ruido2 } from './ruido.js';

/* altura (0–1), color lineal [r,g,b] y rugosidad base de cada superficie, en (u,v) ∈ [0,1)² con periodo 1 */
const P = 8; /* periodo base de las octavas: la textura se repite sin costura */
const junta = (x, y) => Math.min(x - Math.floor(x), 1 - (x - Math.floor(x)), y - Math.floor(y), 1 - (y - Math.floor(y)));
const lisa = (a, b, t) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
export const SUPERFICIES = Object.freeze({
  asfalto: (u, v, s) => { const g = fbm2(u * P, v * P, { semilla: s, periodo: P }), f = ruido2(u * 64, v * 64, s + 9, 64); const piedra = f > 0.78 ? 0.25 : 0; const h = 0.5 + (g - 0.5) * 0.5 + piedra * 0.4; const l = 0.1 + 0.05 * g + piedra * 0.1; return { h, c: [l, l * 0.98, l * 0.95], r: 0.86 - piedra * 0.25 }; },
  concreto: (u, v, s) => { const g = fbm2(u * P, v * P, { semilla: s, periodo: P }), p = ruido2(u * 48, v * 48, s + 3, 48); const poro = p < 0.12 ? -0.35 : 0; const l = 0.42 + 0.1 * g; return { h: 0.6 + 0.2 * g + poro, c: [l, l * 0.98, l * 0.94], r: 0.9 }; },
  ladrillo: (u, v, s) => { const fila = Math.floor(v * 8), x = u * 4 + (fila % 2) * 0.5, j = junta(x, v * 8), pz = lisa(0.02, 0.06, j); const id = Math.floor(x) + fila * 7; const t = 0.85 + 0.3 * ruido2(id, fila, s); const g = fbm2(u * P * 2, v * P * 2, { semilla: s + 4, periodo: P * 2 });
    return { h: pz * (0.75 + 0.25 * g), c: pz > 0.5 ? [0.38 * t, 0.12 * t, 0.06 * t] : [0.42, 0.4, 0.36], r: pz > 0.5 ? 0.82 : 0.95 }; },
  adoquin: (u, v, s) => { const [d1, d2] = celdas2(u * 6, v * 6, s, 6); const borde = lisa(0.02, 0.12, d2 - d1); const g = ruido2(u * 32, v * 32, s + 2, 32); const l = 0.22 + 0.1 * g;
    return { h: borde * (0.8 + 0.2 * g), c: borde > 0.4 ? [l * 1.05, l, l * 0.9] : [0.12, 0.11, 0.1], r: borde > 0.4 ? 0.7 : 0.95 }; },
  panete: (u, v, s) => { const g = fbm2(u * P, v * P, { semilla: s, periodo: P }), f = ruido2(u * 96, v * 96, s + 5, 96); return { h: 0.5 + 0.25 * g + 0.1 * f, c: [0.7 + 0.08 * g, 0.64 + 0.07 * g, 0.54 + 0.05 * g], r: 0.88 - 0.1 * g }; },
  madera: (u, v, s) => { const w = fbm2(u * 4, v * 4, { semilla: s, periodo: 4, octavas: 3 }); const veta = 0.5 + 0.5 * Math.sin(2 * Math.PI * (u * 10 + w * 1.6)); const tabla = junta(u * 4, 0.5) < 0.015 ? 0 : 1;
    return { h: (0.4 + 0.4 * veta) * tabla, c: [0.3 + 0.12 * veta, 0.17 + 0.07 * veta, 0.08 + 0.03 * veta], r: 0.6 + 0.2 * (1 - veta) }; },
  teja: (u, v, s) => { const fila = Math.floor(v * 6), o = 0.5 + 0.5 * Math.cos(2 * Math.PI * (u * 6 + (fila % 2) * 0.5)); const yv = v * 6 - fila; const h = o * (0.4 + 0.6 * yv); const t = 0.85 + 0.25 * ruido2(Math.floor(u * 6), fila, s);
    return { h, c: [0.45 * t, 0.17 * t, 0.08 * t], r: 0.7 }; },
  metal: (u, v, s) => { const ray = ruido2(u * 2, v * 256, s, 0) * 0.5 + ruido2(u * 3, v * 512, s + 1, 0) * 0.5; const g = fbm2(u * P, v * P, { semilla: s + 2, periodo: P }); return { h: 0.5 + 0.08 * ray, c: [0.56, 0.57, 0.58], r: 0.32 + 0.18 * g + 0.1 * ray, m: 1 }; },
  pintura: (u, v, s) => { const g = fbm2(u * P, v * P, { semilla: s, periodo: P }); return { h: 0.5 + 0.02 * g, c: [0.8, 0.8, 0.8], r: 0.18 + 0.08 * g }; },
  pasto: (u, v, s) => { const g = fbm2(u * P, v * P, { semilla: s, periodo: P }), b = ruido2(u * 128, v * 128, s + 7, 128); return { h: 0.3 + 0.5 * b * g, c: [0.08 + 0.05 * g, 0.2 + 0.12 * b, 0.05 + 0.03 * g], r: 0.95 }; },
  tierra: (u, v, s) => { const g = fbm2(u * P, v * P, { semilla: s, periodo: P }), p = ruido2(u * 40, v * 40, s + 4, 40); const piedra = p > 0.8 ? 0.35 : 0; return { h: 0.35 + 0.4 * g + piedra, c: [0.3 + 0.08 * g, 0.19 + 0.05 * g, 0.1 + 0.03 * g], r: 0.93 - piedra * 0.2 }; },
  roca: (u, v, s) => { const [d1, d2] = celdas2(u * 4, v * 4, s, 4); const g = fbm2(u * P, v * P, { semilla: s + 1, periodo: P, octavas: 5 }); const grieta = lisa(0, 0.06, d2 - d1);
    return { h: (0.35 + 0.65 * g) * (0.4 + 0.6 * grieta), c: [0.32 + 0.12 * g, 0.3 + 0.11 * g, 0.27 + 0.1 * g], r: 0.82 }; },
});
export const TIPOS_PBR = Object.freeze(Object.keys(SUPERFICIES));

const cache = new Map();
const lineal = c => Math.pow(Math.max(0, Math.min(1, c)), 1 / 2.2); /* a sRGB para el mapa de color */
/** Genera (o devuelve de memoria) las cuatro texturas de un tipo. tam: lado en píxeles (potencia de 2). */
export function texturaPBR(tipo, { tam = 256, semilla = 1, relieve = 2.2 } = {}) {
  if (!SUPERFICIES[tipo]) throw new RangeError(`Superficie desconocida: ${tipo}`);
  if (!Number.isInteger(tam) || tam < 8 || tam > 2048 || (tam & (tam - 1))) throw new RangeError('tam debe ser potencia de 2 entre 8 y 2048');
  const clave = `${tipo}|${tam}|${semilla}|${relieve}`; if (cache.has(clave)) return cache.get(clave);
  const f = SUPERFICIES[tipo], n = tam * tam, H = new Float32Array(n), col = new Uint8Array(n * 4), nor = new Uint8Array(n * 4), rug = new Uint8Array(n * 4), oc = new Uint8Array(n * 4);
  let metal = 0;
  for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) {
    const i = y * tam + x, m = f(x / tam, y / tam, semilla); H[i] = m.h; metal = Math.max(metal, m.m || 0);
    col[i * 4] = Math.round(lineal(m.c[0]) * 255); col[i * 4 + 1] = Math.round(lineal(m.c[1]) * 255); col[i * 4 + 2] = Math.round(lineal(m.c[2]) * 255); col[i * 4 + 3] = 255;
    const r = Math.round(Math.max(0.04, Math.min(1, m.r)) * 255); rug[i * 4] = 255; rug[i * 4 + 1] = r; rug[i * 4 + 2] = Math.round((m.m || 0) * 255); rug[i * 4 + 3] = 255;
  }
  const h = (x, y) => H[((y + tam) % tam) * tam + ((x + tam) % tam)];
  for (let y = 0; y < tam; y++) for (let x = 0; x < tam; x++) {
    const i = y * tam + x;
    /* Sobel: la inclinación de la altura da la normal (espacio tangente, +Y arriba como espera three) */
    const dx = (h(x + 1, y - 1) + 2 * h(x + 1, y) + h(x + 1, y + 1)) - (h(x - 1, y - 1) + 2 * h(x - 1, y) + h(x - 1, y + 1));
    const dy = (h(x - 1, y + 1) + 2 * h(x, y + 1) + h(x + 1, y + 1)) - (h(x - 1, y - 1) + 2 * h(x, y - 1) + h(x + 1, y - 1));
    let nx = -dx * relieve, ny = dy * relieve, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
    nor[i * 4] = Math.round((nx * 0.5 + 0.5) * 255); nor[i * 4 + 1] = Math.round((ny * 0.5 + 0.5) * 255); nor[i * 4 + 2] = Math.round((nz * 0.5 + 0.5) * 255); nor[i * 4 + 3] = 255;
    /* oclusión: cuánto más bajo está el punto que su vecindad (las juntas y los poros reciben menos luz) */
    let s = 0; for (let k = -2; k <= 2; k++) for (let q = -2; q <= 2; q++) s += h(x + k, y + q); const cav = Math.max(0, s / 25 - H[i]);
    const a = Math.round(Math.max(0.35, 1 - cav * 2.6) * 255); oc[i * 4] = a; oc[i * 4 + 1] = a; oc[i * 4 + 2] = a; oc[i * 4 + 3] = 255;
  }
  const tex = (d, srgb) => { const t = new THREE.DataTexture(d, tam, tam, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
  const r = { tipo, tam, metalico: metal, altura: H, mapa: tex(col, true), normal: tex(nor), rugosidad: tex(rug), oclusion: tex(oc) };
  cache.set(clave, r); return r;
}
/** Pone las cuatro texturas a un MeshStandardMaterial (o Physical). repetir: [u, v] veces. Conserva el color del material
    como tinte, así un mismo «ladrillo» sirve para fachadas de varios tonos. Devuelve el material. */
export function aplicarPBR(material, tipo, { tam = 256, semilla = 1, repetir = [1, 1], relieve = 1, color = true } = {}) {
  const t = texturaPBR(tipo, { tam, semilla });
  const rep = tx => { const c = tx.clone(); c.repeat.set(repetir[0], repetir[1]); c.needsUpdate = true; return c; };
  if (color) material.map = rep(t.mapa);
  material.normalMap = rep(t.normal); material.normalScale = new THREE.Vector2(relieve, relieve);
  material.roughnessMap = rep(t.rugosidad); material.roughness = 1;
  if (t.metalico) { material.metalnessMap = material.roughnessMap; material.metalness = 1; }
  material.aoMap = rep(t.oclusion); material.aoMapIntensity = 1;
  material.needsUpdate = true; return material;
}
export function soltarPBR() { for (const t of cache.values()) for (const k of ['mapa', 'normal', 'rugosidad', 'oclusion']) t[k].dispose(); cache.clear(); }
