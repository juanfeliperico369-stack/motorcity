/* Motor City 6.4.0 · los acabados en el navegador: compilan los sombreadores del cielo y de las fachadas, y la luz de la
   hora cambia lo que se ve (de día el vidrio refleja el cielo; de noche se encienden ventanas y el cielo se oscurece).
   node motor-v6/tests/acabados-navegador.mjs */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = new URL('../../', import.meta.url);
const pagina = `<!doctype html><canvas width="320" height="320"></canvas><script type="module">
import * as THREE from '/motor-v6/src/render/three.js';
import { crearIluminacion } from '/motor-v6/src/render/iluminacion.js';
import { aplicarFachadas } from '/motor-v6/src/render/fachadas.js';
const errores = []; const ce = console.error; console.error = (...a) => { errores.push(a.join(' ')); ce(...a); };
const renderer = new THREE.WebGLRenderer({ canvas: document.querySelector('canvas'), preserveDrawingBuffer: true });
const escena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, 1, 0.5, 2000);
const luz = crearIluminacion({ renderer, escena });
const g = new THREE.PlaneGeometry(20, 24, 1, 1); g.translate(0, 12, 0);
const p = g.attributes.position, n = p.count, fa = new Float32Array(n * 4), pa = new Float32Array(n * 2);
for (let i = 0; i < n; i++) { fa.set([0, 24, 0, 0.3], i * 4); pa.set([p.getX(i) + 10, 20], i * 2); }
g.setAttribute('aFachada', new THREE.BufferAttribute(fa, 4)); g.setAttribute('aPared', new THREE.BufferAttribute(pa, 2));
const muro = new THREE.Mesh(g, aplicarFachadas(new THREE.MeshStandardMaterial({ color: 0xd8c8b0, roughness: 0.85 }))); escena.add(muro);
luz.hora(14); const d = luz.perfil.sol.direccion, rumbo = Math.atan2(d[0], d[2]);   /* el muro mira hacia el sol de la tarde */
muro.rotation.y = rumbo; cam.position.set(Math.sin(rumbo) * 30, 12, Math.cos(rumbo) * 30); cam.lookAt(0, 12, 0);
const medir = () => { const gl = renderer.getContext(), px = new Uint8Array(320 * 320 * 4); gl.readPixels(0, 0, 320, 320, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let muro = 0, calidos = 0, m = 0; for (let y = 40; y < 280; y++) for (let x = 60; x < 260; x++) { const k = (y * 320 + x) * 4, r = px[k], gg = px[k + 1], b = px[k + 2]; muro += r + gg + b; m++; if (r > 140 && r > b + 25) calidos++; }
  return { muro: muro / m / 3, calidos }; };
const foto = h => { luz.hora(h); luz.seguir(0, 0, 0, cam); renderer.render(escena, cam); return { ...medir(), noche: luz.noche, exposicion: renderer.toneMappingExposure }; };
window.resultado = { dia: foto(14), noche: foto(21), tarde: foto(17.7), errores, programas: renderer.info.programs.length };
</script>`;
const server = createServer(async (req, res) => {
  const p = new URL(req.url, 'http://x').pathname;
  try {
    if (p === '/') { res.setHeader('Content-Type', 'text/html'); return res.end(pagina); }
    if (!/^\/(motor-v6\/src|js\/vendor)\/[\w\/.-]+\.js$/.test(p) || p.includes('..')) { res.writeHead(404); return res.end(); }
    res.setHeader('Content-Type', 'text/javascript'); res.end(await readFile(new URL(p.slice(1), raiz)));
  } catch (e) { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
let browser;
try {
  browser = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
  const page = await browser.newPage(); const fallos = []; page.on('pageerror', e => fallos.push(String(e)));
  await page.goto('http://127.0.0.1:' + server.address().port);
  await page.waitForFunction(() => window.resultado, undefined, { timeout: 30000 });
  const r = await page.evaluate(() => window.resultado);
  assert.deepEqual(fallos, []); assert.deepEqual(r.errores, [], 'los sombreadores compilan sin errores');
  assert.ok(r.dia.noche === 0 && r.noche.noche === 1, 'noche 0 de día y 1 de noche');
  assert.ok(r.dia.muro > r.noche.muro + 30, 'de noche el muro está más oscuro');
  assert.ok(r.noche.calidos > 800 && r.noche.calidos < 48000 * 0.4, 'de noche se encienden ventanas cálidas');
  assert.ok(r.tarde.muro > 20, 'al atardecer todavía hay luz');
  console.log('✓ acabados: cielo y fachadas compilan; día ' + r.dia.muro.toFixed(0) + ', atardecer ' + r.tarde.muro.toFixed(0) + ', noche ' + r.noche.muro.toFixed(0) + ' con ' + r.noche.calidos + ' píxeles de ventanas encendidas');
} finally { await browser?.close(); server.close(); }
