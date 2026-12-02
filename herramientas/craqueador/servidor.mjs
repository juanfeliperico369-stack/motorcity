#!/usr/bin/env node
/* Motor City · El Craqueador · la página (fase 2): el mapa para buscar el lugar, marcar el círculo o el rectángulo y craquear, como en
   archiMap, pero en el computador propio. Este servidor pequeño (sin dependencias) sirve la página, busca los lugares en Nominatim (desde
   el servidor, con su propio User-Agent), corre geo/craqueador.py y, si se pide, herramientas/craqueador-video.mjs, y sirve los resultados.
   Uso: node herramientas/craqueador/servidor.mjs [--puerto 8790]   →   abre http://localhost:8790
   (o node motor.mjs craqueador) */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '..', '..'), SALIDA = path.join(RAIZ, 'salida', 'craqueos');
const i = process.argv.indexOf('--puerto'), PUERTO = i > 0 ? Number(process.argv[i + 1]) : 8790;
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png',
  '.svg': 'image/svg+xml', '.glb': 'model/gltf-binary', '.mp4': 'video/mp4', '.gif': 'image/gif', '.dxf': 'application/dxf', '.obj': 'text/plain; charset=utf-8',
  '.mtl': 'text/plain; charset=utf-8', '.stl': 'model/stl' };
const trabajos = new Map();   // id → { lineas, estado: 'craqueando'|'video'|'listo'|'error' }
const ID = /^[a-z0-9][a-z0-9_-]{0,60}$/;
const num = (v, lo, hi) => { const n = Number(v); return Number.isFinite(n) && n >= lo && n <= hi ? n : null; };

function json(res, code, obj) { res.writeHead(code, { 'Content-Type': TIPOS['.json'], 'Cache-Control': 'no-store' }); res.end(JSON.stringify(obj)); }
function archivo(res, f) {
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('no está'); return; }
  res.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' }); fs.createReadStream(f).pipe(res);
}
function correr(id, args, video) {
  const t = { lineas: [], estado: 'craqueando', inicio: Date.now() }; trabajos.set(id, t);
  const anotar = d => { for (const l of String(d).split('\n')) if (l.trim()) { t.lineas.push(l); if (t.lineas.length > 400) t.lineas.shift(); } };
  const p = spawn('python3', [path.join(RAIZ, 'geo', 'craqueador.py'), ...args], { cwd: RAIZ });
  p.stdout.on('data', anotar); p.stderr.on('data', anotar);
  p.on('close', code => {
    if (code !== 0) { t.estado = 'error'; return; }
    if (!video) { t.estado = 'listo'; return; }
    t.estado = 'video';
    const v = spawn(process.execPath, [path.join(RAIZ, 'herramientas', 'craqueador-video.mjs'), path.join(SALIDA, id), '--cuadros', '120', '--lado', '900'], { cwd: RAIZ });
    v.stdout.on('data', anotar); v.stderr.on('data', anotar); v.on('close', c => { t.estado = c === 0 ? 'listo' : 'error'; });
  });
}
const srv = http.createServer(async (req, res) => {
  const u = new URL(req.url, 'http://localhost'), ruta = decodeURIComponent(u.pathname);
  try {
    if (ruta === '/' || ruta === '/index.html') return archivo(res, path.join(AQUI, 'pagina.html'));
    if (ruta === '/api/buscar') {
      const q = (u.searchParams.get('q') || '').slice(0, 120); if (!q) return json(res, 400, { error: 'falta q' });
      const r = await fetch('https://nominatim.openstreetmap.org/search?' + new URLSearchParams({ q, format: 'json', limit: '6' }), { headers: { 'User-Agent': 'MotorCity-Craqueador/1.0 (motor de juegos; datos abiertos)' } });
      const d = await r.json(); return json(res, 200, d.map(x => ({ nombre: x.display_name, lat: Number(x.lat), lon: Number(x.lon) })));
    }
    if (ruta === '/api/lista') {
      const ids = fs.existsSync(SALIDA) ? fs.readdirSync(SALIDA).filter(d => fs.existsSync(path.join(SALIDA, d, 'resumen.json'))) : [];
      return json(res, 200, ids.map(id => { try { return JSON.parse(fs.readFileSync(path.join(SALIDA, id, 'resumen.json'), 'utf8')); } catch { return { id }; } }));
    }
    if (ruta === '/api/estado') {
      const id = u.searchParams.get('id') || '', t = trabajos.get(id);
      return json(res, 200, t ? { estado: t.estado, lineas: t.lineas.slice(-60), segundos: Math.round((Date.now() - t.inicio) / 1000) } : { estado: 'nada' });
    }
    if (ruta === '/api/craquear' && req.method === 'POST') {
      let cuerpo = ''; for await (const c of req) { cuerpo += c; if (cuerpo.length > 5000) break; }
      const o = JSON.parse(cuerpo || '{}'), id = String(o.id || '').toLowerCase();
      if (!ID.test(id)) return json(res, 400, { error: 'el nombre: minúsculas, números, - y _' });
      if (trabajos.get(id) && ['craqueando', 'video'].includes(trabajos.get(id).estado)) return json(res, 409, { error: 'ya se está craqueando' });
      const lat = num(o.lat, -85, 85), lon = num(o.lon, -180, 180), radio = num(o.radio, 50, 4000);
      if (lat === null || lon === null || radio === null) return json(res, 400, { error: 'el centro o el radio no son válidos (de 50 a 4 000 m)' });
      const args = ['--id', id, `--centro=${lat},${lon}`, '--radio', String(radio), '--forma', o.forma === 'rectangulo' ? 'rectangulo' : 'circulo',
        '--relieve', ['suave', 'escalonado', 'plano'].includes(o.relieve) ? o.relieve : 'suave', '--curvas', String(num(o.curvas, 0.5, 50) || 2),
        '--estilo', o.estilo === 'color' ? 'color' : 'maqueta'];
      if (typeof o.nombre === 'string' && o.nombre.trim()) args.push('--nombre', o.nombre.trim().slice(0, 80));
      const sal = (Array.isArray(o.salidas) ? o.salidas : []).filter(s => ['png', 'svg', 'lamina', 'dxf', 'glb', 'obj', 'stl', 'dxf3d'].includes(s));
      if (sal.length) args.push('--salidas', [...new Set([...sal, 'png', 'glb'])].join(','));
      correr(id, args, !!o.video); return json(res, 202, { id });
    }
    if (ruta.startsWith('/craqueos/')) {
      const [, , id, ...resto] = ruta.split('/'); if (!ID.test(id)) return json(res, 400, { error: 'id' });
      const f = path.join(SALIDA, id, ...resto); if (!f.startsWith(path.join(SALIDA, id))) return json(res, 400, { error: 'ruta' });
      return archivo(res, f);
    }
    res.writeHead(404); res.end('no está');
  } catch (e) { json(res, 500, { error: String(e.message || e) }); }
});
srv.listen(PUERTO, '127.0.0.1', () => console.log(`✓ El Craqueador: http://localhost:${PUERTO} (Ctrl+C para cerrar)`));
