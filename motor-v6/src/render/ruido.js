/* Motor City 6 · render/ruido.js — el ruido procedural que comparten el cielo, las nubes, la niebla, las cáusticas y las
   texturas. Lo mismo en la tarjeta (GLSL) y en el procesador (JS), con la misma semilla, para que lo que se pinta y lo que se
   calcula coincidan. Todo es periódico donde hace falta (texturas sin costura) y determinista (no usa Math.random).
     import { RUIDO_GLSL, ruido2, fbm2 } from './ruido.js';
     material.fragmentShader = RUIDO_GLSL + ...;   // hash12, ruido2D, ruido3D, fbm2D, fbm3D, celdas2D */

/** Funciones GLSL: hash12, ruido2D (valor, suave), ruido3D, fbm2D/fbm3D (octavas fijas: 4) y celdas2D (Worley: distancia al
    punto más cercano y al segundo, para cáusticas, piedras y grietas). Sin dependencias ni uniformes. */
export const RUIDO_GLSL = /* glsl */`
float hash12(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
float hash13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
vec2 hash22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float ruido2D(vec2 p){ vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  return mix(mix(hash12(i),hash12(i+vec2(1,0)),u.x),mix(hash12(i+vec2(0,1)),hash12(i+vec2(1,1)),u.x),u.y); }
float ruido3D(vec3 p){ vec3 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);
  float a=mix(mix(hash13(i),hash13(i+vec3(1,0,0)),u.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),u.x),u.y);
  float b=mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),u.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),u.x),u.y);
  return mix(a,b,u.z); }
float fbm2D(vec2 p){ float s=0.,a=.5; mat2 r=mat2(.8,.6,-.6,.8); for(int i=0;i<4;i++){ s+=a*ruido2D(p); p=r*p*2.02+17.1; a*=.5; } return s/.9375; }
float fbm3D(vec3 p){ float s=0.,a=.5; for(int i=0;i<4;i++){ s+=a*ruido3D(p); p=p*2.03+vec3(17.1,3.7,9.2); a*=.5; } return s/.9375; }
vec2 celdas2D(vec2 p){ vec2 i=floor(p),f=fract(p); float d1=8.,d2=8.;
  for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){ vec2 g=vec2(x,y), o=hash22(i+g); float d=length(g+o-f); if(d<d1){ d2=d1; d1=d; } else if(d<d2) d2=d; }
  return vec2(d1,d2); }
`;

/* ---- el mismo ruido en JS (para texturas, geometría y pruebas) ---- */
const fract = x => x - Math.floor(x);
/** Hash entero → [0, 1). Estable entre navegadores (Math.imul). */
export function hash2(x, y, s = 0) {
  let h = Math.imul(x | 0, 0x27d4eb2d) ^ Math.imul(y | 0, 0x165667b1) ^ Math.imul(s | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
/** Ruido de valor 2D suave en [0, 1]. Con periodo > 0 se repite cada `periodo` unidades (texturas sin costura). */
export function ruido2(x, y, s = 0, periodo = 0) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j, u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
  const m = periodo > 0 ? n => ((n % periodo) + periodo) % periodo : n => n;
  const a = hash2(m(i), m(j), s), b = hash2(m(i + 1), m(j), s), c = hash2(m(i), m(j + 1), s), d = hash2(m(i + 1), m(j + 1), s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
/** Suma de octavas (fBm) en [0, 1]. periodo: el de la primera octava (cada octava dobla). */
export function fbm2(x, y, { octavas = 4, semilla = 0, periodo = 0, ganancia = 0.5 } = {}) {
  let s = 0, a = 0.5, n = 0, f = 1;
  for (let o = 0; o < octavas; o++) { s += a * ruido2(x * f, y * f, semilla + o * 101, periodo ? periodo * f : 0); n += a; a *= ganancia; f *= 2; }
  return s / n;
}
/** Worley 2D: [d1, d2] distancias al punto más cercano y al segundo (periódico si periodo > 0). */
export function celdas2(x, y, s = 0, periodo = 0) {
  const i = Math.floor(x), j = Math.floor(y), fx = x - i, fy = y - j; let d1 = 9, d2 = 9;
  const m = periodo > 0 ? n => ((n % periodo) + periodo) % periodo : n => n;
  for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
    const ox = hash2(m(i + a), m(j + b), s + 7), oy = hash2(m(i + a), m(j + b), s + 13), d = Math.hypot(a + ox - fx, b + oy - fy);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d;
  }
  return [d1, d2];
}
export { fract };
