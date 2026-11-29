/* Banco sintético A-P8: gestos reales en el modo norte correcto, no Orbe ni Android físico. */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = resolve(fileURLToPath(new URL('../../', import.meta.url)));
const tipos = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json' };
const servidor = createServer(async (q, r) => {
  try {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
    const f = resolve(raiz, '.' + p); if (!f.startsWith(raiz + sep)) { r.writeHead(403); return r.end(); }
    r.writeHead(200, { 'Content-Type': tipos[extname(f)] || 'application/octet-stream' }); r.end(await readFile(f));
  } catch { r.writeHead(404); r.end(); }
});
await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${servidor.address().port}`;
let navegador;
try {
  navegador = await chromium.launch({ headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(process.env.MC_CHROMIUM ? { executablePath: process.env.MC_CHROMIUM } : {}) });
  for (const caso of [{ nombre: 'arriba', fin: [110, 640], eje: 'z' }, { nombre: 'derecha', fin: [170, 700], eje: 'x' }]) {
    const ctx = await navegador.newContext({ viewport: { width: 412, height: 860 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
    const page = await ctx.newPage(), errores = [], externos = [];
    page.on('pageerror', e => errores.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errores.push(m.text()); });
    page.on('request', q => { if (!q.url().startsWith(base) && !q.url().startsWith('data:')) externos.push(q.url()); });
    const cdp = await ctx.newCDPSession(page);
    const toque = (type, puntos) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: puntos.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 4, radiusY: 4, force: 1 })) });
    await page.goto(base + '/motor-v6/banco/?norte=correcto');
    await page.waitForFunction(() => window.MC6_BANCO?.listo && window.MC6_BANCO.estado().pasos > 20);
    assert.equal(await page.evaluate(() => window.MC6_BANCO.norteCorrecto), true);
    const inicio = await page.evaluate(() => window.MC6_BANCO.estado());
    await toque('touchStart', [[110, 700]]); await toque('touchMove', [caso.fin]);
    await page.waitForFunction(({ eje, valor }) => window.MC6_BANCO.estado()[eje] > valor + 1, { eje: caso.eje, valor: inicio[caso.eje] }, { timeout: 30000 });
    await toque('touchEnd', []);
    await page.waitForFunction(() => window.MC6_BANCO.estado().velocidad === 0, null, { timeout: 30000 });
    const final = await page.evaluate(() => window.MC6_BANCO.estado());
    assert.ok(final[caso.eje] > inicio[caso.eje] + 1, caso.nombre);
    assert.equal(final.medidas.dentro, 0, 'cámara fuera de edificios');
    assert.equal(final.medidas.fuera, 0, 'jugador dentro de pantalla');
    assert.deepEqual(errores, []); assert.deepEqual(externos, []);
    console.log('A-P8 navegador ' + caso.nombre + ': ' + JSON.stringify({ inicio: { x: inicio.x, z: inicio.z }, final: { x: final.x, z: final.z }, medidas: final.medidas }));
    await ctx.close();
  }
} finally {
  if (navegador) await navegador.close();
  await new Promise(ok => servidor.close(ok));
}
