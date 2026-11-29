import assert from 'node:assert/strict';
import {createServer} from 'node:http';import {readFile,mkdir} from 'node:fs/promises';import {createRequire} from 'node:module';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright'),raiz=new URL('../../',import.meta.url);
const permitidos=new Set(['/motor-v6/tests/materiales-cine-escena.js','/motor-v6/src/render/materiales-cine.js','/motor-v6/src/render/three.js','/js/vendor/three-0.170.0.module.min.js']);
const server=createServer(async(req,res)=>{try{const p=new URL(req.url,'http://localhost').pathname;if(p==='/'){res.setHeader('Content-Type','text/html');res.end('<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#263a45}</style><script type="module" src="/motor-v6/tests/materiales-cine-escena.js"></script>');return;}if(p==='/favicon.ico'){res.writeHead(204);res.end();return;}if(!permitidos.has(p)){res.writeHead(404);res.end();return;}res.setHeader('Content-Type','text/javascript');res.end(await readFile(new URL(p.slice(1),raiz)));}catch(e){res.writeHead(500);res.end(String(e));}});
await new Promise(ok=>server.listen(0,'127.0.0.1',ok));let browser;
try{
 browser=await chromium.launch({headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader'],...(process.env.MC_CHROMIUM?{executablePath:process.env.MC_CHROMIUM}:{})});
 const p=await browser.newPage({viewport:{width:800,height:500}}),errores=[];
 p.on('pageerror',e=>errores.push(String(e)));p.on('console',m=>{if(m.type()==='error')errores.push(m.text());});
 await p.goto('http://127.0.0.1:'+server.address().port);await p.waitForFunction(()=>!!window.detalleCine);
 const dir=process.argv[2]||'capturas-materiales';await mkdir(dir,{recursive:true});
 const base=await p.evaluate(()=>window.detalleCine.activar(false));const a=await p.screenshot({path:path.join(dir,'01-base.png')});
 const detalle=await p.evaluate(()=>window.detalleCine.activar(true));const b=await p.screenshot({path:path.join(dir,'02-detalle.png')});
 assert.equal(base.draws,8);assert.equal(detalle.draws,base.draws);assert.equal(detalle.triangles,base.triangles);assert.equal(detalle.texturas.texturas,8);assert.notDeepEqual(a,b);assert.deepEqual(errores,[]);
 await p.evaluate(()=>window.detalleCine.cerrar());console.log('MATERIALES-WEBGL '+JSON.stringify({base,detalle,errores}));
}finally{if(browser)await browser.close();await new Promise(ok=>server.close(ok));}
