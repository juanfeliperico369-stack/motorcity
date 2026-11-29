/* Motor City 6 · superficies procedurales periódicas, sin imágenes externas.
   Datos lineales RGB + rugosidad A; no modifica alturas ni física. */
import * as THREE from './three.js';
export const MATERIALES=Object.freeze(['asfalto','adoquin','ladrillo','panete','madera','teja','arena','pasto']);
const clamp=v=>Math.max(0,Math.min(1,v)),mix=(a,b,t)=>a+(b-a)*t;
const suave=t=>t*t*(3-2*t);
function hash(x,y,s){let h=Math.imul(x+1,0x9e3779b1)^Math.imul(y+1,0x85ebca6b)^s;h=Math.imul(h^(h>>>16),0x7feb352d);h=Math.imul(h^(h>>>15),0x846ca68b);return ((h^(h>>>16))>>>0)/4294967295;}
function ruido(u,v,k,s){
 const x=u*k,y=v*k,i=Math.floor(x),j=Math.floor(y),a=suave(x-i),b=suave(y-j),m=n=>((n%k)+k)%k;
 return mix(mix(hash(m(i),m(j),s),hash(m(i+1),m(j),s),a),mix(hash(m(i),m(j+1),s),hash(m(i+1),m(j+1),s),a),b);
}
const frac=x=>x-Math.floor(x);
export function muestraMaterial(tipo,u,v,semilla=1){
 if(!MATERIALES.includes(tipo)||![u,v,semilla].every(Number.isFinite))throw RangeError('Material inválido');
 u=frac(u);v=frac(v);
 const n=ruido(u,v,8,semilla),f=ruido(u,v,64,semilla+3),m=ruido(u,v,4,semilla+5);
 let l=.8,r=.8,t=[1,1,1];
 const junta=(x,y)=>Math.min(frac(x),1-frac(x),frac(y),1-frac(y));
 switch(tipo){
 case 'asfalto':l=.69+.15*n+.13*f;r=.86+.1*f;break;
 case 'adoquin':{const fila=Math.floor(v*8),j=junta(u*6+(fila%2)*.5,v*8);l=mix(.53,.88,suave(clamp(j/.075)))+.09*n+.04*f;r=.78+.13*f;break;}
 case 'ladrillo':{const fila=Math.floor(v*8),j=junta(u*4+(fila%2)*.5,v*8);const piedra=suave(clamp(j/.045));l=mix(.72,.88,piedra)+.08*n+.04*f;r=.83+.09*f;t=[1,mix(.94,.77,piedra),mix(.88,.66,piedra)];break;}
 case 'panete':l=.9+.06*n+.03*f;r=.8+.15*f;break;
 case 'madera':{const veta=Math.sin(2*Math.PI*(u*12+ruido(u,v,4,semilla)*.7));l=.8+.09*veta+.08*n+.025*f;r=.66+.18*n;t=[1,.91,.8];break;}
 case 'teja':{const onda=Math.sin(2*Math.PI*(u*8));l=.75+.14*onda+.06*f;r=.74+.17*n;t=[1,.86,.75];break;}
 case 'arena':l=.88+.08*m+.06*f;r=.88+.1*f;t=[1,.98,.9];break;
 case 'pasto':l=.72+.18*m+.1*f;r=.9;t=[.91,1,.87];break;
 }
 return [clamp(l*t[0]),clamp(l*t[1]),clamp(l*t[2]),clamp(r)];
}
export function crearDetalleMaterial(tipo,{tam=128,semilla=1}={}){
 if(![32,64,128,256].includes(tam)||!Number.isInteger(semilla))throw RangeError('Tamaño/semilla inválidos');
 const datos=new Uint8Array(tam*tam*4);
 for(let y=0;y<tam;y++)for(let x=0;x<tam;x++){
  const p=muestraMaterial(tipo,(x+.5)/tam,(y+.5)/tam,semilla),i=(y*tam+x)*4;
  for(let k=0;k<4;k++)datos[i+k]=Math.round(255*p[k]);
 }
 const textura=new THREE.DataTexture(datos,tam,tam,THREE.RGBAFormat,THREE.UnsignedByteType);
 textura.wrapS=textura.wrapT=THREE.RepeatWrapping;
 textura.colorSpace=THREE.NoColorSpace;textura.generateMipmaps=true;textura.minFilter=THREE.LinearMipmapLinearFilter;textura.magFilter=THREE.LinearFilter;textura.needsUpdate=true;
 return textura;
}
/** Caché acotada por capacidad: propiedad del consumidor hasta cerrar, sin expulsar mapas activos. */
export class BancoMateriales{
 constructor({tam=128,semilla=1,max=8}={}){
  if(![32,64,128,256].includes(tam)||!Number.isInteger(semilla)||!Number.isInteger(max)||max<1||max>8)throw RangeError('Banco inválido');
  Object.assign(this,{tam,semilla,max});this.mapas=new Map();this.cerrado=false;
 }
 obtener(tipo){if(this.cerrado)throw Error('Banco cerrado');if(this.mapas.has(tipo))return this.mapas.get(tipo);if(this.mapas.size>=this.max)throw Error('Capacidad de materiales');const t=crearDetalleMaterial(tipo,this);this.mapas.set(tipo,t);return t;}
 estado(){return {texturas:this.mapas.size,bytesCPU:this.mapas.size*this.tam*this.tam*4,bytesGPUEstimados:Math.ceil(this.mapas.size*this.tam*this.tam*4*4/3)};}
 cerrar(){for(const t of this.mapas.values())t.dispose();this.mapas.clear();this.cerrado=true;}
}
