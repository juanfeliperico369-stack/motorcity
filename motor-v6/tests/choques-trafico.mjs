import assert from 'node:assert/strict';
import {crearCarrilesViales,muestraVial as muestraVialDe} from '../src/fisica/trafico.js';
import {RedTrafico} from '../src/fisica/red-trafico.js';
import {choqueRelativo,bloqueaJugador,pasoProtegidoJugador} from '../src/fisica/choques-trafico.js';
const p=(x,z,y=0)=>({x,z,y,radio:.4,alto:1.72});
assert.ok(choqueRelativo(p(-10,0),p(10,0),p(0,-10),p(0,10)));
assert.ok(!choqueRelativo(p(-10,0,10),p(10,0,10),p(0,-10),p(0,10)));
assert.ok(!choqueRelativo(p(-10,3),p(10,3),p(0,0),p(0,0)));
const nodos=[{id:'a',posicion:[0,0],altura_m:0},{id:'b',posicion:[0,160],altura_m:0}];
const v={id:'v',red:'vial',desde:'a',hasta:'b',nivel:0,ancho_m:10,puntos:[[0,0],[0,160]]},c={...v,id:'c',red:'ciclovia',ancho_m:4.5,circulacion:{tipo:'lateral',vial:'v',offset_m:2.75,transicion_m:25}};
const sim=new RedTrafico(crearCarrilesViales([{nodos,tramos:[v,c]}]));
sim.agregar({id:'coche',ruta:['v:1'],s:40});
const jugador=p(3.625,60);let e;
for(let i=0;i<900;i++)e=pasoProtegidoJugador(sim,1/60,jugador);
const a=e.actores[0];assert.equal(a.estado,'obstaculo');assert.equal(a.velocidad,0);assert.ok(a.z<60-2);
assert.equal(bloqueaJugador(e.actores,p(-3,a.z),p(8,a.z)),'coche');
assert.equal(bloqueaJugador(e.actores,p(-3,a.z,10),p(8,a.z,10)),null);
const antes=a.s;for(let i=0;i<120;i++)e=pasoProtegidoJugador(sim,1/60,p(-10,60));assert.ok(e.actores[0].s>antes+3);
console.log('OK: barrido relativo, alturas, bloqueo mutuo jugador/tráfico y reanudación; 1020 pasos');

/* Nunca quedan trabados (29‑nov‑2026). Con el disco circunscrito (2,19 m para un carro de 1,8 × 4 m), el jugador a menos de
   2,64 m del centro de un carro parado no podía moverse ni para alejarse, y el carro le cedía el paso para siempre: así se
   quedaba quieto el piloto de Orbe II junto a una calle de Brisamar. Ahora el carro es una cápsula de su ancho real, y dos
   cuerpos que ya se tocan pueden separarse o deslizarse, pero no acercarse más. */
import {cuerpoVehiculo} from '../src/fisica/choques-trafico.js';
{
  const parado={id:'parado',x:0,y:0,z:0,ancho_m:1.8,largo_m:4,rumbo:0};   // mira al norte (+z)
  const yo=(x,z)=>({x,y:0,z,radio:.45,alto:1.72});
  const k=cuerpoVehiculo(parado);
  assert.ok(Math.abs(k.radio-.9)<1e-9&&Math.abs(k.medio-1.1)<1e-9,'la cápsula del carro: medio ancho de radio y su eje largo');
  assert.equal(bloqueaJugador([parado],yo(2,0),yo(2,.4)),null,'a 2 m del centro (0,65 m de hueco) el jugador sigue derecho junto al carro');
  assert.equal(bloqueaJugador([parado],yo(2,0),yo(2.4,0)),null,'y se puede alejar');
  assert.equal(bloqueaJugador([parado],yo(2,0),yo(1.2,0)),'parado','pero no se mete en el carro');
  assert.equal(bloqueaJugador([parado],yo(0,-6),yo(0,-1)),'parado','ni lo atraviesa de frente');
  /* ya tocándose (por un salto o al cambiar de vehículo): pueden separarse o deslizarse, nunca acercarse más */
  assert.equal(bloqueaJugador([parado],yo(1.2,0),yo(1.6,0)),null,'pegado al carro, se puede separar');
  assert.equal(bloqueaJugador([parado],yo(1.2,0),yo(1.2,.3)),null,'o deslizarse por su costado');
  assert.equal(bloqueaJugador([parado],yo(1.2,0),yo(1,0)),'parado','pero no hundirse en él');
  /* sin movimiento, la pregunta es si se tocan: así se revisa dónde nace un carro */
  assert.ok(choqueRelativo(k,k,yo(1.2,0),yo(1.2,0))&&!choqueRelativo(k,k,yo(2,0),yo(2,0)),'sin movimiento: tocarse es chocar');
  /* sin rumbo, el disco circunscrito de antes (cubre el carro aunque gire) */
  const sinRumbo=cuerpoVehiculo({x:0,y:0,z:0,ancho_m:1.8,largo_m:4});
  assert.ok(sinRumbo.medio===undefined&&Math.abs(sinRumbo.radio-Math.hypot(1.8,4)/2)<1e-9,'sin rumbo, el disco que lo cubre entero');
  /* dos discos que se tocan: se separan, no se acercan */
  assert.ok(!choqueRelativo(p(0,0),p(-.3,0),p(.7,0),p(.7,0))&&choqueRelativo(p(0,0),p(.2,0),p(.7,0),p(.7,0)),'dos discos que se tocan se separan, no se acercan');
}
/* en la red: un carro pasa junto al jugador que espera en el andén, a 2 m de su carril, en vez de quedarse parado; y sigue
   parando si el jugador está en su carril */
{
  const sim2=new RedTrafico(crearCarrilesViales([{nodos,tramos:[v,c]}]));
  sim2.agregar({id:'pasa',ruta:['v:1'],s:40});
  const carril=sim2.red.carriles.get('v:1'),q=muestraVialDe(carril,60);
  const alLado={x:q.x+(q.x>0?2:-2),y:0,z:60,radio:.45,alto:1.72};
  let f;for(let i=0;i<600;i++)f=pasoProtegidoJugador(sim2,1/60,alLado);
  assert.ok(f.actores[0].z>64,`el carro pasa junto al jugador a 2 m (llegó a z = ${f.actores[0].z.toFixed(1)})`);
  const sim3=new RedTrafico(crearCarrilesViales([{nodos,tramos:[v,c]}]));
  sim3.agregar({id:'para',ruta:['v:1'],s:40});
  const enMedio={x:q.x,y:0,z:60,radio:.45,alto:1.72};
  for(let i=0;i<600;i++)f=pasoProtegidoJugador(sim3,1/60,enMedio);
  assert.ok(f.actores[0].z<60-2-.45&&f.actores[0].velocidad===0,'y para si el jugador está en su carril');
}
console.log('OK: los carros son cápsulas de su ancho real y nada queda trabado (se separan y se deslizan, no se acercan)');

/* Ceder antes de la convergencia y seguir cuando el jugador despeja. */
{
  const carril=(id,desde,hasta,z)=>({id,tramo:id,sentido:1,ancho_m:3,offset_m:1.5,x:0,z,dx:0,dz:1,largo:100,y0:0,y1:0,nivel:0,desde,hasta,transicion_m:10});
  const red={nodos:new Map(),carriles:new Map([['entrada',carril('entrada','a','b',0)],['salida',carril('salida','b','c',100)]])};
  const sim4=new RedTrafico(red);
  sim4.agregar({id:'cede',ruta:['entrada','salida'],s:70});
  let estado; for(let i=0;i<1000;i++) estado=pasoProtegidoJugador(sim4,1/60,p(0,100));
  assert.equal(estado.cruces,0);
  assert.equal(estado.reservas.length,0,'no reserva un cruce ocupado');
  assert.ok(estado.actores[0].s<=88,'espera antes de la transición');
  for(let i=0;i<1000;i++) estado=pasoProtegidoJugador(sim4,1/60,p(15,100));
  assert.ok(estado.cruces>0,'el carro continúa cuando se despeja');
  const tardio=new RedTrafico(red);
  tardio.agregar({id:'tardio',ruta:['entrada','salida'],s:87.9});
  for(let i=0;i<600;i++){
    estado=pasoProtegidoJugador(tardio,1/60,p(15,100));
    if(estado.reservas.length)break;
  }
  assert.equal(estado.reservas.length,1,'obtiene la reserva con el cruce libre');
  for(let i=0;i<300;i++) estado=pasoProtegidoJugador(tardio,1/60,p(0,100));
  assert.equal(estado.reservas.length,0,'libera la reserva si el jugador entra');
  assert.equal(estado.cruces,0);
  assert.ok(estado.actores[0].s<90,'el carro espera antes de la transición');
  for(let i=0;i<1000;i++) estado=pasoProtegidoJugador(tardio,1/60,p(15,100));
  assert.ok(estado.cruces>0,'retoma cuando el jugador se aparta');
  const sim5=new RedTrafico(red);
  sim5.agregar({id:'puente',ruta:['entrada','salida'],s:70});
  for(let i=0;i<1000;i++) estado=pasoProtegidoJugador(sim5,1/60,p(0,100,10));
  assert.ok(estado.cruces>0,'el jugador en otro nivel no bloquea el cruce');
}
console.log('OK: ceder el cruce ocupado, reanudar y respetar alturas');

/* Nada queda trabado en la línea de parada (5‑dic). El jugador llega por detrás, en el mismo carril, y sigue empujando contra
   la defensa del carro que espera el verde. Al cambiar el semáforo, el carro entra al cruce (se aleja del jugador) y el jugador
   lo sigue. Antes se revisaba el carro quieto en su línea de parada: el carro cedía el paso para siempre al jugador pegado
   detrás, y el piloto de Orbe II se quedaba quieto en el recorrido largo. */
{
  const carril=(id,desde,hasta,z)=>({id,tramo:id,sentido:1,ancho_m:3,offset_m:1.5,x:0,z,dx:0,dz:1,largo:100,y0:0,y1:0,nivel:0,desde,hasta,transicion_m:10});
  const red={nodos:new Map(),carriles:new Map([['entrada',carril('entrada','a','b',0)],['salida',carril('salida','b','c',100)]])};
  const sim=new RedTrafico(red);sim.agregar({id:'delante',ruta:['entrada','salida'],s:60});
  let e=sim.estado(),t=0,pegado=0,cruzo=null;const j={x:e.actores[0].x,y:0,z:e.actores[0].z-30,radio:.45,alto:1.72};
  for(let i=0;i<60*30;i++){
    const dt=1/60,quiere={...j,z:j.z+8*dt};t+=dt;
    if(bloqueaJugador(e.actores,j,quiere))pegado++;else j.z=quiere.z;   // «avanza»: siempre hacia adelante
    e=pasoProtegidoJugador(sim,dt,j,{verde:()=>t>6});                       // rojo los primeros 6 s
    if(e.cruces&&cruzo===null)cruzo=t;
  }
  assert.ok(pegado>60,'el jugador sí quedó pegado detrás del carro que esperaba el verde');
  assert.ok(cruzo!==null&&cruzo<12,`con el verde, el carro entra al cruce aunque el jugador lo empuje por detrás (cruzó a los ${cruzo} s)`);
  assert.ok(j.z>110,'y el jugador lo sigue por el cruce');
}
console.log('OK: el jugador pegado detrás no traba al carro en la línea de parada');
