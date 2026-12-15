#!/usr/bin/env node
/* La simulación del mercado (pedido del autor del 15‑dic‑2026: «haz una investigación y simulación de como podría ser el
   proyecto en el futuro […] y como se va completar en el mercado y que sería buen plan de lanzamiento […] y recibir
   ganancias»). Monte Carlo con semilla fija: cada línea de ingreso y de costo es una distribución triangular (mínimo, lo
   más probable, máximo) y la simulación da los percentiles 10, 50 y 90 del primer año de cada juego.
   TODO LO DE AQUÍ ES UNA HIPÓTESIS, no un pronóstico (skill motor-city-revision-ia: los simuladores se usan como hipótesis).
   Los supuestos y de dónde salen están en docs/MERCADO-FUTURO-Y-LANZAMIENTO.md, § 5. Se cambian aquí y se vuelve a correr.
   Uso: node herramientas/simular-mercado.mjs [--comunidad] [--corridas 20000] [--semilla 15122026] [--json] */

const arg = (k, d) => { const i = process.argv.indexOf(k); return i > 0 ? Number(process.argv[i + 1]) : d; };
const N = arg('--corridas', 20000), SEMILLA = arg('--semilla', 15122026);
let s = SEMILLA >>> 0;
const azar = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };   /* mulberry32 */
const tri = (a, m, b) => { const u = azar(), c = (m - a) / (b - a); return u < c ? a + Math.sqrt(u * (b - a) * (m - a)) : b - Math.sqrt((1 - u) * (b - a) * (b - m)); };
/* lo que no tiene techo (las descargas, las listas de deseos, las reproducciones) va con cola larga: log‑normal desde la mediana
   y el percentil 90. Así la mayoría de las corridas queda modesta, como pasa con la mayoría de los juegos independientes */
const normal = () => { let u = 0; while (u === 0) u = azar(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * azar()); };
const cola = (mediana, p90) => Math.exp(Math.log(mediana) + normal() * (Math.log(p90) - Math.log(mediana)) / 1.2816);
const COP = 4000;   /* supuesto: 1 dólar ≈ 4 000 pesos */
/* --comunidad: el escenario en que se arma la comunidad antes de lanzar (§ 6 del documento): las descargas, las listas de
   deseos y las reproducciones se triplican. Sirve para ver qué palanca mueve más el resultado */
const ALCANCE = process.argv.includes('--comunidad') ? 3 : 1;

/* la comisión de Google Play: 15 % en el primer millón de dólares del año y 30 % en lo que pase de ahí */
const neto15 = (bruto) => bruto <= 1e6 ? bruto * 0.85 : 1e6 * 0.85 + (bruto - 1e6) * 0.7;

export const LINEAS = {
  'Run City': {
    'Celular (gratis, sin anuncios, paquetes de apoyo cosméticos)': () => neto15(ALCANCE * cola(8000, 80000) * tri(0.004, 0.01, 0.02) * tri(1.5, 3, 7)),
    'PC en Steam (USD 4,99)': () => ALCANCE * cola(1000, 8000) * tri(0.1, 0.25, 0.6) * 4.99 * tri(0.45, 0.6, 0.8) * (1 - 0.08) * 0.7,
    'Licencias con ciudades, colegios u operadores (25 % de cerrar una)': () => azar() < 0.25 ? tri(5e3, 1.5e4, 6e4) : 0,
    'Convocatoria pública (8 % de ganar, hasta 100 millones de pesos)': () => azar() < 0.08 ? tri(60e6, 90e6, 100e6) / COP : 0,
  },
  'Turno Cero': {
    'Celular (gratis, cosméticos y pase de temporada)': () => neto15(ALCANCE * cola(30000, 400000) * tri(0.005, 0.015, 0.03) * tri(3, 7, 15)),
    'PC en Steam (USD 14,99)': () => ALCANCE * cola(4000, 40000) * tri(0.1, 0.3, 0.7) * 14.99 * tri(0.55, 0.7, 0.85) * (1 - 0.1) * 0.7,
    'La banda sonora en las plataformas de música (20 álbumes)': () => ALCANCE * cola(150000, 3e6) * tri(0.0015, 0.0028, 0.004),
    'Patrocinios locales con contrato (30 % de cerrar uno)': () => azar() < 0.3 ? tri(2e3, 8e3, 3e4) : 0,
  },
};
export const COSTOS = {
  'Run City': {
    'Cuentas de las tiendas (Google Play 25, Steam 100)': () => 125,
    'Arte clave hecho por una persona (logo, portada, personajes)': () => tri(500, 2000, 6000),
    'Lanzamiento (anuncios, viajes a ferias, stand)': () => tri(1000, 4000, 15000),
    'Marcas en la SIC y trámites': () => tri(600, 1500, 4000),
    'Celulares de prueba de gama media': () => tri(200, 300, 400),
  },
  'Turno Cero': {
    'Steam (100)': () => 100,
    'Herramientas de música (12 meses de planes pagos)': () => 12 * tri(10, 30, 60),
    'Arte clave, personajes y carros hechos por personas': () => tri(1500, 6000, 20000),
    'Masterización y voces con licencia': () => tri(300, 1500, 5000),
    'Lanzamiento (anuncios, ferias, el primer concierto)': () => tri(3000, 10000, 40000),
  },
};

const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(p * a.length))];
const resultado = {};
for (const juego of Object.keys(LINEAS)) {
  const porLinea = Object.fromEntries(Object.keys(LINEAS[juego]).map(k => [k, []]));
  const ingresos = [], costos = [], netos = [];
  for (let i = 0; i < N; i++) {
    let ing = 0, cos = 0;
    for (const [k, f] of Object.entries(LINEAS[juego])) { const v = f(); porLinea[k].push(v); ing += v; }
    for (const f of Object.values(COSTOS[juego])) cos += f();
    ingresos.push(ing); costos.push(cos); netos.push(ing - cos);
  }
  const ord = a => [...a].sort((x, y) => x - y), P = a => { const o = ord(a); return { p10: Math.round(pct(o, 0.1)), p50: Math.round(pct(o, 0.5)), p90: Math.round(pct(o, 0.9)) }; };
  resultado[juego] = {
    lineas: Object.fromEntries(Object.entries(porLinea).map(([k, v]) => [k, P(v)])),
    ingresos: P(ingresos), costos: P(costos), neto: P(netos),
    probabilidadDeGanar: +(netos.filter(v => v > 0).length / N).toFixed(3),
  };
}

if (process.argv.includes('--json')) { console.log(JSON.stringify({ corridas: N, semilla: SEMILLA, resultado }, null, 1)); process.exit(0); }
const usd = v => (v < 0 ? '−' : '') + 'US$ ' + Math.abs(v).toLocaleString('es-CO');
console.log(`Simulación del primer año (${N.toLocaleString('es-CO')} corridas, semilla ${SEMILLA}${ALCANCE > 1 ? ', con la comunidad armada antes de lanzar' : ''}). Son hipótesis, no pronósticos.\n`);
for (const [juego, r] of Object.entries(resultado)) {
  console.log(`### ${juego}\n| Línea | Pesimista (P10) | Probable (P50) | Optimista (P90) |\n|---|---|---|---|`);
  for (const [k, v] of Object.entries(r.lineas)) console.log(`| ${k} | ${usd(v.p10)} | ${usd(v.p50)} | ${usd(v.p90)} |`);
  console.log(`| **Ingresos netos de comisiones** | ${usd(r.ingresos.p10)} | ${usd(r.ingresos.p50)} | ${usd(r.ingresos.p90)} |`);
  console.log(`| **Costos** | ${usd(r.costos.p10)} | ${usd(r.costos.p50)} | ${usd(r.costos.p90)} |`);
  console.log(`| **Lo que queda** | ${usd(r.neto.p10)} | ${usd(r.neto.p50)} | ${usd(r.neto.p90)} |`);
  console.log(`\nProbabilidad de que el primer año deje ganancia: **${Math.round(r.probabilidadDeGanar * 100)} %**.\n`);
}
