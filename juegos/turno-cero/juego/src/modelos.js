/* Turno Cero · juego/src/modelos.js — los modelos del jugador y de los vehículos, hechos con piezas simples de Three.js
   (cajas y cilindros), a escala real en metros, sin marcas ni letreros. Todos miran hacia +z y tienen el origen en el suelo,
   en el centro: el marco territorial del motor (mundo/marco-territorial.js) los gira con el rumbo.
   - crearModelo(forma, { color }): un grupo nuevo; las formas comparten geometrías y materiales (se crean una sola vez).
   - animarPersona(modelo, t, velocidad): las piernas y los brazos al paso (nada se anima si va quieto).
   - sentar(persona): la postura de quien va en la moto. */
import * as THREE from '../../../../motor-v6/src/render/three.js';

const materiales = new Map();
const M = (color, { rugosidad = 0.62, metal = 0.08, brillo = null } = {}) => {
  const k = color + '|' + rugosidad + '|' + metal + '|' + brillo;
  if (!materiales.has(k)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: rugosidad, metalness: metal });
    if (brillo) { m.emissive = new THREE.Color(brillo); m.emissiveIntensity = 0.6; }
    materiales.set(k, m);
  }
  return materiales.get(k);
};
const geometrias = new Map();
const G = (k, crear) => { if (!geometrias.has(k)) geometrias.set(k, crear()); return geometrias.get(k); };
const caja = (w, h, l) => G(`caja:${w}:${h}:${l}`, () => new THREE.BoxGeometry(w, h, l));
const cilindro = (r, a) => G(`cil:${r}:${a}`, () => new THREE.CylinderGeometry(r, r, a, 14).rotateZ(Math.PI / 2));
function pieza(grupo, geometria, material, x, y, z, nombre) {
  const m = new THREE.Mesh(geometria, material);
  m.position.set(x, y, z); if (nombre) m.name = nombre;
  m.castShadow = true; m.receiveShadow = true; grupo.add(m); return m;
}
const VIDRIO = () => M('#22303a', { rugosidad: 0.15, metal: 0.3 });
const LLANTA = () => M('#1b1b1c', { rugosidad: 0.9, metal: 0 });
const RIN = () => M('#a9adb2', { rugosidad: 0.35, metal: 0.6 });
const FARO = () => M('#fff6d8', { rugosidad: 0.3, brillo: '#fff1c4' });
const STOP = () => M('#b3221c', { rugosidad: 0.4, brillo: '#7a0f0b' });

function ruedas(g, ancho, ejes, r = 0.33, a = 0.24) {
  for (const z of ejes) for (const lado of [-1, 1]) {
    pieza(g, cilindro(r, a), LLANTA(), lado * (ancho / 2 - a / 2 + 0.02), r, z);
    pieza(g, cilindro(r * 0.55, a + 0.02), RIN(), lado * (ancho / 2 - a / 2 + 0.03), r, z);
  }
}

/* ---- la persona: piernas y brazos con su pivote arriba, para que se balanceen al caminar ---- */
function persona() {
  const g = new THREE.Group(), piel = M('#b98563'), chaqueta = M('#2b3440'), pantalon = M('#3b3a36'), pelo = M('#2a1d15'), zapato = M('#1d1c1b');
  const miembro = (nombre, x, y, largo, ancho, material, pie) => {
    const pivote = new THREE.Group(); pivote.name = nombre; pivote.position.set(x, y, 0); g.add(pivote);
    pieza(pivote, caja(ancho, largo, ancho), material, 0, -largo / 2, 0);
    if (pie) pieza(pivote, caja(ancho + 0.02, 0.08, 0.26), zapato, 0, -largo + 0.04, 0.05);
    return pivote;
  };
  miembro('piernaI', -0.11, 0.9, 0.86, 0.15, pantalon, true); miembro('piernaD', 0.11, 0.9, 0.86, 0.15, pantalon, true);
  pieza(g, caja(0.42, 0.6, 0.24), chaqueta, 0, 1.2, 0);
  miembro('brazoI', -0.27, 1.47, 0.62, 0.11, chaqueta); miembro('brazoD', 0.27, 1.47, 0.62, 0.11, chaqueta);
  pieza(g, caja(0.1, 0.08, 0.1), piel, 0, 1.54, 0);
  pieza(g, caja(0.22, 0.24, 0.24), piel, 0, 1.68, 0.01);
  pieza(g, caja(0.24, 0.08, 0.26), pelo, 0, 1.82, 0);
  return g;
}

function sedan(color, alto = 1.45, largo = 4.7) {
  const g = new THREE.Group(), pintura = M(color, { rugosidad: 0.38, metal: 0.25 }), a = 1.85;
  pieza(g, caja(a, 0.62, largo), pintura, 0, 0.58, 0, 'carroceria');
  pieza(g, caja(a - 0.22, alto - 0.95, largo * 0.48), VIDRIO(), 0, alto - (alto - 0.95) / 2, -0.15);
  pieza(g, caja(a - 0.3, 0.06, largo * 0.44), pintura, 0, alto - 0.02, -0.15);
  for (const lado of [-1, 1]) {
    pieza(g, caja(0.32, 0.12, 0.05), FARO(), lado * 0.6, 0.66, largo / 2 + 0.005);
    pieza(g, caja(0.32, 0.12, 0.05), STOP(), lado * 0.62, 0.7, -largo / 2 - 0.005);
  }
  ruedas(g, a, [largo * 0.31, -largo * 0.31]);
  return g;
}
function taxi(color) {
  const g = sedan(color, 1.5, 4.9);
  /* la luz del techo, sin letrero */
  pieza(g, caja(0.7, 0.18, 0.28), M('#fff3c4', { rugosidad: 0.4, brillo: '#ffe9a6' }), 0, 1.59, -0.15);
  return g;
}
function moto(color) {
  const g = new THREE.Group(), pintura = M(color, { rugosidad: 0.35, metal: 0.3 }), negro = M('#1d1c1b');
  pieza(g, G('rueda-moto', () => new THREE.CylinderGeometry(0.31, 0.31, 0.12, 16).rotateZ(Math.PI / 2)), LLANTA(), 0, 0.31, 0.72);
  pieza(g, G('rueda-moto', () => new THREE.CylinderGeometry(0.31, 0.31, 0.12, 16).rotateZ(Math.PI / 2)), LLANTA(), 0, 0.31, -0.72);
  pieza(g, caja(0.3, 0.32, 1.0), pintura, 0, 0.6, 0.05, 'carroceria');
  pieza(g, caja(0.28, 0.1, 0.62), negro, 0, 0.8, -0.3);
  pieza(g, caja(0.08, 0.6, 0.08), RIN(), 0, 0.72, 0.62);
  pieza(g, caja(0.7, 0.05, 0.05), negro, 0, 1.02, 0.55);
  pieza(g, caja(0.16, 0.12, 0.06), FARO(), 0, 0.86, 0.68);
  pieza(g, caja(0.14, 0.08, 0.05), STOP(), 0, 0.78, -0.62);
  return g;
}
function furgon(color) {
  const g = new THREE.Group(), pintura = M(color, { rugosidad: 0.5, metal: 0.12 }), a = 2.05;
  pieza(g, caja(a, 1.55, 1.7), pintura, 0, 1.12, 1.9, 'carroceria');
  pieza(g, caja(a - 0.2, 0.7, 0.06), VIDRIO(), 0, 1.5, 2.76);
  pieza(g, caja(a + 0.04, 2.15, 3.75), M('#e9e7e2', { rugosidad: 0.7 }), 0, 1.5, -0.86);
  pieza(g, caja(a, 0.3, 5.6), M('#2a2b2d', { rugosidad: 0.8 }), 0, 0.42, 0);
  for (const lado of [-1, 1]) {
    pieza(g, caja(0.3, 0.14, 0.05), FARO(), lado * 0.7, 0.75, 2.76);
    pieza(g, caja(0.2, 0.2, 0.05), STOP(), lado * 0.85, 0.8, -2.75);
  }
  ruedas(g, a, [1.75, -1.7], 0.4, 0.28);
  return g;
}

const FORMAS = { persona, sedan, taxi, moto, furgon };
/** Un modelo nuevo de la forma pedida. */
export function crearModelo(forma, { color = '#8a8f96' } = {}) {
  const f = FORMAS[forma];
  if (!f) throw new RangeError('Forma desconocida: ' + forma);
  const g = f(color); g.name = forma; return g;
}

/** Las piernas y los brazos al paso: la cadencia sube con la velocidad (unos 2 pasos por segundo al caminar). */
export function animarPersona(modelo, t, velocidad) {
  const v = Math.min(8, Math.max(0, velocidad || 0)), amp = Math.min(0.75, v * 0.16), fase = t * (4.2 + v * 1.1);
  const s = Math.sin(fase) * amp;
  for (const [nombre, signo] of [['piernaI', 1], ['piernaD', -1], ['brazoI', -0.8], ['brazoD', 0.8]]) {
    const p = modelo.getObjectByName(nombre); if (p) p.rotation.x = s * signo;
  }
}

/** La postura de quien va en la moto: sentado, con las manos en el manubrio. */
export function sentar(persona) {
  const p = n => persona.getObjectByName(n);
  for (const n of ['piernaI', 'piernaD']) { const q = p(n); if (q) q.rotation.x = -1.25; }
  for (const n of ['brazoI', 'brazoD']) { const q = p(n); if (q) q.rotation.x = -1.1; }
  return persona;
}
