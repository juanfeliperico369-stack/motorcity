/* Motor City 6.6.0 · el render completo en un navegador de verdad: compilan todos los sombreadores nuevos (posproceso,
   cielo atmosférico con nubes, reflejo planar, borde, subsuperficie, cáusticas, partículas, PBR) y cada técnica cambia
   la imagen como debe (encendida contra apagada, con la misma escena). node motor-v6/tests/render-pro-navegador.mjs */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('../../', import.meta.url);
const pagina = `<!doctype html><canvas width="320" height="320"></canvas><script type="module">
import * as THREE from '/motor-v6/src/render/three.js';
import { crearIluminacion } from '/motor-v6/src/render/iluminacion.js';
import { crearPosproceso } from '/motor-v6/src/render/posproceso.js';
import { crearCieloAtmosfera } from '/motor-v6/src/render/cielo-atmosfera.js';
import { aplicarPBR } from '/motor-v6/src/render/pbr.js';
import { bordeFresnel, subsuperficie, causticas, resplandor, sincronizarPro, sombrasSuaves } from '/motor-v6/src/render/materiales-pro.js';
import { crearReflejoPlanar } from '/motor-v6/src/render/reflejo-planar.js';
import { crearParticulas } from '/motor-v6/src/render/particulas.js';
import { roca, arbol } from '/motor-v6/src/render/geometria-procedural.js';
const errores = []; const ce = console.error; console.error = (...a) => { errores.push(a.join(' ').slice(0, 400)); ce(...a); };
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), preserveDrawingBuffer: true });
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(55, 1, 0.3, 3000);
const luz = crearIluminacion({ renderer, escena }); escena.fog = null;
const cielo = crearCieloAtmosfera({ renderer, escena, luz, calidad: 'alta' });
const post = crearPosproceso(renderer, { calidad: 'alta', preset: 'neutro' });
sombrasSuaves(renderer, luz, 'vsm');
const piso = new THREE.Mesh(new THREE.PlaneGeometry(200, 200).rotateX(-Math.PI / 2), causticas(aplicarPBR(new THREE.MeshStandardMaterial({ color: 0xc8c0b0 }), 'concreto', { tam: 64, repetir: [40, 40] }), { nivel: 0.6 }));
piso.receiveShadow = true; escena.add(piso);
const caja = new THREE.Mesh(new THREE.BoxGeometry(6, 6, 6), aplicarPBR(new THREE.MeshStandardMaterial({ color: 0xb06040 }), 'ladrillo', { tam: 64, repetir: [2, 2] })); caja.position.set(-6, 3, -8); caja.castShadow = true; escena.add(caja);
const carro = new THREE.Mesh(new THREE.SphereGeometry(1.6, 32, 16), bordeFresnel(new THREE.MeshStandardMaterial({ color: 0x902020, roughness: 0.25, metalness: 0.4 }), { fuerza: 1 })); carro.position.set(3, 1.6, -4); carro.castShadow = true; escena.add(carro);
const hojas = new THREE.Mesh(arbol({ semilla: 3, especie: 'ceiba', altura: 7 }), subsuperficie(new THREE.MeshStandardMaterial({ vertexColors: true }))); hojas.position.set(8, 0, -14); hojas.castShadow = true; escena.add(hojas);
const piedra = new THREE.Mesh(roca({ semilla: 2, radio: 1.5 }), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 })); piedra.position.set(-2, 0.6, -2); escena.add(piedra);
const aviso = new THREE.Mesh(new THREE.BoxGeometry(2, 0.6, 0.1), resplandor(new THREE.MeshStandardMaterial({ color: 0x220800 }), { color: 0xff7a30, intensidad: 8 })); aviso.position.set(0, 4, -10); escena.add(aviso);
const agua = new THREE.Mesh(new THREE.PlaneGeometry(14, 8).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0x0c1a22, roughness: 0.05, metalness: 0 })); agua.position.set(0, 0.6, 2); escena.add(agua);
const espejo = crearReflejoPlanar(renderer, { punto: [0, 0.6, 0], resolucion: 0.5 }).ocultar(agua); espejo.aplicar(agua.material, { fuerza: 1, ondas: 0.01 });
const chispas = crearParticulas({ max: 512, mezcla: 'suma' }); escena.add(chispas.puntos);
const W = 320, px = new Uint8Array(W * W * 4);
const leer = () => { renderer.getContext().readPixels(0, 0, W, W, renderer.getContext().RGBA, renderer.getContext().UNSIGNED_BYTE, px); return px.slice(); };
const zona = (p, x0, y0, x1, y1) => { let r = 0, g = 0, b = 0, n = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const k = (y * W + x) * 4; r += p[k]; g += p[k + 1]; b += p[k + 2]; n++; } return { r: r / n, g: g / n, b: b / n, l: (r + g + b) / n / 3 }; };
const bordes = (p, y0, y1) => { let s = 0; for (let y = y0; y < y1; y++) for (let x = 1; x < W; x++) { const k = (y * W + x) * 4; s += Math.abs(p[k] - p[k - 4]); } return s / ((y1 - y0) * (W - 1)); };
const mira = (x, y, z, tx, ty, tz) => { cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); };
const cuadro = (dt = 1 / 60, usarEspejo = true) => { luz.seguir(0, 0, 0, cam); cielo.actualizar(cam, dt); sincronizarPro(luz, dt); post.desdeLuz(luz); chispas.actualizar(dt, cam, W); if (usarEspejo) espejo.actualizar(escena, cam); post.render(escena, cam, dt); return leer(); };
const A = post.ajustes, R = {};
const t0 = performance.now();
luz.hora(12); mira(0, 3, 14, 0, 2, -10);
/* cielo: azul arriba de mediodía; anaranjado al caer la tarde; HDRI horneado */
A.niebla.densidad = 0; A.bloom.fuerza = 0; A.rayos.fuerza = 0; A.movimiento.fuerza = 0; A.oclusion.fuerza = 0;
cielo.nubes({ cobertura: 0 }); luz.hora(9); { const d = luz.perfil.sol.direccion; mira(0, 3, 0, -d[0] * 100, 70, -d[2] * 100); } let p = cuadro(); R.cieloMediodia = zona(p, 100, 200, 220, 300);
luz.hora(17.85); mira(0, 3, 14, 0, 3.4, -200); p = cuadro(); R.horizonteTarde = zona(p, 100, 150, 220, 175);
R.hdri = !!escena.environment?.isTexture;
/* nubes: encapotado contra despejado */
luz.hora(13); mira(0, 3, 14, 0, 40, -60); p = cuadro(); R.sinNubes = bordes(p, 180, 300); const cielo0 = zona(p, 60, 200, 260, 300);
cielo.nubes({ cobertura: 0.75 }); p = cuadro(); R.conNubes = bordes(p, 180, 300); R.cieloNubes = zona(p, 60, 200, 260, 300); R.cielo0 = cielo0;
cielo.nubes({ cobertura: 0.35 });
/* resplandor: el aviso sangra luz alrededor */
mira(0, 4, 2, 0, 4, -10); A.bloom.fuerza = 0; p = cuadro(); R.halo0 = zona(p, 100, 175, 130, 195).l;
A.bloom.fuerza = 1.2; p = cuadro(); R.halo1 = zona(p, 100, 175, 130, 195).l;
/* rayos de sol: mirando hacia el sol bajo */
luz.hora(16.9); const sd = luz.perfil.sol.direccion; mira(0, 2, 0, sd[0] * 100, 2 + sd[1] * 100, sd[2] * 100); A.bloom.fuerza = 0; A.rayos.fuerza = 0; p = cuadro(); R.rayos0 = zona(p, 0, 0, W, W).l;
A.rayos.fuerza = 1; p = cuadro(); R.rayos1 = zona(p, 0, 0, W, W).l; A.rayos.fuerza = 0;
/* niebla volumétrica: lo lejano se pierde en el aire */
luz.hora(10); mira(0, 2, 20, 0, 2, -100); A.niebla.densidad = 0; p = cuadro(); R.niebla0 = zona(p, 0, 120, W, 170);
A.niebla.densidad = 0.02; A.niebla.ruido = 0.4; p = cuadro(); R.niebla1 = zona(p, 0, 120, W, 170); A.niebla.densidad = 0;
/* oclusión ambiental: el pie de la caja */
mira(-6, 2.5, 4, -6, 1, -8); post.cambiarCalidad('media'); p = cuadro(); R.ao0 = zona(p, 60, 60, 260, 120).l;
post.cambiarCalidad('alta'); A.oclusion.fuerza = 1; p = cuadro(); R.ao1 = zona(p, 60, 60, 260, 120).l; A.oclusion.fuerza = 0;
/* desenfoque de movimiento: la cámara se corre de lado y los bordes se ablandan */
mira(0, 3, 10, -6, 3, -8); cuadro(); post.corte(); cuadro(); A.movimiento.fuerza = 0; cam.position.x += 1.2; cam.updateMatrixWorld(); p = cuadro(); R.mov0 = bordes(p, 100, 220);
cam.position.x -= 1.2; cam.updateMatrixWorld(); cuadro(); A.movimiento.fuerza = 1; cam.position.x += 1.2; cam.updateMatrixWorld(); p = cuadro(); R.mov1 = bordes(p, 100, 220); A.movimiento.fuerza = 0;
/* reflejo planar: el agua copia lo que tiene encima */
mira(0, 2.2, 9, 0, 0.6, 0); p = cuadro(1 / 60, false); espejo.u.uEspOn.value = 0; post.render(escena, cam, 1 / 60); R.agua0 = zona(leer(), 60, 20, 260, 110);
p = cuadro(); R.agua1 = zona(p, 60, 20, 260, 110);
/* borde fresco: el filo del carro a contraluz */
luz.hora(15); carro.material.userData.borde.uRimF.value = 0; mira(3, 1.6, 0, 3, 1.6, -4); p = cuadro(); R.borde0 = zona(p, 20, 20, 300, 300).l;
carro.material.userData.borde.uRimF.value = 2; p = cuadro(); R.borde1 = zona(p, 20, 20, 300, 300).l;
/* etalonaje: la noche es fría, la tarde es cálida */
luz.hora(15); mira(0, 3, 14, 0, 2, -10); post.preset('tarde'); p = cuadro(); R.tarde = zona(p, 0, 0, W, W); post.preset('noche'); p = cuadro(); R.noche = zona(p, 0, 0, W, W); post.preset('neutro');
/* partículas */
mira(0, 2, 6, 0, 2, 0); p = cuadro(); R.chispas0 = zona(p, 130, 130, 190, 190).l; chispas.emitir('chispas', { x: 0, y: 2, z: 0 }, { cantidad: 300, radio: 0.4 }); p = cuadro(0.03); R.chispas1 = zona(p, 130, 130, 190, 190).l;
/* tiempo por cuadro, todo encendido (es un procesador sin tarjeta: solo para comparar entre versiones) */
A.bloom.fuerza = 0.55; A.rayos.fuerza = 0.4; A.niebla.densidad = 0.002; A.oclusion.fuerza = 0.85; A.movimiento.fuerza = 0.6;
const tt = performance.now(); for (let i = 0; i < 5; i++) cuadro(); R.msCuadro = (performance.now() - tt) / 5;
R.msTotal = performance.now() - t0; R.errores = errores; R.programas = renderer.info.programs.length;
window.resultado = R;
</script>`;
const server = createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  try {
    if (p === '/') { res.setHeader('Content-Type', 'text/html'); return res.end(pagina); }
    if (!/^\/(motor-v6\/src|js\/vendor)\/[\w\/.-]+\.js$/.test(p) || p.includes('..')) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', 'text/javascript'); res.end(await readFile(new URL(p.slice(1), raiz)));
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
let browser;
try {
  browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
  const page = await browser.newPage(); const fallos = []; page.on('pageerror', e => fallos.push(String(e)));
  await page.goto('http://127.0.0.1:' + server.address().port);
  await page.waitForFunction(() => window.resultado || window.__fallo, undefined, { timeout: 240000 }).catch(() => {});
  const r = await page.evaluate(() => window.resultado);
  if (process.env.MC_VER) console.log(JSON.stringify(r, null, 1), fallos);
  assert.ok(r, 'la página no terminó: ' + fallos.join(' | '));
  assert.deepEqual(fallos, [], 'errores de página');
  assert.deepEqual(r.errores, [], 'los sombreadores compilan sin errores');
  const pruebas = [
    ['cielo de la mañana azul, de espaldas al sol', r.cieloMediodia.b > r.cieloMediodia.r + 20],
    ['horizonte de la tarde encendido (rojo > azul)', r.horizonteTarde.r > r.horizonteTarde.b + 15],
    ['HDRI horneado en escena.environment', r.hdri],
    ['nubes volumétricas: el cielo encapotado cambia y gana textura', Math.abs(r.cieloNubes.l - r.cielo0.l) > 6 || r.conNubes > r.sinNubes * 1.2],
    ['resplandor emisivo alrededor del aviso', r.halo1 > r.halo0 + 4],
    ['rayos de sol (luz volumétrica)', r.rayos1 > r.rayos0 + 1.5],
    ['niebla volumétrica: lo lejano se aclara', Math.abs(r.niebla1.l - r.niebla0.l) > 10],
    ['oclusión ambiental oscurece el rincón', r.ao1 < r.ao0 - 1],
    ['desenfoque de movimiento ablanda los bordes', r.mov1 < r.mov0 * 0.92],
    ['reflejo planar en el agua', Math.abs(r.agua1.l - r.agua0.l) > 2],
    ['luz de borde en el carro', r.borde1 > r.borde0 + 2],
    ['etalonaje: la tarde cálida, la noche fría', r.tarde.r - r.tarde.b > r.noche.r - r.noche.b + 3],
    ['partículas: las chispas brillan', r.chispas1 > r.chispas0 + 2],
  ];
  let mal = 0; for (const [n, c] of pruebas) if (!c) { mal++; console.error('✗ ' + n); }
  console.log(`${mal ? '✗' : '✓'} ${pruebas.length - mal} de ${pruebas.length} (render completo en el navegador · ${r.programas} programas · ${r.msCuadro.toFixed(0)} ms/cuadro en procesador)`);
  process.exitCode = mal ? 1 : 0;
} finally { await browser?.close(); server.close(); }
