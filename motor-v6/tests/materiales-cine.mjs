import assert from 'node:assert/strict';
import {MATERIALES,muestraMaterial,crearDetalleMaterial,BancoMateriales} from '../src/render/materiales-cine.js';
for(const tipo of MATERIALES){
 const a=crearDetalleMaterial(tipo,{tam:64,semilla:9}),b=crearDetalleMaterial(tipo,{tam:64,semilla:9});
 assert.deepEqual(a.image.data,b.image.data);assert.equal(a.image.data.length,64*64*4);
 assert.ok(new Set(a.image.data).size>5);
 for(const [u,v] of [[0,0],[.125,.75],[-.25,.25]]){assert.deepEqual(muestraMaterial(tipo,u,v,9),muestraMaterial(tipo,u+1,v-1,9));}
 a.dispose();b.dispose();
}
const bank=new BancoMateriales({tam:64,max:2});const tex=bank.obtener('asfalto');assert.equal(bank.obtener('asfalto'),tex);bank.obtener('ladrillo');assert.equal(bank.estado().bytesCPU,32768);assert.throws(()=>bank.obtener('pasto'),/Capacidad/);bank.cerrar();assert.throws(()=>bank.obtener('asfalto'),/cerrado/);
assert.throws(()=>crearDetalleMaterial('invalido'));assert.throws(()=>crearDetalleMaterial('pasto',{tam:12}));
console.log('MATERIALES-CINE: 8 superficies deterministas y periódicas, caché acotada, liberación de recursos');

import * as THREE from '../src/render/three.js';
import {aplicarDetalle} from '../src/render/materiales-cine.js';
const tex2=crearDetalleMaterial('ladrillo',{tam:32});
const mat=new THREE.MeshStandardMaterial(),prev=mat.onBeforeCompile;
const adapt=aplicarDetalle(mat,tex2);
const sh={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <color_fragment>\n#include <roughnessmap_fragment>'};
mat.onBeforeCompile(sh);assert.ok(sh.vertexShader.includes('instanceMatrix'));assert.ok(sh.fragmentShader.includes('dm.a'));assert.equal(sh.uniforms.uDetalleCine.value,tex2);
adapt.ajustar({intensidad:0});assert.equal(sh.uniforms.uFuerzaCine.value,0);adapt.quitar();assert.equal(mat.onBeforeCompile,prev);mat.dispose();tex2.dispose();
console.log('MATERIALES-CINE: adaptador reversible de color y rugosidad aprobado');
