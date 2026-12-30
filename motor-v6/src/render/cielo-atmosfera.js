/* Motor City 6 · render/cielo-atmosfera.js — el cielo de verdad, sin imágenes:
   - dispersión atmosférica (Rayleigh para el azul y los atardeceres naranjas, Mie para el halo blanco junto al sol), con la
     masa de aire de Kasten-Young: al mediodía azul profundo, al caer la tarde el horizonte se enciende;
   - nubes volumétricas: una capa entre 1,5 y 2,8 km que se recorre a pasos (marcha de rayos), con ruido 3D que el viento
     arrastra, luz del sol que las atraviesa (Beer + «polvo» en los bordes) y el plateado de frente al sol;
   - el paisaje panorámico: las montañas que rodean el valle (más altas al oriente y al occidente, como en Medellín), con
     luces de barrio de noche, aclaradas por el aire según la distancia;
   - estrellas y luna de noche;
   - HDRI: el mismo cielo se hornea en un cubo de alto rango y de ahí sale la luz ambiental y los reflejos de los materiales
     PBR (escena.environment), así el vidrio, la pintura y el agua reflejan este cielo y no uno genérico.
     const cielo = crearCieloAtmosfera({ renderer, escena, luz });   // luz: la de render/iluminacion.js (opcional)
     cada cuadro: cielo.actualizar(camara, dt);  al cambiar la hora: luz.hora(h) y el cielo la sigue solo (y se re-hornea).
   calidad: 'alta' (14 pasos de nube), 'media' (8), 'baja' (nubes planas, sin marcha). */
import * as THREE from './three.js';
import { RUIDO_GLSL } from './ruido.js';

const V = /* glsl */`varying vec3 vDir; void main(){ vDir=position; vec4 p=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*p; gl_Position.z=gl_Position.w; }`;
const F = /* glsl */`uniform vec3 uSol,uSolC,uLuna; uniform float uSolI,uNoche,uT,uCobertura,uDensidadN,uPasos,uMontes,uLuces,uTurbidez,uBordeN,uAltoCam; uniform vec2 uViento; uniform vec3 uTintaN;
varying vec3 vDir;
${RUIDO_GLSL}
const vec3 BR=vec3(5.8,13.5,33.1)*1e-3; const float BM=4e-3;
float masa(float y){ y=max(y,-.02); float a=degrees(acos(clamp(y,-1.,1.))); return 1./(max(y,0.)+.15*pow(max(93.885-a,.5),-1.253)); }
vec3 atmosfera(vec3 d){ float mu=dot(d,uSol); float pr=.0597*(1.+mu*mu); float g=.76; float pm=(1.-g*g)/(12.566*pow(1.+g*g-2.*g*mu,1.5));
  vec3 b=BR+BM*uTurbidez; float mv=min(masa(d.y),38.)*5.5, ms=min(masa(uSol.y),38.)*5.5;
  vec3 ext=exp(-b*ms); vec3 sc=(BR*pr+BM*uTurbidez*pm)/b*(1.-exp(-b*mv)); vec3 r=uSolI*sc*ext*34.; float l=dot(r,vec3(.2126,.7152,.0722)); return max(mix(vec3(l),r,1.12),0.); }
float perfil(float h){ return smoothstep(0.,.25,h)*smoothstep(1.,.55,h); }
float densidad(vec3 p){ float h=(p.y-1500.)/1300.; vec3 q=p*.00042+vec3(uViento.x,0.,uViento.y)*uT*.00042; float n=fbm3D(q); n=n*.75+ruido3D(q*4.1)*.25;
  return clamp((n-(1.-uCobertura))*2.6,0.,1.)*perfil(h)*uDensidadN; }
float montana(float a,float s,float alto){ float e=pow(abs(cos(a)),.7); /* el valle va de norte a sur: los cerros altos al oriente y al occidente */
  return (fbm2D(vec2(a*3.1+s,s))*.75+ruido2D(vec2(a*14.+s,s+3.))*.25)*alto*(.45+.55*e); }
void main(){ vec3 d=normalize(vDir); vec3 c=atmosfera(d);
  float mu=dot(d,uSol); vec3 ext=exp(-(BR+BM*uTurbidez)*min(masa(uSol.y),38.)*5.5);
  c+=uSolC*ext*uSolI*smoothstep(.99955,.99978,mu)*40.*step(-.01,d.y);
  /* la noche: azul profundo, estrellas y luna */
  vec3 noche=mix(vec3(.004,.007,.018),vec3(.012,.02,.045),pow(1.-max(d.y,0.),3.)); c=mix(c,c*.15+noche,uNoche);
  if(uNoche>.01&&d.y>0.){ vec3 q=d*220.; vec3 i=floor(q); float s=hash13(i); vec3 f=fract(q)-.5; float e=step(.996,s)*smoothstep(.22,.0,length(f))*(.6+.4*sin(uT*3.+s*90.)); c+=vec3(1.,.95,.86)*e*uNoche*1.6*smoothstep(0.,.18,d.y);
    float lm=dot(d,normalize(uLuna)); c+=vec3(.9,.92,1.)*smoothstep(.99935,.99955,lm)*2.2*uNoche+vec3(.25,.3,.45)*pow(max(lm,0.),60.)*.25*uNoche; }
  /* las nubes volumétricas */
  if(d.y>.015&&uDensidadN>0.){ vec3 o=vec3(0.,uAltoCam,0.); float t0=(1500.-o.y)/d.y, t1=(2800.-o.y)/d.y; vec3 luzN=uSolC*uSolI*ext*1.6+vec3(.03,.04,.07)*uNoche; vec3 amb=atmosfera(normalize(vec3(d.x,.6,d.z)))*1.3+vec3(.012,.016,.03)*uNoche;
    float trans=1.; vec3 acc=vec3(0.);
    if(uPasos<1.){ float n=densidad(o+d*mix(t0,t1,.5))*1.4; acc=mix(amb,luzN,.5)*n; trans=1.-n; }
    else { float dt=(t1-t0)/uPasos; float j=hash12(gl_FragCoord.xy+fract(uT)); float pha=mix(1.,3.2,pow(max(mu,0.),8.));
      for(int i=0;i<14;i++){ if(float(i)>=uPasos||trans<.02) break; vec3 p=o+d*(t0+dt*(float(i)+j)); float den=densidad(p); if(den<=.001) continue;
        float sombra=densidad(p+uSol*180.)+densidad(p+uSol*480.)*.6; float lz=exp(-sombra*2.2)*(1.-exp(-den*4.))*2.; /* Beer + polvo */
        vec3 s=(luzN*lz*pha+amb)*den; float a=exp(-den*dt*.0035); acc+=trans*s*(1.-a)/max(den,1e-3); trans*=a; } }
    float lejos=smoothstep(.015,.12,d.y); acc*=lejos; trans=mix(1.,trans,lejos);
    if(uBordeN>0.) acc=mix(acc,uTintaN,uBordeN*smoothstep(.55,.7,1.-trans)*smoothstep(.95,.75,1.-trans));
    c=c*trans+acc; }
  /* el paisaje: dos filas de montañas del valle */
  if(uMontes>0.){ float a=atan(d.x,-d.z); for(int k=0;k<2;k++){ float fk=float(k); float h=montana(a,fk*7.3+1.,uMontes*(1.-fk*.35))+.004-fk*.01; float en=smoothstep(h+.002,h-.001,d.y);
      vec3 col=mix(vec3(.05,.07,.06),atmosfera(normalize(vec3(d.x,.03,d.z)))*.9,.55+fk*.25)*(1.-uNoche*.85); col+=vec3(.02,.025,.04)*uNoche;
      if(uLuces>0.){ vec2 g=vec2(a*(260.+fk*80.),d.y*(900.+fk*200.)); float r=hash12(floor(g)+fk*13.); float den=smoothstep(h,h*.1,d.y); col+=vec3(1.,.72,.38)*step(1.-.35*den*uLuces,r)*step(length(fract(g)-.5),.28)*uNoche*1.2; }
      c=mix(c,col,en); } }
  if(d.y<0.) c=mix(c,atmosfera(normalize(vec3(d.x,0.,d.z)))*.6+noche*uNoche,smoothstep(0.,-.06,d.y));
  gl_FragColor=vec4(max(c,0.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/** El cielo atmosférico. Ver la cabecera. */
export function crearCieloAtmosfera({ renderer, escena, luz = null, calidad = 'alta', montes = 0.075, luces = 1 } = {}) {
  if (!escena) throw new TypeError('Falta la escena');
  const f = v => ({ value: v });
  const u = { uSol: f(new THREE.Vector3(0.56, 0.68, 0.36).normalize()), uSolC: f(new THREE.Color(1, 0.96, 0.9)), uSolI: f(1), uLuna: f(new THREE.Vector3(-0.4, 0.6, -0.3).normalize()), uNoche: f(0), uT: f(0),
    uCobertura: f(0.45), uDensidadN: f(1), uPasos: f(calidad === 'alta' ? 14 : calidad === 'media' ? 8 : 0), uMontes: f(montes), uLuces: f(luces), uTurbidez: f(1.5), uViento: f(new THREE.Vector2(6, 2.5)), uBordeN: f(0), uTintaN: f(new THREE.Color(0.07, 0.06, 0.1)), uAltoCam: f(0) };
  const malla = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), new THREE.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: F, side: THREE.BackSide, depthWrite: false, fog: false }));
  malla.name = 'cielo-atmosfera'; malla.frustumCulled = false; malla.renderOrder = -11;
  escena.add(malla);
  if (luz?.cielo) luz.cielo.visible = false;
  /* el HDRI: el cielo solo, en un cubo de media precisión, filtrado para la luz difusa y los reflejos (PMREM) */
  const escenaCielo = new THREE.Scene(), copia = new THREE.Mesh(malla.geometry, malla.material); copia.frustumCulled = false; escenaCielo.add(copia);
  const cuboRT = new THREE.WebGLCubeRenderTarget(128, { type: THREE.HalfFloatType }), cuboCam = new THREE.CubeCamera(1, 10, cuboRT);
  let pmrem = null, ambienteRT = null, ultimoHorneo = null;
  const sd = new THREE.Vector3(), td = new THREE.Vector3();
  const cielo = {
    malla, u, calidad,
    /** Hornea el cielo actual en escena.environment (luz ambiental y reflejos). Se llama solo cuando cambia la hora. */
    hdri() {
      if (!renderer) return null; pmrem ??= new THREE.PMREMGenerator(renderer);
      const antes = renderer.getRenderTarget(); cuboCam.update(renderer, escenaCielo); renderer.setRenderTarget(antes);
      const nuevo = pmrem.fromCubemap(cuboRT.texture); ambienteRT?.dispose(); ambienteRT = nuevo; escena.environment = nuevo.texture;
      ultimoHorneo = [u.uSol.value.clone(), u.uNoche.value, u.uCobertura.value]; return nuevo.texture;
    },
    /** El sol: dirección (hacia el sol), color, intensidad relativa (1 = mediodía) y noche (0–1). */
    sol(direccion, color, intensidad = 1, noche = 0) { u.uSol.value.copy(direccion).normalize(); if (color) u.uSolC.value.copy(color); u.uSolI.value = intensidad; u.uNoche.value = noche; u.uLuna.value.set(-u.uSol.value.x, Math.max(0.35, -u.uSol.value.y), -u.uSol.value.z).normalize(); return cielo; },
    /** cobertura 0 (despejado) … 1 (encapotado); densidad; viento en m/s (x, z). */
    nubes({ cobertura, densidad, viento } = {}) { if (cobertura != null) u.uCobertura.value = Math.max(0, Math.min(1, cobertura)); if (densidad != null) u.uDensidadN.value = densidad; if (viento) u.uViento.value.set(viento[0], viento[1]); return cielo; },
    /** Borde de tinta en las nubes (0–1): para los juegos dibujados (Turno Cero). */
    tinta(fuerza, color) { u.uBordeN.value = fuerza; if (color) u.uTintaN.value.set(color); return cielo; },
    cambiarCalidad(c) { cielo.calidad = c; u.uPasos.value = c === 'alta' ? 14 : c === 'media' ? 8 : 0; return c; },
    actualizar(camara, dt = 1 / 60) {
      u.uT.value += dt;
      if (luz) { luz.sol.getWorldPosition(sd); luz.sol.target.getWorldPosition(td); sd.sub(td).normalize(); cielo.sol(sd, luz.sol.color, Math.min(1.4, luz.sol.intensity / 2.4) + 0.08, luz.noche || 0); }
      if (camara) { malla.position.copy(camara.position); malla.scale.setScalar(Math.max(50, (camara.far || 2000) * 0.85)); u.uAltoCam.value = Math.max(0, camara.position.y); }
      /* re-hornea el HDRI si el sol se movió más de ~3° o cambió la noche o las nubes */
      if (renderer && (!ultimoHorneo || ultimoHorneo[0].dot(u.uSol.value) < 0.9986 || Math.abs(ultimoHorneo[1] - u.uNoche.value) > 0.05 || Math.abs(ultimoHorneo[2] - u.uCobertura.value) > 0.05)) cielo.hdri();
    },
    cerrar() { escena.remove(malla); malla.geometry.dispose(); malla.material.dispose(); cuboRT.dispose(); ambienteRT?.dispose(); pmrem?.dispose(); if (escena.environment === ambienteRT?.texture) escena.environment = null; if (luz?.cielo) luz.cielo.visible = true; },
  };
  return cielo;
}
