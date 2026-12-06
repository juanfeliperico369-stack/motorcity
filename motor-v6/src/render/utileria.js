/* Motor City 6 · render/utileria.js — el dibujo de la utilería liviana (A‑P5): conos, cajas y materas por instancias,
   una malla por parte (el cono con su franja blanca y su base, la caja, la matera con su arbusto).
   - Solo se rehace la matriz de las piezas que cambiaron en el paso (fisica/utileria.js, tomarCambios()): quieta no cuesta.
   - El vuelco gira sobre el eje de lado del golpe, por el centro de la pieza; acostada, queda apoyada en el suelo.
   - Encoger y crecer son la escala. Las formas son originales y sencillas, con los colores de la calle.
   - Las piezas entran y salen (agregar() y quitar() de la física): cada una ocupa un lugar en la malla de su tipo, el de una
     quitada se reusa, y la malla crece al doble cuando se llena, con la misma geometría y el mismo material (sin recompilar
     sombreadores). Un lugar libre queda en escala cero, que no se dibuja. */
import * as THREE from './three.js';
import { TIPOS_UTILERIA } from '../fisica/utileria.js';

const NARANJA = new THREE.Color(0xe8662a), BLANCO = new THREE.Color(0xf2f0e8);

/* el cono, centrado, con la franja blanca entre el 45 % y el 62 % de su alto (colores por vértice) */
function geoCono(t) {
  const g = new THREE.ConeGeometry(t.radio * 0.8, t.alto * 0.94, 14, 8, true), pos = g.attributes.position, col = [];
  for (let i = 0; i < pos.count; i++) { const f = (pos.getY(i) + t.alto * 0.47) / (t.alto * 0.94), c = f > 0.45 && f < 0.62 ? BLANCO : NARANJA; col.push(c.r, c.g, c.b); }
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.translate(0, t.alto * 0.03, 0); return g;
}

export class CapaUtileria {
  constructor(utileria) {
    this.u = utileria; this.raiz = new THREE.Group(); this.raiz.name = 'Utilería liviana'; this.cerrada = false;
    const T = TIPOS_UTILERIA, mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.8, ...extra });
    /* las partes de cada tipo: [geometría, material, desplazamiento vertical desde el centro de la pieza] */
    const partes = {
      cono: [[geoCono(T.cono), mat(0xffffff, { vertexColors: true, roughness: 0.6 }), 0],
        [new THREE.BoxGeometry(T.cono.radio * 1.9, 0.04, T.cono.radio * 1.9), mat(0x2b2b2b), -T.cono.alto / 2 + 0.02]],
      caja: [[new THREE.BoxGeometry(T.caja.radio * 1.7, T.caja.alto, T.caja.radio * 1.4), mat(0xb48a57, { roughness: 0.9 }), 0]],
      matera: [[new THREE.CylinderGeometry(T.matera.radio * 0.85, T.matera.radio * 0.65, 0.42, 12), mat(0xa8532f), -T.matera.alto / 2 + 0.21],
        [new THREE.IcosahedronGeometry(T.matera.radio * 0.82, 1), mat(0x4d7a3a, { flatShading: true, roughness: 0.95 }), T.matera.alto / 2 - T.matera.radio * 0.82]],
    };
    /* cada pieza, en un lugar de la malla de su tipo: lugar[i] = { tipo, k }; los lugares libres se reusan */
    this.lugar = []; this.libres = { cono: [], caja: [], matera: [] }; this.alto = { cono: 0, caja: 0, matera: 0 };
    const cuenta = { cono: 0, caja: 0, matera: 0 };
    for (const q of utileria.piezas) if (q) cuenta[q.tipo]++;
    this.capacidad = Object.fromEntries(Object.keys(cuenta).map(tipo => [tipo, Math.max(4, cuenta[tipo])]));
    this.lotes = {};
    for (const [tipo, lista] of Object.entries(partes)) {
      this.lotes[tipo] = lista.map(([geo, m, dy]) => {
        const o = new THREE.InstancedMesh(geo, m, this.capacidad[tipo]); o.count = 0; o.frustumCulled = false;
        o.castShadow = true; o.receiveShadow = false; o.name = 'Utilería · ' + tipo; o.userData.dy = dy;
        this.raiz.add(o); return o;
      });
    }
    this._o = new THREE.Object3D(); this._qv = new THREE.Quaternion(); this._qr = new THREE.Quaternion(); this._eje = new THREE.Vector3(); this._y = new THREE.Vector3(0, 1, 0); this._d = new THREE.Vector3();
    this._cero = new THREE.Matrix4().makeScale(0, 0, 0);
    for (const q of utileria.piezas) if (q) this._poner(q);
    for (const tipo of Object.keys(this.lotes)) this._marcar(tipo);
    utileria.tomarCambios(); utileria.tomarQuitadas?.();
  }

  /** El lugar de una pieza en la malla de su tipo: el que ya tenía, uno libre o uno nuevo (si se llena, la malla crece). */
  _lugar(q) {
    const l = this.lugar[q.i];
    if (l && l.tipo === q.tipo) return l.k;
    if (l) this._soltar(q.i);
    const tipo = q.tipo, k = this.libres[tipo].length ? this.libres[tipo].pop() : this.alto[tipo]++;
    if (k >= this.capacidad[tipo]) this._crecer(tipo, k + 1);
    this.lugar[q.i] = { tipo, k }; return k;
  }
  /** Suelta el lugar de la pieza i: queda en escala cero y libre para la próxima. */
  _soltar(i) {
    const l = this.lugar[i]; if (!l) return null;
    for (const malla of this.lotes[l.tipo]) malla.setMatrixAt(l.k, this._cero);
    this.libres[l.tipo].push(l.k); this.lugar[i] = undefined; return l.tipo;
  }
  /** La malla del tipo, al doble (o a lo que haga falta), con la misma geometría y el mismo material. */
  _crecer(tipo, minimo) {
    const cap = Math.max(minimo, this.capacidad[tipo] * 2);
    this.lotes[tipo] = this.lotes[tipo].map(vieja => {
      const o = new THREE.InstancedMesh(vieja.geometry, vieja.material, cap);
      o.instanceMatrix.array.set(vieja.instanceMatrix.array); o.count = vieja.count;
      for (const c of ['frustumCulled', 'castShadow', 'receiveShadow', 'name']) o[c] = vieja[c];
      o.userData.dy = vieja.userData.dy;
      this.raiz.remove(vieja); vieja.dispose(); this.raiz.add(o); return o;
    });
    this.capacidad[tipo] = cap;
  }
  _marcar(tipo) { for (const o of this.lotes[tipo]) { o.count = this.alto[tipo]; o.instanceMatrix.needsUpdate = true; } }

  /** La matriz de una pieza en cada parte de su tipo. */
  _poner(q) {
    const o = this._o, t = q.t, s = Math.sin(q.inclinacion), c = Math.cos(q.inclinacion), k = this._lugar(q);
    /* el centro de la pieza: de pie a medio alto; acostada, a su radio sobre el suelo */
    const centro = q.y + (t.alto / 2) * Math.abs(c) + t.radio * Math.abs(s) * (q.tipo === 'caja' ? t.alto / (2 * t.radio) : 1);
    this._eje.set(Math.cos(q.eje), 0, -Math.sin(q.eje)); this._qv.setFromAxisAngle(this._eje, q.inclinacion); this._qr.setFromAxisAngle(this._y, q.rumbo);
    o.quaternion.copy(this._qv).multiply(this._qr); o.scale.setScalar(Math.max(1e-4, q.escala));
    for (const malla of this.lotes[q.tipo]) {
      /* el desplazamiento de la parte (la base del cono, la matera y su arbusto), girado con la pieza */
      this._d.set(0, malla.userData.dy * q.escala, 0).applyQuaternion(o.quaternion);
      o.position.set(q.x + this._d.x, centro + this._d.y, q.z + this._d.z); o.updateMatrix();
      malla.setMatrixAt(k, o.matrix);
    }
  }

  /** Rehace solo las piezas que cambiaron en los pasos de la física, y suelta las que se quitaron. Devuelve cuántas. */
  actualizar() {
    if (this.cerrada) return 0;
    const quitadas = this.u.tomarQuitadas ? this.u.tomarQuitadas() : [], tocados = new Set();
    for (const i of quitadas) { const tipo = this._soltar(i); if (tipo) tocados.add(tipo); }
    const cambios = this.u.tomarCambios();
    for (const q of cambios) { this._poner(q); tocados.add(q.tipo); }
    for (const tipo of tocados) this._marcar(tipo);
    return cambios.length + quitadas.length;
  }

  cerrar() {
    if (this.cerrada) return; this.cerrada = true; this.raiz.removeFromParent();
    for (const lista of Object.values(this.lotes)) for (const o of lista) { o.geometry.dispose(); o.material.dispose(); o.dispose(); }
    this.raiz.clear();
  }
}
