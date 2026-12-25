import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,join} from 'node:path';
import {createRequire} from 'node:module';
/* 25-dic: sin la escena de Orbe (la arma motor-v6-trafico-orbe.yml desde Run-City) se salta con aviso, no falla. SIN_ESCENA_ORBE */
if(!process.argv[2]){console.log('⏭ trafico-navegador.mjs: saltada, necesita la escena de Orbe (node motor-v6/tests/trafico-navegador.mjs DIR_ESCENA …; la CI motor-v6-trafico-orbe.yml la arma desde Run-City)');process.exit(0);}
const {chromium}=createRequire(import.meta.url)('playwright');
const dir=resolve(process.argv[2]),root=new URL('../../',import.meta.url);
const idx=JSON.parse(await readFile(join(dir,'indice.json'),'utf8')),ss=await Promise.all(idx.sectores.map(async c=>JSON.parse(await readFile(join(dir,c.url),'utf8'))));
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;
 if(p==='/'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="icon" href="data:,"><style>body{margin:0}output{position:fixed;left:10px;top:10px;background:white;padding:8px;font:16px system-ui}</style><canvas></canvas><output></output><script type="module" src="/motor-v6/tests/trafico-banco.js"></script>');}
 if(p==='/topologia.json'){res.setHeader('Content-Type','application/json');return res.end(JSON.stringify(ss.map(s=>({nodos:s.nodos,tramos:s.tramos}))));}
 if(/^\/(motor-v6\/(src|tests)|js\/vendor)\/[a-zA-Z0-9_./-]+\.js$/.test(p)&&!p.includes('..')){res.setHeader('Content-Type','text/javascript');return res.end(await readFile(new URL(p.slice(1),root)));}
 res.writeHead(404);res.end();
 }catch(e){res.writeHead(500);res.end(String(e));}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let browser;
try{
 browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
 const page=await browser.newPage({viewport:{width:412,height:860},isMobile:true,hasTouch:true});const errores=[];page.on('pageerror',e=>errores.push(String(e)));
 await page.goto('http://127.0.0.1:'+server.address().port);
 // el suelo, el jugador, la línea de la vía y el lote de carros (un carro de verdad en una sola malla)
 await page.waitForFunction(()=>window.bancoTrafico?.estado().drawCalls>=4,undefined,{timeout:20000});
 const estado=()=>page.evaluate(()=>window.bancoTrafico.estado());
 const ini=await estado();assert.deepEqual(ini.instancias,[1]);assert.ok(ini.triangulos>500);
 // Leer estado y velocidad en el mismo paso: entre dos evaluaciones CDP puede ocurrir otro paso de 60 Hz.
 const hEspera=await page.waitForFunction(()=>{const e=window.bancoTrafico.estado();return e.trafico.actores[0].estado==='obstaculo'?e:null;},undefined,{timeout:20000});
 const espera=await hEspera.jsonValue();await hEspera.dispose();assert.equal(espera.trafico.actores[0].velocidad,0);assert.equal(espera.trafico.cruces,0);
 // Además de comprobar el frenado exacto, observar 60 pasos reales sin permitir invasión del jugador: la holgura se mide contra
 // la cápsula del carro (su eje largo engordado en medio ancho), la misma forma con la que choca (fisica/choques-trafico.js).
 const vigilancia=await page.evaluate(inicio=>new Promise(ok=>{const holgura=(a,j)=>{const m=Math.max(0,(a.largo_m-a.ancho_m)/2),sx=Math.sin(a.rumbo)*m,sz=Math.cos(a.rumbo)*m,ax=a.x-sx,az=a.z-sz,vx=2*sx,vz=2*sz,l=vx*vx+vz*vz,u=l?Math.max(0,Math.min(1,((j.x-ax)*vx+(j.z-az)*vz)/l)):0;return Math.hypot(j.x-ax-u*vx,j.z-az-u*vz)-a.ancho_m/2-j.radio;};let minimo=Infinity,maximo=0;const f=()=>{const e=window.bancoTrafico.estado(),a=e.trafico.actores[0],j=e.jugador;minimo=Math.min(minimo,holgura(a,j));maximo=Math.max(maximo,a.s-inicio.trafico.actores[0].s);if(e.pasos>=inicio.pasos+60)ok({minimo,maximo,cruces:e.trafico.cruces});else requestAnimationFrame(f);};requestAnimationFrame(f);}),espera);
 assert.ok(vigilancia.minimo>=-1e-7,'el tráfico invade el disco del jugador: '+JSON.stringify(vigilancia));assert.ok(vigilancia.maximo<.15,'el carro sigue avanzando contra un obstáculo');assert.equal(vigilancia.cruces,0);
 // El jugador bloquea la vía. Apartarlo lateralmente usando entrada real.
 const eje=espera.eje,signo=espera.jugador[eje]>=espera.trafico.actores[0][eje]?1:-1;
 const tecla=eje==='z'?(signo===1?'ArrowDown':'ArrowUp'):(signo===1?'ArrowRight':'ArrowLeft');
 console.log('Maniobra de salida',JSON.stringify({eje,signo,jugador:espera.jugador,coche:espera.trafico.actores[0]}));
 await page.keyboard.down(tecla);
 try{await page.waitForFunction(({eje,valor,signo})=>signo*(window.bancoTrafico.estado().jugador[eje]-valor)>8,{eje,valor:espera.jugador[eje],signo},{timeout:30000});}
 catch(e){console.error('Diagnóstico',JSON.stringify(await estado()),errores);throw e;}finally{await page.keyboard.up(tecla);}
 await page.waitForFunction(s=>window.bancoTrafico.estado().trafico.actores[0].s>s+3,espera.trafico.actores[0].s,{timeout:30000});
 await page.keyboard.press('KeyP');await page.waitForFunction(()=>window.bancoTrafico.estado().pausa===true);const pausa=await estado();await page.evaluate(()=>new Promise(r=>{let n=0;const f=()=>++n>15?r():requestAnimationFrame(f);requestAnimationFrame(f);}));
 const congelado=await estado();assert.equal(congelado.pasos,pausa.pasos);assert.equal(congelado.trafico.actores[0].s,pausa.trafico.actores[0].s);
 await page.keyboard.press('KeyP');await page.keyboard.press('KeyG');
 await page.waitForFunction(()=>window.bancoTrafico.estado().trafico.cruces===1,undefined,{timeout:45000});
 const fin=await estado();assert.equal(fin.verde,true);assert.deepEqual(errores,[]);
 if(process.env.MC_CAPTURAS){await mkdir(process.env.MC_CAPTURAS,{recursive:true});await page.screenshot({path:join(process.env.MC_CAPTURAS,'trafico-orbe.png')});}
 await page.evaluate(()=>window.bancoTrafico.cerrar());
 console.log('OK: WebGL Orbe, coche instanciado, jugador bloquea vía, teclado libera, pausa, verde y cruce',JSON.stringify({inicio:ini.trafico.actores[0].s,espera:espera.trafico.actores[0].s,cruces:fin.trafico.cruces,drawCalls:fin.drawCalls,instancias:fin.instancias}));
}finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
