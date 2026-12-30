/* Motor City 6 · render/posproceso.js — la hoja final de la cámara, en una sola pasada grande y dos chicas:
   - resplandor emisivo (bloom en tres escalones: lo que brilla de verdad sangra luz, lo demás no);
   - luz volumétrica: los rayos del sol (o de la luna) que se cuelan por entre edificios y montañas;
   - niebla volumétrica de altura (espesa abajo, rala arriba, que se mueve con el ruido) y dispersión atmosférica: lo lejano
     se aclara y se azula como el aire de verdad, y se prende hacia el sol (fase de Henyey-Greenstein);
   - oclusión ambiental en pantalla (los rincones, las juntas y debajo de los carros se oscurecen);
   - desenfoque de movimiento por reproyección (cada punto sabe dónde estaba el cuadro anterior: la velocidad de la cámara
     se siente sin emborronar lo que va con ella);
   - mapeo de tonos ACES y etalonaje: balance de blancos, levantar/gamma/ganancia, contraste, saturación, sombras y luces
     teñidas por separado, viñeta y un tramado fino que quita las bandas del cielo.
   Respeta la propuesta de arte: el etalonaje sale de PRESETS (la tarde de Medellín, la noche de neón, la lluvia, el grabado)
   y cada juego lo cambia. La escena se dibuja en HDR (media precisión) y aquí se lleva a la pantalla.
     const post = crearPosproceso(renderer, { calidad: 'alta', preset: 'tarde' });
     cada cuadro: post.desdeLuz(luz); post.render(escena, camara, dt);
   calidad: 'alta' (todo), 'media' (sin oclusión, bloom de dos escalones), 'baja' (solo tonos, etalonaje y bloom corto). */
import * as THREE from './three.js';
import { RUIDO_GLSL } from './ruido.js';

/** Etalonajes con nombre. temperatura/tinte en −1…1; levantar/gamma/ganancia por canal; sombras/luces: color y fuerza. */
export const PRESETS = Object.freeze({
  neutro: { exposicion: 1, temperatura: 0, tinte: 0, contraste: 1, saturacion: 1, levantar: [0, 0, 0], gamma: [1, 1, 1], ganancia: [1, 1, 1], sombras: [0.5, 0.5, 0.5, 0], luces: [0.5, 0.5, 0.5, 0], vineta: 0.15 },
  /* la tarde del valle: luces de durazno, sombras hacia el violeta (los cerros), contraste firme */
  tarde: { exposicion: 1.05, temperatura: 0.18, tinte: 0.03, contraste: 1.08, saturacion: 1.08, levantar: [0.01, 0.0, 0.02], gamma: [1, 0.99, 0.97], ganancia: [1.03, 1, 0.96], sombras: [0.36, 0.3, 0.55, 0.22], luces: [1, 0.78, 0.55, 0.16], vineta: 0.24 },
  /* la noche: negros azules, luces ámbar y neón que resplandecen sin quemarse */
  noche: { exposicion: 1.15, temperatura: -0.12, tinte: 0.05, contraste: 1.12, saturacion: 1.12, levantar: [0.0, 0.01, 0.03], gamma: [1, 1, 0.96], ganancia: [1.02, 0.99, 1.02], sombras: [0.16, 0.2, 0.42, 0.32], luces: [1, 0.66, 0.36, 0.2], vineta: 0.32 },
  /* la lluvia: menos saturación, verdes fríos y luces que se riegan en el asfalto */
  lluvia: { exposicion: 0.98, temperatura: -0.16, tinte: -0.04, contraste: 1.04, saturacion: 0.82, levantar: [0.01, 0.015, 0.025], gamma: [1, 1, 1], ganancia: [0.98, 1, 1.03], sombras: [0.3, 0.38, 0.45, 0.2], luces: [0.9, 0.85, 0.75, 0.08], vineta: 0.28 },
  /* el grabado: poco color, tinta profunda y papel cálido (para los juegos de tinta) */
  grabado: { exposicion: 1.02, temperatura: 0.1, tinte: 0, contraste: 1.2, saturacion: 0.7, levantar: [0.02, 0.015, 0.0], gamma: [0.98, 1, 1.04], ganancia: [1.02, 0.99, 0.93], sombras: [0.22, 0.18, 0.3, 0.25], luces: [1, 0.9, 0.72, 0.18], vineta: 0.3 },
});
const AJUSTES = () => ({
  bloom: { fuerza: 0.55, umbral: 1.0, suave: 0.6 },
  rayos: { fuerza: 0.42, decaimiento: 0.955, largo: 0.85 },
  niebla: { densidad: 0.0016, caida: 0.045, altura: 0, ruido: 0.45, color: new THREE.Color(0.62, 0.7, 0.78), dispersion: 0.65, azul: 0.22 },
  oclusion: { radio: 1.4, fuerza: 0.85 },
  movimiento: { fuerza: 0.6, muestras: 8 },
  sol: { direccion: new THREE.Vector3(0.56, 0.68, 0.36).normalize(), color: new THREE.Color(1, 0.94, 0.85), noche: 0 },
});

const TRI = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
const VERT = 'varying vec2 vUv; void main(){ vUv=position.xy*.5+.5; gl_Position=vec4(position.xy,0.,1.); }';
const hoja = (frag, uniforms) => { const m = new THREE.Mesh(TRI, new THREE.ShaderMaterial({ uniforms, vertexShader: VERT, fragmentShader: frag, depthTest: false, depthWrite: false })); m.frustumCulled = false; const e = new THREE.Scene(); e.add(m); return { escena: e, u: uniforms, m }; };

/* lo que brilla: luminancia sobre el umbral con rodilla suave, y aparte la máscara de cielo cerca del astro (para los rayos) */
const BRILLO = `uniform sampler2D tC,tZ; uniform float uUmbral,uSuave; uniform vec3 uSolP; varying vec2 vUv;
void main(){ vec3 c=texture2D(tC,vUv).rgb; float l=max(c.r,max(c.g,c.b)); float k=uUmbral*uSuave+1e-4; float s=clamp(l-uUmbral+k,0.,2.*k); s=s*s/(4.*k);
 float w=max(s,l-uUmbral)/max(l,1e-4); float cielo=step(.99999,texture2D(tZ,vUv).x); float cerca=uSolP.z*smoothstep(.6,0.,distance(vUv,uSolP.xy));
 gl_FragColor=vec4(c*w, min(l,4.)*cielo*cerca); }`;
/* desenfoque gaussiano separable de 9 tomas (con el filtro lineal son 5 lecturas) */
const BORRA = `uniform sampler2D tC; uniform vec2 uDir; varying vec2 vUv;
void main(){ vec4 c=texture2D(tC,vUv)*.227027; c+=(texture2D(tC,vUv+uDir*1.3846)+texture2D(tC,vUv-uDir*1.3846))*.316216; c+=(texture2D(tC,vUv+uDir*3.2308)+texture2D(tC,vUv-uDir*3.2308))*.070270; gl_FragColor=c; }`;
/* los rayos: la máscara del cielo arrastrada hacia el astro, con decaimiento (luz volumétrica en pantalla) */
const RAYOS = `uniform sampler2D tC; uniform vec3 uSolP; uniform float uDecae,uLargo; varying vec2 vUv;
void main(){ vec2 d=(uSolP.xy-vUv)*uLargo/24.; vec2 q=vUv; float f=1.,s=0.; float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 q+=d*j; for(int i=0;i<24;i++){ s+=texture2D(tC,q).a*f; f*=uDecae; q+=d; } gl_FragColor=vec4(s/9.,0.,0.,1.); }`;

const FINAL = `uniform sampler2D tC,tZ,tB1,tB2,tB3,tR; uniform vec2 uPx; uniform mat4 uInvP,uCamM,uPrevVP; uniform vec3 uCam;
uniform float uBloom,uRayos,uNiebla,uCaida,uAlturaN,uRuidoN,uDisp,uAzul,uAO,uAORadio,uMov,uT,uExpo,uCalidad,uNoche;
uniform vec3 uNieblaC,uSolDir,uSolC,uSolP; uniform float uTemp,uTinte,uContraste,uSat,uVineta; uniform vec3 uLev,uGam,uGan; uniform vec4 uSomb,uLuz;
varying vec2 vUv;
${RUIDO_GLSL}
vec3 vista(vec2 uv,float z){ vec4 p=uInvP*vec4(uv*2.-1.,z*2.-1.,1.); return p.xyz/p.w; }
vec3 aces(vec3 x){ /* ajuste de Narkowicz con la matriz de entrada de ACES (RRT+ODT) */
 mat3 A=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777); mat3 B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 x=A*x; vec3 a=x*(x+.0245786)-.000090537, b=x*(.983729*x+.4329510)+.238081; return clamp(B*(a/b),0.,1.); }
vec3 srgb(vec3 c){ return mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c)); }
void main(){
 float z=texture2D(tZ,vUv).x; vec3 c=texture2D(tC,vUv).rgb; bool cielo=z>.99999;
 vec3 pv=vista(vUv,cielo?.9999:z); vec3 pw=(uCamM*vec4(pv,1.)).xyz; float dist=length(pv);
 /* desenfoque de movimiento: dónde estaba este punto en el cuadro anterior */
 if(uMov>0.){ vec4 pr=uPrevVP*vec4(pw,1.); vec2 ant=pr.xy/pr.w*.5+.5; vec2 vel=(vUv-ant)*uMov; float lv=length(vel); vel*=min(1.,.06/max(lv,1e-5));
  if(lv>uPx.x*1.5){ vec3 s=c; float n=1.; float j=hash12(gl_FragCoord.xy)-.5; for(int i=1;i<8;i++){ float t=(float(i)+j)/8.-.5; vec2 q=vUv-vel*t; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) continue; s+=texture2D(tC,q).rgb; n+=1.; } c=s/n; } }
 /* oclusión ambiental en pantalla */
 if(uAO>0.&&!cielo&&uCalidad>1.5){ vec3 n=normalize(cross(dFdx(pv),dFdy(pv))); float r=uAORadio/max(-pv.z,.5)*.9; float o=0.; float a0=hash12(gl_FragCoord.xy)*6.2832;
  for(int i=0;i<8;i++){ float fi=float(i); float a=a0+fi*2.3999; float rr=r*(fi+1.)/8.; vec2 q=vUv+vec2(cos(a),sin(a))*rr*vec2(uPx.y/uPx.x,1.); float zq=texture2D(tZ,q).x; if(zq>.99999) continue; vec3 v=vista(q,zq)-pv; float l=length(v); o+=max(0.,dot(n,v/l)-.08)*smoothstep(uAORadio*2.5,uAORadio*.4,l); }
  c*=1.-uAO*clamp(o/8.*1.6,0.,.85); }
 /* niebla de altura integrada a lo largo del rayo, con ruido que se mueve, y la dispersión del aire */
 vec3 rd=(pw-uCam)/max(dist,1e-3); float d=cielo?1800.:dist; float mu=dot(rd,uSolDir);
 float g=.72, hg=(1.-g*g)/(12.566*pow(1.+g*g-2.*g*mu,1.5)); float ray=.0597*(1.+mu*mu);
 if(uNiebla>0.){ float h0=uCam.y-uAlturaN, k=uCaida; float dy=rd.y*k*d; float integ=uNiebla*exp(-k*h0)*(abs(dy)>1e-4?(1.-exp(-dy))/(rd.y*k):d);
  if(uRuidoN>0.){ vec3 m=uCam+rd*min(d,240.)*.5; integ*=1.-uRuidoN+uRuidoN*2.*fbm3D(m*.018+vec3(uT*.03,0.,uT*.017)); }
  if(cielo) integ*=.35; float t=1.-exp(-max(integ,0.)); vec3 dentro=uNieblaC*(1.-uNoche*.7)+uSolC*hg*uDisp*6.*(1.-uNoche*.8)+vec3(.35,.52,.85)*ray*uAzul*2.;
  c=mix(c,dentro,clamp(t,0.,.97)); }
 /* resplandor y rayos */
 vec3 b=texture2D(tB1,vUv).rgb*.5+texture2D(tB2,vUv).rgb*.3+texture2D(tB3,vUv).rgb*.2; c+=b*uBloom;
 if(uRayos>0.&&uSolP.z>0.) c+=uSolC*texture2D(tR,vUv).r*uRayos*uSolP.z;
 /* exposición, balance de blancos y ACES */
 c*=uExpo; c*=vec3(1.+uTemp*.1,1.+uTinte*.05,1.-uTemp*.1); c=aces(c);
 /* etalonaje en el espacio de la imagen */
 c=pow(max(c*uGan+uLev*(1.-c),0.),1./max(uGam,vec3(.05))); float l=dot(c,vec3(.2126,.7152,.0722));
 c=mix(vec3(l),c,uSat); c=(c-.18)*uContraste+.18; c=max(c,0.);
 float ws=smoothstep(.5,0.,l), wl=smoothstep(.45,1.,l); c=mix(c,c*uSomb.rgb*2.,ws*uSomb.a); c=mix(c,c*uLuz.rgb*1.6,wl*uLuz.a);
 vec2 v=vUv-.5; c*=1.-uVineta*dot(v,v)*2.2;
 c=srgb(clamp(c,0.,1.)); c+=(hash12(gl_FragCoord.xy+uT)-.5)/255.;
 gl_FragColor=vec4(c,1.); }`;

/** El posproceso. Ver la cabecera. */
export function crearPosproceso(renderer, { calidad = 'alta', preset = 'tarde' } = {}) {
  if (!renderer?.isWebGLRenderer) throw new TypeError('Falta el renderer');
  const rt = (w, h, extra = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...extra });
  let W = 0, H = 0, escenaRT = null; const B = [], T = [], raysRT = [];
  const crear = (w, h) => {
    escenaRT?.dispose(); [...B, ...T, ...raysRT].forEach(r => r.dispose()); B.length = T.length = raysRT.length = 0;
    const dt = new THREE.DepthTexture(w, h); dt.type = THREE.UnsignedIntType;
    escenaRT = rt(w, h, { depthBuffer: true, depthTexture: dt, samples: post.calidad === 'alta' ? 4 : 0 });
    for (let i = 0; i < 3; i++) { const s = 2 << i; B.push(rt(Math.max(1, w / s | 0), Math.max(1, h / s | 0))); T.push(rt(Math.max(1, w / s | 0), Math.max(1, h / s | 0))); }
    raysRT.push(rt(Math.max(1, w / 4 | 0), Math.max(1, h / 4 | 0)));
    W = w; H = h;
  };
  const uB = { tC: { value: null }, tZ: { value: null }, uUmbral: { value: 1 }, uSuave: { value: 0.6 }, uSolP: { value: new THREE.Vector3() } };
  const uD = { tC: { value: null }, uDir: { value: new THREE.Vector2() } };
  const uR = { tC: { value: null }, uSolP: uB.uSolP, uDecae: { value: 0.955 }, uLargo: { value: 0.85 } };
  const v3 = (x = 0, y = 0, z = 0) => ({ value: new THREE.Vector3(x, y, z) }), f = v => ({ value: v });
  const uF = { tC: f(null), tZ: f(null), tB1: f(null), tB2: f(null), tB3: f(null), tR: f(null), uPx: f(new THREE.Vector2()), uInvP: f(new THREE.Matrix4()), uCamM: f(new THREE.Matrix4()), uPrevVP: f(new THREE.Matrix4()), uCam: v3(),
    uBloom: f(0), uRayos: f(0), uNiebla: f(0), uCaida: f(0.045), uAlturaN: f(0), uRuidoN: f(0), uDisp: f(0), uAzul: f(0), uAO: f(0), uAORadio: f(1.4), uMov: f(0), uT: f(0), uExpo: f(1), uCalidad: f(3), uNoche: f(0),
    uNieblaC: f(new THREE.Color()), uSolDir: v3(0, 1, 0), uSolC: f(new THREE.Color()), uSolP: uB.uSolP, uTemp: f(0), uTinte: f(0), uContraste: f(1), uSat: f(1), uVineta: f(0), uLev: v3(), uGam: v3(1, 1, 1), uGan: v3(1, 1, 1), uSomb: f(new THREE.Vector4()), uLuz: f(new THREE.Vector4()) };
  const pBrillo = hoja(BRILLO, uB), pBorra = hoja(BORRA, uD), pRayos = hoja(RAYOS, uR), pFinal = hoja(FINAL, uF);
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const pasa = (p, destino) => { renderer.setRenderTarget(destino); renderer.render(p.escena, cam); };
  const tam = new THREE.Vector2(), sp = new THREE.Vector3(), fw = new THREE.Vector3(), prevVP = new THREE.Matrix4(), vp = new THREE.Matrix4();
  let primero = true, t = 0;

  const post = {
    calidad: ['alta', 'media', 'baja'].includes(calidad) ? calidad : 'alta',
    ajustes: AJUSTES(),
    etalonaje: { ...PRESETS[preset] || PRESETS.tarde },
    activo: true,
    /** Cambia el etalonaje a un preset (y lo mezcla con cambios propios). */
    preset(nombre, cambios = {}) { post.etalonaje = { ...(PRESETS[nombre] || PRESETS.neutro), ...cambios }; return post; },
    /** Copia el sol, su color, la noche y el color del aire de una iluminación de render/iluminacion.js. */
    desdeLuz(luz) {
      if (!luz) return post; const s = post.ajustes.sol; luz.sol.getWorldPosition(sp); luz.sol.target.getWorldPosition(fw); s.direccion.copy(sp).sub(fw).normalize();
      s.color.copy(luz.sol.color).multiplyScalar(Math.min(1.6, luz.sol.intensity / 2.2)); s.noche = luz.noche || 0;
      if (luz.perfil?.niebla) post.ajustes.niebla.color.set(luz.perfil.niebla.color);
      return post;
    },
    cambiarCalidad(c) { if (!['alta', 'media', 'baja'].includes(c) || c === post.calidad) return post.calidad; post.calidad = c; W = 0; return c; },
    /** Dibuja la escena con todo el acabado. dt: segundos del cuadro (para que el desenfoque no dependa de los cuadros por segundo). */
    render(escena, camara, dt = 1 / 60) {
      if (!post.activo) { renderer.setRenderTarget(null); renderer.render(escena, camara); return; }
      renderer.getDrawingBufferSize(tam); if (tam.x !== W || tam.y !== H || !escenaRT) crear(tam.x, tam.y);
      t += dt; const A = post.ajustes, E = post.etalonaje, Q = post.calidad, alta = Q === 'alta', baja = Q === 'baja';
      const antes = renderer.getRenderTarget();
      renderer.setRenderTarget(escenaRT); renderer.clear(); renderer.render(escena, camara);
      /* el astro en la pantalla (z: cuánto se ve, 0 si está detrás o bajo el horizonte) */
      camara.getWorldDirection(fw); const vis = Math.max(0, (fw.dot(A.sol.direccion) - 0.15) / 0.85) * Math.min(1, Math.max(0, A.sol.direccion.y * 8 + 0.4));
      sp.copy(camara.position).addScaledVector(A.sol.direccion, 1000).project(camara); uB.uSolP.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5, vis);
      uB.tC.value = escenaRT.texture; uB.tZ.value = escenaRT.depthTexture; uB.uUmbral.value = A.bloom.umbral; uB.uSuave.value = A.bloom.suave; pasa(pBrillo, B[0]);
      const niveles = baja ? 1 : alta ? 3 : 2;
      for (let i = 0; i < 3; i++) {
        if (i > 0) { if (i < niveles) { uD.tC.value = B[i - 1].texture; uD.uDir.value.set(0, 0); pasa(pBorra, B[i]); } else { renderer.setRenderTarget(B[i]); renderer.clear(); continue; } }
        uD.tC.value = B[i].texture; uD.uDir.value.set(1 / B[i].width, 0); pasa(pBorra, T[i]); uD.tC.value = T[i].texture; uD.uDir.value.set(0, 1 / B[i].height); pasa(pBorra, B[i]);
      }
      const rayos = A.rayos.fuerza > 0 && vis > 0;
      if (rayos) { uR.tC.value = B[0].texture; uR.uDecae.value = A.rayos.decaimiento; uR.uLargo.value = A.rayos.largo; pasa(pRayos, raysRT[0]); }
      vp.multiplyMatrices(camara.projectionMatrix, camara.matrixWorldInverse);
      if (primero) { prevVP.copy(vp); primero = false; }
      Object.assign(uF.tC, { value: escenaRT.texture }); uF.tZ.value = escenaRT.depthTexture; uF.tB1.value = B[0].texture; uF.tB2.value = B[1].texture; uF.tB3.value = B[2].texture; uF.tR.value = raysRT[0].texture;
      uF.uPx.value.set(1 / tam.x, 1 / tam.y); uF.uInvP.value.copy(camara.projectionMatrixInverse); uF.uCamM.value.copy(camara.matrixWorld); uF.uPrevVP.value.copy(prevVP); uF.uCam.value.copy(camara.position);
      uF.uBloom.value = A.bloom.fuerza; uF.uRayos.value = rayos ? A.rayos.fuerza : 0;
      uF.uNiebla.value = A.niebla.densidad; uF.uCaida.value = A.niebla.caida; uF.uAlturaN.value = A.niebla.altura; uF.uRuidoN.value = baja ? 0 : A.niebla.ruido; uF.uDisp.value = A.niebla.dispersion; uF.uAzul.value = A.niebla.azul; uF.uNieblaC.value.copy(A.niebla.color);
      uF.uAO.value = alta ? A.oclusion.fuerza : 0; uF.uAORadio.value = A.oclusion.radio; uF.uMov.value = baja ? 0 : A.movimiento.fuerza * Math.min(2, (1 / 60) / Math.max(dt, 1e-3));
      uF.uT.value = t; uF.uCalidad.value = alta ? 3 : baja ? 1 : 2; uF.uNoche.value = A.sol.noche; uF.uSolDir.value.copy(A.sol.direccion); uF.uSolC.value.copy(A.sol.color);
      uF.uExpo.value = E.exposicion; uF.uTemp.value = E.temperatura; uF.uTinte.value = E.tinte; uF.uContraste.value = E.contraste; uF.uSat.value = E.saturacion; uF.uVineta.value = E.vineta;
      uF.uLev.value.fromArray(E.levantar); uF.uGam.value.fromArray(E.gamma); uF.uGan.value.fromArray(E.ganancia); uF.uSomb.value.fromArray(E.sombras); uF.uLuz.value.fromArray(E.luces);
      pasa(pFinal, antes);
      prevVP.copy(vp);
    },
    /** Olvida el cuadro anterior (después de un corte de cámara, para que no se emborrone el salto). */
    corte() { primero = true; },
    cerrar() { escenaRT?.dispose(); [...B, ...T, ...raysRT].forEach(r => r.dispose()); for (const p of [pBrillo, pBorra, pRayos, pFinal]) p.m.material.dispose(); escenaRT = null; },
  };
  return post;
}
