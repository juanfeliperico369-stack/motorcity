/* Motor City 6 · render/geometria-procedural.js — formas que se arman con una semilla y no se cargan de ningún archivo:
   rocas (un icosaedro abollado con ruido), árboles del valle (tronco que se ramifica y copas por grupos, con colores de
   guayacán, de ceiba o de eucalipto), montañas para el horizonte y nubes de bulto. Misma semilla → misma forma (las
   repeticiones y el multijugador ven lo mismo). Todas traen color por vértice (aColor = color) y normales.
     const g = roca({ semilla: 4, radio: 1.2 });  new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true }));
     const a = arbol({ semilla: 9, especie: 'guayacan' }); */
import * as THREE from './three.js';
import { ruido2, fbm2, hash2 } from './ruido.js';

const azar = s => { let x = (s * 2654435761) >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; };
const pinta = (g, f) => { const p = g.attributes.position, c = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) c.set(f(p.getX(i), p.getY(i), p.getZ(i), i), i * 3); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; };
function unir(lista) {
  lista = lista.map(g => g.index ? g.toNonIndexed() : g); let n = 0; for (const g of lista) n += g.attributes.position.count;
  const P = new Float32Array(n * 3), N = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of lista) { const k = g.attributes.position.count; P.set(g.attributes.position.array, o * 3); N.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += k; }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('color', new THREE.BufferAttribute(C, 3));
  r.computeBoundingSphere(); r.computeBoundingBox(); return r;
}
const ojo = new THREE.Vector3();

/** Una roca: icosaedro de `detalle` subdivisiones, abollado con ruido de tres octavas y aplanado abajo. */
export function roca({ semilla = 1, radio = 1, detalle = 3, aspereza = 0.35, aplanar = 0.35, color = [0.42, 0.4, 0.36] } = {}) {
  const g = new THREE.IcosahedronGeometry(radio, detalle), p = g.attributes.position, r = azar(semilla), ex = 0.8 + r() * 0.5, ez = 0.8 + r() * 0.5;
  for (let i = 0; i < p.count; i++) {
    ojo.set(p.getX(i), p.getY(i), p.getZ(i)).normalize();
    const n = fbm2(ojo.x * 1.7 + ojo.y * 0.9 + semilla, ojo.z * 1.7 - ojo.y * 1.1, { semilla, octavas: 3 });
    const k = radio * (1 + (n - 0.5) * 2 * aspereza);
    let y = ojo.y * k; if (y < 0) y *= 1 - aplanar;
    p.setXYZ(i, ojo.x * k * ex, y, ojo.z * k * ez);
  }
  g.computeVertexNormals();
  return pinta(g, (x, y, z) => { const v = 0.85 + 0.3 * ruido2(x * 3 + semilla, z * 3 + y, semilla); const m = y > radio * 0.35 ? 0.1 : 0; return [color[0] * v * (1 - m), color[1] * v * (1 + m * 0.5), color[2] * v * (1 - m)]; });
}

/* especies del valle: tronco, copa (dos tonos) y cómo crecen */
export const ESPECIES = Object.freeze({
  guayacan: { tronco: [0.32, 0.24, 0.18], copa: [[0.98, 0.78, 0.12], [0.92, 0.62, 0.08]], ramas: 4, abre: 0.75, copas: 7, alto: 7 },
  rosado: { tronco: [0.3, 0.22, 0.18], copa: [[0.94, 0.55, 0.7], [0.85, 0.4, 0.58]], ramas: 4, abre: 0.8, copas: 7, alto: 7 },
  ceiba: { tronco: [0.5, 0.48, 0.42], copa: [[0.22, 0.42, 0.16], [0.16, 0.34, 0.12]], ramas: 5, abre: 1.05, copas: 9, alto: 11 },
  eucalipto: { tronco: [0.62, 0.58, 0.5], copa: [[0.36, 0.48, 0.36], [0.3, 0.42, 0.32]], ramas: 3, abre: 0.4, copas: 6, alto: 14 },
  palma: { tronco: [0.5, 0.44, 0.36], copa: [[0.25, 0.48, 0.18], [0.2, 0.4, 0.14]], ramas: 0, abre: 0, copas: 1, alto: 10 },
});
/** Un árbol: tronco cónico, ramas que se abren por niveles y copas (icosaedros abollados) en las puntas. */
export function arbol({ semilla = 1, especie = 'guayacan', altura = null, detalle = 1 } = {}) {
  const E = ESPECIES[especie]; if (!E) throw new RangeError(`Especie desconocida: ${especie}`);
  const r = azar(semilla), H = altura ?? E.alto * (0.8 + r() * 0.4), partes = [];
  const palo = (a, b, r0, r1) => {
    const d = new THREE.Vector3().subVectors(b, a), l = d.length(), g = new THREE.CylinderGeometry(r1, r0, l, 6, 1, true);
    g.translate(0, l / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); g.translate(a.x, a.y, a.z);
    partes.push(pinta(g, (x, y, z) => { const v = 0.85 + 0.25 * hash2(Math.floor(y * 9), Math.floor(x * 7 + z * 5), semilla); return E.tronco.map(c => c * v); }));
  };
  const copa = (c, rad) => {
    const g = new THREE.IcosahedronGeometry(rad, detalle), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { ojo.set(p.getX(i), p.getY(i), p.getZ(i)); const n = ruido2(ojo.x * 1.3 + c.x, ojo.z * 1.3 + ojo.y + c.z, semilla); ojo.multiplyScalar(0.8 + 0.4 * n); ojo.y *= 0.8; p.setXYZ(i, ojo.x + c.x, ojo.y + c.y, ojo.z + c.z); }
    g.computeVertexNormals();
    partes.push(pinta(g, (x, y, z) => { const t = ruido2(x * 2.1, z * 2.1 + y, semilla + 3), a = E.copa[0], b = E.copa[1], luz = 0.82 + 0.3 * Math.max(0, (y - c.y) / rad); return [(a[0] + (b[0] - a[0]) * t) * luz, (a[1] + (b[1] - a[1]) * t) * luz, (a[2] + (b[2] - a[2]) * t) * luz]; }));
  };
  const base = new THREE.Vector3(0, 0, 0), alto = new THREE.Vector3((r() - 0.5) * 0.3, H * (E.ramas ? 0.55 : 1), (r() - 0.5) * 0.3);
  const rt = H * 0.035 + 0.08; palo(base, alto, rt, rt * 0.7);
  if (!E.ramas) { /* palma: hojas largas como copas aplastadas en estrella */
    for (let k = 0; k < 8; k++) { const a = k / 8 * 6.283 + r(); const c = new THREE.Vector3(alto.x + Math.cos(a) * 1.4, alto.y - 0.3, alto.z + Math.sin(a) * 1.4); copa(c, 0.9); }
    return unir(partes);
  }
  const ramas = (desde, dir, largo, radio, nivel) => {
    const fin = desde.clone().addScaledVector(dir, largo); palo(desde, fin, radio, radio * 0.65);
    if (nivel <= 0) { copa(fin, largo * 0.9 + 0.5); return; }
    for (let k = 0; k < 2; k++) {
      const a = r() * 6.283, d = dir.clone().add(new THREE.Vector3(Math.cos(a) * E.abre, 0.35 + r() * 0.4, Math.sin(a) * E.abre)).normalize();
      ramas(fin, d, largo * (0.62 + r() * 0.15), radio * 0.65, nivel - 1);
    }
  };
  for (let k = 0; k < E.ramas; k++) { const a = k / E.ramas * 6.283 + r() * 0.8; ramas(alto, new THREE.Vector3(Math.cos(a) * E.abre, 0.9, Math.sin(a) * E.abre).normalize(), H * 0.22, rt * 0.55, 1); }
  copa(alto.clone().add(new THREE.Vector3(0, H * 0.2, 0)), H * 0.16 + 0.6);
  return unir(partes);
}

/** Un anillo de montañas para el horizonte (radio en metros), más altas al oriente y al occidente, como el valle. */
export function montanas({ semilla = 3, radio = 2500, alto = 380, segmentos = 256, filas = 6, color = [0.16, 0.24, 0.16] } = {}) {
  const P = [], C = [], I = [];
  for (let f = 0; f <= filas; f++) for (let s = 0; s <= segmentos; s++) {
    const a = s / segmentos * Math.PI * 2, t = f / filas, e = Math.pow(Math.abs(Math.cos(a)), 0.7);
    const h = (fbm2(Math.cos(a) * 3 + semilla, Math.sin(a) * 3, { semilla, octavas: 5 }) * 0.8 + 0.2) * alto * (0.45 + 0.55 * e) * Math.sin(t * Math.PI * 0.5);
    const rr = radio * (1 + (1 - t) * 0.12);
    P.push(Math.sin(a) * rr, f === filas ? h : h * t, -Math.cos(a) * rr);
    const v = 0.8 + 0.3 * t; C.push(color[0] * v, color[1] * v, color[2] * v);
  }
  for (let f = 0; f < filas; f++) for (let s = 0; s < segmentos; s++) { const a = f * (segmentos + 1) + s, b = a + segmentos + 1; I.push(a, a + 1, b, a + 1, b + 1, b); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); return g;
}

/** Una nube de bulto (cúmulo): esferas abolladas unidas, blancas arriba y grises abajo. */
export function nube({ semilla = 5, largo = 40, bultos = 9 } = {}) {
  const r = azar(semilla), partes = [];
  for (let k = 0; k < bultos; k++) {
    const t = k / (bultos - 1) - 0.5, rad = largo * (0.12 + 0.12 * (1 - Math.abs(t) * 1.6)) * (0.8 + r() * 0.4);
    const g = new THREE.IcosahedronGeometry(rad, 2), cx = t * largo, cy = rad * 0.3 + r() * largo * 0.05, cz = (r() - 0.5) * largo * 0.25;
    const p = g.attributes.position; for (let i = 0; i < p.count; i++) { ojo.set(p.getX(i), p.getY(i), p.getZ(i)); const n = ruido2(ojo.x * 0.2 + k, ojo.z * 0.2 + ojo.y * 0.1, semilla); ojo.multiplyScalar(0.85 + 0.3 * n); if (ojo.y < 0) ojo.y *= 0.35; p.setXYZ(i, ojo.x + cx, ojo.y + cy, ojo.z + cz); }
    g.computeVertexNormals(); partes.push(pinta(g, (x, y) => { const v = 0.72 + 0.28 * Math.min(1, Math.max(0, y / (largo * 0.25))); return [v, v, v * 1.02]; }));
  }
  return unir(partes);
}
