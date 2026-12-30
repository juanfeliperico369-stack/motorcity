/* Motor City 6 · render/particulas.js — partículas en la tarjeta: cada una nace con posición, velocidad, vida, tamaño y
   color, y el sombreador la mueve solo (gravedad, arrastre, giro), así miles cuestan lo mismo que un objeto. Un anillo de
   tamaño fijo: lo nuevo pisa lo más viejo, sin crear memoria mientras se juega.
   Recetas hechas para la ciudad: chispas (roce de latas), humo (llantas, exosto), polvo (tierra, obra), lluvia (gotas que
   caen alrededor de la cámara), hojas (los árboles con viento), nitro (la llama azul) y salpicón (charcos).
     const chispas = crearParticulas({ max: 2048, mezcla: 'suma' });  escena.add(chispas.puntos);
     chispas.emitir('chispas', { x, y, z }, { cantidad: 24, direccion: [vx, vy, vz] });
     cada cuadro: chispas.actualizar(dt, camara);
   mezcla 'suma' para lo que brilla (chispas, nitro), 'normal' para lo que tapa (humo, polvo, hojas, lluvia). */
import * as THREE from './three.js';

export const RECETAS = Object.freeze({
  chispas: { vida: [0.25, 0.7], vel: 9, abre: 0.9, arriba: 3, grav: -14, arrastre: 1.2, tam: [0.05, 0.11], color: [[1, 0.78, 0.35], [1, 0.45, 0.12]], brillo: 4, crece: -0.6 },
  humo: { vida: [1.4, 2.8], vel: 0.8, abre: 0.6, arriba: 1.2, grav: 0.6, arrastre: 0.8, tam: [0.6, 1.2], color: [[0.55, 0.55, 0.56], [0.36, 0.36, 0.38]], brillo: 1, crece: 1.8, alfa: 0.45 },
  polvo: { vida: [0.8, 1.8], vel: 1.6, abre: 1, arriba: 0.6, grav: -0.4, arrastre: 1.6, tam: [0.3, 0.7], color: [[0.62, 0.5, 0.36], [0.5, 0.4, 0.3]], brillo: 1, crece: 1.2, alfa: 0.5 },
  lluvia: { vida: [0.6, 0.9], vel: 0.4, abre: 0.1, arriba: 0, grav: -60, arrastre: 0, tam: [0.025, 0.04], color: [[0.7, 0.78, 0.86], [0.6, 0.68, 0.78]], brillo: 1.2, crece: 0, alfa: 0.55, estira: 9 },
  hojas: { vida: [3, 6], vel: 1.2, abre: 1, arriba: 0.3, grav: -0.9, arrastre: 1.8, tam: [0.08, 0.14], color: [[0.36, 0.5, 0.18], [0.62, 0.48, 0.16]], brillo: 1, crece: 0, alfa: 1, gira: 1 },
  nitro: { vida: [0.12, 0.3], vel: 6, abre: 0.25, arriba: 0, grav: 0, arrastre: 2, tam: [0.18, 0.32], color: [[0.45, 0.7, 1], [0.95, 0.5, 1]], brillo: 5, crece: -0.8 },
  salpicon: { vida: [0.3, 0.6], vel: 3.5, abre: 0.8, arriba: 3.5, grav: -18, arrastre: 0.6, tam: [0.04, 0.08], color: [[0.75, 0.82, 0.9], [0.6, 0.68, 0.76]], brillo: 1.4, crece: 0, alfa: 0.7 },
});

const VERT = /* glsl */`attribute vec3 aVel; attribute vec4 aVida; attribute vec4 aColor; attribute vec3 aFis;
uniform float uT, uEscala; varying vec4 vC; varying float vGira,vEstira;
void main(){ float edad=uT-aVida.x, k=edad/aVida.y; if(k<0.||k>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; }
  float ar=aFis.y; float d=ar>0.?(1.-exp(-ar*edad))/ar:edad; /* arrastre lineal: la velocidad se apaga exponencialmente */
  vec3 p=position+aVel*d+vec3(0.,.5*aFis.x*edad*edad,0.);
  vec4 mv=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*mv;
  float tam=aVida.z*max(.05,1.+aVida.w*k); gl_PointSize=tam*uEscala/max(-mv.z,.1);
  float a=aColor.a*smoothstep(0.,.08,k)*(1.-smoothstep(.6,1.,k)); vC=vec4(aColor.rgb,a); vGira=aFis.z*edad*3.; vEstira=aFis.z<0.?-aFis.z:0.; }`;
const FRAG = /* glsl */`varying vec4 vC; varying float vGira,vEstira; uniform float uSuma;
void main(){ vec2 q=gl_PointCoord-.5; if(vEstira>0.) q.x*=vEstira; else if(vGira!=0.){ float c=cos(vGira),s=sin(vGira); q=mat2(c,-s,s,c)*q; q.y*=2.2; }
  float r=length(q)*2.; float a=uSuma>.5?exp(-r*r*3.):smoothstep(1.,.55,r); if(a<.01) discard; gl_FragColor=vec4(vC.rgb*(uSuma>.5?a*vC.a:1.),uSuma>.5?1.:a*vC.a); }`;

/* azar propio (no Math.random), para que una repetición vea las mismas partículas */
function azar(s) { let x = s >>> 0 || 1; return () => { x ^= x << 13; x >>>= 0; x ^= x >>> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; }; }

/** Un sistema de partículas. max: cuántas a la vez; mezcla: 'suma' | 'normal'. */
export function crearParticulas({ max = 2048, mezcla = 'normal', semilla = 7 } = {}) {
  if (!Number.isInteger(max) || max < 1 || max > 65536) throw new RangeError('max debe ir de 1 a 65536');
  const g = new THREE.BufferGeometry();
  const at = (n, k) => { const a = new THREE.BufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; };
  const pos = at('position', 3), vel = at('aVel', 3), vida = at('aVida', 4), col = at('aColor', 4), fis = at('aFis', 3);
  for (let i = 0; i < max; i++) vida.array[i * 4 + 1] = 1e-3; /* nacidas muertas */
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6);
  const suma = mezcla === 'suma';
  const u = { uT: { value: 0 }, uEscala: { value: 600 }, uSuma: { value: suma ? 1 : 0 } };
  const material = new THREE.ShaderMaterial({ uniforms: u, vertexShader: VERT, fragmentShader: FRAG, transparent: true, depthWrite: false, blending: suma ? THREE.AdditiveBlending : THREE.NormalBlending });
  const puntos = new THREE.Points(g, material); puntos.frustumCulled = false; puntos.renderOrder = 5; puntos.name = 'particulas';
  const rnd = azar(semilla);
  let cabeza = 0, lluvia = null, lluviaAcum = 0, sucio = [Infinity, -1];
  const marca = i => { sucio[0] = Math.min(sucio[0], i); sucio[1] = Math.max(sucio[1], i); };
  const sistema = {
    puntos, u, max,
    get vivas() { let n = 0; for (let i = 0; i < max; i++) { const e = u.uT.value - vida.array[i * 4]; if (e >= -1e-4 && e <= vida.array[i * 4 + 1]) n++; } return n; },
    /** Lanza `cantidad` partículas de una receta (o de una receta propia, un objeto como los de RECETAS). */
    emitir(receta, { x = 0, y = 0, z = 0 }, { cantidad = 16, direccion = [0, 0, 0], radio = 0.1, color = null, escala = 1 } = {}) {
      const R = typeof receta === 'string' ? RECETAS[receta] : receta; if (!R) throw new RangeError(`Receta desconocida: ${receta}`);
      for (let n = 0; n < cantidad; n++) {
        const i = cabeza; cabeza = (cabeza + 1) % max; marca(i);
        const a = rnd() * 6.2832, b = Math.acos(1 - 2 * rnd()), s = R.vel * (0.5 + rnd()) * escala;
        const dx = Math.sin(b) * Math.cos(a) * R.abre, dy = Math.cos(b) * R.abre * 0.5 + (R.arriba ? R.arriba / Math.max(R.vel, 1e-3) : 0), dz = Math.sin(b) * Math.sin(a) * R.abre;
        pos.array.set([x + (rnd() - 0.5) * radio, y + (rnd() - 0.5) * radio, z + (rnd() - 0.5) * radio], i * 3);
        vel.array.set([direccion[0] + dx * s, direccion[1] + dy * s, direccion[2] + dz * s], i * 3);
        const v = R.vida[0] + rnd() * (R.vida[1] - R.vida[0]);
        vida.array.set([u.uT.value, v, (R.tam[0] + rnd() * (R.tam[1] - R.tam[0])) * escala, R.crece || 0], i * 4);
        const t = rnd(), c0 = R.color[0], c1 = R.color[1], c = color || [c0[0] + (c1[0] - c0[0]) * t, c0[1] + (c1[1] - c0[1]) * t, c0[2] + (c1[2] - c0[2]) * t], br = R.brillo || 1;
        col.array.set([c[0] * br, c[1] * br, c[2] * br, R.alfa ?? 1], i * 4);
        fis.array.set([R.grav || 0, R.arrastre || 0, R.estira ? -R.estira : R.gira ? (rnd() - 0.5) * 4 : 0], i * 3);
      }
      return sistema;
    },
    /** Lluvia continua alrededor de la cámara: gotas por segundo (0 la apaga). */
    llover(porSegundo = 600, radio = 24) { lluvia = porSegundo > 0 ? { porSegundo, radio } : null; return sistema; },
    /** dt: segundos; altoPx: el alto del lienzo en píxeles (para el tamaño en pantalla). */
    actualizar(dt, camara, altoPx = 860) {
      u.uT.value += dt;
      if (lluvia && camara) {
        lluviaAcum += lluvia.porSegundo * dt; const n = Math.floor(lluviaAcum); lluviaAcum -= n;
        for (let k = 0; k < n; k++) { const a = rnd() * 6.2832, d = Math.sqrt(rnd()) * lluvia.radio; sistema.emitir('lluvia', { x: camara.position.x + Math.cos(a) * d, y: camara.position.y + 8 + rnd() * 10, z: camara.position.z + Math.sin(a) * d }, { cantidad: 1, direccion: [0.6, -6, 0.3], radio: 0 }); }
      }
      if (sucio[1] >= 0) {
        for (const a of [pos, vel, fis]) { a.clearUpdateRanges(); a.addUpdateRange(sucio[0] * 3, (sucio[1] - sucio[0] + 1) * 3); a.needsUpdate = true; }
        for (const a of [vida, col]) { a.clearUpdateRanges(); a.addUpdateRange(sucio[0] * 4, (sucio[1] - sucio[0] + 1) * 4); a.needsUpdate = true; }
        sucio = [Infinity, -1];
      }
      if (camara?.isPerspectiveCamera) { u.uEscala.value = altoPx * 0.5 / Math.tan(camara.fov * Math.PI / 360); }
    },
    cerrar() { g.dispose(); material.dispose(); puntos.parent?.remove(puntos); },
  };
  return sistema;
}
