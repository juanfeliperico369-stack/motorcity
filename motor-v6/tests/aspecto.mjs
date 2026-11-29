/* Pruebas del aspecto (Motor City 6.2: lo que pidió el autor el 28‑nov: «edificios con base, sin ventanas desde el suelo,
   arquitectura verosímil, nada que se cruce, más realista y no de juguete»). Con Three real en Node.
   Uso: node motor-v6/tests/aspecto.mjs */
import assert from 'node:assert/strict';
import * as THREE from '../src/render/three.js';
import { generarGenerico, ESTILOS_GENERICOS } from '../src/mundo/generico.js';
import { MundoSectores } from '../src/mundo/sectores-3d.js';
import { superficie, prepararSuperficies } from '../src/mundo/superficie.js';
import { crearIluminacion, PERFIL_LUZ } from '../src/render/iluminacion.js';
import { ESTILOS_FACHADA } from '../src/render/fachadas.js';
import { pasoArcade } from '../src/fisica/arcade.js';
import { Camara, PERSPECTIVAS } from '../src/camara/camara.js';
import { CapaTrafico, apoyoVehiculo, geometriaCarro, PARTES, CARRO } from '../src/render/trafico.js';

let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };

/* ---- lo genérico: fachadas, techos y medidas que cuadran con la rejilla de la fachada ---- */
{
  const tramos = [{ id: 'v', red: 'vial', ancho_m: 10, puntos: [[0, 125], [250, 125]] }, { id: 'w', red: 'vial', ancho_m: 10, puntos: [[125, 0], [125, 250]] }];
  for (const estilo of ['centro', 'barrio', 'loma', 'costa', 'puerto']) {
    const r = generarGenerico({ id: 'x', celda: [0, 0, 250, 250], tramos, altura: (x, z) => 2 + x * 0.01, estilo, semilla: 'aspecto' });
    ok(r.objetos.length > 5, `${estilo}: hay edificios (${r.objetos.length})`);
    for (const o of r.objetos) {
      assert.ok(o.fachada in ESTILOS_FACHADA, 'fachada conocida: ' + o.fachada);
      assert.ok(['terraza', 'dos_aguas'].includes(o.techo));
      const remate = o.techo === 'dos_aguas' ? 0.4 : 0.95, sobre = o.base_m + o.altura_m - o.suelo_m - remate;
      assert.ok(Math.abs(sobre - (4 + 3 * (o.pisos - 1))) < 0.02, `la planta baja de 4 m y los pisos de 3 m cuadran (${sobre})`);
      assert.ok(o.suelo_m >= o.base_m + 0.29, 'la base queda enterrada bajo el suelo más alto: el zócalo cubre la ladera');
      if (o.techo === 'dos_aguas') assert.ok(o.pisos <= 2 && o.fachada === 'casa');
    }
    const usados = new Set(r.objetos.map(o => o.fachada)), pesos = Object.keys(ESTILOS_GENERICOS[estilo].fachadas);
    ok([...usados].every(f => f === 'casa' || f === 'vidrio' || pesos.includes(f)), `${estilo}: las fachadas son las de su estilo (${[...usados].join(', ')})`);
  }
  const loma = generarGenerico({ id: 'x', celda: [0, 0, 250, 250], tramos, altura: () => 2, estilo: 'loma', semilla: 'aspecto' });
  ok(loma.objetos.some(o => o.techo === 'dos_aguas') && loma.objetos.some(o => o.fachada === 'ladrillo'), 'en la loma hay casas de teja a dos aguas y ladrillo a la vista');
  const a = JSON.stringify(generarGenerico({ id: 'x', celda: [0, 0, 250, 250], tramos, altura: () => 2, estilo: 'barrio', semilla: 's' }));
  ok(a === JSON.stringify(generarGenerico({ id: 'x', celda: [0, 0, 250, 250], tramos, altura: () => 2, estilo: 'barrio', semilla: 's' })), 'con la misma semilla sale idéntico');
}

/* ---- la escena: techos, antepechos y las vías sobre el relieve ---- */
class W { constructor() { this.e = {}; this.m = []; } addEventListener(k, f) { this.e[k] = f; } removeEventListener(k) { delete this.e[k]; } postMessage(m) { this.m.push(m); } terminate() {}
  enviar(s) { const m = this.m.filter(m => m.tipo === 'cargar' && m.id === s.id).at(-1); this.e.message({ data: { id: s.id, token: m.token, sector: s, bytes: 100 } }); } }
{
  /* un sector con una loma de 9 m en el medio: una vía recta a 1 m de rasante la cruzaría */
  const nx = 26, alturas = []; for (let j = 0; j < nx; j++) for (let i = 0; i < nx; i++) { const x = i * 10, z = j * 10; alturas.push(1 + 9 * Math.exp(-((x - 125) ** 2 + (z - 125) ** 2) / 2000)); }
  const s = { id: 'a', version: 1, unidad: 'm', origen: [0, 0], tamano_m: 250, zona: 'z', relieve: { nx, nz: nx, alturas_m: alturas, fuente: 'prueba' },
    nodos: [{ id: 'n1', posicion: [20, 125], altura_m: 1, cruce: 'semaforo' }, { id: 'n2', posicion: [230, 125], altura_m: 1, cruce: 'ninguno' }],
    tramos: [{ id: 't', red: 'vial', desde: 'n1', hasta: 'n2', puntos: [[20, 125], [230, 125]], ancho_m: 10, pendiente: 0, nivel: 0 }],
    objetos: [
      { id: 'casa', huella: [[40, 150], [50, 150], [50, 158], [40, 158]], base_m: 1, altura_m: 5.4, suelo_m: 1.3, pisos: 1, fachada: 'casa', techo: 'dos_aguas', tono: 0.3, generico: true },
      { id: 'bloque', huella: [[60, 150], [80, 150], [80, 165], [60, 165]], base_m: 1, altura_m: 11.25, suelo_m: 1.3, pisos: 3, fachada: 'ladrillo', techo: 'terraza', tono: 0.2, generico: true },
      /* A‑P11: uno de los datos en la ladera, con la base a la altura de su esquina más alta (abajo quedaría flotando 1,2 m),
         y una pieza puesta encima a propósito, 7,5 m más arriba, que se respeta */
      { id: 'ladera', huella: [[100, 140], [104, 140], [104, 146], [100, 146]], base_m: 7.45, altura_m: 6, tono: 0.4 },
      { id: 'encima', huella: [[100, 140], [104, 140], [104, 146], [100, 146]], base_m: 15, altura_m: 4, tono: 0.5 }] };
  const w = new W(), m = new MundoSectores({ indice: { version: 1, tamano_m: 250, sectores: [{ id: 'a', x: 125, z: 125, url: 'a.json', dependencias: [] }] }, opcionesCarga: { baseURL: 'https://x.test/i.json', trabajador: w } });
  try {
    m.actualizar({ x: 125, z: 125, visibles: ['a'], radio: 0 }); w.enviar(s); const e = m.procesar({ maxLotes: 10 });
    ok(e.listo && e.errores.length === 0, 'la escena queda lista');
    const ed = m.raiz.children.find(g => g.name === 'edificio:a').children[0], g = ed.geometry;
    ok(g.attributes.aFachada.itemSize === 4 && g.attributes.aPared.itemSize === 2, 'los edificios llevan aFachada (base, tope, suelo, estilo) y aPared (a lo largo, largo)');
    ok(ed.castShadow && ed.receiveShadow, 'los edificios dan y reciben sombra');
    const p = g.attributes.position.array, ys = [];
    for (let i = 1; i < p.length; i += 3) ys.push(p[i]);
    const topeCasa = 1 + 5.4, topeBloque = 1 + 11.25;
    ok(ys.some(y => y > topeCasa + 1.5 && y < topeCasa + 3.01), 'la casa tiene su techo a dos aguas sobre el muro (la cumbrera más alta que el tope)');
    ok(ys.some(y => Math.abs(y - (topeBloque - 0.7)) < 1e-3), 'el bloque tiene la terraza 0,7 m bajo el antepecho');
    const f = g.attributes.aFachada.array; let estilos = new Set(); for (let i = 3; i < f.length; i += 4) estilos.add(Math.floor(f[i] + 0.01));
    /* A‑P11: el pie de cada edificio (los vértices con el tope de cada uno) */
    const pieDe = tope => { let y = Infinity; for (let i = 0, k = 0; i < p.length; i += 3, k += 4) if (Math.abs(f[k + 1] - tope) < 1e-3) y = Math.min(y, p[i + 1]); return y; };
    let bajo = Infinity; for (const [ax, az, bx, bz] of [[100, 140, 104, 140], [104, 140, 104, 146], [104, 146, 100, 146], [100, 146, 100, 140]]) for (const t of [0, 0.25, 0.5, 0.75]) bajo = Math.min(bajo, m.altura(ax + (bx - ax) * t, az + (bz - az) * t));
    ok(Math.abs(pieDe(7.45 + 6) - (bajo - 0.3)) < 1e-3 && bajo < 7.45 - 1, `el edificio de la ladera baja su zócalo hasta el terreno (${(7.45 - bajo).toFixed(2)} m que antes flotaban)`);
    ok(Math.abs(pieDe(15 + 4) - 15) < 1e-3, 'y la pieza puesta encima a propósito se queda donde la pusieron');
    ok(estilos.has(ESTILOS_FACHADA.casa) && estilos.has(ESTILOS_FACHADA.ladrillo), 'cada edificio con su estilo de fachada');
    /* la vía: ningún vértice por debajo del relieve, y la física da lo mismo */
    const via = m.raiz.children.find(g => g.name === 'vial:a').children[0], vp = via.geometry.attributes.position.array;
    let debajo = 0, sobreLoma = 0; for (let i = 0; i < vp.length; i += 3) { const h = m.altura(vp[i], vp[i + 2]); if (h !== undefined) { if (vp[i + 1] < h + 0.019) debajo++; if (h > 5) sobreLoma++; } }
    ok(debajo === 0 && sobreLoma > 0, `la vía pasa la loma sin que el relieve la atraviese (${sobreLoma} vértices sobre la loma)`);
    ok(via.geometry.attributes.aVia.itemSize === 4, 'la vía lleva aVia para sus líneas y cebras');
    const vias = prepararSuperficies([s]), amb = { rio: { puntos: [[0, 0, -5], [1, 0, -5]], ancho_m: 0.1 }, mar: { nivel_m: -10 } };
    const arriba = superficie(amb, vias, 125, 125, m.altura(125, 125), m.altura(125, 125));
    ok(arriba && arriba.y >= m.altura(125, 125) + 0.034 && arriba.tramo === 't', `la física pisa la vía sobre la loma, no bajo el suelo (${arriba?.y.toFixed(2)} m)`);
  } finally { m.cerrar(); }
}

/* ---- la luz: tono fílmico, sombras que siguen al jugador sin titilar, y la calidad ---- */
{
  const renderer = { shadowMap: {}, outputColorSpace: null, toneMapping: 0, toneMappingExposure: 1 }, escena = new THREE.Scene();
  const luz = crearIluminacion({ renderer, escena, perfil: { sol: { intensidad: 3 } } });
  ok(renderer.toneMapping === THREE.ACESFilmicToneMapping && renderer.shadowMap.enabled && renderer.outputColorSpace === THREE.SRGBColorSpace, 'tono fílmico ACES, sRGB y sombras');
  ok(luz.sol.intensity === 3 && luz.sol.color.getHex() === PERFIL_LUZ.sol.color, 'el perfil se puede cambiar por partes (flexible): solo la intensidad');
  luz.seguir(100, 10, 100); const t1 = luz.sol.target.position.clone();
  luz.seguir(100.01, 10, 100.01); const t2 = luz.sol.target.position.clone();
  ok(t1.distanceTo(t2) < 1e-9, 'moverse un centímetro no mueve la caja de sombras (va de a un texel: no titila)');
  luz.seguir(110, 10, 100); ok(luz.sol.target.position.distanceTo(t1) > 5, 'y al andar, la caja sigue al jugador');
  ok(luz.calidad('baja') === 'baja' && !luz.sol.castShadow, 'en calidad baja no hay sombras');
  ok(luz.calidad('media') === 'media' && luz.sol.castShadow && luz.sol.shadow.mapSize.x === 1024, 'en media, sombras de 1024');
  luz.cerrar(); ok(!escena.children.includes(luz.sol), 'cerrar quita la luz de la escena');
}

/* ---- los pedidos de Claude B: pasoArcade que acota (A‑P9) y las perspectivas (A‑P1) ---- */
{
  let e = { x: 0, z: 0, velocidad: 9, rumbo: 0 };
  for (let i = 0; i < 15; i++) e = pasoArcade(e, { avance: 1, giro: 0 }, 1 / 60, { velocidadMax: 6 });
  const cuarto = e.velocidad;
  for (let i = 0; i < 45; i++) e = pasoArcade(e, { avance: 1, giro: 0 }, 1 / 60, { velocidadMax: 6 });
  ok(cuarto < 9 && cuarto > 7 && Math.abs(e.velocidad - 6) < 1e-6, `por encima del máximo no lanza error: baja suave (${cuarto.toFixed(2)} m/s a los 0,25 s y 6 m/s al segundo)`);
  const c = new Camara();
  ok(c.perspectiva('maqueta') && c.zoomObj === PERSPECTIVAS.maqueta && c.perspectivaActual === 'maqueta', 'la perspectiva «maqueta»');
  ok(c.perspectiva('rumbo') && c.zoomObj === PERSPECTIVAS.rumbo, 'y «rumbo cercano»');
  ok(c.perspectiva('otra') === false && c.zoomObj === PERSPECTIVAS.rumbo, 'una que no existe no cambia nada');
}

/* ---- A‑R8: los carros se apoyan en la vía que se ve, pegada al relieve, y se inclinan con la pendiente ---- */
{
  const capa = new CapaTrafico({ tope: 4 }), m4 = new THREE.Matrix4(), v = new THREE.Vector3();
  const carro = { id: 'c1', x: 10, y: 5.035, z: 20, rumbo: 0, ancho_m: 1.8, largo_m: 4 };
  /* puntos del carro de referencia (en metros) llevados al mundo con la matriz de su instancia */
  const punto = (i, lx, ly, lz) => { capa.lotes[0].getMatrixAt(i, m4); return v.set(lx, ly, lz).applyMatrix4(m4).clone(); };
  const ruedas = () => [-1, 1].flatMap(sx => [-1, 1].map(sz => punto(0, sx * CARRO.viaRuedas, 0, sz * CARRO.ejes)));
  const bajos = () => [-1.85, -0.85, 0, 0.85, 1.85].flatMap(lz => [-0.8, 0, 0.8].map(lx => punto(0, lx, 0.265, lz)));
  /* la malla: una sola, con sus seis partes, cerrada por debajo de 1,45 m y tocando el suelo con las ruedas */
  const g = geometriaCarro(), partes = new Set(g.attributes.aParte.array); g.computeBoundingBox();
  ok(Object.values(PARTES).every(p => partes.has(p)) && Math.abs(g.boundingBox.min.y) < 1e-6 && g.boundingBox.max.y <= CARRO.alto && g.attributes.position.count / 3 < 900, `el carro: ${g.attributes.position.count / 3} triángulos con pintura, vidrio, farolas, stops, caucho y rin`);
  g.dispose();
  capa.actualizar([carro], { x: 0, z: 0, radio: 100 });
  ok(capa.lotes.length === 1 && capa.lotes[0].count === 1 && capa.raiz.children.length === 1, 'una sola llamada de dibujo para todos los carros');
  ok(ruedas().every(p => Math.abs(p.y - carro.y) < 1e-6) && capa.huellas()[0].base_m === carro.y, 'sin suelo, el carro va por la rasante, como antes');
  const loma = (x, z) => carro.y + 0.3 + 0.1 * (z - carro.z);   /* el relieve 0,3 m sobre la rasante y una pendiente del 10 % */
  capa.actualizar([carro], { x: 0, z: 0, radio: 100, suelo: loma });
  ok(ruedas().every(p => Math.abs(p.y - loma(p.x, p.z)) < 0.01), 'en la loma, las cuatro ruedas tocan la vía que se ve');
  ok(bajos().every(p => p.y > loma(p.x, p.z) + 0.15), 'y el bajo del carro va por encima de ella, de punta a punta');
  const fr = punto(0, 0, 0, 2), at = punto(0, 0, 0, -2);
  ok(Math.abs((fr.y - at.y) / (fr.z - at.z) - 0.1) < 1e-3, 'el carro se inclina con la pendiente (10 %)');
  ok(Math.abs(capa.huellas()[0].base_m - (carro.y + 0.3)) < 1e-9, 'su huella de choque sube con él');
  const cresta = (x, z) => carro.y + 0.5 - 0.2 * Math.abs(z - carro.z);
  capa.actualizar([carro], { x: 0, z: 0, radio: 100, suelo: cresta });
  ok(bajos().every(p => p.y > cresta(p.x, p.z)), 'en una cresta, el bajo del carro no se atraviesa');
  const raros = [() => NaN, () => undefined, () => carro.y + 5];
  ok(raros.every(f => apoyoVehiculo(carro, f).y === carro.y && apoyoVehiculo(carro, f).cabeceo === 0), 'sin relieve, fuera de la vía o con un puente encima, se queda en la rasante');
  assert.throws(() => capa.actualizar([carro], { suelo: 3 }), /Suelo inválido/); n++;
  /* con la superficie de verdad del motor: una vía recta a 5 m sobre una loma que la supera en el centro */
  const sect = [{ nodos: [{ id: 'a', posicion: [0, 0], altura_m: 5 }, { id: 'b', posicion: [0, 80], altura_m: 5 }], tramos: [{ id: 'v', desde: 'a', hasta: 'b', puntos: [[0, 0], [0, 80]], ancho_m: 8, nivel: 0 }] }];
  const vias = prepararSuperficies(sect), cfg = { mar: { nivel_m: 0 }, rio: { puntos: [[-500, -500, -5], [-499, -500, -5]], ancho_m: 1 } };
  const relieve = (x, z) => 5 + 0.6 * Math.exp(-((z - 40) ** 2) / 200);
  const suelo = (x, z, ref) => superficie(cfg, vias, x, z, relieve(x, z), ref)?.y;
  const enLoma = { ...carro, x: 1.5, z: 40, y: 5.035 };
  capa.actualizar([enLoma], { x: 0, z: 0, radio: 100, suelo });
  ok(ruedas().every(p => p.y > relieve(p.x, p.z)) && bajos().every(p => p.y > relieve(p.x, p.z) + 0.1), 'con mundo/superficie.js: ninguna rueda ni el bajo del carro quedan bajo el relieve');
  capa.luces(1); ok(capa.material.userData.uLuces.value === 1, 'las farolas se pueden encender (para la noche)'); assert.throws(() => capa.luces(NaN), /Luces/);
  capa.cerrar();
}
console.log(`✓ el aspecto: ${n} pruebas`);
