import assert from 'node:assert/strict';
import {mezclaAmbiente,muestraAmbiente,SonidoAmbiente} from '../src/sonido/ambiente.js';
import {GuardianSonido} from '../src/sonido/guardian.js';
const dia=mezclaAmbiente({hora:12,plaza:1,palomas:1,gaviotas:1}),noche=mezclaAmbiente({hora:0,plaza:1,palomas:1,gaviotas:1});
assert.equal(dia.grillos,0);assert.ok(noche.grillos>0);assert.equal(noche.palomas,0);assert.equal(noche.gaviotas,0);
assert.ok(mezclaAmbiente({hora:0,llovizna:1}).grillos<noche.grillos);
assert.throws(()=>mezclaAmbiente({hora:24}),/inválido/);
for(const tipo of Object.keys(dia)){const a=muestraAmbiente(tipo),b=muestraAmbiente(tipo);assert.deepEqual(a,b);assert.equal(a[0],0);assert.ok(Math.abs(a.at(-1))===0);assert.ok(a.every(v=>Number.isFinite(v)&&Math.abs(v)<=1));assert.ok(a.some(v=>Math.abs(v)>.001));}
class Param{constructor(){this.value=0;}cancelScheduledValues(){}setValueAtTime(v){this.value=v;}setTargetAtTime(v){this.value=v;}}
class Node{constructor(){this.gain=new Param();}connect(){}disconnect(){}start(){this.iniciado=true;}stop(){this.parado=true;}}
class Context{constructor(){this.state='suspended';this.destination={};this.currentTime=0;this.sources=[];}createGain(){return new Node();}createBuffer(c,n){const a=new Float32Array(n);return {getChannelData:()=>a};}createBufferSource(){const s=new Node();this.sources.push(s);return s;}async resume(){this.state='running';}async suspend(){this.state='suspended';}async close(){this.state='closed';}}
const g=new GuardianSonido({ventana:{},documento:{},Contexto:Context});
const a=new SonidoAmbiente({guardian:g});a.actualizar();assert.equal(a.ctx,null);
assert.equal(await a.activar(),true);assert.equal(a.ctx.sources.length,5);
a.actualizar({llovizna:1});assert.ok(a.capas.llovizna.gain.gain.value>0);
a.pausar();assert.equal(a.salida.gain.value,0);a.pausar(false);
g.callar();assert.equal(a.ctx.state,'suspended');a.actualizar({hora:0});g.volver();assert.equal(a.ctx.state,'running');
assert.equal(await a.activar(),true);assert.equal(a.ctx.sources.length,5);
a.desactivar();assert.equal(a.salida.gain.value,0);
await a.cerrar();assert.equal(g.contextos.size,0);assert.ok(a.ctx.sources.every(s=>s.parado));assert.equal(a.ctx.state,'closed');
await assert.rejects(()=>a.activar(),/cerrado/);
console.log('✓ E-P10 ambiente: cinco capas, generación determinista, gesto, pausa, guardián, cierre');
