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
