#!/usr/bin/env node
/* Turno Cero · el registro de las 200 canciones (pedido del autor del 15‑dic‑2026).
   Una sola fuente: la tabla ALBUMES de abajo (5 de electrónica y 15 de radio, 10 canciones cada uno). Genera
   docs/turno-cero/canciones.json con una ficha por canción, lista para llevar el estado de la producción y la prueba de
   autoría de cada una (docs/turno-cero/MUSICA-200.md, § 5 y § 6). Lo que ya se llenó a mano en canciones.json se conserva:
   solo se agregan las fichas que falten y se comprueban las cuentas (200 en total, 50 de electrónica, 150 de radio).
   Uso: node herramientas/turno-cero-canciones.mjs            (o node motor.mjs canciones)
        node herramientas/turno-cero-canciones.mjs --resumen  (solo cuenta cuántas van en cada estado) */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SALIDA = path.join(RAIZ, 'docs', 'turno-cero', 'canciones.json');

/* emisora, género, código, uso en el juego, tempo sugerido (BPM) y la idea del álbum. Los subgéneros son sugerencias para
   explorar dentro de las 10 canciones de cada género (el autor, 15‑dic: «da la oportunidad de explorar géneros derivados») */
export const ALBUMES = [
  { emisora: 'Electrónica', genero: 'EDM', codigo: 'EDM', uso: 'historia y escenario principal del festival', bpm: [124, 130], idea: 'la euforia de la llegada al festival; coros grandes en spanglish', sub: ['big room', 'progressive house', 'electro house', 'future bass'] },
  { emisora: 'Electrónica', genero: 'House', codigo: 'HOU', uso: 'historia, la ciudad de noche y la carpa House', bpm: [118, 126], idea: 'manejar por Medellín de madrugada con las ventanas abajo', sub: ['deep house', 'afro house', 'tech house', 'latin house'] },
  { emisora: 'Electrónica', genero: 'Techno', codigo: 'TEC', uso: 'historia, persecuciones y el búnker Techno', bpm: [128, 138], idea: 'la tensión de los piques y el túnel de Occidente', sub: ['melodic techno', 'industrial', 'minimal', 'hard techno'] },
  { emisora: 'Electrónica', genero: 'Trance', codigo: 'TRA', uso: 'historia, los descensos y las carreras aéreas', bpm: [132, 140], idea: 'la velocidad que se vuelve vuelo; Las Palmas al amanecer', sub: ['uplifting', 'progressive trance', 'psytrance', 'vocal trance'] },
  { emisora: 'Electrónica', genero: 'Ambient', codigo: 'AMB', uso: 'menús, el garaje, la vista panorámica y el amanecer del festival', bpm: [60, 100], idea: 'el valle quieto después de la última carrera', sub: ['downtempo', 'chill out', 'drone', 'lo-fi'] },
  { emisora: 'Latino', genero: 'Samba', codigo: 'SAM', uso: 'radio Latino', bpm: [92, 104], idea: 'la fiesta que cruza fronteras', sub: ['samba-reggae', 'pagode', 'bossa', 'samba-funk'] },
  { emisora: 'Latino', genero: 'Salsa', codigo: 'SAL', uso: 'radio Latino', bpm: [90, 110], idea: 'la salsa de barrio y de domingo', sub: ['salsa dura', 'salsa romántica', 'boogaloo', 'salsa choke'] },
  { emisora: 'Latino', genero: 'Bachata', codigo: 'BAC', uso: 'radio Latino', bpm: [120, 140], idea: 'el despecho con guitarra', sub: ['bachata urbana', 'bachata tradicional', 'bachata sensual', 'bachata fusión'] },
  { emisora: 'Latino', genero: 'Reguetón', codigo: 'REG', uso: 'radio Latino', bpm: [88, 100], idea: 'el pique del barrio, con humor y sin vulgaridad', sub: ['dembow', 'perreo old school', 'reguetón romántico', 'moombahton'] },
  { emisora: 'Pop', genero: 'Dance', codigo: 'DAN', uso: 'radio Pop', bpm: [118, 128], idea: 'la noche que empieza', sub: ['disco', 'nu-disco', 'dance pop', 'eurodance'] },
  { emisora: 'Pop', genero: 'Rock', codigo: 'ROC', uso: 'radio Pop', bpm: [100, 150], idea: 'la carretera abierta', sub: ['pop rock', 'rock en español', 'garage', 'indie rock'] },
  { emisora: 'Pop', genero: 'R&B', codigo: 'RNB', uso: 'radio Pop', bpm: [70, 100], idea: 'el trancón con alguien al lado', sub: ['neo soul', 'contemporary R&B', 'alt R&B', 'new jack swing'] },
  { emisora: 'Pop', genero: 'Hip Hop', codigo: 'HIP', uso: 'radio Pop', bpm: [85, 98], idea: 'la loma y su gente', sub: ['boom bap', 'trap', 'lo-fi hip hop', 'hip hop latino'] },
  { emisora: 'Alternativo', genero: 'Rap', codigo: 'RAP', uso: 'radio Alternativo', bpm: [80, 100], idea: 'contar el barrio en primera persona', sub: ['rap consciente', 'freestyle', 'drill (sin violencia)', 'rap melódico'] },
  { emisora: 'Alternativo', genero: 'Metal', codigo: 'MET', uso: 'radio Alternativo', bpm: [100, 180], idea: 'el motor al límite', sub: ['heavy metal', 'nu metal', 'metalcore', 'stoner'] },
  { emisora: 'Alternativo', genero: 'Synth', codigo: 'SYN', uso: 'radio Alternativo', bpm: [90, 120], idea: 'las luces de la ciudad desde el cerro', sub: ['synthwave', 'darkwave', 'synth pop', 'outrun'] },
  { emisora: 'Alternativo', genero: 'Reggae', codigo: 'RGG', uso: 'radio Alternativo', bpm: [70, 90], idea: 'la playa al final del viaje', sub: ['roots', 'dub', 'dancehall', 'reggae en español'] },
  { emisora: 'Instrumental y Orquestal', genero: 'Jazz', codigo: 'JAZ', uso: 'radio Instrumental', bpm: [80, 180], idea: 'el taller a medianoche', sub: ['latin jazz', 'jazz fusión', 'big band', 'acid jazz'] },
  { emisora: 'Instrumental y Orquestal', genero: 'Soul', codigo: 'SOU', uso: 'radio Instrumental', bpm: [70, 110], idea: 'la familia del taller', sub: ['soul orquestal', 'funk', 'gospel', 'northern soul'] },
  { emisora: 'Instrumental y Orquestal', genero: 'Psicodélico', codigo: 'PSI', uso: 'radio Instrumental', bpm: [80, 130], idea: 'el calor del cañón y el espejismo del desierto', sub: ['rock psicodélico', 'cumbia psicodélica', 'orquestal cinematográfico', 'kraut'] },
];
const POR_ALBUM = 10;

function ficha(a, n) {
  const id = `TC-${a.codigo}-${String(n).padStart(2, '0')}`;
  return {
    id, emisora: a.emisora, genero: a.genero, album: `${a.genero} (álbum de trabajo)`, uso: a.uso,
    titulo: null, bpm_sugerido: a.bpm, subgenero: a.sub[(n - 1) % a.sub.length], idea_del_album: a.idea,
    idiomas: a.emisora === 'Instrumental y Orquestal' || a.genero === 'Ambient' ? [] : ['es', 'en'],
    voz: a.emisora === 'Instrumental y Orquestal' || a.genero === 'Ambient' ? 'instrumental' : 'por decidir',
    estado: 'por hacer',   /* por hacer → letra → generada → editada → mezclada → masterizada → en el juego */
    autoria: { letra: null, melodia_o_idea: null, arreglo_y_edicion: null, seleccion: 'el autor' },
    herramienta: { nombre: null, plan: null, version_del_modelo: null, fecha: null, prueba_de_licencia: null },
    archivos: { master: null, juego_opus: null, stems: null },
    notas: '',
  };
}

const viejo = fs.existsSync(SALIDA) ? JSON.parse(fs.readFileSync(SALIDA, 'utf8')) : { canciones: [] };
const ya = new Map((viejo.canciones || []).map(c => [c.id, c]));
const canciones = [];
for (const a of ALBUMES) for (let n = 1; n <= POR_ALBUM; n++) { const f = ficha(a, n); canciones.push(ya.has(f.id) ? { ...f, ...ya.get(f.id) } : f); }

const cuenta = (f) => canciones.filter(f).length;
const electronica = cuenta(c => c.emisora === 'Electrónica'), radio = canciones.length - electronica;
if (canciones.length !== 200 || electronica !== 50 || radio !== 150) { console.error(`✗ las cuentas no dan: ${canciones.length} en total, ${electronica} de electrónica y ${radio} de radio`); process.exit(1); }
if (new Set(canciones.map(c => c.id)).size !== 200) { console.error('✗ hay identificadores repetidos'); process.exit(1); }

const estados = {}; for (const c of canciones) estados[c.estado] = (estados[c.estado] || 0) + 1;
if (process.argv.includes('--resumen')) { console.log(JSON.stringify(estados)); process.exit(0); }

const doc = {
  juego: 'Turno Cero (nombre preliminar)',
  generado_por: 'herramientas/turno-cero-canciones.mjs',
  reparto: 'docs/turno-cero/MUSICA-200.md',
  emisoras: [...new Set(ALBUMES.map(a => a.emisora))].map(e => ({ emisora: e, generos: ALBUMES.filter(a => a.emisora === e).map(a => a.genero), canciones: ALBUMES.filter(a => a.emisora === e).length * POR_ALBUM })),
  estados,
  canciones,
};
fs.mkdirSync(path.dirname(SALIDA), { recursive: true });
fs.writeFileSync(SALIDA, JSON.stringify(doc, null, 1) + '\n');
console.log(`✓ ${path.relative(RAIZ, SALIDA)}: 200 canciones (50 de electrónica y 150 de radio) en ${doc.emisoras.length} emisoras y ${ALBUMES.length} álbumes · ${JSON.stringify(estados)}`);
