/* Motor City 6 · render/utileria.js — el dibujo de la utilería liviana (A‑P5): conos, cajas y materas por instancias,
   una malla por parte (el cono con su franja blanca y su base, la caja, la matera con su arbusto).
   - Solo se rehace la matriz de las piezas que cambiaron en el paso (fisica/utileria.js, tomarCambios()): quieta no cuesta.
   - El vuelco gira sobre el eje de lado del golpe, por el centro de la pieza; acostada, queda apoyada en el suelo.
   - Encoger y crecer son la escala. Las formas son originales y sencillas, con los colores de la calle. */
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
    this.lugar = new Array(utileria.piezas.length); const cuenta = { cono: 0, caja: 0, matera: 0 };
    for (const q of utileria.piezas) this.lugar[q.i] = cuenta[q.tipo]++;
    this.lotes = {};
    for (const [tipo, lista] of Object.entries(partes)) {
      this.lotes[tipo] = lista.map(([geo, m, dy]) => {
        const o = new THREE.InstancedMesh(geo, m, Math.max(1, cuenta[tipo])); o.count = cuenta[tipo]; o.frustumCulled = false;
        o.castShadow = tipo !== 'caja' || cuenta.caja < 400; o.receiveShadow = false; o.name = 'Utilería · ' + tipo; o.userData.dy = dy;
        this.raiz.add(o); return o;
      });
    }
    this._o = new THREE.Object3D(); this._qv = new THREE.Quaternion(); this._qr = new THREE.Quaternion(); this._eje = new THREE.Vector3(); this._y = new THREE.Vector3(0, 1, 0); this._d = new THREE.Vector3();
    for (const q of utileria.piezas) this._poner(q);
    for (const lista of Object.values(this.lotes)) for (const o of lista) o.instanceMatrix.needsUpdate = true;
    utileria.tomarCambios();
  }

  /** La matriz de una pieza en cada parte de su tipo. */
  _poner(q) {
    const o = this._o, t = q.t, s = Math.sin(q.inclinacion), c = Math.cos(q.inclinacion);
    /* el centro de la pieza: de pie a medio alto; acostada, a su radio sobre el suelo */
    const centro = q.y + (t.alto / 2) * Math.abs(c) + t.radio * Math.abs(s) * (q.tipo === 'caja' ? t.alto / (2 * t.radio) : 1);
    this._eje.set(Math.cos(q.eje), 0, -Math.sin(q.eje)); this._qv.setFromAxisAngle(this._eje, q.inclinacion); this._qr.setFromAxisAngle(this._y, q.rumbo);
    o.quaternion.copy(this._qv).multiply(this._qr); o.scale.setScalar(Math.max(1e-4, q.escala));
    for (const malla of this.lotes[q.tipo]) {
      /* el desplazamiento de la parte (la base del cono, la matera y su arbusto), girado con la pieza */
      this._d.set(0, malla.userData.dy * q.escala, 0).applyQuaternion(o.quaternion);
      o.position.set(q.x + this._d.x, centro + this._d.y, q.z + this._d.z); o.updateMatrix();
      malla.setMatrixAt(this.lugar[q.i], o.matrix);
    }
  }

  /** Rehace solo las piezas que cambiaron en los pasos de la física. Devuelve cuántas. */
  actualizar() {
    if (this.cerrada) return 0;
    const cambios = this.u.tomarCambios(), tocados = new Set();
    for (const q of cambios) { this._poner(q); tocados.add(q.tipo); }
    for (const tipo of tocados) for (const o of this.lotes[tipo]) o.instanceMatrix.needsUpdate = true;
    return cambios.length;
  }

  cerrar() {
    if (this.cerrada) return; this.cerrada = true; this.raiz.removeFromParent();
    for (const lista of Object.values(this.lotes)) for (const o of lista) { o.geometry.dispose(); o.material.dispose(); o.dispose(); }
    this.raiz.clear();
  }
}
