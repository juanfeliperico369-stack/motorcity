/* Motor City 6 · render/lod.js — el detalle según la distancia (6.3.0, 25-dic-2026).
 * Muchas copias del mismo objeto (árboles, postes, bancas, carros quietos) se dibujan con InstancedMesh, una por
 * nivel de detalle. LodDistancia decide, para cada copia, qué nivel le toca según la distancia a la cámara:
 * - niveles: las distancias en metros donde termina cada uno, de menor a mayor (p. ej. [40, 120, 300]); más allá
 *   del último, la copia no se dibuja;
 * - histéresis: para pasar a un nivel más lejano hay que alejarse un margen más (y viceversa), así nada parpadea
 *   cuando la cámara se queda quieta justo en el borde;
 * - reparte las copias por nivel en listas reutilizadas (sin basura por cuadro) y escribe las matrices en cada
 *   InstancedMesh (o en cualquier objeto con setMatrixAt, count e instanceMatrix), sin importar Three aquí.
 * Recalcular cada cuadro no hace falta: actualizar() solo repasa si la cámara se movió más de «paso» metros. */
export class LodDistancia {
  constructor({ niveles = [40, 120, 300], histeresis = 0.1, paso = 2 } = {}) {
    if (!Array.isArray(niveles) || !niveles.length || niveles.some((d, k) => !(d > 0) || (k && d <= niveles[k - 1]))) throw RangeError('LOD: niveles crecientes y positivos');
    if (!(histeresis >= 0 && histeresis < 0.5) || !(paso >= 0)) throw RangeError('LOD: histéresis de 0 a 0,5 y paso ≥ 0');
    Object.assign(this, { niveles: niveles.slice(), histeresis, paso, n: 0, pos: new Float32Array(0), nivel: new Int8Array(0), _cam: null, cambios: 0 });
    this.listas = niveles.map(() => []); this.cuantos = niveles.map(() => 0);
  }
  /* las copias: posiciones [x0, y0, z0, x1, …]; se puede llamar de nuevo al cargar otro sector */
  copias(posiciones) {
    if (!posiciones || posiciones.length % 3) throw TypeError('LOD: posiciones de a tres');
    this.n = posiciones.length / 3; this.pos = Float32Array.from(posiciones); this.nivel = new Int8Array(this.n).fill(-2);
    this.listas = this.niveles.map(() => new Int32Array(this.n)); this._cam = null; return this;
  }
  /* el nivel que le toca a una distancia, partiendo del nivel anterior (-1: no se dibuja; -2: sin nivel aún) */
  nivelPara(d, antes = -2) {
    const N = this.niveles.length, h = this.histeresis, ant = antes === -1 ? N : antes;
    let k = 0;
    /* cada borde j separa el nivel j del j+1; si la copia está del lado cercano (j ≥ ant) hay que pasarlo por un margen
       para alejarse, y si está del lado lejano hay que bajar un margen para acercarse */
    while (k < N) { const b = this.niveles[k] * (antes === -2 ? 1 : k >= ant ? 1 + h : 1 - h); if (d > b) k++; else break; }
    return k < N ? k : -1;
  }
  /* devuelve true si repartió de nuevo */
  actualizar(cx, cy, cz, forzar = false) {
    if (!forzar && this._cam) { const dx = cx - this._cam[0], dy = cy - this._cam[1], dz = cz - this._cam[2]; if (dx * dx + dy * dy + dz * dz < this.paso * this.paso) return false; }
    this._cam = [cx, cy, cz]; this.cuantos.fill(0);
    const p = this.pos;
    for (let i = 0; i < this.n; i++) {
      const dx = p[i * 3] - cx, dy = p[i * 3 + 1] - cy, dz = p[i * 3 + 2] - cz;
      const k = this.nivelPara(Math.sqrt(dx * dx + dy * dy + dz * dz), this.nivel[i]);
      if (k !== this.nivel[i]) { this.nivel[i] = k; this.cambios++; }
      if (k >= 0) this.listas[k][this.cuantos[k]++] = i;
    }
    return true;
  }
  /* los índices de las copias de un nivel (vista sin copiar) */
  de(k) { return this.listas[k].subarray(0, this.cuantos[k]); }
  /* escribe en cada malla instanciada (una por nivel) las matrices de sus copias; matrizDe(i, m) llena la matriz m
     de la copia i (por ejemplo m.compose(pos, rot, escala) en Three); m es la matriz que se reutiliza */
  aplicar(mallas, matrizDe, m) {
    for (let k = 0; k < this.niveles.length; k++) {
      const malla = mallas[k]; if (!malla) continue;
      const lista = this.de(k);
      for (let j = 0; j < lista.length; j++) { matrizDe(lista[j], m); malla.setMatrixAt(j, m); }
      malla.count = lista.length;
      if (malla.instanceMatrix) malla.instanceMatrix.needsUpdate = true;
    }
  }
  resumen() { return { copias: this.n, porNivel: this.cuantos.slice(), ocultas: this.n - this.cuantos.reduce((s, x) => s + x, 0), cambios: this.cambios }; }
}
