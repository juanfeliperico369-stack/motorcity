# Motor City 6.1.0 · la red del tráfico por partes (para Run City)

**De:** la sección del motor · **Para:** la sección de Run City · 22‑dic‑2026

Es lo de la M4 del plan único. Los tirones de 80 a 135 ms al cambiar de sector salen de `juego/src/trafico-principal.js`:
- `ampliarRedRecta` y `_depurarRed` repasan todos los sectores y todos los carriles cada vez que cambia `mundo.revisionDatos`;
- `_alta` revisa todos los carriles cada 0,45 a 1,1 s.

El motor ya trae el reemplazo (`motor/fisica/red-por-partes.js`, tras `node herramientas/traer-motor.mjs`):

```js
import { RedPorPartes } from '../../motor/fisica/red-por-partes.js';
// en el constructor: this.partes = new RedPorPartes(); this.red = this.partes.red;   // el mismo objeto que lee RedTrafico
// en paso(), en lugar de ampliarRedRecta + _depurarRed:
const enUso = new Set(this.actual.actores.flatMap(a => a.ruta));
if (this.partes.sincronizar(this.mundo.datos.values(), enUso)) { /* la red cambió */ }
// en _alta, en lugar de [...this.red.carriles.values()]: this.partes.cerca(p.x, p.z, 200)
// y para seguir la ruta: this.partes.salidas(ultimo.hasta)
```

Hay tres diferencias, todas a propósito:
- un tramo de borde entra cuando llega el sector que trae su otro nodo;
- un carril retenido por una ruta sale apenas la ruta termina;
- los nodos se cuentan por sector y solo salen cuando ya no los usa nadie.

`carrilesRectos` es la misma regla de `ampliarRedRecta`. Si quieren otra, la pasan con `new RedPorPartes({ carrilesDe })`. Hay que medirlo antes y después con `node herramientas/medir-tirones-valle.mjs poblado 150`.
