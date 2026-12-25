# Motor City 6 · registro de cambios

Versión semántica sobre el contrato `API.json` (lo que exporta cada módulo de `src/`):
- **MAYOR:** se quitó o cambió algo del contrato. Se avisa antes en `coord/buzon/` y en el PR, porque rompe a un juego.
- **MENOR:** algo nuevo (un módulo, una función, una opción con valor por defecto).
- **PARCHE:** arreglos que no cambian el contrato.

Cómo lo trae cada juego: Run City con `node herramientas/traer-motor.mjs` (copia `src/` a un commit fijo con sus huellas); los demás, igual.

## 6.3.0 · 25‑dic‑2026 · menos detalle a la distancia (M4)
- **`nucleo/detalle-distancia.js` (`DetalleDistancia`):** prende y apaga capas de detalle según la distancia a la cámara: la gente a 90 m, la utilería a 70, el mobiliario a 110, las fachadas a 220 y el tráfico a 260.
  - Vuelve a prender un 15 % más cerca, para que no parpadee.
  - El regulador de calidad puede encoger todas las distancias hasta la mitad.
  - Revisa unos pocos objetos por cuadro, en ronda, para no causar tirones.
  - Sin Three ni DOM: sirve con cualquier objeto que tenga `position` y `visible`, también un Group de Three.
- **En la entrada estable** como `nucleo_detalleDistancia`, y en `API.json`. Lo prueba `tests/detalle-distancia.mjs`.
- **Solo agrega:** no cambia nada de lo que ya usa Run City.

## 6.2.0 · 22‑dic‑2026 · la red del tráfico por partes (M4)
- Nuevo `fisica/red-por-partes.js` (`RedPorPartes`, `carrilesRectos`): mantiene `{nodos, carriles}` sector por sector. Solo procesa lo que entró o salió, retiene los carriles que siguen en una ruta, deja en espera los tramos de borde hasta que llega su nodo y busca carriles cerca de un punto por una rejilla de 64 m (`cerca`, `salidas`).
- Para Run City: reemplaza `ampliarRedRecta` + `_depurarRed` (que repasaban todos los sectores en cada cambio) y el barrido de todos los carriles de `_alta`. Prueba: `node motor-v6/tests/red-por-partes.mjs`.
- `mundo/sectores-3d.js`: un edificio con huella cruzada ya no tumba el sector (el techo se cierra con su casco convexo) y `estado()` trae `jugable` (tolera fallas aisladas) y `avisos`; `listo` sigue estricto.
- `contrato-run-city.json` y `tests/contrato-run-city.mjs`: lo que Run City importa del motor, comprobado.

## 6.1.0 · 22‑dic‑2026 · M3, lo que pidió Turno Cero
- `src/grabado/grabado.js`: `Grabadora` (20 Hz, eventos), `Repeticion` (interpolación, ángulos por el camino corto, a texto y de vuelta) y `Reproductor` (lento, hacia atrás, saltar a un evento).
- `src/fisica/moto.js`: la inclinación de equilibrio tan θ = v·ω/g con resorte, tope (subviraje) y caída.
- `src/fisica/vuelo.js`: `Aeronave` arcade con sustentación, arrastre, pérdida, viraje coordinado, aterrizaje y choque.
- `src/sonido/emisoras.js`: `Radio` por emisoras, al aire con reloj común, fundido y respaldo procedural.
- Prueba: `tests/grabado.mjs` y `tests/m3-moto-vuelo-radio.mjs`. Sin cambios en lo que ya existía (contrato intacto).

## 6.0.0 · 22‑dic‑2026 · la primera versión con contrato
- Motor City 6 es el motor del proyecto; Motor City 5 (`js/`) queda solo para correcciones.
- `VERSION.json`, este registro, `src/index.js` (la entrada estable) y `API.json` (el contrato), con su prueba: `node herramientas/api-motor6.mjs --comprobar`.
- Sin cambios de comportamiento: es el mismo código que Run City trajo en `81c0241`, más lo que entró después en `main`.
