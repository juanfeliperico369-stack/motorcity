# Motor City 6 · registro de cambios

Versión semántica sobre el contrato `API.json` (lo que exporta cada módulo de `src/`):
- **MAYOR:** se quitó o cambió algo del contrato. Se avisa antes en `coord/buzon/` y en el PR, porque rompe a un juego.
- **MENOR:** algo nuevo (un módulo, una función, una opción con valor por defecto).
- **PARCHE:** arreglos que no cambian el contrato.

Cómo lo trae cada juego: Run City con `node herramientas/traer-motor.mjs` (copia `src/` a un commit fijo con sus huellas); los demás, igual.

## 6.4.0 · 25‑dic‑2026 · acabados más realistas: mojado y desgaste
- **`render/humedad.js` (`Humedad`):** con la lluvia, las superficies se mojan en ~1 min y se secan en ~15 min, y más rápido con sol.
  - Lo poroso se oscurece: el asfalto pierde ~40 % de brillo y el vidrio no cambia (Lekner y Dorf, 1988).
  - La rugosidad baja hacia 0,1 y crece el reflejo del cielo.
  - Ajusta `color`, `roughness` y `envMapIntensity` de los materiales registrados, y solo reescribe cuando el nivel cambia: no cuesta por cuadro.
- **`render/desgaste.js`:** suciedad pintada en los colores de vértice al armar la geometría, sin texturas ni costo por cuadro.
  - `ensuciarBase` oscurece en tono pardo el primer metro y medio de los muros.
  - `chorreones` hace franjas que bajan desde el techo; con la misma semilla salen iguales.
- **En la entrada estable** como `render_humedad` y `render_desgaste`, y en `API.json`. Las prueban `tests/humedad.mjs` y `tests/desgaste.mjs`.
- **Solo agrega:** el contrato con Run City sigue intacto. Los juegos deciden cuándo usarlos.

## 6.3.0 · 25‑dic‑2026 · fantasma exacto, medidor de cuadro y detalle según la distancia (M6)
- `grabado/entradas.js` (`GrabadoraEntradas`, `RepeticionEntradas`, `ReproductorEntradas`): graba las entradas cuantizadas en cada paso fijo, solo los cambios, con semilla y huella; la misma física con esas entradas llega al mismo estado bit por bit. Texto `MCE1.` para guardar o compartir un récord.
- `nucleo/medidor.js` (`MedidorCuadro`): anillo fijo, p50/p95/p99, tirones, tramos marcados (física, dibujo…) y el que más pesa; `texto()` para el HUD de depuración.
- `render/lod.js` (`LodDistancia`): nivel por distancia con histéresis (sin parpadeo), listas sin basura por cuadro y `aplicar()` sobre cualquier `InstancedMesh`; repasa solo si la cámara se movió.
- `src/index.js` decía 6.1.0: ahora sigue a `VERSION.json`, y `node motor.mjs verificar` lo comprueba.
- Prueba: `node motor-v6/tests/m6-fantasma-medidor-lod.mjs`. Sin cambios en lo que ya existía.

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
