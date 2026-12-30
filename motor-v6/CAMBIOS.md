# Motor City 6 · registro de cambios

Versión semántica sobre el contrato `API.json` (lo que exporta cada módulo de `src/`):
- **MAYOR:** se quitó o cambió algo del contrato. Se avisa antes en `coord/buzon/` y en el PR, porque rompe a un juego.
- **MENOR:** algo nuevo (un módulo, una función, una opción con valor por defecto).
- **PARCHE:** arreglos que no cambian el contrato.

Cómo lo trae cada juego: Run City con `node herramientas/traer-motor.mjs` (copia `src/` a un commit fijo con sus huellas); los demás, igual.

## 6.6.0 · 29‑dic‑2026 · el render completo: posproceso, cielo físico, PBR, reflejos, partículas y geometría
Lo que pidió el autor, sin perder la propuesta de arte (el etalonaje sale de presets propios: tarde, noche, lluvia, grabado):
- `render/posproceso.js` (`crearPosproceso`, `PRESETS`): la hoja final en HDR. Resplandor emisivo (bloom en tres escalones), luz volumétrica (rayos del sol), niebla volumétrica de altura con ruido y dispersión atmosférica (Henyey‑Greenstein y Rayleigh), oclusión ambiental en pantalla, desenfoque de movimiento por reproyección, mapeo de tonos ACES y etalonaje (balance, levantar/gamma/ganancia, contraste, saturación, sombras y luces teñidas, viñeta, tramado). Calidad alta, media o baja.
- `render/cielo-atmosfera.js` (`crearCieloAtmosfera`): dispersión atmosférica de Rayleigh y Mie, nubes volumétricas por marcha de rayos (14 u 8 pasos, o planas en baja), montañas del valle con luces de barrio, estrellas y luna. El mismo cielo se hornea como HDRI en `escena.environment`, para la luz ambiental y los reflejos PBR. Sigue solo a `luz.hora(h)`.
- `render/pbr.js` (`texturaPBR`, `aplicarPBR`): texturas PBR sin imágenes (color, mapa de normales, rugosidad y oclusión), salidas de la misma altura y sin costura. Doce superficies de la ciudad: asfalto, concreto, ladrillo, adoquín, pañete, madera, teja, metal, pintura, pasto, tierra y roca.
- `render/ruido.js` (`RUIDO_GLSL`, `ruido2`, `fbm2`, `celdas2`): el ruido procedural común, igual en GLSL y en JS.
- `render/materiales-pro.js`: luz de borde fresca (fresnel), dispersión subsuperficial, cáusticas, resplandor emisivo de alto rango y sombras direccionales suaves (VSM o PCF). Los parches se suman a los que ya tenga el material.
- `render/reflejo-planar.js` (`crearReflejoPlanar`): reflejo planar con plano de corte oblicuo, Fresnel y rugosidad, para el agua y el piso mojado.
- `render/particulas.js` (`crearParticulas`, `RECETAS`): partículas en la tarjeta, en un anillo fijo. Siete recetas: chispas, humo, polvo, lluvia, hojas, nitro y salpicón.
- `render/geometria-procedural.js`: rocas, árboles del valle (guayacán, rosado, ceiba, eucalipto, palma), montañas para el horizonte y nubes de bulto, por semilla.
- `render/iluminacion.js`: funciona sin `escena.fog` (para usar la niebla del posproceso).
- Pruebas: `render-pro.mjs` (36, sin navegador) y `render-pro-navegador.mjs` (13 técnicas encendidas contra apagadas en Chromium).

## 6.5.0 · 25‑dic‑2026 · el suelo mojado, los faroles y la niebla hacia el sol
- `render/vias.js`: `MOJADO_VIAS` y `luz.mojado(v)`. El asfalto mojado se oscurece y brilla, con charcos casi espejo. De noche, los faroles dejan un charco de luz cálida cada 30 m, alternando de lado, y de lejos se vuelve un brillo parejo.
- `render/iluminacion.js`: la niebla se tiñe del color del sol al mirar hacia él y vuelve a su color de espaldas. Se calcula en `seguir()`, sin memoria nueva por cuadro.
- Optimización: la lluvia y los faroles solo cuestan con lluvia o de noche (ramas uniformes). En las fachadas, el reflejo solo se calcula sobre el vidrio y la mancha fina solo de cerca.
- Prueba: `acabados-navegador.mjs` mide además el asfalto seco contra el mojado y los faroles de noche.

## 6.4.0 · 25‑dic‑2026 · acabados realistas: la luz de la hora, el vidrio, las ventanas de noche y la intemperie
- `render/sol.js` (`posicionSol`, `masaDeAire`, `perfilDeHora`): el sol en su sitio para Medellín según la hora y el día, con el color enrojecido por la masa de aire (Kasten y Young), y un perfil completo de cielo, rebote, niebla, exposición y `noche`.
- `render/iluminacion.js`: `luz.hora(h)` y `luz.perfilar(perfil)` cambian la luz en vivo, sin rehacer la escena; el cielo trae el halo del sol (Henyey‑Greenstein) y su disco. Sin llamar a `hora`, la luz es la de antes.
- `render/fachadas.js`: el vidrio refleja el cielo según el ángulo (Fresnel de Schlick) y brilla (rugosidad baja). De noche se encienden ventanas y locales, cada una con su lámpara y su tono, y de lejos se promedian sin parpadeo. Las paredes llevan manchas de humedad, el chorreado bajo los alféizares y el salpicado al pie. `NOCHE_FACHADAS` y `CIELO_FACHADAS` los mueve la luz.
- Se aplica solo a todos los mundos que usan `mundo/sectores-3d.js` (Run City, Turno Cero) y `crearIluminacion`.
- Pruebas: `node motor-v6/tests/sol.mjs` y `node motor-v6/tests/acabados-navegador.mjs` (compila los sombreadores en Chromium y mide el día, el atardecer y la noche).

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
