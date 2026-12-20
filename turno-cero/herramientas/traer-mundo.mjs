#!/usr/bin/env node
/* Turno Cero · traer el mundo de la rebanada vertical (T1) desde Run City, que es su casa.
   El mundo del Valle de Aburrá lo hace la tubería de Run City (mundo/valle/ciudad). Aquí llega solo lo que pide la T1:
   - El Poblado (de la Aguacatala al Parque Lleras y de la avenida El Poblado a la loma de Los Balsos);
   - la bajada de Las Palmas, del Alto al Parque El Poblado, con un corredor de 450 m a cada lado del camino;
   - más las dependencias de cada sector (el cargador del motor exige que todas existan).
   Copia los sectores tal cual (formato 2), arma un índice con solo esos sectores, recorta la red del GPS a la caja de la T1
   (conserva los índices de los nodos, así que el formato no cambia) y escribe mundo/VERSION.json con el commit de origen y la
   huella SHA‑256 de cada archivo. Con --comprobar no copia nada: verifica que mundo/ coincide con su VERSION.json.
   Uso: node turno-cero/herramientas/traer-mundo.mjs [--desde ../Run-City] [--comprobar] */
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), DEST = path.join(RAIZ, 'mundo', 'valle'), VER = path.join(DEST, 'VERSION.json');
const arg = n => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : null; };
const huella = f => crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
const leer = f => JSON.parse(fs.readFileSync(f, 'utf8'));

if (process.argv.includes('--comprobar')) {
  if (!fs.existsSync(VER)) { console.log('· mundo/valle todavía no se ha traído: nada que comprobar'); process.exit(0); }
  const V = leer(VER), mal = [], hay = new Set(fs.readdirSync(DEST).filter(f => f !== 'VERSION.json'));
  for (const [f, h] of Object.entries(V.archivos)) { if (!hay.has(f)) mal.push('falta ' + f); else if (huella(path.join(DEST, f)) !== h) mal.push('editado a mano: ' + f); hay.delete(f); }
  for (const f of hay) mal.push('sobra: ' + f);
  console.log(mal.length ? '✗ mundo/valle no coincide con Run City ' + V.commit + ':\n  ' + mal.join('\n  ') + '\n  El mundo se hace en Run-City y se trae con: node turno-cero/herramientas/traer-mundo.mjs' : `✓ mundo/valle es la copia exacta de Run City (${V.commit}, ${V.sectores} sectores)`);
  process.exit(mal.length ? 1 : 0);
}

const RC = path.resolve(RAIZ, '..', arg('--desde') || '../Run-City'), CIUDAD = path.join(RC, 'mundo', 'valle', 'ciudad'), BAJADA = path.join(RC, 'contenido', 'encicla', 'bajada-palmas.json');
if (!fs.existsSync(path.join(CIUDAD, 'indice.json')) || !fs.existsSync(BAJADA)) { console.error('✗ no encuentro el valle en ' + RC + ' (mundo/valle/ciudad/indice.json y contenido/encicla/bajada-palmas.json). Clona Run-City al lado de motorcity o pasa --desde <ruta>.'); process.exit(1); }

const T = 250, I = leer(path.join(CIUDAD, 'indice.json')), B = leer(BAJADA);
/* la caja de El Poblado, en metros del marco del valle (x al oriente, z al norte) */
const POBLADO = { x0: 13300, x1: 16100, z0: 19800, z1: 23300 }, CORREDOR = 450;
const centro = id => { const m = /^V(\d+)_(\d+)$/.exec(id); return m ? [(+m[1] + 0.5) * T, (+m[2] + 0.5) * T] : null; };
const enCaja = ([x, z], c, r = 0) => x >= c.x0 - r && x <= c.x1 + r && z >= c.z0 - r && z <= c.z1 + r;
const cercaRuta = ([x, z]) => B.puntos.some(p => Math.hypot(p[0] - x, p[1] - z) <= CORREDOR + T * 0.71);

const porId = new Map(I.sectores.map(e => typeof e === 'string' ? [e, { id: e, dependencias: [] }] : [e.id, e]));
const elegidos = new Set([...porId.keys()].filter(id => { const c = centro(id); return c && (enCaja(c, POBLADO) || cercaRuta(c)); }));
/* las dependencias directas de cada sector elegido (el cargador solo recorre esas); las que apuntan más afuera se recortan,
   porque el catálogo del cargador exige que cada dependencia exista */
const base = [...elegidos];
for (const id of base) for (const d of porId.get(id)?.dependencias || []) if (porId.has(d)) elegidos.add(d);
const entrada = id => ({ ...porId.get(id), dependencias: (porId.get(id).dependencias || []).filter(d => elegidos.has(d)) });
const xs = base.map(centro), caja = { x0: Math.min(...xs.map(c => c[0])) - T, x1: Math.max(...xs.map(c => c[0])) + T, z0: Math.min(...xs.map(c => c[1])) - T, z1: Math.max(...xs.map(c => c[1])) + T };
let commit = 'desconocido';
try { commit = execFileSync('git', ['-C', RC, 'rev-parse', '--short', 'HEAD']).toString().trim(); } catch { /* sin git: queda desconocido */ }

fs.rmSync(DEST, { recursive: true, force: true }); fs.mkdirSync(DEST, { recursive: true });
for (const id of elegidos) fs.copyFileSync(path.join(CIUDAD, id + '.json'), path.join(DEST, id + '.json'));

/* el índice: los mismos campos, con solo los sectores, los barrios, las estaciones y las puertas de la T1 */
const dentro = p => Array.isArray(p) && enCaja(p, caja);
const indice = {
  ...I, zona: 'turno_cero_t1', nombre: 'Turno Cero · T1: El Poblado y Las Palmas',
  estado: 'el mundo de la rebanada vertical, traído de Run City con turno-cero/herramientas/traer-mundo.mjs',
  limites: [caja.x0, caja.z0, caja.x1, caja.z1], costa: [],
  inicio: { posicion: [14310, 21530], rumbo_grados: 0, nota: 'El Parque El Poblado, donde termina la bajada' },
  puertas: (I.puertas || []).filter(p => dentro(p.posicion)), estaciones: (I.estaciones || []).filter(e => dentro(e.posicion)),
  escenas: (I.escenas || []).filter(e => dentro(e.posicion)), barrios: (I.barrios || []).filter(b => (b.poligono || []).some(dentro)),
  sectores: [...elegidos].sort().map(entrada), mapa_base: undefined
};
fs.writeFileSync(path.join(DEST, 'indice.json'), JSON.stringify(indice));

/* la red del GPS, recortada a la caja: una vía, un hito o un parque entra si su primer punto cae adentro (con 300 m de margen) */
const R = leer(path.join(CIUDAD, I.red_gps || 'red-gps.json')), m = 300, en = (x, z) => enCaja([x, z], caja, m);
const red = { ...R, nota: R.nota + ' · recortada a la T1 de Turno Cero',
  vias: R.vias.filter(v => en(v[5], v[6])), hitos: R.hitos.filter(h => en(h[2], h[3])), parques: R.parques.filter(p => en(p[0], p[1])),
  agua: R.agua.filter(a => en(a.p[0], a.p[1])), ciclo: R.ciclo.filter(c => en(c[0], c[1])), verdes: R.verdes.filter(v => en(v[0], v[1])) };
fs.writeFileSync(path.join(DEST, 'red-gps.json'), JSON.stringify(red));
for (const f of ['semaforos.json']) if (fs.existsSync(path.join(CIUDAD, f))) fs.copyFileSync(path.join(CIUDAD, f), path.join(DEST, f));
fs.copyFileSync(BAJADA, path.join(DEST, 'bajada-palmas.json'));

const archivos = Object.fromEntries(fs.readdirSync(DEST).sort().map(f => [f, huella(path.join(DEST, f))]));
const peso = Object.keys(archivos).reduce((s, f) => s + fs.statSync(path.join(DEST, f)).size, 0);
fs.writeFileSync(VER, JSON.stringify({ origen: 'juanfeliperico369-stack/Run-City', commit, fecha: new Date().toISOString().slice(0, 10), sectores: elegidos.size, caja, atribucion: I.atribucion, archivos }, null, 1));
console.log(`✓ mundo/valle: ${elegidos.size} sectores, ${red.vias.length} vías del GPS, ${(peso / 1e6).toFixed(1)} MB, desde Run City ${commit}`);
