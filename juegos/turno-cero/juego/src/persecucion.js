/* Turno Cero · juego/src/persecucion.js — LA HUIDA, la demo jugable (pedido del autor del 9‑dic: «Turno Cero se juega mejor en
   un estilo de nicho como los GTA del universo 3D, True Crime o Mafia, combinado con un manejo arcade frenético como el de
   Reckless Getaway 2 o Pako»). Se toma la técnica, nunca el arte:
   - la búsqueda de 1 a 5 estrellas: el calor sube con el tiempo de la huida, los choques y los golpes contra las patrullas;
   - las patrullas nacen detrás, fuera de la vista, y siguen el RASTRO del carro (por donde él pudo pasar, pasan ellas): de lejos
     van por el rastro y de cerca se le van encima y lo embisten (Reckless Getaway 2);
   - perderlas: si ninguna te ve (lejos o detrás de un edificio) durante unos segundos, te pierden y se cobra el botín;
   - te agarran: si te quedas casi quieto con una patrulla al lado;
   - el nitro 🔥 (se carga derrapando y con el tiempo) y el derrape: frenar girando a buena velocidad desliza la cola, con humo,
     y gira más cerrado (Pako); los golpes sacuden la cámara;
   - la cámara: en un vehículo, la de persecución del motor (detrás y un poco arriba, como en los GTA en 3D: camara.entrarCarrera);
     a pie, cerca, casi en tercera persona.
   Nada se pinta en el suelo: el derrape deja humo, no marcas. Sin marcas ni insignias reales: las patrullas son blancas con
   una franja oscura y una barra de luces, sin letreros. Todo es ficción para adultos (el aviso 18+ ya se aceptó). */
import { moverArcade, perfilMovimiento } from '../../../../motor-v6/src/fisica/arcade.js';

const PATRULLA = Object.freeze({ id: 'patrulla', nombre: 'Patrulla', forma: 'sedan', movimiento: 'motor', velocidad: 23, manejo: 1, ancho: 1.85, largo: 4.7, alto: 1.45 });
const POR_NIVEL = [0, 2, 3, 3, 4, 5];            // patrullas a la vez, por estrellas
const VEL_NIVEL = [0, 0.9, 0.97, 1.03, 1.1, 1.17]; // su velocidad máxima, contra la del carro del jugador
const GUARDADO = 'turno-cero.huida';
const ang = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const $ = id => document.getElementById(id);

export function crearPersecucion({ THREE, escena, marco, crearModelo, conSombra, pisoInfo, choca, lugarLibre, obstaculos, avisar, sonido }) {
  let nivel = 0, calor = 0, tiempo = 0, puntos = 0, escapando = 0, atrapando = 0, golpeEn = -9, cartelHasta = 0;
  let nitro = 0.6, nitroT = 0, deriva = 0, derrapando = false, sacudida = 0, t = 0;
  let mejor = 0; try { mejor = +localStorage.getItem(GUARDADO) || 0; } catch { /* sin almacenamiento: solo esta partida */ }
  const patrullas = [], rastro = [];

  /* ---- la interfaz: las estrellas, el botín, el cartel, 🚨 y 🔥 (botones de 48 px, como los del juego) ---- */
  const css = document.createElement('style');
  css.textContent = `#buscado{position:fixed;left:50%;top:calc(max(8px,env(safe-area-inset-top)) + 64px);transform:translateX(-50%);z-index:3;pointer-events:none;
background:#11161dd9;border:1px solid #3a4452;border-radius:12px;padding:4px 12px;text-align:center;font-variant-numeric:tabular-nums}
#buscado b{display:block;font-size:20px;letter-spacing:2px;color:#ffd166}#buscado small{display:block;font-weight:600;color:#c9d1dc}
#buscado .huyendo{color:#9fe0a8}
#cartel{position:fixed;left:50%;top:34%;transform:translateX(-50%);z-index:4;pointer-events:none;text-align:center;font:900 30px/1.1 Atkinson Hyperlegible,system-ui,sans-serif;
color:#fff;text-shadow:0 3px 0 #000a,0 0 18px #000c;letter-spacing:.02em;width:max-content;max-width:calc(100vw - 24px)}
#cartel small{display:block;font-size:16px;font-weight:700;color:#ffd166}
#huida{background:#7a1f2b;border-color:#e86a7a;font-weight:800}#nitro{position:relative;overflow:hidden;font-weight:800}
#nitro i{position:absolute;left:0;bottom:0;height:5px;background:#ff8a2a;transition:width .15s linear}#nitro[aria-pressed=true]{background:#ff8a2a;color:#1b0f05}
@media (prefers-reduced-motion:reduce){#nitro i{transition:none}}`;
  document.head.append(css);
  const hudB = document.createElement('div'); hudB.id = 'buscado'; hudB.hidden = true; hudB.setAttribute('role', 'status'); hudB.innerHTML = '<b></b><small></small>';
  const cartel = document.createElement('div'); cartel.id = 'cartel'; cartel.hidden = true; cartel.setAttribute('aria-live', 'assertive');
  document.body.append(hudB, cartel);
  const bHuida = document.createElement('button'); bHuida.id = 'huida'; bHuida.hidden = true; bHuida.textContent = '🚨 Huida'; bHuida.setAttribute('aria-label', 'Empezar la huida: la policía te persigue');
  const bNitro = document.createElement('button'); bNitro.id = 'nitro'; bNitro.hidden = true; bNitro.innerHTML = '🔥 Nitro<i></i>'; bNitro.setAttribute('aria-label', 'Nitro'); bNitro.setAttribute('aria-pressed', 'false');
  const acciones = document.querySelector('.acciones'); acciones?.prepend(bHuida, bNitro);
  let pedirHuida = false, pedirNitro = false;
  bHuida.addEventListener('click', () => { pedirHuida = true; });
  bNitro.addEventListener('click', () => { pedirNitro = true; });
  addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'KeyN') pedirNitro = true; else if (e.code === 'KeyH') pedirHuida = true; });

  function mostrarCartel(txt, sub = '', s = 2.6) { cartel.innerHTML = txt + (sub ? '<small>' + sub + '</small>' : ''); cartel.hidden = false; cartelHasta = t + s; }

  /* ---- las patrullas: un sedán blanco con franja oscura y barra de luces, y un halo que titila rojo y azul ---- */
  const halo = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
    const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#ffffffff'); r.addColorStop(0.35, '#ffffff88'); r.addColorStop(1, '#ffffff00');
    g.fillStyle = r; g.fillRect(0, 0, 64, 64); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  })();
  const matRojo = new THREE.MeshStandardMaterial({ color: '#5a0d12', emissive: '#ff2b3a', emissiveIntensity: 2 });
  const matAzul = new THREE.MeshStandardMaterial({ color: '#0d1d5a', emissive: '#2f6bff', emissiveIntensity: 2 });
  const matFranja = new THREE.MeshStandardMaterial({ color: '#1b2330', roughness: 0.6 });
  function modeloPatrulla() {
    const m = crearModelo('sedan', { color: '#eef0f2' });
    const franja = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.28, 3.2), matFranja); franja.position.set(0, 0.62, 0); m.add(franja);
    const r = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.13, 0.26), matRojo), a = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.13, 0.26), matAzul);
    r.position.set(-0.3, 1.52, -0.2); a.position.set(0.3, 1.52, -0.2); m.add(r, a);
    const h = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color: '#ff2b3a', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    h.scale.set(3.2, 3.2, 1); h.position.set(0, 1.7, -0.2); m.add(h);
    conSombra(m); m.userData = { r, a, h }; return m;
  }
  const perfilPatrulla = vmax => perfilMovimiento('motor', { velocidadMax: vmax, manejo: 1.08 });

  function nacer(J) {
    /* detrás del jugador, lejos de su vista: en el rastro, a 90–140 m; si el rastro es corto, el sitio libre detrás de él */
    let p = null;
    for (let i = rastro.length - 1, d = 0; i > 0; i--) { d += Math.hypot(rastro[i].x - rastro[i - 1].x, rastro[i].z - rastro[i - 1].z); if (d > 90 + Math.random() * 50) { p = { ...rastro[i - 1], k: i - 1 }; break; } }
    if (!p) { const b = lugarLibre(J.x - Math.sin(J.rumbo) * 70, J.z - Math.cos(J.rumbo) * 70, J.rumbo, PATRULLA); if (!b) return null; p = { x: b.x, z: b.z, y: b.y, k: 0 }; }
    if (patrullas.some(q => Math.hypot(q.x - p.x, q.z - p.z) < 7)) return null;
    const modelo = modeloPatrulla(); escena.add(modelo);
    const q = { x: p.x, z: p.z, y: p.y, rumbo: Math.atan2(J.x - p.x, J.z - p.z), velocidad: 8, w: 0, k: p.k, atasco: 0, modelo, fase: Math.random() * 6 };
    patrullas.push(q); return q;
  }
  function quitar(q) { escena.remove(q.modelo); patrullas.splice(patrullas.indexOf(q), 1); }
  function terminar() { while (patrullas.length) quitar(patrullas[0]); nivel = 0; calor = 0; escapando = 0; atrapando = 0; }

  function empezar(J, estrellas = 2) {
    if (nivel) return; nivel = estrellas; calor = (estrellas - 1) * 30; tiempo = 0; puntos = 0; escapando = 0; atrapando = 0;
    mostrarCartel('¡La policía te busca!', 'Piérdela: que ninguna patrulla te vea', 2.8);
  }

  /* ---- el sonido: una sirena de dos tonos, más fuerte si la patrulla está cerca (con el contexto del guardián) ---- */
  let sirena = null;
  function sonar(dCerca) {
    const ctx = sonido?.ctx; if (!ctx || !sonido.activo) { if (sirena) sirena.g.gain.value = 0; return; }
    if (!sirena) {
      const o = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 1800; g.gain.value = 0;
      o.connect(f).connect(g).connect(ctx.destination); o.start(); sirena = { o, g };
    }
    const vol = nivel && dCerca < 220 ? 0.05 * (1 - dCerca / 220) : 0, now = ctx.currentTime;
    sirena.o.frequency.setTargetAtTime((Math.floor(t * 1.6) % 2) ? 960 : 720, now, 0.04); sirena.g.gain.setTargetAtTime(vol, now, 0.1);
  }

  /* ---- lo que se mueve en el paso fijo ---- */
  const quien = { x: 0, y: 0, z: 0 }, ojoP = { x: 0, y: 0, z: 0 };
  function ve(q, J, yJ) {
    const d = Math.hypot(q.x - J.x, q.z - J.z); if (d > 95) return false; if (d < 18) return true;
    ojoP.x = q.x; ojoP.y = q.y + 1.4; ojoP.z = q.z; quien.x = J.x; quien.y = yJ + 1.2; quien.z = J.z;
    return !obstaculos.rayo(ojoP, quien);
  }
  /**
   * paso(dt, J, yJ, enVehiculo, vmaxJugador): J es el estado del jugador ({x, z, rumbo, velocidad}). Devuelve un empujón si una
   * patrulla lo embistió ({dx, dz, frenar}), o null. El juego lo aplica con sus propios choques.
   */
  function paso(dt, J, yJ, enVehiculo, vmaxJ) {
    t += dt; if (cartelHasta && t > cartelHasta) { cartel.hidden = true; cartelHasta = 0; }
    sacudida = Math.max(0, sacudida - dt * 1.8);
    if (nitroT > 0) nitroT = Math.max(0, nitroT - dt); else nitro = Math.min(1, nitro + dt * (derrapando ? 0.16 : 0.035));
    if (pedirNitro) { pedirNitro = false; if (enVehiculo && nitro >= 0.3 && !nitroT) { nitro -= 0.3; nitroT = 2.2; sacudida = Math.max(sacudida, 0.12); } }
    if (pedirHuida) { pedirHuida = false; if (enVehiculo && !nivel) empezar(J, 2); }
    /* el rastro: un punto cada 4 m, hasta 1,2 km (por donde pasó el carro, pasan ellas) */
    const u = rastro[rastro.length - 1];
    if (!u || Math.hypot(J.x - u.x, J.z - u.z) > 4) { rastro.push({ x: J.x, z: J.z, y: yJ }); if (rastro.length > 300) { rastro.shift(); for (const q of patrullas) q.k = Math.max(0, q.k - 1); } }
    if (!nivel) { sonar(1e9); return null; }
    tiempo += dt; calor += dt * 0.9;
    nivel = Math.max(nivel, Math.min(5, 1 + Math.floor(calor / 30)));
    puntos += Math.max(0, J.velocidad) * dt * nivel * 1.5;
    while (patrullas.length < POR_NIVEL[nivel]) if (!nacer(J)) break;
    let empuje = null, alguienVe = false, dCerca = 1e9;
    const P = perfilPatrulla(Math.max(16, vmaxJ * VEL_NIVEL[nivel]));
    for (const q of [...patrullas]) {
      const dx = J.x - q.x, dz = J.z - q.z, d = Math.hypot(dx, dz); dCerca = Math.min(dCerca, d);
      const lo = ve(q, J, yJ); alguienVe = alguienVe || lo;
      /* de cerca y viéndolo: se le va encima (un poco adelante de él); de lejos: por el rastro, al punto que sigue */
      let tx, tz;
      if (lo && d < 40) { const adel = Math.min(8, J.velocidad * 0.35); tx = J.x + Math.sin(J.rumbo) * adel; tz = J.z + Math.cos(J.rumbo) * adel; }
      else {
        if (q.k >= rastro.length) q.k = rastro.length - 1;
        while (q.k < rastro.length - 1 && Math.hypot(rastro[q.k].x - q.x, rastro[q.k].z - q.z) < 9) q.k++;
        tx = rastro[q.k].x; tz = rastro[q.k].z;
      }
      const nuevo = moverArcade(q, { direccion: Math.atan2(tx - q.x, tz - q.z), magnitud: 1 }, dt, P);
      const info = pisoInfo(nuevo.x, nuevo.z, q.y);
      if (info && Math.abs(info.y - q.y) < 1.2 && !choca(nuevo.x, info.y, nuevo.z, nuevo.rumbo, PATRULLA)) { Object.assign(q, nuevo); q.y = info.y; q.atasco = Math.max(0, q.atasco - dt); }
      else { q.velocidad *= 0.4; q.w = 0; q.atasco += dt; if (!(lo && d < 40)) q.k = Math.min(rastro.length - 1, q.k + 1); }
      /* atascada mucho rato o muy lejos: se va y nace otra detrás */
      if (q.atasco > 2.2 || d > 320) { quitar(q); continue; }
      /* el golpe: la patrulla lo embiste */
      if (d < 3.6 && t - golpeEn > 0.6) {
        golpeEn = t; sacudida = Math.max(sacudida, 0.45); calor += 3; q.velocidad *= 0.35;
        const k = 0.9 / Math.max(0.5, d); empuje = { dx: dx * k, dz: dz * k, frenar: 0.78 };
      }
    }
    sonar(dCerca);
    /* perderlos: nadie lo ve durante 6 s (más con más estrellas); si lo ven, el contador baja el doble de rápido */
    const meta = 6 + nivel * 1.2;
    if (alguienVe) escapando = Math.max(0, escapando - dt * 2); else escapando += dt;
    if (escapando >= meta) {
      const bono = Math.round(250 * nivel + tiempo * 4); puntos += bono; const total = Math.round(puntos);
      if (total > mejor) { mejor = total; try { localStorage.setItem(GUARDADO, String(mejor)); } catch { /* sin almacenamiento */ } }
      mostrarCartel('¡Los perdiste!', `+${bono} · botín ${total.toLocaleString('es-CO')} · récord ${mejor.toLocaleString('es-CO')}`, 3.4); terminar(); return empuje;
    }
    /* te agarran: casi quieto con una patrulla a menos de 7 m durante 2,5 s */
    if (J.velocidad < 2 && dCerca < 7) atrapando += dt; else atrapando = Math.max(0, atrapando - dt);
    if (atrapando > 2.5) { mostrarCartel('¡Te agarraron!', `Aguantaste ${Math.round(tiempo)} s · récord ${mejor.toLocaleString('es-CO')}`, 3.4); terminar(); }
    return empuje;
  }

  /* ---- el manejo arcade: el nitro sube la velocidad máxima y la aceleración; el derrape gira más cerrado sin frenar en seco ---- */
  function perfil(P, enVehiculo) {
    if (!enVehiculo || !P) return P;
    let Q = P;
    if (nitroT > 0) Q = { ...Q, velocidadMax: Q.velocidadMax * 1.45, tAcel: Q.tAcel * 0.4 };
    if (derrapando) Q = { ...Q, manejo: Q.manejo * 1.75, tw: Q.tw * 0.55 };
    return Q;
  }
  /** ¿derrapa? frenar girando a más de 9 m/s. Si derrapa, el freno no frena en seco: la cola se va y gira más cerrado. */
  function derrape(mover, frenar, enVehiculo, J) {
    let giro = 0;
    if (Number.isFinite(mover?.direccion) && (mover.magnitud || 0) > 0) giro = Math.max(-1, Math.min(1, ang(J.rumbo, mover.direccion) * 1.6));
    else giro = -(mover?.giro || 0);
    derrapando = !!(enVehiculo && frenar && J.velocidad > 9 && Math.abs(giro) > 0.3);
    return derrapando;
  }
  /** Después de moverse: en el derrape se pierde un poco de velocidad (no la del freno), y suma puntos en la huida. */
  function trasMover(nuevo, dt) {
    if (!derrapando) return nuevo;
    if (nivel) puntos += dt * 40;
    return { ...nuevo, velocidad: nuevo.velocidad * (1 - 0.35 * dt) };
  }
  function choque(v) { if (v > 7) { sacudida = Math.max(sacudida, Math.min(0.6, v * 0.03)); if (nivel) calor += 6; } }

  /* ---- el dibujo: las patrullas, sus luces, el humo y la sacudida de la cámara ---- */
  const humo = [], matHumo = new THREE.SpriteMaterial({ map: halo, color: '#d8d6d0', transparent: true, depthWrite: false, opacity: 0.5 });
  for (let i = 0; i < 36; i++) { const s = new THREE.Sprite(matHumo.clone()); s.visible = false; escena.add(s); humo.push({ s, vida: 0, x: 0, y: 0, z: 0 }); }
  let humoK = 0, humoEn = 0;
  function dibujar(dt, J, yJ, avatar, threeCam) {
    for (const q of patrullas) {
      marco.colocarModelo(q.modelo, { x: q.x, y: q.y, z: q.z }, q.rumbo);
      const on = Math.floor((t + q.fase) * 8) % 2 === 0, { r, a, h } = q.modelo.userData;
      r.material = on ? matRojo : matFranja; a.material = on ? matFranja : matAzul; h.material.color.set(on ? '#ff2b3a' : '#2f6bff');
    }
    /* la cola del carro: hacia afuera de la curva mientras derrapa (el modelo, no el rumbo) */
    const metaD = derrapando ? Math.sign(J.w || 0) * 0.42 : 0; deriva += (metaD - deriva) * Math.min(1, dt * 7);
    const m = avatar.children[0]; if (m) m.rotation.y = deriva;
    if (derrapando && t - humoEn > 0.05) {
      humoEn = t; const H = humo[humoK++ % humo.length];
      H.x = J.x - Math.sin(J.rumbo) * 2 + (Math.random() - 0.5) * 1.4; H.z = J.z - Math.cos(J.rumbo) * 2 + (Math.random() - 0.5) * 1.4; H.y = yJ + 0.4; H.vida = 1; H.s.visible = true;
    }
    for (const H of humo) {
      if (H.vida <= 0) continue; H.vida -= dt * 1.3; if (H.vida <= 0) { H.s.visible = false; continue; }
      H.y += dt * 0.8; const k = 1.2 + (1 - H.vida) * 3.2; H.s.scale.set(k, k, 1); H.s.material.opacity = 0.45 * H.vida;
      marco.colocarModelo(H.s, { x: H.x, y: H.y, z: H.z }, 0);
    }
    /* la sacudida de los golpes (y un poco con el nitro), salvo con «menos movimiento» */
    if (sacudida > 0 && threeCam && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const s = sacudida * sacudida; threeCam.position.x += (Math.random() - 0.5) * s; threeCam.position.y += (Math.random() - 0.5) * s * 0.6; threeCam.updateMatrixWorld();
    }
    /* la interfaz */
    hudB.hidden = !nivel;
    if (nivel) {
      hudB.firstChild.textContent = '★'.repeat(nivel) + '☆'.repeat(5 - nivel);
      const meta = 6 + nivel * 1.2;
      hudB.lastChild.className = escapando > 0.5 ? 'huyendo' : '';
      hudB.lastChild.textContent = escapando > 0.5 ? `Perdiéndolos… ${Math.max(0, Math.ceil(meta - escapando))} s` : `Huida ${Math.floor(tiempo / 60)}:${String(Math.floor(tiempo % 60)).padStart(2, '0')} · ${Math.round(puntos).toLocaleString('es-CO')}`;
    }
  }
  function interfaz(enVehiculo, listo) {
    bHuida.hidden = !(listo && enVehiculo && !nivel); bNitro.hidden = !(listo && enVehiculo);
    bNitro.setAttribute('aria-pressed', String(nitroT > 0)); bNitro.lastChild.style.width = Math.round(nitro * 100) + '%';
  }
  return {
    paso, dibujar, interfaz, perfil, derrape, trasMover, choque, empezar: J => empezar(J, 2), terminar,
    estado: () => ({ nivel, calor: Math.round(calor), patrullas: patrullas.length, escapando: +escapando.toFixed(2), atrapando: +atrapando.toFixed(2), puntos: Math.round(puntos), mejor, nitro: +nitro.toFixed(2), nitroActivo: nitroT > 0, derrapando, rastro: rastro.length, cerca: patrullas.length ? Math.round(Math.min(...patrullas.map(q => Math.hypot(q.x - (rastro[rastro.length - 1]?.x ?? 0), q.z - (rastro[rastro.length - 1]?.z ?? 0))))) : null }),
  };
}
