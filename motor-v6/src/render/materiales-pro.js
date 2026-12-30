/* Motor City 6 · render/materiales-pro.js — lo que le falta a un material estándar para verse de cine, como parches que se
   suman (no reemplazan) a los que ya tenga el material (fachadas, vías):
   - luz de borde fresca (fresnel): el contorno de carros y personajes se separa del fondo con un filo frío, más fuerte
     a contraluz;
   - dispersión subsuperficial: hojas, piel, cortinas y avisos de acrílico dejan pasar el sol por detrás;
   - cáusticas: la red de luz que el agua proyecta en el fondo y en las orillas (río, quebradas, piscinas, fuentes);
   - resplandor emisivo: avisos, faros y neón por encima de 1 (alto rango), para que el bloom de posproceso.js los riegue;
   - sombras direccionales suaves: penumbra que se ensancha (VSM con desenfoque) o PCF suave, según la calidad.
   Todos leen PRO (sol, su color y el tiempo), que se pone al día una vez por cuadro: sincronizarPro(luz, dt).
     bordeFresnel(materialCarro); subsuperficie(materialHojas, { color: 0x9acd32 }); causticas(materialPiso, { nivel: 1.2 });
     resplandor(materialAviso, { color: 0xff6a3d, intensidad: 3, pulso: 0.3 }); sombrasSuaves(renderer, luz, 'vsm'); */
import * as THREE from './three.js';
import { RUIDO_GLSL } from './ruido.js';

export const PRO = { uProSol: { value: new THREE.Vector3(0.56, 0.68, 0.36).normalize() }, uProSolC: { value: new THREE.Color(1, 0.95, 0.88) }, uProT: { value: 0 } };
const resplandores = new Set();
const sd = new THREE.Vector3(), td = new THREE.Vector3();
/** Pone al día el sol y el tiempo de todos los parches (una vez por cuadro). luz: la de render/iluminacion.js. */
export function sincronizarPro(luz, dt = 1 / 60) {
  PRO.uProT.value += dt;
  if (luz?.sol) { luz.sol.getWorldPosition(sd); luz.sol.target.getWorldPosition(td); PRO.uProSol.value.copy(sd.sub(td).normalize()); PRO.uProSolC.value.copy(luz.sol.color).multiplyScalar(luz.sol.intensity / 2.55); }
  for (const r of resplandores) { const q = r.userData.resplandor; r.emissiveIntensity = q.intensidad * (1 + q.pulso * Math.sin(PRO.uProT.value * q.ritmo * 6.283)); }
}

/* encadena un parche al onBeforeCompile que ya tenga el material y le da su propia llave de caché */
function parche(material, nombre, uniforms, fn) {
  if (!material?.isMeshStandardMaterial) throw new TypeError(`${nombre}: hace falta un MeshStandardMaterial o MeshPhysicalMaterial`);
  material.userData.pro ??= new Set(); if (material.userData.pro.has(nombre)) return material; material.userData.pro.add(nombre);
  const antes = material.onBeforeCompile;
  if (!material.userData.llaveBase) { const k = Object.prototype.hasOwnProperty.call(material, 'customProgramCacheKey') ? material.customProgramCacheKey : null; material.userData.llaveBase = k ? () => k.call(material) : () => ''; }
  material.onBeforeCompile = (s, r) => { antes?.call(material, s, r); Object.assign(s.uniforms, PRO, uniforms); fn(s); };
  material.customProgramCacheKey = () => `${material.userData.llaveBase()}|pro:${[...material.userData.pro].sort().join(',')}`;
  material.needsUpdate = true; return material;
}
const MUNDO_V = `#include <project_vertex>
  { vec4 wpPro=vec4(transformed,1.);
  #ifdef USE_INSTANCING
    wpPro=instanceMatrix*wpPro;
  #endif
    vMundoPro=(modelMatrix*wpPro).xyz; }`;
const conMundo = s => {
  if (!s.vertexShader.includes('vMundoPro')) {
    s.vertexShader = 'varying vec3 vMundoPro;\n' + s.vertexShader.replace('#include <project_vertex>', MUNDO_V);
    s.fragmentShader = 'varying vec3 vMundoPro;\n' + s.fragmentShader;
  }
};
const DECL = 'uniform vec3 uProSol; uniform vec3 uProSolC; uniform float uProT;\n';
const enFrag = (s, decl, cuerpo) => {
  if (!s.fragmentShader.includes('uniform vec3 uProSol;')) s.fragmentShader = DECL + s.fragmentShader;
  s.fragmentShader = decl + '\n' + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n${cuerpo}`);
};

/** Luz de borde (fresnel). color: frío por defecto; fuerza; potencia (más alta = filo más fino); contraluz: cuánto crece con el sol detrás. */
export function bordeFresnel(material, { color = 0xbcd8ff, fuerza = 0.35, potencia = 3.2, contraluz = 1.4 } = {}) {
  const u = { uRimC: { value: new THREE.Color(color) }, uRimF: { value: fuerza }, uRimP: { value: potencia }, uRimK: { value: contraluz } };
  material.userData.borde = u;
  return parche(material, 'borde', u, s => enFrag(s, 'uniform vec3 uRimC; uniform float uRimF,uRimP,uRimK;', `
  { vec3 vV=normalize(vViewPosition); float fr=pow(1.-clamp(dot(normal,vV),0.,1.),uRimP);
    vec3 sV=normalize((viewMatrix*vec4(uProSol,0.)).xyz); float atras=clamp(dot(-vV,sV),0.,1.);
    totalEmissiveRadiance+=uRimC*fr*uRimF*(1.+uRimK*atras*atras)*(.35+.65*clamp(uProSol.y*3.,0.,1.)); }`));
}

/** Dispersión subsuperficial (translucidez). color: el de la luz que atraviesa; grosor 0 (delgado, pasa todo) … 1 (opaco). */
export function subsuperficie(material, { color = 0xb7d86a, grosor = 0.35, distorsion = 0.3, potencia = 4, envolver = 0.35 } = {}) {
  const u = { uSssC: { value: new THREE.Color(color) }, uSssG: { value: grosor }, uSssD: { value: distorsion }, uSssP: { value: potencia }, uSssW: { value: envolver } };
  material.userData.sss = u;
  return parche(material, 'sss', u, s => enFrag(s, 'uniform vec3 uSssC; uniform float uSssG,uSssD,uSssP,uSssW;', `
  { vec3 vV=normalize(vViewPosition); vec3 L=normalize((viewMatrix*vec4(uProSol,0.)).xyz); vec3 Hs=normalize(L+normal*uSssD);
    float tr=pow(clamp(dot(vV,-Hs),0.,1.),uSssP)*(1.-uSssG); float env=max(0.,(dot(normal,L)+uSssW)/(1.+uSssW))-max(0.,dot(normal,L));
    totalEmissiveRadiance+=uSssC*uProSolC*diffuseColor.rgb*(tr*1.6+env*.5); }`));
}

/** Cáusticas: la red de luz del agua sobre lo que está por debajo de `nivel` (y un poco por encima, en la orilla). */
export function causticas(material, { nivel = 0, fuerza = 0.8, escala = 0.55, profundidad = 6, color = 0xcff6ff } = {}) {
  const u = { uCauN: { value: nivel }, uCauF: { value: fuerza }, uCauE: { value: escala }, uCauP: { value: profundidad }, uCauC: { value: new THREE.Color(color) } };
  material.userData.causticas = u;
  return parche(material, 'causticas', u, s => { conMundo(s); enFrag(s, 'uniform float uCauN,uCauF,uCauE,uCauP; uniform vec3 uCauC;\n' + (s.fragmentShader.includes('float hash12(') ? '' : RUIDO_GLSL), `
  { float bajo=uCauN-vMundoPro.y; float en=smoothstep(-.35,.15,bajo)*exp(-max(bajo,0.)/uCauP);
    if(en>.002){ vec2 q=vMundoPro.xz*uCauE+uProSol.xz*max(bajo,0.)*.3; float t=uProT*.6;
      vec2 a=celdas2D(q+vec2(t*.31,t*.17)), b=celdas2D(q*1.37-vec2(t*.23,t*.29)+4.1);
      float r=pow(1.-min(a.y-a.x,1.),6.)+pow(1.-min(b.y-b.x,1.),6.); r=r*r*.5;
      totalEmissiveRadiance+=uCauC*uProSolC*diffuseColor.rgb*r*uCauF*en*clamp(uProSol.y*2.,0.,1.)*2.; } }`); });
}

/** Resplandor emisivo de alto rango (lo recoge el bloom). pulso: 0–1 de titileo; ritmo: veces por segundo. */
export function resplandor(material, { color = 0xffb060, intensidad = 2.5, pulso = 0, ritmo = 0.8 } = {}) {
  if (!material?.emissive) throw new TypeError('resplandor: el material no tiene emisión');
  material.emissive.set(color); material.emissiveIntensity = intensidad; material.userData.resplandor = { intensidad, pulso, ritmo };
  if (pulso > 0) resplandores.add(material); else resplandores.delete(material);
  return material;
}

/** Sombras direccionales suaves. tipo: 'vsm' (penumbra ancha y continua), 'pcf' (suave y barata) o 'dura'. radio: el ancho de la penumbra. */
export function sombrasSuaves(renderer, luz, tipo = 'vsm', { radio = 5, muestras = 16 } = {}) {
  const T = { vsm: THREE.VSMShadowMap, pcf: THREE.PCFSoftShadowMap, dura: THREE.PCFShadowMap }[tipo];
  if (T === undefined) throw new RangeError(`Tipo de sombra desconocido: ${tipo}`);
  if (renderer.shadowMap.type !== T) { renderer.shadowMap.type = T; renderer.shadowMap.needsUpdate = true; luz?.sol?.shadow.map?.dispose(); if (luz?.sol) luz.sol.shadow.map = null; }
  if (luz?.sol) { luz.sol.shadow.radius = radio; luz.sol.shadow.blurSamples = muestras; if (tipo === 'vsm') { luz.sol.shadow.bias = -0.0006; } }
  return tipo;
}
