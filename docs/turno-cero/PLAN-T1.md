# Turno Cero · el plan vivo de la T1 (la rebanada vertical) · desde el 20‑dic‑2026

> **Es un plan cambiante, no una línea recta** (el autor, 20‑dic): se vuelve atrás a pulir lo que quede flojo y se suman las ideas nuevas. Cada fila lleva su estado: **Completado**, **En proceso**, **No completado** o **Espera al autor**. Quien avance, cambia el estado y deja una línea en la bitácora.
>
> **Los tres propósitos de cada versión:** (1) profesional y completa, nunca una demo a medias; (2) un diseño gráfico original (las referencias inspiran; ningún material ajeno entra al juego); (3) divertida, atractiva, intuitiva y profunda.

## 1. Las preguntas T‑1 a T‑7 (biblia § 13)
El autor (20‑dic): «haz lo que mejor convenga». Las propuestas quedan **adoptadas** (provisionales: se pueden cambiar sin rehacer nada):

| # | Pregunta | Se sigue con | Cómo se cambia |
|---|---|---|---|
| T‑1 | La edad | Mayores de 12: groserías suaves y apagables, sin armas ni drogas | Un ajuste de lenguaje y la ficha de la tienda |
| T‑2 | ¿Mara Vega o elegir personaje? | Se elige personaje; Mara Vega es la tía del taller | Solo los textos del capítulo 1 |
| T‑3 | El nombre | Turno Cero | El título está en un solo lugar: `turno-cero/src/config.js` (cuando exista) |
| T‑4 | ¿Repositorio propio? | No existe `TurnoCero` (comprobado el 20‑dic): el juego vive en `motorcity/turno-cero/` | Se mueve la carpeta entera; no depende de rutas fuera de `motor-v6/` y su propio `mundo/` |
| T‑5 | ¿Quién escribe las letras? | El autor escribe o reescribe el coro y la idea de cada canción | `MUSICA-200.md` § 5 |
| T‑6 | El nombre del festival | «El Festival del Turno Cero» | Un texto |
| T‑7 | ¿Disparos en el aire? | No: carreras, acrobacias y esquivar; disparos solo en la maquinita pixel, contra globos y drones | — |

## 2. Lo que se reutiliza (nada se rehace)
| Pieza | De dónde | Cómo llega |
|---|---|---|
| El mundo de El Poblado y Las Palmas (353 sectores, la red del GPS recortada, los semáforos y el camino de la bajada, 7,3 MB) | `Run-City/mundo/valle/ciudad` y `contenido/encicla/bajada-palmas.json` | `node turno-cero/herramientas/traer-mundo.mjs` (con `--comprobar`, verifica las huellas) |
| La carga por cercanía, los sectores 3D, el GPS, la cámara, el tráfico, la gente, las luces | `motor-v6/src/` | Importación directa desde `/motor-v6/src` |
| El manejo de carreras: perfiles calle, pista y óvalo, derrape con freno de mano, nitro, rebufo, llantas y pits | `motor-v6/src/fisica/manejo-carrera.js` (5.10.0) | Importación directa |
| La escena jugable: caminar, subir y bajar del carro, el GPS, la persecución, el nitro y el derrape | `juegos/turno-cero/juego/src/` (Turno Cero 6, la demo de Manhattan) | Se adapta al valle dentro de `turno-cero/src/` |
| Los circuitos cerrados con vallas, semáforo de cinco luces y rivales; el acabado con tinta; la dinámica de los vehículos | `Run-City/juego/src/circuitos.js`, `carrera.js`, `acabado.js`, `dinamica.js` | Lo común se sube a `motor-v6/` por PR («lo común sube al motor»), para que Run City y Turno Cero usen lo mismo |
| El APK | `Run-City/herramientas/android/` (Capacitor 8, API 36, la firma guardada) | Se copia la plantilla a `turno-cero/android/` con su propio id |

## 3. Las fases de la T1
| Fase | Qué | Estado |
|---|---|---|
| **T1.0 · Estabilizar** | El motor sano (145 de 146 pruebas; la que fallaba era `dist/` en 5.9.1, reconstruido); las 36 pruebas de Node de `motor-v6` en verde; el mundo de la T1 traído y validado con el cargador del motor; las preguntas T‑1 a T‑7 con su decisión; este plan; la skill `turno-cero`; el relevo | **Completado** (20‑dic) |
| **T1.1 · La escena** | `turno-cero/index.html` y `turno-cero/src/`, adaptados de la escena de Manhattan sin rehacerla: El Poblado y Las Palmas cargados por cercanía, la cara de Medellín (el ladrillo a la vista, el revoque y el vidrio de las torres), la portada, el arranque en el carro propio, bajarse y caminar, el GPS sobre la red real (Parque El Poblado → Alto de Las Palmas: 11 km), la persecución con los agentes de tránsito, el guardado `turnocero.v1` y el lenguaje de calle o suave (mayores de 12). Verificado por sintaxis, ids e importaciones, y el GPS con los datos reales. **Falta:** que el autor lo juegue a 412 × 860 (necesita la T1.8 o un servidor local) y el tráfico y la gente de Run City | En proceso (20‑dic) |
| **T1.2 · Las cuatro vistas** | Cenital (la firma), general, tercera persona y panorámica, con un botón; cada carrera sugiere la suya. Va al motor (`motor-v6/src/camara/`) sin tocar la cámara única de Run City | No completado |
| **T1.3 · Las carreras** | El manejo de `motor-v6/src/fisica/manejo-carrera.js` en el carro (hoy usa la física arcade con el nitro y el derrape de la persecución); pique (la recta de la avenida El Poblado), sprint (la bajada de Las Palmas, 11,7 km), circuito (calles cerradas alrededor del Parque Lleras) y derrape (puntos por ángulo, velocidad y cercanía); rivales con nombre | No completado |
| **T1.4 · El grabado** | Cada carrera como datos (20 por segundo), vista en cenital 3D con cámara libre, cámara lenta y filtro pixel; al motor, como `motor-v6/src/nucleo/grabado.js` | No completado |
| **T1.5 · El taller** | 3 carros y 1 moto de diseño propio (por época, nunca un modelo real), afinar con números que se entienden, pintar en 2D; la moto con su inclinación (al motor) | No completado |
| **T1.6 · La cara** | La biblia de arte (paleta EnCicla de tarde, tinta, proporciones), el HUD pixel, el minimapa, la portada y el capítulo 1 «La loma» en viñetas | No completado |
| **T1.7 · La música** | Una emisora de 10 canciones y 3 temas del festival, por Web Audio en Opus; el reproductor por emisoras va al motor | Espera al autor (las canciones; el reproductor se hace igual) |
| **T1.8 · Web y APK** | La página en `gh-pages` y el APK por la CI, con la versión, la bitácora y el informe | No completado |

## 4. Lo que queda pendiente fuera de la T1
| Qué | Estado |
|---|---|
| Compartir la skill `turno-cero` a los demás repositorios, con las instrucciones para cada IA (`node motor.mjs skills --integrar --agente <ia>`) | No completado |
| Investigar juegos parecidos (carreras de mundo abierto en celular, cenitales y de derrape) para tomar ideas, nunca material | No completado |
| La pregunta de la música con IA y sus derechos (`MUSICA-200.md`) | Espera al autor |
