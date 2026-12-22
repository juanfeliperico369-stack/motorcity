# Motor City 6 · registro de cambios

Versión semántica sobre el contrato `API.json` (lo que exporta cada módulo de `src/`):
- **MAYOR:** se quitó o cambió algo del contrato. Se avisa antes en `coord/buzon/` y en el PR, porque rompe a un juego.
- **MENOR:** algo nuevo (un módulo, una función, una opción con valor por defecto).
- **PARCHE:** arreglos que no cambian el contrato.

Cómo lo trae cada juego: Run City con `node herramientas/traer-motor.mjs` (copia `src/` a un commit fijo con sus huellas); los demás, igual.

## 6.1.0 · 22‑dic‑2026 · la red del tráfico por partes (M4)
- Nuevo `fisica/red-por-partes.js` (`RedPorPartes`, `carrilesRectos`): mantiene `{nodos, carriles}` sector por sector. Solo procesa lo que entró o salió, retiene los carriles que siguen en una ruta, deja en espera los tramos de borde hasta que llega su nodo y busca carriles cerca de un punto por una rejilla de 64 m (`cerca`, `salidas`).
- Para Run City: reemplaza `ampliarRedRecta` + `_depurarRed` (que repasaban todos los sectores en cada cambio) y el barrido de todos los carriles de `_alta`. Prueba: `node motor-v6/tests/red-por-partes.mjs`.
- Sin cambios en lo que ya existía.

## 6.0.0 · 22‑dic‑2026 · la primera versión con contrato
- Motor City 6 es el motor del proyecto; Motor City 5 (`js/`) queda solo para correcciones.
- `VERSION.json`, este registro, `src/index.js` (la entrada estable) y `API.json` (el contrato), con su prueba: `node herramientas/api-motor6.mjs --comprobar`.
- Sin cambios de comportamiento: es el mismo código que Run City trajo en `81c0241`, más lo que entró después en `main`.
