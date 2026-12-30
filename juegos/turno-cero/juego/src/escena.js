/* Turno Cero · juego/src/escena.js — la escena jugable de Turno Cero 6 (F6.1 y F6.2): caminar, correr y manejar por
   Manhattan (la isla entera, craqueada por tandas), sobre Motor City 6 (motor-v6/, el mismo motor de Run City):
   - el mundo por sectores del motor (mundo/sectores-3d.js), con el formato 2 que el trabajador ya decodifica;
   - el norte real (mundo/marco-territorial.js): el Hudson queda al occidente y el East River al oriente, sin espejo;
   - la cámara única del § 5 (camara/camara.js), la palanca y los gestos (entrada/), la física arcade (fisica/arcade.js),
     la transparencia de lo que tapa (render/oclusion.js), la luz (render/iluminacion.js) y el guardado versionado;
   - el agua de la bahía y los ríos: un plano al nivel del índice, del tamaño de sus límites (no el de Guatapé);
   - los carros estacionados junto al andén, para subirse y bajarse (F o el botón), y el GPS por cuadras, con una flecha
     (nada se pinta en el suelo);
   - el Memorial del 11 de Septiembre y la Tumba de Grant son zonas de respeto: se entra a pie, despacio;
   - los lagos de los parques (el Reservorio, The Lake, el Harlem Meer…) llegan con su sector y no se pisan;
   - los puentes son las puertas de la isla (F6.2): en su punta, en la otra orilla, una valla cierra el paso por obras hasta
     que lleguen las carreteras largas y el viaje rápido (F6.4).
   El tránsito de un solo sentido y la persecución son de Eón; el arte y la interfaz 18+ de Gemini; la historia llega con
   el guion aprobado (F6.3). Este archivo no sabe nada de Run City: nada de Turno Cero entra a los juegos de la familia. */
import * as THREE from '../../../../motor-v6/src/render/three.js';
import { MundoSectores } from '../../../../motor-v6/src/mundo/sectores-3d.js';
import { normalizarIndice } from '../../../../motor-v6/src/mundo/sector-formato.js';
import { MarcoTerritorial } from '../../../../motor-v6/src/mundo/marco-territorial.js';
import { Bucle, mezclar } from '../../../../motor-v6/src/nucleo/bucle.js';
import { Calidad } from '../../../../motor-v6/src/nucleo/calidad.js';
import { Camara } from '../../../../motor-v6/src/camara/camara.js';
import { aplicarPose } from '../../../../motor-v6/src/camara/three.js';
import { Obstaculos, proyectar } from '../../../../motor-v6/src/camara/geometria.js';
import { crearOclusion } from '../../../../motor-v6/src/render/oclusion.js';
import { crearIluminacion, PERFIL_LUZ } from '../../../../motor-v6/src/render/iluminacion.js';
import { crearPosproceso } from '../../../../motor-v6/src/render/posproceso.js';
import { crearCieloAtmosfera } from '../../../../motor-v6/src/render/cielo-atmosfera.js';
import { sincronizarPro } from '../../../../motor-v6/src/render/materiales-pro.js';
import { Controles } from '../../../../motor-v6/src/entrada/controles.js';
import { ajustesControl } from '../../../../motor-v6/src/entrada/preferencias.js';
import { ESQUEMAS } from '../../../../motor-v6/src/entrada/esquemas.js';
import { moverArcade } from '../../../../motor-v6/src/fisica/arcade.js';
import { SonidoRodar } from '../../../../motor-v6/src/sonido/rodar.js';
import { guardian } from '../../../../motor-v6/src/sonido/guardian.js';
import { PIE, ESTACIONABLES, IDS, PINTURAS, porId, aPie, conMotor, perfil, cuerpo, huella } from './vehiculos.js';
import { crearModelo, animarPersona, sentar } from './modelos.js';
import { partida, MUNDO } from './partida.js';
import { PALETAS, vestirSector, arbolesDeParques, crearBarrios, crearLagunas, cierresDePuentes, crearCierres, nivelAgua, zonasDeRespeto, enZona, tono } from './manhattan.js';
import { Calles } from './calles.js';
import { crearGPS, seguirRuta, enCuadras } from './gps.js';
import { texto, lenguajeSuave, fijarLenguaje } from './aviso-18.js';
import { crearPersecucion } from './persecucion.js';

const $ = id => document.getElementById(id);
const NOMBRE_ESQUEMA = { directo: 'directo', manubrio: 'manubrio', avanza: 'avanza solo' };
const MAX_ESTACIONADOS = 8;

export async function iniciar({ datos }) {
  const base = datos instanceof URL ? datos : new URL(datos, location.href);
  const leer = async f => { const r = await fetch(new URL(f, base)); if (!r.ok) throw new Error('falta ' + f); return r.json(); };
  const indice = normalizarIndice(await leer('indice.json'));
  if (!Array.isArray(indice.limites) || indice.limites.length !== 4) throw new Error('el índice no trae sus límites');
  /* el GPS es una ayuda: si su red no llega, Manhattan se juega igual */
  let gps = null;
  try { if (indice.red_gps) gps = crearGPS(await leer(indice.red_gps)); } catch (e) { console.warn('Manhattan sigue sin GPS:', e.message); }
  const AGUA = nivelAgua(indice), [LX0, LZ0, LX1, LZ1] = indice.limites;
  const ini = indice.inicio?.posicion || [(LX0 + LX1) / 2, (LZ0 + LZ1) / 2];
  const SALIDA = Object.freeze({ x: ini[0], z: ini[1], rumbo: (indice.inicio?.rumbo_grados || 0) * Math.PI / 180 });
  /* los puentes como puertas (F6.2): el paso a la otra orilla está cerrado por obras hasta las carreteras largas (F6.4) */
  const CIERRES = cierresDePuentes(indice.puertas), cierrePor = new Map(CIERRES.map(c => [c.id, c]));
  const DESTINOS = [
    /* a un puente se llega hasta su valla, no hasta la punta que queda detrás */
    ...(indice.puertas || []).filter(p => Array.isArray(p.posicion)).map(p => {
      const c = cierrePor.get(p.id);
      return { id: p.id, nombre: p.nombre, x: c ? c.x : p.posicion[0], z: c ? c.z : p.posicion[1] };
    }),
    ...(gps ? gps.hitos.filter(h => !h.id.startsWith('parque')) : []),
  ];

  /* ---- el dibujo ---- */
  const renderer = new THREE.WebGLRenderer({ canvas: $('cv'), antialias: false, powerPreference: 'high-performance' });
  const nivelLuz = v => (v >= 1 ? 'alta' : v >= 0.75 ? 'media' : 'baja');
  let luz = null, cielo = null, post = null;
  /* la calidad manda en todo el acabado: luz y sombras, cielo (nubes a pasos o planas) y la hoja final (en baja no hay hoja) */
  const ponerNivel = n => { luz?.calidad(n); cielo?.cambiarCalidad(n); if (post) { post.cambiarCalidad(n); post.activo = n !== 'baja'; } };
  const calidad = new Calidad({ maximo: Math.min(1.5, devicePixelRatio || 1), alCambiar: v => { renderer.setPixelRatio(v); renderer.setSize(innerWidth, innerHeight, false); ponerNivel(nivelLuz(v)); } });
  renderer.setPixelRatio(calidad.valor);
  const escena = new THREE.Scene();
  const marco = new MarcoTerritorial({ norteCorrecto: true });
  const mundoEscena = marco.raiz(THREE, escena);
  const dir = PERFIL_LUZ.sol.direccion;
  luz = crearIluminacion({ renderer, escena, perfil: { sol: { direccion: [dir[0], dir[1], -dir[2]] } } });
  cielo = crearCieloAtmosfera({ renderer, escena, luz, calidad: nivelLuz(calidad.valor) });
  post = crearPosproceso(renderer, { calidad: nivelLuz(calidad.valor), preset: 'tarde' });
  Object.assign(post.ajustes.niebla, { densidad: 0.0007, ruido: 0.35 });
  ponerNivel(nivelLuz(calidad.valor));
  /* la calidad a gusto: automática (el regulador decide) o fija; se recuerda en este celular */
  const CALIDADES = [null, 'alta', 'media', 'baja'], RESOLUCION = { alta: Math.min(1.5, devicePixelRatio || 1), media: 1, baja: 0.7 };
  let calidadFija = null;
  try { const c = localStorage.getItem('turno-cero.calidad'); calidadFija = CALIDADES.includes(c) ? c : null; } catch { /* sin almacenamiento */ }
  const fijarCalidad = c => {
    calidadFija = c;
    try { if (c) localStorage.setItem('turno-cero.calidad', c); else localStorage.removeItem('turno-cero.calidad'); } catch { /* sin almacenamiento */ }
    renderer.setPixelRatio(c ? RESOLUCION[c] : calidad.valor); renderer.setSize(innerWidth, innerHeight, false);
    ponerNivel(c || nivelLuz(calidad.valor));
  };
  if (calidadFija) fijarCalidad(calidadFija);

  /* ---- el mundo: los sectores del motor, vestidos de Manhattan al llegar, con los árboles de sus parques ---- */
  const oc = crearOclusion(THREE);
  const mundo = new MundoSectores({
    indice, paletas: PALETAS, maxVerticesLote: 500000,   /* las cuadras densas del Distrito Financiero pasan de los 120 000 vértices */
    opcionesCarga: { baseURL: base, tope: Math.min(44, indice.sectores.length), concurrencia: 3,
      alCargar: (id, s) => { vestirSector(s); lagunas.poner(id, s); }, alExpulsar: id => lagunas.quitar(id) },
    generico: ({ sector }) => ({ objetos: [], arboles: arbolesDeParques(sector, AGUA) }),
    alCrearMalla: (tipo, malla) => { if (tipo === 'edificio') oc.fantasma(malla); },
  });
  mundoEscena.add(mundo.raiz);
  /* el agua: un plano al nivel del índice, con 3 km de más alrededor de los límites (la niebla esconde su borde) */
  const MARGEN_AGUA = 3000;
  const agua = new THREE.Mesh(new THREE.PlaneGeometry(LX1 - LX0 + 2 * MARGEN_AGUA, LZ1 - LZ0 + 2 * MARGEN_AGUA).rotateX(-Math.PI / 2),
    new THREE.MeshStandardMaterial({ color: '#3d6577', roughness: 0.32, metalness: 0.05 }));
  agua.position.set((LX0 + LX1) / 2, AGUA + 0.1, (LZ0 + LZ1) / 2); agua.receiveShadow = true; agua.name = 'agua';
  mundoEscena.add(agua);
  /* los lagos de los parques (el Reservorio, The Lake, el Harlem Meer…): llegan y se van con su sector, con el mismo material */
  const lagunas = crearLagunas(THREE, mundoEscena, agua.material, indice.tamano_m || 250);
  /* las vallas de los puentes: modelos con lado, fuera de la raíz reflejada, colocados con el marco */
  const cierres = crearCierres(THREE, marco, escena, CIERRES);

  /* ---- el jugador ---- */
  const ids = IDS, guardado = partida(ids, { limites: indice.limites });
  let V = PIE, pintura = null, estado = { ...SALIDA, velocidad: 0, w: 0 }, anterior = { ...estado }, y = 0, yAnterior = 0;
  let destino = null, recorrido = 0;
  const previa = guardado.leer();
  if (previa) {
    estado = { x: previa.x, z: previa.z, rumbo: previa.rumbo, velocidad: 0, w: 0 }; anterior = { ...estado };
    V = porId(previa.vehiculo) || PIE; pintura = aPie(V) ? null : previa.color || PINTURAS[V.id][0];
    destino = DESTINOS.find(d => d.id === previa.destino) || null; recorrido = previa.recorrido || 0;
  }
  let listo = false, jugo = false, primerSuelo = true, porValidar = !!previa, estadoMundo = { listo: false }, buscarEn = 0;
  let choques = 0, avisoChoque = -10, enRespeto = null, cierreAvisado = null, pausa = false, cuadros = 0, guardadoEn = 0;
  const avatar = new THREE.Group(); avatar.name = 'jugador'; escena.add(avatar);
  let persona = null;
  const conSombra = o => o.traverse(m => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
  function vestirAvatar() {
    avatar.clear(); persona = null;
    let m;
    if (aPie(V)) { m = persona = crearModelo('persona'); }
    else {
      m = crearModelo(V.forma, { color: pintura || PINTURAS[V.id][0] });
      if (V.id === 'moto') { persona = sentar(crearModelo('persona')); persona.position.set(0, -0.04, -0.28); m.add(persona); }
    }
    conSombra(m); avatar.add(m);
  }
  vestirAvatar();

  /* ---- la cámara y lo que choca: los edificios, los troncos de los árboles y los carros estacionados ---- */
  const threeCam = new THREE.PerspectiveCamera(50, 1, 0.3, 2000);
  const obst = new Obstaculos(), troncos = new Obstaculos({ celda: 16 }), autos = new Obstaculos({ celda: 16 });
  const cam = new Camara({ colisiones: obst, terreno: (x, z) => mundo.altura(x, z), aspecto: innerWidth / innerHeight, norteCorrecto: true });
  const calles = new Calles(), barrios = crearBarrios(indice.barrios);
  let revisionObst = -1, zonas = [];
  function actualizarObstaculos() {
    if (mundo.revision === revisionObst) return;
    revisionObst = mundo.revision; obst.limpiar(); troncos.limpiar();
    const objetos = [...mundo.objetos()];
    for (const o of objetos) if (Number.isFinite(o.base_m) && Number.isFinite(o.altura_m) && o.altura_m > 0) obst.agregar(o);
    for (const c of CIERRES) obst.agregar(c.obstaculo);
    for (const a of mundo.arboles()) troncos.agregar({ huella: [[a.x - 0.3, a.z - 0.3], [a.x + 0.3, a.z - 0.3], [a.x + 0.3, a.z + 0.3], [a.x - 0.3, a.z + 0.3]], base: a.y - 0.5, tope: a.y + 2.2 });
    zonas = zonasDeRespeto(objetos);
    calles.reconstruir(mundo.cargador.cache.values());
  }
  const medir = () => { renderer.setSize(innerWidth, innerHeight, false); cam.aspecto = innerWidth / innerHeight; threeCam.aspect = cam.aspecto; threeCam.updateProjectionMatrix(); };
  addEventListener('resize', medir); medir();

  /* ---- el suelo: el relieve, las vías (y sus puentes) y el agua. Sin referencia se elige lo de abajo, no el puente ---- */
  function pisoInfo(x, z, ref = y) {
    const suelo = mundo.altura(x, z);
    let mejor = null;
    const considerar = (yy, nivel, via) => {
      if (!Number.isFinite(yy)) return;
      const d = ref === null || ref === undefined ? (nivel > 0 ? 1000 + yy : yy) : Math.abs(yy - ref);
      if (!mejor || d < mejor.d - 1e-6) mejor = { y: yy, nivel, via, d };
    };
    for (const v of calles.bajo(x, z, suelo)) considerar(v.y, v.nivel, v.via);
    if (Number.isFinite(suelo) && suelo >= AGUA && !lagunas.en(x, z)) considerar(suelo, 0, null);
    return mejor;
  }
  const piso = (x, z, ref) => pisoInfo(x, z, ref)?.y;
  /** Si el cuerpo de `v` en (x, z) con ese rumbo choca con un edificio, un tronco o un carro estacionado. */
  function choca(x, h, z, rumbo = estado.rumbo, v = V) {
    const c = cuerpo(v, x, z, rumbo), yy = h + 0.9;
    for (const p of c.puntos) {
      const q = { x: p.x, y: yy, z: p.z };
      if (obst.contiene(q, c.radio) !== null || troncos.contiene(q, c.radio * 0.6) !== null || autos.contiene(q, c.radio) !== null) return true;
    }
    return false;
  }
  /** El sitio libre más cercano (en anillos de 3 m, hasta 150 m), en el suelo y no en un puente. */
  function lugarLibre(x0, z0, rumbo = estado.rumbo, v = V) {
    for (let r = 0; r <= 150; r += 3) {
      const n = r === 0 ? 1 : Math.min(48, Math.ceil(2 * Math.PI * r / 3));
      for (let i = 0; i < n; i++) {
        const a = i / n * Math.PI * 2, x = x0 + Math.sin(a) * r, z = z0 + Math.cos(a) * r, p = pisoInfo(x, z, null);
        if (p && p.nivel <= 0 && x >= LX0 && x < LX1 && z >= LZ0 && z < LZ1 && !choca(x, p.y, z, rumbo, v)) return { x, z, y: p.y };
      }
    }
    return null;
  }
  const objetivo = () => ({ x: estado.x, y, z: estado.z, rumbo: estado.rumbo, rapidez: estado.velocidad });
  cam.colocar(objetivo());

  /* ---- la huida (la demo del 9‑dic): las patrullas, las estrellas, el nitro y el derrape (persecucion.js) ---- */
  const huida = crearPersecucion({ THREE, escena, marco, crearModelo, conSombra, pisoInfo, choca, lugarLibre, obstaculos: obst, avisar: (...a) => avisar(...a),
    sonido: { get ctx() { return sonido.ctx; }, get activo() { return sonido.activo; } } });
  /* ?demo=huida: se empieza en un sedán y la policía llega a los pocos segundos (el enlace de la demo) */
  let demoHuida = new URLSearchParams(location.search).get('demo') === 'huida' ? 1 : 0;
  cam.fijarZoom(0.8);   // a pie, cerca, casi en tercera persona (como en los GTA en 3D); en un vehículo, la persecución

  /* ---- los carros estacionados junto al andén: aparecen a 45–150 m, se van lejos de la vista; el que dejas se queda ---- */
  const estacionados = [];
  let numAuto = 0, siguienteEstacion = 0;
  function rehacerAutos() {
    autos.limpiar();
    for (const e of estacionados) autos.agregar({ id: e.id, huella: huella(e.v, e.x, e.z, e.rumbo), base: e.y - 0.2, tope: e.y + e.v.alto });
  }
  function estacionar(v, color, x, z, yy, rumbo, propio = false) {
    const modelo = crearModelo(v.forma, { color }); conSombra(modelo);
    marco.colocarModelo(modelo, { x, y: yy, z }, rumbo); escena.add(modelo);
    const e = { id: 'auto' + (++numAuto), v, color, x, z, y: yy, rumbo, modelo, propio };
    estacionados.push(e); rehacerAutos(); return e;
  }
  function quitarEstacionado(e) {
    const i = estacionados.indexOf(e); if (i < 0) return;
    estacionados.splice(i, 1); e.modelo.removeFromParent(); rehacerAutos();
  }
  function poblar(t) {
    if (t < siguienteEstacion || !listo) return;
    siguienteEstacion = t + 0.6;
    for (const e of [...estacionados]) if (Math.hypot(e.x - estado.x, e.z - estado.z) > (e.propio ? 600 : 300)) quitarEstacionado(e);
    if (estacionados.length >= MAX_ESTACIONADOS) return;
    const v = ESTACIONABLES[Math.floor(Math.random() * ESTACIONABLES.length)];
    const c = calles.alAzar(estado.x, estado.z, 45, 150, Math.random, v.ancho);
    if (!c || estacionados.some(e => Math.hypot(e.x - c.x, e.z - c.z) < 8)) return;
    const p = pisoInfo(c.x, c.z, null);
    if (!p || p.nivel > 0 || choca(c.x, p.y, c.z, c.rumbo, v) || enZona(zonas, c.x, c.z)) return;
    const pinturas = PINTURAS[v.id], color = pinturas[Math.floor(tono(c.x.toFixed(1) + ':' + c.z.toFixed(1)) * pinturas.length)];
    estacionar(v, color, c.x, c.z, p.y, c.rumbo);
  }
  /* el estacionado más cercano al que camina, a menos de 1,8 m de su carrocería */
  function cercano() {
    let mejor = null, dm = Infinity;
    for (const e of estacionados) {
      const c = cuerpo(e.v, e.x, e.z, e.rumbo);
      for (const p of c.puntos) { const d = Math.hypot(p.x - estado.x, p.z - estado.z) - c.radio; if (d < dm) { dm = d; mejor = e; } }
    }
    return dm < 1.8 ? mejor : null;
  }

  /* ---- subir y bajar ---- */
  let ruta = null, rutaK = 1, rutaEn = -10, guia = null;
  const olvidarRuta = () => { ruta = null; rutaK = 1; rutaEn = -10; };   /* se rehace en el próximo paso (a pie se puede ir por las peatonales) */
  function subirBajar() {
    if (pausa || !listo) return;
    if (aPie(V)) {
      const e = cercano(); if (!e) return;
      const zr = enZona(zonas, e.x, e.z);
      if (zr) { avisar(texto('respetoVehiculo', { lugar: zr.nombre })); return; }
      quitarEstacionado(e);
      V = e.v; pintura = e.color;
      estado = { x: e.x, z: e.z, rumbo: e.rumbo, velocidad: 0, w: 0 }; anterior = { ...estado }; y = yAnterior = e.y;
      vestirAvatar(); olvidarRuta(); avisar(texto('subir'));
    } else {
      if (estado.velocidad > 1) { avisar(texto('frenaParaBajar')); return; }
      /* el que maneja se baja por la izquierda; si no hay espacio, por la derecha, adelante o atrás */
      const sx = Math.sin(estado.rumbo), sz = Math.cos(estado.rumbo), a = V.ancho / 2 + 0.6, l = V.largo / 2 + 0.6;
      const opciones = [[-sz * a, sx * a], [sz * a, -sx * a], [sx * l, sz * l], [-sx * l, -sz * l]];
      const carro = V, color = pintura, x0 = estado.x, z0 = estado.z, r0 = estado.rumbo, y0 = y;
      for (const [dx, dz] of opciones) {
        const x = x0 + dx, z = z0 + dz, p = pisoInfo(x, z, y0);
        if (!p || Math.abs(p.y - y0) > 0.6 || choca(x, p.y, z, r0, PIE)) continue;
        estacionar(carro, color, x0, z0, y0, r0, true);
        if (choca(x, p.y, z, r0, PIE)) { quitarEstacionado(estacionados[estacionados.length - 1]); continue; }
        V = PIE; pintura = null;
        estado = { x, z, rumbo: r0, velocidad: 0, w: 0 }; anterior = { ...estado }; y = yAnterior = p.y;
        vestirAvatar(); olvidarRuta(); return;
      }
      avisar(texto('sinEspacio'));
    }
  }

  /* ---- los controles ---- */
  const ajustes = ajustesControl({ clave: 'turno-cero.controles' });
  let frenoTactil = false, correrTactil = false;
  const controles = new Controles({ superficie: $('cv'), camara: cam, ajustes, alRecomendar: (r, aplicar) => avisar(r.texto, aplicar), alPulsar: codigo => {
    if (codigo === 'KeyP' || codigo === 'Escape') pausar();
    else if (pausa) return;
    else if (codigo === 'KeyF') subirBajar();
    else if (codigo === 'KeyG') abrirPanel('panelDestinos');
  } });

  /* ---- el paso fijo (60 Hz) ---- */
  function paso(dt) {
    anterior = { ...estado }; yAnterior = y;
    const c = controles.paso(dt, { aPie: aPie(V) });
    if (!listo || mundo.cargador.fatal) { estado = { ...estado, velocidad: 0 }; cam.paso(dt, objetivo()); return; }
    const t = bucle.t, zona = enZona(zonas, estado.x, estado.z);
    /* la zona se compara por su nombre: al cargar otro sector se rehacen las zonas (objetos nuevos), y el aviso no se repite */
    if (zona && aPie(V) && enRespeto !== zona.nombre) avisar(texto('respeto', { lugar: zona.nombre }));
    enRespeto = zona ? zona.nombre : null;
    /* el cierre de un puente: el aviso una vez al acercarse (a 70 m) y otra vez solo después de alejarse más de 140 m */
    const cierre = cierres.cerca(estado.x, y, estado.z, cierreAvisado ? 140 : 70);
    if (!cierre) cierreAvisado = null;
    else if (cierreAvisado !== cierre.id) { cierreAvisado = cierre.id; avisar(texto('puenteCerrado', { puente: cierre.nombre, orilla: cierre.orilla })); }
    const frenar = frenoTactil || (c.accion && !aPie(V)), enVehiculo = !aPie(V);
    /* la cámara: en un vehículo, la de persecución (detrás y un poco arriba); a pie, la de siempre, cerca */
    if (enVehiculo !== cam.enCarrera) { if (enVehiculo) cam.entrarCarrera(); else cam.salirCarrera(); }
    const derrapa = huida.derrape(c.mover, frenar, enVehiculo, estado);
    const P = huida.perfil(perfil(V, { correr: (c.correr || correrTactil) && !zona }), enVehiculo);
    const nuevo = huida.trasMover(moverArcade(estado, frenar && !derrapa ? { ...c.mover, freno: true } : c.mover, dt, P), dt);
    /* el suelo y lo que choca: no al agua, no escalones de más de medio metro, y se desliza por las paredes. En un vehículo
       no se entra a la zona de respeto (si ya se estaba dentro, se puede salir), salvo por la calle de carros que pasa al lado:
       Riverside Drive se abre en dos alrededor de la Tumba de Grant */
    const intento = (x, z, rumbo) => {
      const info = pisoInfo(x, z); if (!info) return null;
      const h = info.y, salto = Math.abs(h - y), d = Math.hypot(x - estado.x, z - estado.z);
      if (salto > Math.max(0.5, d * 0.65)) return null;
      const porLaCalle = info.via && info.via.red === 'vial' && info.via.tipo !== 'peatonal' && !info.via.restringido;
      const zr = !aPie(V) && !zona && !porLaCalle ? enZona(zonas, x, z) : null;
      if (zr) { if (t - avisoChoque > 4) { avisoChoque = t; avisar(texto('respetoVehiculo', { lugar: zr.nombre })); } return null; }
      return choca(x, h, z, rumbo) ? null : h;
    };
    let h = intento(nuevo.x, nuevo.z, nuevo.rumbo);
    const x0 = estado.x, z0 = estado.z;
    if (h !== null) estado = nuevo;
    else if ((h = intento(nuevo.x, estado.z, nuevo.rumbo)) !== null) estado = { ...nuevo, z: estado.z, velocidad: nuevo.velocidad * 0.75 };
    else if ((h = intento(estado.x, nuevo.z, nuevo.rumbo)) !== null) estado = { ...nuevo, x: estado.x, velocidad: nuevo.velocidad * 0.75 };
    else {
      if (!aPie(V) && nuevo.velocidad > 7) { choques++; huida.choque(nuevo.velocidad); if (t - avisoChoque > 4) { avisoChoque = t; avisar(texto('choque')); } }
      /* contra la pared se puede girar en el sitio, si al girar no se mete en ella */
      const gira = !choca(estado.x, y, estado.z, nuevo.rumbo);
      estado = { ...estado, velocidad: 0, rumbo: gira ? nuevo.rumbo : estado.rumbo, w: gira ? nuevo.w : 0 };
      h = null;
    }
    if (h !== null && h !== undefined) y = h;
    /* la huida: las patrullas se mueven y, si una lo embiste, el empujón se aplica con los mismos choques del jugador */
    const golpe = huida.paso(dt, estado, y, enVehiculo, perfil(V).velocidadMax);
    if (golpe) {
      const gx = estado.x + golpe.dx, gz = estado.z + golpe.dz, gi = pisoInfo(gx, gz);
      if (gi && Math.abs(gi.y - y) < 0.6 && !choca(gx, gi.y, gz, estado.rumbo)) { estado = { ...estado, x: gx, z: gz }; y = gi.y; }
      estado = { ...estado, velocidad: estado.velocidad * golpe.frenar };
    }
    if (demoHuida && listo && enVehiculo && (demoHuida += dt) > 3.5) { demoHuida = 0; huida.empezar(estado); }
    recorrido += Math.hypot(estado.x - x0, estado.z - z0);
    poblar(t); guiar(t);
    if (t - guardadoEn > 45) { guardadoEn = t; escribirPartida(); }
    cam.paso(dt, objetivo());
  }

  /* ---- el GPS: la ruta por las vías, la flecha y la distancia en cuadras ---- */
  function guiar(t) {
    if (!destino) { guia = null; return; }
    const recta = Math.hypot(destino.x - estado.x, destino.z - estado.z);
    if (recta < 25) { avisar(texto('llegaste', { destino: destino.nombre })); fijarDestino(null); return; }
    /* la ruta se pide al poner el destino, al subir o bajar, y si el jugador se sale más de 45 m (cada 1,5 s a lo sumo); si no
       hay camino, se vuelve a buscar cada 3 s y mientras tanto la flecha apunta derecho al destino */
    if (gps && (!ruta || (guia && guia.fuera > 45)) && t - rutaEn > (ruta ? 1.5 : 3)) { ruta = gps.ruta(estado, destino, { aPie: aPie(V) }); rutaK = 1; rutaEn = t; }
    if (ruta) { guia = seguirRuta(ruta, estado.x, estado.z, rutaK); rutaK = guia.k; }
    else guia = { tx: destino.x, tz: destino.z, restante: recta, fuera: 0, k: 1 };
  }
  function fijarDestino(d) {
    destino = d; guia = null; olvidarRuta();
    $('gps').hidden = !d; $('quitarDestino').disabled = !d;
    for (const b of $('listaDestinos').children) b.setAttribute('aria-pressed', String(!!d && b.dataset.destino === d.id));
  }

  /* ---- el dibujo de cada cuadro ---- */
  const hud = {};
  const poner = (clave, el, f, v) => { if (hud[clave] !== v) { hud[clave] = v; f(el, v); } };
  const fijarTexto = (el, v) => { el.textContent = v; };
  /* lo que impide seguir cargando, dicho al jugador (como en Run City): el trabajador caído, un sector que hace falta y no
     llegó (sin red: se vuelve a pedir solo cada 8 s y al volver la conexión) o datos que no se pueden armar */
  function fallaCarga(e) {
    const c = e.carga;
    if (c?.fatal) return { tipo: 'cargador', texto: 'No se pudo cargar Manhattan: el cargador se detuvo. Toca Reintentar.' };
    if (c?.faltantes?.some(id => c.fallos.includes(id))) return { tipo: 'red', texto: 'No se pudo cargar esta parte de Manhattan. Se vuelve a intentar sola; también puedes tocar Reintentar.' };
    if (e.errores?.length) return { tipo: 'datos', texto: 'No se pudo cargar Manhattan: hay un error en sus datos.' };
    return null;
  }
  let reintentoEn = 0, calleEn = 0, cercaDe = null;
  const medidas = { cuadros: 0, dentro: 0, fuera: 0, tapado: 0, tiempos: [], ultimo: 0 };
  function dibujar(alfa, dt) {
    if (listo && !pausa && !calidadFija) calidad.cuadro(dt * 1000);
    const radioVisible = Math.max(260, Math.min(560, (cam.estado().distancia || 36) * 3 + 160));
    if (mundo.cargador.fatal) estadoMundo = mundo.estado();
    else { mundo.actualizar({ x: estado.x, z: estado.z, rumbo: estado.rumbo, radio: radioVisible + 250, radioVisible }); estadoMundo = mundo.procesar({ maxLotes: listo ? 2 : 4 }); }
    actualizarObstaculos(); cierres.mostrar(estado.x, estado.z);
    const h = piso(estado.x, estado.z, porValidar || primerSuelo ? null : y);
    listo = estadoMundo.listo && h !== undefined;
    /* el primer suelo (y la partida guardada): si cae en el agua o en un edificio, al sitio libre más cercano; si no hay,
       a la Terminal Whitehall a pie */
    if (estadoMundo.listo && (porValidar || primerSuelo) && cuadros >= buscarEn) {
      buscarEn = cuadros + 20;
      const libre = lugarLibre(estado.x, estado.z);
      if (libre) {
        estado = { ...estado, x: libre.x, z: libre.z, velocidad: 0, w: 0 }; anterior = { ...estado }; y = yAnterior = libre.y;
        porValidar = primerSuelo = false; listo = true;
        /* la demo de la huida empieza en un sedán, en la calle libre más cercana */
        if (demoHuida === 1 && aPie(V)) {
          const sedan = porId('sedan'), en = lugarLibre(estado.x, estado.z, estado.rumbo, sedan);
          if (en) { V = sedan; pintura = PINTURAS.sedan[1]; vestirAvatar(); estado = { ...estado, x: en.x, z: en.z, velocidad: 0, w: 0 }; anterior = { ...estado }; y = yAnterior = en.y; }
          demoHuida = 1e-3;
        }
        cam.colocar(objetivo());
      } else {
        if (porValidar) { estado = { ...SALIDA, velocidad: 0, w: 0 }; anterior = { ...estado }; V = PIE; pintura = null; vestirAvatar(); porValidar = false; }
        listo = false;
      }
    } else if (porValidar || primerSuelo) listo = false;
    if (listo) jugo = true;
    const pA = { x: mezclar(anterior.x, estado.x, alfa), y: mezclar(yAnterior, y, alfa), z: mezclar(anterior.z, estado.z, alfa) };
    marco.colocarModelo(avatar, pA, estado.rumbo);
    if (persona && aPie(V)) animarPersona(persona, bucle.t, pausa ? 0 : estado.velocidad);
    const pose = cam.pose(alfa); aplicarPose(threeCam, pose, { marco });
    huida.dibujar(dt, estado, pA.y, avatar, threeCam); huida.interfaz(!aPie(V), listo);
    oc.actualizar(marco.oclusion(pose.oclusion));
    luz.seguir(avatar.position.x, avatar.position.y, avatar.position.z, threeCam);
    cielo.actualizar(threeCam, dt); sincronizarPro(luz, dt); post.desdeLuz(luz); post.render(escena, threeCam, dt); cuadros++;
    /* las medidas honestas de cada cuadro, para las pruebas: la cámara dentro de un edificio y el jugador fuera de la pantalla */
    if (listo) {
      if (obst.contiene(pose.ojo, 0) !== null) medidas.dentro++;
      const pr = proyectar(marco.pose(pose), { x: avatar.position.x, y: avatar.position.y + 0.9, z: avatar.position.z }, cam.aspecto);
      if (!(pr.prof > 0 && Math.abs(pr.x) < 1 && Math.abs(pr.y) < 1)) medidas.fuera++;
      if (pose.oclusion?.activa) medidas.tapado++; medidas.cuadros++;
      const ahora = performance.now(); if (medidas.ultimo) { medidas.tiempos.push(ahora - medidas.ultimo); if (medidas.tiempos.length > 600) medidas.tiempos.shift(); } medidas.ultimo = ahora;
    }
    sonido.actualizar(pausa ? 0 : estado.velocidad, conMotor(V));

    /* la interfaz solo se toca cuando algo cambia */
    poner('barrio', $('barrio'), fijarTexto, barrios.en(estado.x, estado.z) || 'Manhattan');
    if (cuadros - calleEn > 15) { calleEn = cuadros; cercaDe = aPie(V) && listo ? cercano() : null; poner('calle', $('calle'), fijarTexto, calles.cercana(estado.x, estado.z, 14)?.via.nombre || ''); }
    const falla = fallaCarga(estadoMundo);
    poner('vel', $('vel'), fijarTexto, listo ? `${Math.round(estado.velocidad * 3.6)} km/h · ${V.nombre}` : falla ? 'Manhattan no cargó' : 'Cargando Manhattan…');
    poner('subir', $('subir'), (el, v) => { el.hidden = v === 'no'; el.textContent = v === 'bajar' ? '🚶 Bajar' : '🚗 Subir'; el.setAttribute('aria-label', v === 'bajar' ? 'Bajarse del vehículo' : 'Subirse al vehículo'); },
      !listo ? 'no' : !aPie(V) ? 'bajar' : cercaDe ? 'subir' : 'no');
    poner('correr', $('correr'), (el, v) => { el.hidden = !v; }, listo && aPie(V) && !enRespeto);
    poner('freno', $('freno'), (el, v) => { el.hidden = !v; }, listo && !aPie(V));
    if (guia && destino) {
      /* la flecha: el ángulo entre hacia dónde mira la cámara y el punto de la ruta 35 m adelante (con el norte real, lo
         que gira a la izquierda en el mapa gira a la izquierda en la pantalla) */
      let fx = pose.blanco.x - pose.ojo.x, fz = pose.blanco.z - pose.ojo.z;
      if (Math.hypot(fx, fz) < 1e-3 && pose.arriba) { fx = pose.arriba.x; fz = pose.arriba.z; }
      const dx = guia.tx - estado.x, dz = guia.tz - estado.z, ang = Math.atan2(fx * dz - fz * dx, fx * dx + fz * dz);
      poner('flecha', $('flecha'), (el, v) => { el.style.transform = `rotate(${v}deg)`; }, Math.round(-ang * 180 / Math.PI / 5) * 5);
      poner('gpsTexto', $('gpsTexto'), fijarTexto, `${destino.nombre} · ${enCuadras(guia.restante)}`);
    }
    $('carga').hidden = listo || pausa;
    poner('carga', $('cargaTexto'), (el, v) => { el.textContent = v; $('reintentar').hidden = !falla; }, listo ? '' : falla?.texto || 'Cargando Manhattan…');
    if (falla?.tipo !== 'red') reintentoEn = 0;
    else if (!reintentoEn) reintentoEn = performance.now() + 8000;
    else if (performance.now() > reintentoEn) { reintentoEn = performance.now() + 8000; mundo.cargador.reintentar(); }
  }

  const bucle = new Bucle({ actualizar: paso, dibujar });
  const sonido = new SonidoRodar({ guardian: guardian() });
  function pausar(si = !pausa) {
    pausa = si; if (pausa) { bucle.pausar(); sonido.actualizar(0, conMotor(V)); if (listo) escribirPartida(); } else bucle.reanudar();
    controles.pausar(pausa); frenoTactil = correrTactil = false; anterior = { ...estado }; yAnterior = y;
    $('pausa').setAttribute('aria-pressed', String(pausa)); $('pausa').textContent = pausa ? '▶' : '❚❚'; $('pausa').setAttribute('aria-label', pausa ? 'Seguir' : 'Pausa'); $('velo').hidden = !pausa;
  }
  const escribirPartida = () => guardado.escribir({ mundo: MUNDO, x: estado.x, z: estado.z, rumbo: estado.rumbo, vehiculo: V.id, color: pintura, destino: destino?.id || null, recorrido });
  function guardar() {
    if (!listo) return false;
    const ok = escribirPartida();
    $('guardar').textContent = ok ? (guardado.persistente ? texto('guardado') : 'Guardado (solo esta vez)') : 'No se pudo guardar'; return ok;
  }
  /* Reintentar: sin red, vuelve a pedir lo que falta sin recargar; si el cargador se cayó o los datos fallan, guarda dónde
     iba (si ya jugaba) y recarga */
  $('reintentar').onclick = () => {
    if (fallaCarga(estadoMundo)?.tipo === 'red' && mundo.cargador.reintentar()) { reintentoEn = performance.now() + 8000; return; }
    if (jugo) escribirPartida(); location.reload();
  };
  addEventListener('online', () => { if (fallaCarga(estadoMundo)?.tipo === 'red') mundo.cargador.reintentar(); });
  let avisoHasta = null;
  function avisar(textoAviso, aplicar) {
    $('avisoTexto').textContent = textoAviso; $('aviso').hidden = false; $('avisoBotones').hidden = !aplicar;
    $('avisoSi').onclick = () => { aplicar?.(); $('aviso').hidden = true; pintarOpciones(); }; $('avisoNo').onclick = () => { $('aviso').hidden = true; };
    clearTimeout(avisoHasta); if (!aplicar) avisoHasta = setTimeout(() => { $('aviso').hidden = true; }, 2600);
  }

  /* ---- los botones (todos de 48 px o más) ---- */
  const sostener = (el, fijar) => {
    el.addEventListener('pointerdown', e => { e.preventDefault(); if (pausa) return; try { el.setPointerCapture(e.pointerId); } catch { /* ya suelto */ } fijar(true); });
    for (const tipo of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(tipo, () => fijar(false));
  };
  sostener($('freno'), v => { frenoTactil = v; }); sostener($('correr'), v => { correrTactil = v; });
  $('pausa').onclick = () => pausar(); $('centrar').onclick = () => cam.centrar(); $('subir').onclick = subirBajar;
  const PANELES = ['panelDestinos', 'panelOpciones'];
  const cerrarPaneles = () => { for (const p of PANELES) $(p).hidden = true; };
  function abrirPanel(id) { const abrir = $(id).hidden; cerrarPaneles(); $(id).hidden = !abrir; controles.limpiar(); if (id === 'panelOpciones') pintarOpciones(); }
  $('destinos').onclick = () => abrirPanel('panelDestinos'); $('ajustes').onclick = () => abrirPanel('panelOpciones');
  $('cerrarDestinos').onclick = cerrarPaneles; $('cerrarOpciones').onclick = cerrarPaneles;
  for (const d of DESTINOS) {
    const b = document.createElement('button'); b.textContent = d.nombre; b.dataset.destino = d.id;
    b.onclick = () => { fijarDestino(d); cerrarPaneles(); }; $('listaDestinos').append(b);
  }
  $('quitarDestino').onclick = () => { fijarDestino(null); cerrarPaneles(); };
  if (!DESTINOS.length) $('destinos').hidden = true;
  $('guardar').onclick = guardar;
  $('sonido').onclick = async () => { const on = await sonido.alternar(); $('sonido').textContent = on ? 'Sonido: activo' : 'Sonido: apagado'; $('sonido').setAttribute('aria-pressed', String(on)); };
  const cambiar = p => { ajustes.cambiar(p); controles.aplicarAjustes(); pintarOpciones(); };
  const NOMBRE_CALIDAD = { alta: 'alta', media: 'media', baja: 'baja' };
  function pintarOpciones() {
    const v = ajustes.valores;
    $('oModo').textContent = 'Palanca: ' + v.palanca.modo; $('oLado').textContent = 'Mano: ' + v.palanca.lado;
    $('oEsquema').textContent = 'Vehículo: ' + (NOMBRE_ESQUEMA[v.esquemaVehiculo] || v.esquemaVehiculo);
    $('oSeguir').setAttribute('aria-pressed', String(v.camara.seguirRumbo)); $('oMovimiento').setAttribute('aria-pressed', String(v.camara.menosMovimiento));
    $('oCalidad').textContent = 'Calidad: ' + (calidadFija ? NOMBRE_CALIDAD[calidadFija] : 'automática');
    $('oLenguaje').textContent = 'Lenguaje: ' + (lenguajeSuave() ? 'suave' : 'fuerte'); $('oLenguaje').setAttribute('aria-pressed', String(lenguajeSuave()));
  }
  $('oModo').onclick = () => cambiar({ palanca: { modo: ajustes.valores.palanca.modo === 'fija' ? 'flotante' : 'fija' } });
  $('oLado').onclick = () => cambiar({ palanca: { lado: ajustes.valores.palanca.lado === 'izquierda' ? 'derecha' : 'izquierda' } });
  $('oMenos').onclick = () => cambiar({ palanca: { tamano: ajustes.valores.palanca.tamano - 0.1 } });
  $('oMas').onclick = () => cambiar({ palanca: { tamano: ajustes.valores.palanca.tamano + 0.1 } });
  $('oEsquema').onclick = () => {
    const e = ESQUEMAS[(ESQUEMAS.indexOf(ajustes.valores.esquemaVehiculo) + 1) % ESQUEMAS.length]; cambiar({ esquemaVehiculo: e });
    if (e === 'avanza') avisar('Avanza solo: toca la mitad izquierda o la derecha para girar, y las dos para frenar.');
  };
  $('oSeguir').onclick = () => cambiar({ camara: { seguirRumbo: !ajustes.valores.camara.seguirRumbo } });
  $('oMovimiento').onclick = () => cambiar({ camara: { menosMovimiento: !ajustes.valores.camara.menosMovimiento } });
  $('oCalidad').onclick = () => { fijarCalidad(CALIDADES[(CALIDADES.indexOf(calidadFija) + 1) % CALIDADES.length]); pintarOpciones(); };
  $('oLenguaje').onclick = () => { fijarLenguaje(!lenguajeSuave()); pintarOpciones(); };
  $('oTerminal').onclick = () => {
    V = PIE; pintura = null; vestirAvatar();
    estado = { ...SALIDA, velocidad: 0, w: 0 }; anterior = { ...estado }; primerSuelo = true; listo = false; buscarEn = 0; olvidarRuta(); cerrarPaneles();
  };
  addEventListener('blur', () => pausar(true)); document.addEventListener('visibilitychange', () => { if (document.hidden) pausar(true); });
  fijarDestino(destino); pintarOpciones();

  /* ---- para las pruebas honestas: solo se lee el estado (nada se mueve por aquí) ---- */
  window.TURNO_CERO = {
    estado: () => ({
      x: estado.x, z: estado.z, y, rumbo: estado.rumbo, velocidad: estado.velocidad, vehiculo: V.id, nombre: V.nombre, pausa, listo, choques, recorrido,
      barrio: hud.barrio, calle: hud.calle, nivel: pisoInfo(estado.x, estado.z)?.nivel ?? null, enRespeto: !!enRespeto,
      estacionados: estacionados.map(e => ({ id: e.id, vehiculo: e.v.id, x: e.x, z: e.z, propio: e.propio })), cerca: cercaDe?.id || null,
      destino: destino ? { id: destino.id, nombre: destino.nombre } : null, gps: guia ? { restante: guia.restante, fuera: guia.fuera, flecha: hud.flecha } : null,
      camara: cam.estado(), cuadros, pasos: bucle.pasos, fallos: bucle.fallos || 0, calidad: calidad.valor, luz: luz.nivel, calidadFija, carga: estadoMundo,
      obstaculos: obst.tamano, arboles: troncos.tamano, autos: autos.tamano, calles: { tramos: calles.tramos, segmentos: calles.segmentos }, zonas: zonas.length,
      lagunas: lagunas.total, enLaguna: !!lagunas.en(estado.x, estado.z), cierres: CIERRES.length, cierre: cierreAvisado,
      lenguaje: lenguajeSuave() ? 'suave' : 'fuerte', sonido: sonido.activo, palanca: controles.tactil.vector(), ajustes: ajustes.valores,
      huida: huida.estado(), enCarrera: cam.enCarrera,
    }),
    tiempos: () => [...medidas.tiempos],
    medidas: () => ({ ...medidas, tiempos: undefined }),
    reiniciarMedidas: () => { medidas.cuadros = medidas.dentro = medidas.fuera = medidas.tapado = 0; medidas.tiempos = []; medidas.ultimo = 0; },
  };
  bucle.iniciar();
}
