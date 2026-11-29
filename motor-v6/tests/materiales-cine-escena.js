import * as THREE from '../src/render/three.js';
import {BancoMateriales,MATERIALES,aplicarDetalle} from '../src/render/materiales-cine.js';
const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(800,500);document.body.append(r.domElement);
r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;
const s=new THREE.Scene();s.background=new THREE.Color('#263a45');
const c=new THREE.PerspectiveCamera(35,1.6,.1,100);c.position.set(0,8,15);c.lookAt(0,0,0);
s.add(new THREE.HemisphereLight('#fff5dd','#626a7b',2));
const sun=new THREE.DirectionalLight('#fff1d8',3);sun.position.set(-4,8,6);s.add(sun);
const bank=new BancoMateriales({tam:128}),geo=new THREE.BoxGeometry(2.5,.35,2.5);
const mats=[],adaptadores=[];
const colores=['#62636a','#b9ab98','#ba866d','#e7ded0','#bc9a74','#c58c6d','#e8ca91','#7f9c63'];
MATERIALES.forEach((tipo,i)=>{
 const m=new THREE.MeshStandardMaterial({color:colores[i],roughness:.8});
 mats.push(m);adaptadores.push(aplicarDetalle(m,bank.obtener(tipo),{metros:1.2,intensidad:.75}));
 const o=new THREE.Mesh(geo,m);o.position.set((i%4-1.5)*3,(i<4?.2:0),(i<4?-1.6:1.6));s.add(o);
});
function dibujar(){r.render(s,c);return {draws:r.info.render.calls,triangles:r.info.render.triangles,texturas:bank.estado()};}
window.detalleCine={dibujar,activar(si){for(const a of adaptadores)a.ajustar({intensidad:si?.75:0});return dibujar();},cerrar(){for(const a of adaptadores)a.quitar();for(const m of mats)m.dispose();geo.dispose();bank.cerrar();r.dispose();}};
dibujar();
