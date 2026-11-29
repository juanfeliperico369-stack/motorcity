import assert from 'node:assert/strict';
import * as THREE from '../src/render/three.js';
import {MarcoTerritorial} from '../src/mundo/marco-territorial.js';
import {aplicarPose} from '../src/camara/three.js';
import {Camara} from '../src/camara/camara.js';
const escena=new THREE.Scene(),cam=new THREE.PerspectiveCamera(50,1,.3,2000);
const m=new MarcoTerritorial({norteCorrecto:true}),g=m.raiz(THREE,escena);
const norte=new THREE.Object3D(),este=new THREE.Object3D();norte.position.set(0,0,50);este.position.set(50,0,0);g.add(norte,este);escena.updateMatrixWorld(true);
const pose={ojo:{x:0,y:100,z:0},blanco:{x:0,y:0,z:0},arriba:{x:0,y:0,z:1},fov:Math.PI/3};
aplicarPose(cam,pose,{marco:m});cam.updateMatrixWorld(true);
const n=norte.getWorldPosition(new THREE.Vector3()).project(cam),e=este.getWorldPosition(new THREE.Vector3()).project(cam);
assert.ok(n.y>0&&Math.abs(n.x)<1e-8,'norte arriba');assert.ok(e.x>0&&Math.abs(e.y)<1e-8,'este derecha');
assert.deepEqual(m.punto(m.punto({x:23,y:7,z:81})),{x:23,y:7,z:81});
const modelo=new THREE.Object3D();escena.add(modelo);
for(const rumbo of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
 m.colocarModelo(modelo,{x:5,y:2,z:9},rumbo);escena.updateMatrixWorld(true);
 const v=new THREE.Vector3(0,0,1).applyQuaternion(modelo.quaternion);
 assert.ok(Math.abs(v.x-Math.sin(rumbo))<1e-8&&Math.abs(v.z+Math.cos(rumbo))<1e-8);
 assert.ok(modelo.matrixWorld.determinant()>0);
 const c=new Camara({norteCorrecto:true});c.colocar({x:0,y:0,z:0,rumbo});const base=c.base();assert.ok(Math.abs(base.derecha.x-Math.cos(rumbo))<1e-8&&Math.abs(base.derecha.z+Math.sin(rumbo))<1e-8);
}
const legado=new Camara();legado.colocar({x:0,y:0,z:0,rumbo:0});assert.equal(legado.base().derecha.x,-1);
console.log('A-P8: norte arriba, este derecha, ida/vuelta, modelos no reflejados, controles y compatibilidad aprobados.');
