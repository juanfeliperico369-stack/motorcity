/* Motor City 6 · render/reflejo-planar.js — el reflejo de verdad en un plano (agua, piso mojado, vitrinas acostadas): el
   mundo se dibuja una vez más desde una cámara espejo, con un plano de corte oblicuo para que lo que está debajo no se
   cuele, a menor resolución, y el material lo mezcla según el ángulo (Fresnel de Schlick), su rugosidad (lo áspero lo
   borra) y sus ondas (el mapa de normales lo mueve).
     const espejo = crearReflejoPlanar(renderer, { normal: [0, 1, 0], punto: [0, 0.02, 0], resolucion: 0.5 });
     espejo.aplicar(materialDelAgua, { fuerza: 0.9, ondas: 0.04 });
     antes de dibujar: espejo.actualizar(escena, camara);       (con la malla del agua oculta para sí misma)
   El costo es dibujar la escena otra vez: en calidad baja, resolucion 0.25 o no se usa. */
import * as THREE from './three.js';

export function crearReflejoPlanar(renderer, { normal = [0, 1, 0], punto = [0, 0, 0], resolucion = 0.5, capas = null } = {}) {
  if (!renderer?.isWebGLRenderer) throw new TypeError('Falta el renderer');
  const N = new THREE.Vector3(...normal).normalize(), P0 = new THREE.Vector3(...punto);
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 0 });
  const cam = new THREE.PerspectiveCamera(), plano = new THREE.Plane(), clip = new THREE.Vector4(), q = new THREE.Vector4(), tam = new THREE.Vector2();
  const o = new THREE.Vector3(), m = new THREE.Vector3(), arriba = new THREE.Vector3(), mira = new THREE.Vector3();
  const u = { tEsp: { value: rt.texture }, uEspM: { value: new THREE.Matrix4() }, uEspF: { value: 0.9 }, uEspO: { value: 0.04 }, uEspOn: { value: 0 } };
  const sesgo = new THREE.Matrix4().set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
  const refleja = v => v.addScaledVector(N, -2 * v.dot(N));
  const ocultas = new Set();
  const espejo = {
    textura: rt.texture, u, resolucion, ocultas,
    /** Dibuja el reflejo. Devuelve false si la cámara está del lado de atrás del plano (no hay nada que reflejar). */
    actualizar(escena, camara) {
      renderer.getDrawingBufferSize(tam); const w = Math.max(16, tam.x * espejo.resolucion | 0), h = Math.max(16, tam.y * espejo.resolucion | 0);
      if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
      o.copy(camara.position).sub(P0); if (o.dot(N) <= 0.01) { u.uEspOn.value = 0; return false; }
      cam.position.copy(refleja(o)).add(P0);
      camara.getWorldDirection(m); refleja(m); arriba.set(0, 1, 0).applyQuaternion(camara.quaternion); refleja(arriba);
      cam.up.copy(arriba); cam.lookAt(mira.copy(cam.position).add(m));
      cam.near = camara.near; cam.far = camara.far; cam.projectionMatrix.copy(camara.projectionMatrix); cam.updateMatrixWorld();
      if (capas) cam.layers.mask = capas; else cam.layers.mask = camara.layers.mask;
      /* plano de corte oblicuo (Lengyel): lo de debajo del agua no aparece en el reflejo */
      plano.setFromNormalAndCoplanarPoint(N, P0).applyMatrix4(cam.matrixWorldInverse); clip.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
      const e = cam.projectionMatrix.elements;
      q.set((Math.sign(clip.x) + e[8]) / e[0], (Math.sign(clip.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
      clip.multiplyScalar(2 / clip.dot(q)); e[2] = clip.x; e[6] = clip.y; e[10] = clip.z + 1; e[14] = clip.w;
      u.uEspM.value.copy(sesgo).multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse);
      const vis = []; for (const x of ocultas) { vis.push(x.visible); x.visible = false; }
      const antes = renderer.getRenderTarget(), sombra = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(rt); renderer.clear(); renderer.render(escena, cam); renderer.setRenderTarget(antes); renderer.shadowMap.autoUpdate = sombra;
      let i = 0; for (const x of ocultas) x.visible = vis[i++];
      u.uEspOn.value = 1; return true;
    },
    /** Lo que no debe verse en el espejo (casi siempre la propia superficie que refleja). */
    ocultar(...objetos) { objetos.forEach(x => ocultas.add(x)); return espejo; },
    /** Mezcla el reflejo en un MeshStandardMaterial. fuerza: 0–1; ondas: cuánto lo mueve el mapa de normales. */
    aplicar(material, { fuerza = 0.9, ondas = 0.04 } = {}) {
      if (!material?.isMeshStandardMaterial) throw new TypeError('aplicar: hace falta un MeshStandardMaterial');
      u.uEspF.value = fuerza; u.uEspO.value = ondas;
      const antes = material.onBeforeCompile, llave = material.customProgramCacheKey;
      material.onBeforeCompile = (s, r) => {
        antes?.call(material, s, r); Object.assign(s.uniforms, u);
        if (!s.vertexShader.includes('vEspW')) s.vertexShader = 'varying vec3 vEspW;\n' + s.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n vEspW=(modelMatrix*vec4(transformed,1.)).xyz;');
        s.fragmentShader = 'uniform sampler2D tEsp; uniform mat4 uEspM; uniform float uEspF,uEspO,uEspOn; varying vec3 vEspW;\n' + s.fragmentShader.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
  if(uEspOn>.5){ vec4 pe=uEspM*vec4(vEspW,1.); vec2 uvE=pe.xy/pe.w+normal.xz*uEspO; vec3 vV=normalize(vViewPosition);
    float f0=.02, fr=f0+(1.-f0)*pow(1.-clamp(dot(normal,vV),0.,1.),5.); float lis=1.-clamp(roughnessFactor,0.,1.); vec2 b=smoothstep(vec2(0.),vec2(.04),uvE)*smoothstep(vec2(1.),vec2(.96),uvE);
    reflectedLight.indirectSpecular=mix(reflectedLight.indirectSpecular,texture2D(tEsp,uvE).rgb,clamp(fr*uEspF*lis*lis*b.x*b.y,0.,1.)); }`);
      };
      material.customProgramCacheKey = () => `${llave ? llave.call(material) : ''}|espejo`;
      material.needsUpdate = true; return material;
    },
    cerrar() { rt.dispose(); ocultas.clear(); },
  };
  return espejo;
}
