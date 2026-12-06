/* Turno Cero · juego/src/manhattan.js — lo propio de Manhattan sobre el motor: la paleta, cómo se ve cada edificio, los
   árboles de los parques, los barrios, el agua y las zonas de respeto.
   - Los edificios llegan con su altura real (el 98 % medida en los datos abiertos) pero sin color. vestirSector() les da
     el aspecto de la ciudad según su uso y su altura: el vidrio de las torres, la caliza y la arenisca de los edificios de
     antes de la guerra, el ladrillo de los de pocos pisos y la piedra parda de las casas en hilera. El color sale del id
     (siempre el mismo) y las partes de un mismo edificio comparten el tono.
   - Los árboles salen de los parques que trae cada sector (sus polígonos), lejos de las vías y de los edificios, y nunca
     sobre el agua ni en un parque elevado (el High Line va sobre un viaducto: sus árboles caerían a la calle).
   - El agua: donde el relieve queda bajo el nivel del índice menos 0,1 m (el Hudson, el East River y la bahía), y los lagos
     de los parques, que llegan con su sector (crearLagunas).
   - Los puentes como puertas (F6.2): en la punta de cada puente, una valla de obra cierra el paso a la otra orilla.
   Nada se pinta en el suelo (pedido del autor del 25‑nov). */
import { dentroPoligono } from '../../../../motor-v6/src/camara/geometria.js';

/* la paleta de la zona: el suelo es el de una ciudad (concreto y andenes), no un pasto */
export const PALETAS = new Map([['zona_01', Object.freeze({ id: 'zona_01', suelo: '#8e8d86', fachadas: ['#cbbfa8'], follaje_arbol: '#58763d' })]]);

/** Un número de 0 a 1 que siempre es el mismo para el mismo texto (FNV‑1a de 32 bits). */
export function tono(texto) {
  let h = 0x811c9dc5;
  for (let i = 0; i < texto.length; i++) { h ^= texto.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0) / 4294967296;
}
const elegir = (lista, t) => lista[Math.min(lista.length - 1, Math.floor(t * lista.length))];
const VIDRIO = ['#5f7a8c', '#71889a', '#4d6476', '#8697a3', '#6a7f7c', '#55687a'];
const PIEDRA = ['#cbbfa8', '#b8a88f', '#d6ccb9', '#a99a85', '#c2b49a', '#bdb4a6'];
const PARDA = ['#6e4a3a', '#7a5444', '#5e4034', '#84604c'];
const BODEGA = ['#8d8a84', '#7f7b74', '#9a958c'];

/** El aspecto de un edificio (o de una parte): fachada, color y techo, si los datos no los traen. */
export function vestir(o) {
  if (!o || o.color || o.fachada) return o;
  const t = tono(String(o.parte_de || o.id)), t2 = tono(String(o.id) + '·'), h = o.altura_m || 0;
  o.tono = t2;
  if (o.uso === 'hito') { o.color = o.respeto ? '#4a4f55' : elegir(PIEDRA, t); o.fachada = 'revoque'; }
  else if (o.uso === 'casa') { if (t < 0.5) o.fachada = 'ladrillo'; else { o.color = elegir(PARDA, t2); o.fachada = 'casa'; } }
  else if (o.uso === 'bodega') { o.color = elegir(BODEGA, t); o.fachada = 'bodega'; }
  else if (h >= 70 || (h >= 45 && t < 0.3)) { o.color = elegir(VIDRIO, t); o.fachada = 'vidrio'; o.techo = 'plano'; }
  else if (h >= 22) { if (t < 0.4) o.fachada = 'ladrillo'; else { o.color = elegir(PIEDRA, t); o.fachada = 'revoque'; } }
  else if (t < 0.6) o.fachada = 'ladrillo';
  else { o.color = elegir(PIEDRA, t); o.fachada = 'revoque'; }
  return o;
}
/** Viste todos los edificios de un sector recién cargado (antes de que el motor arme sus lotes). */
export function vestirSector(s) { for (const o of s?.objetos || []) vestir(o); return s; }

/** El nivel bajo el cual el relieve es agua. */
export const nivelAgua = indice => (Number.isFinite(indice?.agua_por_relieve?.nivel_m) ? indice.agua_por_relieve.nivel_m : -0.05) - 0.1;

/** La altura del relieve de un sector en (x, z), bilineal, como la dibuja el motor (o NaN fuera del sector). */
export function alturaEnSector(s, x, z) {
  const r = s?.relieve, T = s?.tamano_m;
  if (!r || !Array.isArray(r.alturas_m) || !(r.nx > 1) || !(r.nz > 1) || !Array.isArray(s.origen)) return NaN;
  const u = (x - s.origen[0]) / T * (r.nx - 1), v = (z - s.origen[1]) / T * (r.nz - 1);
  if (!(u >= 0 && v >= 0 && u <= r.nx - 1 && v <= r.nz - 1)) return NaN;
  const i = Math.min(r.nx - 2, Math.floor(u)), j = Math.min(r.nz - 2, Math.floor(v)), fu = u - i, fv = v - j, A = r.alturas_m, n = r.nx;
  const a = A[j * n + i], b = A[j * n + i + 1], c = A[(j + 1) * n + i], d = A[(j + 1) * n + i + 1];
  return (a * (1 - fu) + b * fu) * (1 - fv) + (c * (1 - fu) + d * fu) * fv;
}

const distSegmento = (x, z, ax, az, bx, bz) => {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz, t = l2 > 0 ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)) : 0;
  return Math.hypot(x - ax - dx * t, z - az - dz * t);
};
const SIN_ARBOLES = /high line|viaducto|muelle|pier/i;
/** Los árboles de los parques del sector: [{ x, y, z, tipo, escala }] (el motor los dibuja en instancias). */
export function arbolesDeParques(s, agua = -0.15, { separacion = 11, maximo = 160 } = {}) {
  const out = [];
  if (!s || !Array.isArray(s.hitos)) return out;
  const cajas = (s.objetos || []).map(o => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of o.huella || []) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    return [x0 - 1.5, z0 - 1.5, x1 + 1.5, z1 + 1.5];
  });
  const vias = (s.tramos || []).filter(t => Array.isArray(t.puntos)).map(t => ({ ps: t.puntos, medio: (t.ancho_m || 8) / 2 + 1.5 }));
  for (const p of s.hitos) {
    if (out.length >= maximo) break;
    if (p?.tipo !== 'parque' || !Array.isArray(p.poligono) || p.poligono.length < 3 || (p.area_m2 || 0) < 1500 || SIN_ARBOLES.test(p.nombre || '')) continue;
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of p.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    for (let gx = x0 + separacion / 2; gx < x1 && out.length < maximo; gx += separacion) {
      for (let gz = z0 + separacion / 2; gz < z1 && out.length < maximo; gz += separacion) {
        const h1 = tono(`${p.id}:${gx}:${gz}`), h2 = tono(`${gz}:${gx}:${p.id}`);
        const x = gx + (h1 - 0.5) * separacion * 0.6, z = gz + (h2 - 0.5) * separacion * 0.6;
        if (h1 * h2 > 0.62 || !dentroPoligono(x, z, p.poligono)) continue;      // claros en el parque: no todo es bosque
        if (cajas.some(c => x > c[0] && x < c[2] && z > c[1] && z < c[3])) continue;
        if (vias.some(v => { for (let i = 1; i < v.ps.length; i++) if (distSegmento(x, z, v.ps[i - 1][0], v.ps[i - 1][1], v.ps[i][0], v.ps[i][1]) < v.medio) return true; return false; })) continue;
        const y = alturaEnSector(s, x, z);
        if (!Number.isFinite(y) || y < agua + 0.3) continue;
        out.push({ x, y, z, tipo: h1 < 0.85 ? 0 : 1, escala: 0.85 + h2 * 0.45 });
      }
    }
  }
  return out;
}

/** Los lagos de los parques (F6.2): el Reservorio, The Lake y el Harlem Meer del Central Park, y los estanques de los demás.
 *  Llegan con cada sector como lagunas (s.agua, tipo 'laguna': su polígono y su nivel, como las de Orbe en Run City). Cada
 *  sector cargado tiene su grupo de mallas planas a la altura de su nivel, que se va cuando el sector sale de la caché; en(x, z)
 *  dice si un punto cae en el agua de un lago (el relieve queda 1 m bajo el nivel: no se camina ahí). THREE llega de afuera,
 *  para que este archivo siga sin depender del dibujo. */
export function crearLagunas(THREE, padre, material, tam = 250) {
  const porSector = new Map();
  const llave = (x, z) => `V${Math.floor(x / tam)}_${Math.floor(z / tam)}`;
  return {
    poner(id, s) {
      this.quitar(id);
      const piezas = [];
      for (const w of s?.agua || []) {
        if (w?.tipo !== 'laguna' || !Array.isArray(w.poligono) || w.poligono.length < 3 || !Number.isFinite(w.nivel_m)) continue;
        let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
        for (const [x, z] of w.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
        piezas.push({ poligono: w.poligono, nivel: w.nivel_m, caja: [x0, z0, x1, z1], nombre: w.nombre || null });
      }
      if (!piezas.length) return;
      const grupo = new THREE.Group(); grupo.name = 'lagunas ' + id;
      for (const p of piezas) {
        /* la forma en el plano xy con y = −z: al girarla −90° en x queda tendida, con la cara hacia arriba y z al norte */
        const forma = new THREE.Shape(p.poligono.map(([x, z]) => new THREE.Vector2(x, -z)));
        const malla = new THREE.Mesh(new THREE.ShapeGeometry(forma).rotateX(-Math.PI / 2).translate(0, p.nivel + 0.02, 0), material);
        malla.receiveShadow = true; grupo.add(malla);
      }
      padre.add(grupo); porSector.set(id, { grupo, piezas });
    },
    quitar(id) {
      const l = porSector.get(id); if (!l) return;
      l.grupo.removeFromParent(); l.grupo.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); porSector.delete(id);
    },
    /** La laguna en (x, z), o null. Solo mira el sector de ese punto: cada trozo de un lago va en el sector que lo cortó. */
    en(x, z) {
      const l = porSector.get(llave(x, z)); if (!l) return null;
      for (const p of l.piezas) if (x >= p.caja[0] && x <= p.caja[2] && z >= p.caja[1] && z <= p.caja[3] && dentroPoligono(x, z, p.poligono)) return p;
      return null;
    },
    get total() { let n = 0; for (const l of porSector.values()) n += l.piezas.length; return n; },
  };
}

/** Los puentes como puertas (F6.2). Cada puente del índice (`puertas` de tipo 'puente') llega hasta la punta en la otra orilla,
    donde empezarán las carreteras largas y el viaje rápido (F6.4). Mientras tanto, el paso está cerrado por obras: una valla de
    lado a lado del tablero, a `antes` metros de la punta hacia Manhattan (el rumbo de la puerta). Aquí, sin dibujo: dónde va
    cada valla, su huella para lo que choca y el nombre de la orilla para el aviso. */
export function cierresDePuentes(puertas = [], { ancho = 16, antes = 8 } = {}) {
  const lista = [];
  for (const p of puertas || []) {
    if (p?.tipo !== 'puente' || !Array.isArray(p.posicion) || !Number.isFinite(p.altura_m)) continue;
    const rumbo = (Number(p.rumbo_grados) || 0) * Math.PI / 180, dx = Math.sin(rumbo), dz = Math.cos(rumbo);
    const x = p.posicion[0] + dx * antes, z = p.posicion[1] + dz * antes, y = p.altura_m;
    /* de lado a lado (perpendicular al rumbo) y 0,7 m de grueso a lo largo */
    const a = ancho / 2, e = 0.35, px = dz, pz = -dx;
    const huella = [[x - px * a - dx * e, z - pz * a - dz * e], [x + px * a - dx * e, z + pz * a - dz * e],
      [x + px * a + dx * e, z + pz * a + dz * e], [x - px * a + dx * e, z - pz * a + dz * e]];
    lista.push({ id: p.id, nombre: p.nombre || 'El puente', orilla: p.orilla || 'la otra orilla', x, y, z, rumbo, ancho,
      obstaculo: { id: 'cierre_' + p.id, huella, base: y - 1.5, tope: y + 1.4 } });
  }
  return lista;
}

/** Las vallas de los cierres en la escena: una sola malla por valla, con los colores en los vértices (una llamada de dibujo),
    que solo se ve cerca. marco: el MarcoTerritorial (el norte real); escena: donde van los modelos con lado. */
export function crearCierres(THREE, marco, escena, cierres = []) {
  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55 });
  const geometrias = new Map();
  const mallas = cierres.map(c => {
    if (!geometrias.has(c.ancho)) geometrias.set(c.ancho, vallaDeObra(THREE, c.ancho));
    const m = new THREE.Mesh(geometrias.get(c.ancho), material);
    m.name = 'cierre ' + c.id; m.castShadow = true; m.receiveShadow = true; m.visible = false;
    marco.colocarModelo(m, { x: c.x, y: c.y, z: c.z }, c.rumbo); escena.add(m);
    return m;
  });
  return {
    /** Se ven solo a menos de `lejos` metros: la niebla esconde lo demás y no se gasta en dibujarlas. */
    mostrar(x, z, lejos = 700) { cierres.forEach((c, i) => { mallas[i].visible = Math.hypot(c.x - x, c.z - z) < lejos; }); },
    /** El cierre a menos de `radio` metros y a la altura de su tablero (no el que pasa por debajo, por el agua), o null. */
    cerca(x, y, z, radio = 70) {
      for (const c of cierres) if (Math.abs(y - c.y) < 5 && Math.hypot(c.x - x, c.z - z) < radio) return c;
      return null;
    },
  };
}

/** Una valla de obra de `ancho` metros: dos largueros de franjas rojas y blancas de 1 m y los postes, a lo largo del eje x
    local, con el frente hacia +z (Manhattan). Cajas unidas en una geometría con colores por vértice. */
function vallaDeObra(THREE, ancho) {
  const ROJO = [0.78, 0.1, 0.08], BLANCO = [0.92, 0.92, 0.88], GRIS = [0.22, 0.23, 0.25], cajas = [];
  const n = Math.max(2, Math.round(ancho)), paso = ancho / n;
  for (const alto of [0.55, 1.05]) {
    for (let i = 0; i < n; i++) cajas.push({ w: paso, h: 0.22, d: 0.08, x: -ancho / 2 + paso * (i + 0.5), y: alto, z: 0, color: i % 2 ? BLANCO : ROJO });
  }
  const postes = Math.max(2, Math.round(ancho / 4) + 1);
  for (let i = 0; i < postes; i++) cajas.push({ w: 0.12, h: 1.5, d: 0.12, x: -ancho / 2 + ancho * i / (postes - 1), y: 0.45, z: -0.1, color: GRIS });
  const pos = [], nor = [], col = [];
  for (const c of cajas) {
    const g = new THREE.BoxGeometry(c.w, c.h, c.d).translate(c.x, c.y, c.z).toNonIndexed();
    const p = g.attributes.position.array, q = g.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(q[i], q[i + 1], q[i + 2]); col.push(c.color[0], c.color[1], c.color[2]); }
    g.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}

/** Los barrios del índice (polígonos), para decir en cuál está el jugador. */
export function crearBarrios(lista = []) {
  const barrios = lista.filter(b => Array.isArray(b?.poligono) && b.poligono.length >= 3).map(b => {
    let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity;
    for (const [x, z] of b.poligono) { x0 = Math.min(x0, x); z0 = Math.min(z0, z); x1 = Math.max(x1, x); z1 = Math.max(z1, z); }
    return { nombre: b.nombre, poligono: b.poligono, caja: [x0, z0, x1, z1] };
  });
  let ultimo = null;
  return {
    /** El nombre del barrio en (x, z), o null. Mira primero el último (casi siempre es el mismo). */
    en(x, z) {
      const dentro = b => x >= b.caja[0] && x <= b.caja[2] && z >= b.caja[1] && z <= b.caja[3] && dentroPoligono(x, z, b.poligono);
      if (ultimo && dentro(ultimo)) return ultimo.nombre;
      ultimo = barrios.find(dentro) || null;
      return ultimo?.nombre || null;
    },
    get total() { return barrios.length; },
  };
}

/** Las zonas de respeto (el Memorial del 11 de Septiembre): la caja de cada objeto con `respeto`, con 25 m alrededor. */
export function zonasDeRespeto(objetos, margen = 25) {
  const porGrupo = new Map();
  for (const o of objetos) {
    if (!o?.respeto || !Array.isArray(o.huella)) continue;
    const k = o.parte_de || o.id, z = porGrupo.get(k) || { nombre: o.nombre || 'Memorial', caja: [Infinity, Infinity, -Infinity, -Infinity] };
    for (const [x, zz] of o.huella) { z.caja[0] = Math.min(z.caja[0], x); z.caja[1] = Math.min(z.caja[1], zz); z.caja[2] = Math.max(z.caja[2], x); z.caja[3] = Math.max(z.caja[3], zz); }
    porGrupo.set(k, z);
  }
  return [...porGrupo.values()].map(z => ({ nombre: z.nombre, caja: [z.caja[0] - margen, z.caja[1] - margen, z.caja[2] + margen, z.caja[3] + margen] }));
}
export const enZona = (zonas, x, z) => zonas.find(q => x >= q.caja[0] && x <= q.caja[2] && z >= q.caja[1] && z <= q.caja[3]) || null;
