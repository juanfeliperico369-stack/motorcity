#!/usr/bin/env node
/* Motor City · El Craqueador: las vistas y el video de la órbita de un craqueo (geo/craqueador.py).
   Sirve la carpeta del craqueo, abre visor.html?video en Chromium, pone la cámara en cada instante de la vuelta (window.cuadro),
   guarda los cuadros y los une con ffmpeg: orbita.mp4 (H.264), orbita.gif (liviano, para compartir) y vista.png (la primera).
   Uso: node herramientas/craqueador-video.mjs salida/craqueos/<id> [--cuadros 180] [--lado 1080] [--sin-video] */
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const args = process.argv.slice(2), dir = path.resolve(args.find(a => !a.startsWith('--')) || '.');
const opcion = (k, v) => { const i = args.indexOf('--' + k); return i >= 0 ? Number(args[i + 1]) : v; };
const CUADROS = opcion('cuadros', 180), LADO = opcion('lado', 1080), soloVista = args.includes('--sin-video');
if (!fs.existsSync(path.join(dir, 'modelo.glb')) || !fs.existsSync(path.join(dir, 'visor.html'))) { console.error('✗ en ' + dir + ' no están modelo.glb y visor.html (corre antes geo/craqueador.py)'); process.exit(1); }
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.glb': 'model/gltf-binary', '.json': 'application/json', '.png': 'image/png' };
const srv = http.createServer((req, res) => {
  const f = path.join(dir, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (!f.startsWith(dir) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
}).listen(0);
const url = `http://127.0.0.1:${srv.address().port}/visor.html?video`;
let chromium;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { ({ chromium } = await import('playwright')); }
const nav = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await (await nav.newContext({ viewport: { width: LADO, height: LADO }, deviceScaleFactor: 1 })).newPage();
const errores = []; p.on('pageerror', e => errores.push(String(e)));
await p.goto(url); await p.waitForFunction(() => window.listo === true, null, { timeout: 300000 });
await p.evaluate(() => window.cuadro(0.0)); await p.screenshot({ path: path.join(dir, 'vista.png') });
await p.evaluate(() => window.cuadro(0.37)); await p.screenshot({ path: path.join(dir, 'vista-2.png') });
console.log('✓ vista.png y vista-2.png');
if (!soloVista) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'orbita-')), t0 = Date.now();
  for (let k = 0; k < CUADROS; k++) {
    await p.evaluate(t => window.cuadro(t), k / CUADROS);
    await p.screenshot({ path: path.join(tmp, `c${String(k).padStart(4, '0')}.png`) });
    if (k % 30 === 0) console.log(`  cuadro ${k + 1}/${CUADROS} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '30', '-i', path.join(tmp, 'c%04d.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '21', '-movflags', '+faststart', path.join(dir, 'orbita.mp4')]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '15', '-i', path.join(tmp, 'c%04d.png'), '-vf', 'fps=10,scale=360:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=64[pal];[b][pal]paletteuse=dither=bayer:bayer_scale=4', path.join(dir, 'orbita.gif')]);
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(`✓ orbita.mp4 y orbita.gif (${CUADROS} cuadros, ${LADO} × ${LADO})`);
}
if (errores.length) console.error('errores del visor:', errores);
await nav.close(); srv.close();
process.exit(errores.length ? 1 : 0);
