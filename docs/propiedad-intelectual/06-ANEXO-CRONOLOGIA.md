# 6 · Anexo: la cronología de cada obra, sacada de git y de GitHub

> **Archivo generado** por `node motor.mjs historial` (herramientas/historial-obra.mjs) el 2026-12-13T06:03:30Z. No lo edites a mano: vuelve a correr el comando. Lo que significa, lo que es tuyo y lo que se lleva a la DNDA está en el [documento 5](05-HISTORIAL-DE-LA-OBRA.md).
>
> **Cómo se lee.** Las fechas son las de git, en UTC o en la zona del equipo que hizo el commit. «Primera aparición» es el primer commit, en cualquier rama, cuyo mensaje abre esa versión. Las huellas SHA‑256 son las que GitHub calcula para cada archivo de una release; se comprueban con `sha256sum ARCHIVO` (en Windows, `certutil -hashfile ARCHIVO SHA256`).
>
> **Quién firmó cada commit.** Se cuenta por clase y sin nombres. «Con tu cuenta» reúne lo que subiste tú, las entregas de otras IA que trajiste a mano y lo que una IA subió desde tu equipo con tu identidad. Las uniones se cuentan aparte: las que entraron a la rama principal son las de los PR, y la tabla dice cuántas hizo tu cuenta al aprobarlas. La firma muestra quién **subió** un cambio, no quién lo **pensó**: la dirección creativa está en tus pedidos (documento 5, § 5.4).

## 6.1 El resumen

| Repositorio | Obra | Primer commit | Commits en main | Uniones a main (hechas con tu cuenta) | Versiones | Releases | Último commit de main |
|---|---|---|---|---|---|---|---|
| `BicicletasUno` | Juega EnCicla | 2026-11-04 (`31a3180`) | 181 | 29 (21) | 48 (0.1.0 → 3.12.0) | 15 (15 con APK) | 2026-12-12 (`7e8595e`) |
| `MetroZero` | El Metro | 2026-11-15 (`723c1c0`) | 153 | 26 (16) | 36 (0.1.0 → 3.13.0) | 10 (10 con APK) | 2026-12-02 (`b13e4e7`) |
| `RunRunZero` | Run Scooter | 2026-11-04 (`9881123`) | 63 | 8 (7) | 14 (1.0.0 → 2.5.1) | 0 (0 con APK) | 2026-11-29 (`aec61ec`) |
| `motorcity` | Motor City (con Motor City 6 en motor-v6/ y Turno Cero en juegos/getaway/) | 2026-11-19 (`00d50dd`) | 339 | 54 (36) | 48 (2.0.0 → 5.9.1) | 13 (13 con APK) | 2026-12-09 (`c2b8802`) |
| `Run-City` | Run City | 2026-11-27 (`0017acc`) | 760 | 85 (85) | 42 (0.3.0 → 0.38.0) | 58 (58 con APK) | 2026-12-12 (`c8250c9`) |

**Quién firmó los commits de main** (sin contar ninguna unión):

| Repositorio | con tu cuenta | Claude | ChatGPT o Codex | Gemini o Antigravity | robot de GitHub |
|---|---|---|---|---|---|
| `BicicletasUno` | 54 | 85 | 1 | 0 | 0 |
| `MetroZero` | 35 | 89 | 0 | 0 | 0 |
| `RunRunZero` | 10 | 45 | 0 | 0 | 0 |
| `motorcity` | 147 | 119 | 0 | 0 | 0 |
| `Run-City` | 266 | 293 | 0 | 0 | 0 |

## 6.2 Juega EnCicla · `BicicletasUno`

- **Primer commit:** 2026-11-04T01:13:22-05:00 (`31a3180a9bc413c2ba0ce38ae9a0933000673592`), «Initial commit».
- **Hoy:** 181 commits en `origin/main`; 29 uniones entraron a la rama principal, 21 de ellas hechas con tu cuenta; el último commit, 2026-12-12T22:08:57-05:00 (`7e8595ee396574ac026689dd8c429fb19b69c840`).
- **Etiquetas:** 14, de v2.0.1 (2026-11-21) a v3.11.1 (2026-11-27).

**Las versiones** (primera aparición de cada una):

| Versión | Fecha | Commit | Lo que trajo (el mensaje del commit) |
|---|---|---|---|
| 0.1.0 | 2026-11-04 | `5b47719` | Juega EnCicla v0.1.0: 9 oficios jugables, mapa del Valle de Aburrá, bot de pruebas y PWA |
| 0.2.0 | 2026-11-04 | `59c5889` | v0.2.0: semáforos, racha de ciclorruta, mano guía y Carrera multijugador (bot o WebRTC) |
| 0.3.0 | 2026-11-04 | `1046625` | v0.3.0: tranvía y metrocable, peatones, noche, logros, introducción, letra grande, tarjeta para compartir y ajustes en horizontal |
| 0.4.0 | 2026-11-04 | `07c1c57` | v0.4.0: mapa de Caldas a Barbosa con 106 estaciones, Easter eggs, minijuegos inspirados en Infinity Games y Railways, salas de 4 con QR, página ofici… |
| 0.4.1 | 2026-11-04 | `ec93c6d` | v0.4.1: mapa ampliado x1.35 (203x583), escala parametrizada y oficios reajustados |
| 0.5.0 | 2026-11-05 | `d80b64c` | v0.5.0: 7 lugares nuevos, ropa por logros, sonido ambiente por zona y Carnet EnCicla |
| 0.6.0 | 2026-11-10 | `86ebbd6` | v0.6.0: tienda con hojas verdes, clima por temporada, historia de 27 capítulos y turno en equipo en red |
| 0.7.0 | 2026-11-12 | `cce6eb6` | v0.7.0: EnCicla real — mapa del valle con datos abiertos, relieve, oficios con turnos reales, crea tu personaje, ranking y controles |
| 0.8.0 | 2026-11-12 | `eef6a7d` | v0.8.0: ciudad con más espacio, gente, equilibrio y música interactiva |
| 0.9.0 | 2026-11-12 | `0a53fdf` | v0.9.0: fecha real, fiestas automáticas y modo libre con vida propia |
| 0.10.0 | 2026-11-12 | `01f3e0e` | v0.10.0: Pausas Activas, Rescate, tutorial con compañero, gráficos y vistas, música por estilos y mundo libre en red |
| 1.0.0 | 2026-11-13 | `d6d4e11` | v1.0.0: estaciones con búsqueda ampliada y versión piloto |
| 1.0.1 | 2026-11-13 | `0686685` | v1.0.1 |
| 1.0.2 | 2026-11-13 | `6c5c00a` | v1.0.2: modo Limpieza, accesos rápidos, creador al empezar y horario del sábado |
| 1.0.3 | 2026-11-13 | `b3868b0` | v1.0.3: domingos y festivos de 8 a 4, solo estaciones automáticas |
| 1.0.4 | 2026-11-13 | `9d9efe7` | v1.0.4 |
| 1.0.5 | 2026-11-13 | `0900c5b` | v1.0.5: préstamo EnCicla en el modo libre |
| 1.0.6 | 2026-11-13 | `5ea0b31` | v1.0.6: corredor eléctrico Pascual Bravo – Hospital Pablo Tobón Uribe |
| 1.1.0 | 2026-11-17 | `41d1de9` | v1.1.0: guion de las IA, Un día del valle y mapa pulido |
| 1.2.0 | 2026-11-17 | `dd5f591` | v1.2.0: mapa reconocible, cada calle y cada barrio |
| 1.3.0 | 2026-11-18 | `0b80861` | v1.3.0: mapa de 10 m con datos oficiales, maqueta 2:1, direcciones paisas y Metroplús |
| 1.3.1 | 2026-11-18 | `91d15e5` | v1.3.1: un mapa para los dos juegos, río completo y equilibrio del mapa de 10 m |
| 1.4.0 | 2026-11-18 | `349b9a8` | v1.4.0: ciudad suave, curvas y no cubos; lugares emblemáticos con volumen; nada tapa las calles |
| 1.5.0 | 2026-11-18 | `dde8c6f` | v1.5.0: Medellín desde el aire; universidades, colegios, alcaldías y demás lugares tal cual, con sus edificios reales |
| 1.6.0 | 2026-11-18 | `871e371` | v1.6.0: edificios emblemáticos tal cual, lugares en su sitio real, río que baja, placas de lo poco conocido y arreglos de la auditoría de El Metro |
| 1.7.0 | 2026-11-18 | `f146074` | v1.7.0: metro y puentes en altura, cámara libre, manejo con peso, velocidad elegible, Metroplús sobre sus avenidas y paseo guiado |
| 1.7.1 | 2026-11-18 | `c41912a` | v1.7.1: el sistema metro con los diseños de El Metro (trenes, viaducto, estaciones, tranvía, Metroplús con buses y andenes reales, Metrocable) y una… |
| 1.7.2 | 2026-11-19 | `de92564` | Juega EnCicla v1.7.2: jugado y pulido, y el terreno listo para lo nuevo |
| 2.0.0 | 2026-11-18 | `bbc32b6` | v2.0.0: el Metro y la bici, juntos |
| 2.0.1 | 2026-11-18 | `82b242d` | v2.0.1: trenes con horario, metro sin casas debajo, alto contraste y medición del mapa |
| 2.1.0 | 2026-11-21 | `6d28bf6` | EnCicla 2.1.0: la revolución con Motor City 4.5, la Ruta a Guatapé en bici y la red completa de El Metro |
| 3.0.0 | 2026-11-22 | `4ee48e7` | EnCicla 3.0.0: ronda 3.0 de Claude: arreglar lo roto y lo lento, todo liberado, los oficios en el valle, carrera en ciclovías con giros y trucos, y u… |
| 3.0.1 | 2026-11-22 | `35322d8` | EnCicla 3.0.1: unión de la 3.0.0 y la auditoría GPT-6; el bucle avanza en subpasos de 50 ms (pendiente 3 de GPT-6) |
| 3.1.0 | 2026-11-22 | `0dd9d7c` | EnCicla 3.1.0: ⚙️ Flexibilidad (giro, velocidad de la cicla y pedaleo fijo al empezar, junto a lado, tamaño y vibración) en Más y en Controles |
| 3.2.0 | 2026-11-22 | `5bf1b17` | EnCicla 3.2.0: «Retoma, continúa y termina» |
| 3.3.0 | 2026-11-23 | `e68dec0` | EnCicla 3.3.0: lo propuesto para mejorar el juego, hecho |
| 3.4.0 | 2026-11-23 | `df8ad97` | EnCicla 3.4.0: unión de la 3.3.0 de la otra sesión de Claude y la 3.3.0 de Gemini/Antigravity |
| 3.5.0 | 2026-11-23 | `55bf5d7` | EnCicla 3.5.0: todo lo nuevo del motor, todo junto y los pedidos para Gemini y ChatGPT |
| 3.6.0 | 2026-11-23 | `916d144` | EnCicla 3.6 (Gemini · Antigravity): A-1 encargos 15/15, A-2 +40 frases, A-3 pruebas V8 y A-4 auditoría 412x860 |
| 3.7.0 | 2026-11-23 | `1cebacd` | EnCicla 3.7.0: unión de las dos 3.6 (Antigravity y GPT-6) sobre la 3.5.0 de Claude |
| 3.8.0 | 2026-11-24 | `08fb72e` | EnCicla 3.8.0: la compuerta de rendimiento en verde, la auditoría A-4 resuelta y todo ordenado |
| 3.9.0 | 2026-11-25 | `8f725d8` | EnCicla 3.9.0 · Fase 3 del renacimiento cenital: la bandera encendida en el modo libre y las huellas reales (Motor del Valle 1.3.1) |
| 3.9.1 | 2026-11-25 | `0975abf` | Juega EnCicla 3.9.1: portada viva, guardián del sonido y 🏆 Escalafón en la portada |
| 3.10.0 | 2026-11-25 | `b198192` | Juega EnCicla 3.10.0: la cámara única (cenital 3D que se acerca hasta casi tercera persona) |
| 3.10.1 | 2026-11-25 | `8847315` | Juega EnCicla 3.10.1: fase A, la carga del mundo sin huecos (lo cercano primero, de a uno y con boceto) |
| 3.11.0 | 2026-11-26 | `c1805ea` | Juega EnCicla 3.11.0: 🧭 modo turismo por el valle |
| 3.11.1 | 2026-11-27 | `2c26f4e` | Juega EnCicla 3.11.1: los árboles de las montañas vuelven y la interfaz no se recalcula en cada cuadro |
| 3.12.0 | 2026-12-13 | `edf5b16` | Juega EnCicla 3.12.0: EnCicla 3D con las calles a ras de Run City 0.38.0 y la Carrera 3D sin fin |

**Las releases publicadas en GitHub**, con la huella de cada APK:

| Release | Publicada | Archivo | Bytes | SHA‑256 |
|---|---|---|---|---|
| v2.0.1 | 2026-11-21 | JuegaEnCicla-v2.0.1-debug.apk | 7233866 | `fdfaa46e34a018bbc25f65a9138932807e0f145d17f64d2569db4747981d19da` |
| v2.1.0 | 2026-11-21 | JuegaEnCicla-v2.1.0-debug.apk | 7303065 | `0e13cb8026c172079a4b0cdc6db54ce7c18f18b94e981b8856c494eba7caeab3` |
| v3.1.0 | 2026-11-22 | JuegaEnCicla-v3.1.0-debug.apk | 7324468 | `2230c6b198ccefc7057eec10ed6cbec4f983ba980ed793a822b7c32553ce42a9` |
| v3.2.0 | 2026-11-22 | JuegaEnCicla-v3.2.0-debug.apk | 7352396 | `38975c3a1815bd9d0eafd70a61ee642253fec11d9d5efa98ee9f34145484badb` |
| v3.3.0 | 2026-11-23 | JuegaEnCicla-v3.3.0-debug.apk | 7367097 | `b297058c86c325f434e2ff2971b44f834cf43249eeb48364c6bc05012a9db22e` |
| v3.4.0 | 2026-11-23 | JuegaEnCicla-v3.4.0-debug.apk | 7423796 | `21a98d329d749562ef503d1e6813e66f29b00271e4fd3f479fa1d92580ef79ea` |
| v3.5.0 | 2026-11-23 | JuegaEnCicla-v3.5.0-debug.apk | 7435637 | `58b6445739d453303a01c10a598b6b7e630a6a7dbf66579ee3c2ca8c774e3e9f` |
| v3.7.0 | 2026-11-23 | JuegaEnCicla-v3.7.0-debug.apk | 7476085 | `edd17acdc970a61b49d3a5b79490cd0cd342b2b5e189cafb7d95b39d13ba1680` |
| v3.8.0 | 2026-11-24 | JuegaEnCicla-v3.8.0-debug.apk | 7488163 | `8f915e5268e51a18aabe462a0d1e9281f2688fb8100f8846af7442d93f40dc78` |
| v3.9.0 | 2026-11-25 | JuegaEnCicla-v3.9.0-debug.apk | 10902365 | `6edd74f5dc9edf2ff365e87b1aba2ea6f2580991288f42f53a8200641999e190` |
| v3.10.0 | 2026-11-25 | JuegaEnCicla-v3.10.0-debug.apk | 10909513 | `0e85d9ef6aa869eb7d83b97e8112d3a3c137a0ab942f70ce83292768c9d1c2f7` |
| v3.10.1 | 2026-11-25 | JuegaEnCicla-v3.10.1-debug.apk | 10911721 | `ba05ce3ba730711ee901d393f1ea349e5b4b30d0b3e80246395f4ce993ea2d2c` |
| v3.11.0 | 2026-11-26 | JuegaEnCicla-v3.11.0-debug.apk | 10914503 | `eb0025b48f43b32a01490edbf5b956feb3b725a88164e4b060115dab43d007e9` |
| v3.11.1 | 2026-11-27 | EnCicla3D-v3.11.1-debug.apk | 58673811 | `f625c5d363240299f84314bf5f67febbdacd1ad908d220ddf9c8e34c021bcd3d` |
| v3.11.1 | 2026-11-27 | JuegaEnCicla-v3.11.1-debug.apk | 10914865 | `a43ce4aadd6f58b9ed5a3a2d3a7a1ac4173903c4035fd45cd8d9678d408121fc` |
| v3.12.0 | 2026-12-13 | EnCicla3D-v3.12.0-debug.apk | 59093006 | `3f57d7c1d803f021dc938b2d160d0b811071eba042ee053c42958b0c7cacab1f` |
| v3.12.0 | 2026-12-13 | JuegaEnCicla-v3.12.0-debug.apk | 10914864 | `7cdb1f4b77faa720337377f759e2790ee976cb8d7640637f5ab17e9506e3ccdd` |

## 6.3 El Metro · `MetroZero`

- **Primer commit:** 2026-11-15T20:10:46-05:00 (`723c1c026138a9af01a476e4e26258c7babb9b24`), «Initial commit».
- **Hoy:** 153 commits en `origin/main`; 26 uniones entraron a la rama principal, 16 de ellas hechas con tu cuenta; el último commit, 2026-12-02T15:43:00-05:00 (`b13e4e7b273a58470de0c94e08c7fa59f1b881cb`).
- **Etiquetas:** 10, de v2.0.1 (2026-11-21) a v3.13.0 (2026-12-01).

**Las versiones** (primera aparición de cada una):

| Versión | Fecha | Commit | Lo que trajo (el mensaje del commit) |
|---|---|---|---|
| 0.1.0 | 2026-11-16 | `7e4860d` | El Metro v0.1.0: juego offline sobre el Metro de Medellín |
| 0.2.0 | 2026-11-16 | `fd45599` | v0.2: Al volante, Metrocable viaje, 3D WebGL, vista lateral, mundo (reloj, clima, fechas), paleta del Metro |
| 0.3.0 | 2026-11-17 | `2d0f24b` | v0.3: simulador de bus cenital (Metroplús y alimentadores), Metro panorámico 2D + cabina nueva, sprites detallados, cebras, vendedores, guía del Metr… |
| 0.4.0 | 2026-11-17 | `01fab6a` | v0.4.0: ciudad por manzanas, cabina con procedimiento y escuela, laderas con barrios, Cívica en el bus, perros |
| 0.5.0 | 2026-11-17 | `ff767d4` | v0.5.0: la historia se juega dentro de la ciudad, panorámica tipo ilustración |
| 0.6.0 | 2026-11-17 | `c4c842c` | v0.6.0 (parte 1): arte de Gemini y ChatGPT integrado, entregas ordenadas y servidor local corregido |
| 0.7.0 | 2026-11-17 | `451a553` | v0.7.0: Medellín reconocible con datos oficiales abiertos |
| 0.8.0 | 2026-11-17 | `584a260` | v0.8.0: interfaz con la identidad del Metro, seguridad revisada y código publicado limpio |
| 0.9.0 | 2026-11-17 | `97b16f3` | v0.9.0: Maqueta 2:1 del valle real y álbum de postales |
| 0.10.0 | 2026-11-17 | `60faecf` | v0.10.0: valle completo, calendario real y cruce con Juega EnCicla |
| 1.1.0 | 2026-11-18 | `94f91e9` | v1.1.0 «Ciudad con curvas»: la ciudad se dibuja como se vive |
| 1.1.1 | 2026-11-18 | `e2e8eae` | v1.1.1: Metroplús por su corredor real |
| 1.2.0 | 2026-11-18 | `117a3c3` | v1.2.0: Medellín tal cual, con sus casas y edificios reales |
| 1.3.0 | 2026-11-18 | `363d788` | v1.3.0: manejo con peso y ritmo elegible, ayuda y rescate, tu personaje, gente de la ciudad con lo que todos saben y lo que pocos saben, articulados… |
| 1.4.0 | 2026-11-18 | `311c9d7` | v1.4.0: mapa del valle para elegir dónde estar o marcar destino, vistas 3D en Ciudad Libre (tercera persona, dron y cine) con las casas y edificios r… |
| 1.5.0 | 2026-11-19 | `e06ef78` | El Metro 1.5.0: preparando la revolución |
| 2.0.0 | 2026-11-19 | `12bcd09` | El Metro v2.0.0 «La revolución»: web, APK 26 y documento único |
| 2.0.1 | 2026-11-21 | `5abd9f2` | (etiqueta v2.0.1) El Metro: Motor City 4.5.0 en motor-city/, informe detallado para la IA que siga (sigue con su propio motor), APK 2.0.1 (código 27)… |
| 3.0.0 | 2026-11-21 | `a8c5bf8` | El Metro 3.0.0 «Motor City adaptado»: versión, APK 28, bitácora, reglas, tareas y coordinación |
| 3.1.0 | 2026-11-21 | `0d3da2f` | El Metro 3.1.0 «Fluido»: versión, APK 29, bitácora, reglas, tareas y coordinación |
| 3.2.0 | 2026-11-22 | `262ae4f` | El Metro 3.2.0 «Evolución»: modos arreglados, todo abierto y cada modo en el mundo abierto |
| 3.3.0 | 2026-11-22 | `1fd6b0e` | El Metro 3.3.0: ⚙️ Flexibilidad en Ajustes (arcade o realista, mano zurda, joystick, giro, velocidad, acelerador fijo al subir y tamaño de botones) |
| 3.4.0 | 2026-11-23 | `9ed2c0a` | El Metro 3.4.0 «Jugo y ciclovías»: el corredor solo por ciclorrutas reales y jugo en todos los modos |
| 3.5.0 | 2026-11-23 | `f3e647e` | El Metro 3.5.0: unión de la 3.4.0 «Jugo y ciclovías» (otra sesión de Claude) y la 3.4.0 «Mundo 3D y Realismo» (Antigravity); colisión barrida en la c… |
| 3.6.0 | 2026-11-23 | `90fe7fd` | El Metro 3.6.0 «Ciudad viva»: 3D recortado y regulado, la gente reacciona, reto del día, domingo zen, pedidos y prompts |
| 3.7.0 | 2026-11-23 | `cbe98d3` | El Metro 3.7.0 «Épocas»: la red como era (1995–hoy) en Ciudad Libre y los pasajes compran pintura para tus vehículos |
| 3.8.0 | 2026-11-23 | `c611a3d` | El Metro 3.8.0: unión de las 3.7 (Claude «Épocas» y Antigravity) y de Codex / GPT-6 Eón |
| 3.9.0 | 2026-11-24 | `183cba7` | El Metro 3.9.0 «Unido y medido»: la 3.8.0 medida y mejorada, taller de la bici en la calle |
| 3.10.0 | 2026-11-25 | `c4e1fb1` | El Metro 3.10.0: unión de las dos 3.9.0, «Unido y medido» (rama ccr-2a67f935-oat714) y el cenital nuevo |
| 3.10.1 | 2026-11-25 | `f080375` | El Metro 3.10.1: guardián del sonido (la música calla al salir de la app, también en el menú) |
| 3.11.0 | 2026-11-25 | `44c7282` | El Metro 3.11.0: la cámara única en la Ciudad Libre (3D Cenital que se acerca hasta casi tercera persona) |
| 3.11.1 | 2026-11-25 | `2f101c9` | El Metro 3.11.1: fase A, la ventana por partes (sin el congelón de 1,7 s) y la cámara de persecución alta |
| 3.11.2 | 2026-11-26 | `a236281` | El Metro 3.11.2: fase B, lo lejano también se arma por partes (el cambio de ventana baja a ~70 ms) |
| 3.12.0 | 2026-11-26 | `d57b9c8` | El Metro 3.12.0: 🧭 Turismo por el valle |
| 3.12.1 | 2026-11-27 | `e271f4c` | El Metro 3.12.1: la pausa vuelve a pausar, la caminata, el pellizco y el cooperativo |
| 3.13.0 | 2026-12-01 | `55ab659` | El Metro 3.13.0: el mundo jugable vuelve a ser la ciudad semi-3D (la del mapa) |

**Las releases publicadas en GitHub**, con la huella de cada APK:

| Release | Publicada | Archivo | Bytes | SHA‑256 |
|---|---|---|---|---|
| v2.0.1 | 2026-11-21 | el-metro.apk | 6062822 | `dfc5241cdac7a1982d1fc8fa8e256a108abbe72e54a605c7998fcf0d09f7f680` |
| v3.3.0 | 2026-11-22 | el-metro.apk | 6089694 | `84efe53a97a0f49339c4fa5e6cc4c3fcd8e1d7a624f3f97c72308ec61f1462c4` |
| v3.5.0 | 2026-11-23 | el-metro.apk | 6118602 | `e01386f49921813bd7b27b6d7f932a8c8fa2eed00ba45fc57d4bf933cc0bb195` |
| v3.8.0 | 2026-11-23 | el-metro.apk | 6146906 | `ad6baf92d7bd6c67239cbadb8f103928a011c2bf5c6a586f91d56cb49f510dd8` |
| v3.10.0 | 2026-11-25 | el-metro.apk | 6490498 | `9a936c197a921dafbbe059e8ce299685074069b2242812c9666b9c2c538562fc` |
| v3.11.0 | 2026-11-25 | el-metro.apk | 6491910 | `b22df3d899ea4d55b1a08f8582a22954cc430b3adb61466bac44f9bc9360e325` |
| v3.11.1 | 2026-11-25 | el-metro.apk | 6493578 | `8ee438bc4abf09dbd2a8506c304f9193b15890f0b5b0a1b7ca765d91e9512db4` |
| v3.12.0 | 2026-11-26 | el-metro.apk | 6496922 | `e31b00468aa95475436a08c5d322487a36e5c7c4da33347e0df23a75c63e2a26` |
| v3.12.1 | 2026-11-27 | el-metro.apk | 6497274 | `3277dfa383b0d1c7d4008a7e6162c917f8e964ef31209df19682e16f58244d19` |
| v3.13.0 | 2026-12-01 | el-metro.apk | 6497466 | `f08996f189f4858d21e5277bc8a1a9dbc7adbd96bac112e6dc98306e1a6e7cbc` |

## 6.4 Run Scooter · `RunRunZero`

- **Primer commit:** 2026-11-04T01:38:04-05:00 (`9881123ee4d844e12b2dadccde8028aaee12a671`), «Initial commit».
- **Hoy:** 63 commits en `origin/main`; 8 uniones entraron a la rama principal, 7 de ellas hechas con tu cuenta; el último commit, 2026-11-29T02:33:50-05:00 (`aec61ec2a2d93f26c2db72281fff206f7875b16d`).

**Las versiones** (primera aparición de cada una):

| Versión | Fecha | Commit | Lo que trajo (el mensaje del commit) |
|---|---|---|---|
| 1.0.0 | 2026-11-05 | `91b2fe3` | Run Scooter: motor 3D WebGL, lógica, UI estilo EMSAY y bot de simulación |
| 1.1.0 | 2026-11-10 | `f5395a7` | v1.1.0: patines en línea, Tinta Gris perseguidora, Reto del día y bot más hábil |
| 1.2.0 | 2026-11-10 | `2becbf2` | v1.2.0: subidas y bajadas, botón de impulso y fauna silvestre |
| 1.3.0 | 2026-11-10 | `9de0f96` | v1.3.0: 4 escenarios nuevos, 3 vehículos y entregas animadas en buzones y casitas |
| 1.4.0 | 2026-11-10 | `bbb6883` | v1.4.0: lluvia y tormentas, túneles, mascotas, compartir por WhatsApp y modo zurdo |
| 1.5.0 | 2026-11-10 | `9749959` | v1.5.0: logros, personajes, corredores y patinadoras, cometas y globos |
| 1.6.0 | 2026-11-10 | `fbcdb5e` | v1.6.0: caza de letras EMSAY, paraguas planeador, talanquera móvil y bolardos |
| 2.0.0 | 2026-11-11 | `11480ee` | v2.0.0: la revolución · EMSAY reparte las nuevas nuevas por Orbe |
| 2.1.0 | 2026-11-11 | `f272d48` | v2.1.0: bifurcaciones con ruta de entregas marcada, impulsores, evento del día, mejoras por vehículo y trucos con nombre |
| 2.2.0 | 2026-11-11 | `ec2a320` | v2.2.0: parques en las zonas libres, descanso, y correcciones de lógica |
| 2.3.0 | 2026-11-11 | `41f8108` | v2.3.0: portada con los botones en la propia pantalla y textos más robustos |
| 2.4.0 | 2026-11-11 | `5183890` | v2.4.0: obstáculos verosímiles por zona, sin talanquera, perfiles de mentores, HUD y botones nuevos, iluminación y peso en 3D |
| 2.5.0 | 2026-11-11 | `5b2f85d` | v2.5.0: esquinas con desvíos a otras zonas, Zona libre y botones minimalistas |
| 2.5.1 | 2026-11-27 | `b0edff9` | Run Scooter 2.5.1: las vallas se ven, las montañas no se mecen y el sonido calla al salir |

Sin releases en GitHub: se publica en GitHub Pages desde el repositorio.

## 6.5 Motor City (con Motor City 6 en motor-v6/ y Turno Cero en juegos/getaway/) · `motorcity`

- **Primer commit:** 2026-11-19T07:43:47-05:00 (`00d50dd20d18621bde9a95308006c03255774bb2`), «Initial commit».
- **Hoy:** 339 commits en `origin/main`; 54 uniones entraron a la rama principal, 36 de ellas hechas con tu cuenta; el último commit, 2026-12-09T11:24:30-05:00 (`c2b88020b8e920a4717529106ac6e87893adcb44`).
- **Etiquetas:** 10, de v4.7.0 (2026-11-22) a v5.5.2 (2026-11-27).

**Las versiones** (primera aparición de cada una):

| Versión | Fecha | Commit | Lo que trajo (el mensaje del commit) |
|---|---|---|---|
| 2.0.0 | 2026-11-19 | `1c77ae7` | Motor City 2.0.0: el motor de mundo abierto único del Valle (F1–F5) |
| 2.1.0 | 2026-11-19 | `e71f84a` | Motor City 2.1.0: ciencia, economía, generador de mundos, territorios, seres, taller, IA, interiores, música, interfaz, mecánicas y el minijuego Mand… |
| 2.2.0 | 2026-11-19 | `ecd7575` | Motor City 2.2.0: Mandados con mi casa, diseño de interiores, lugares, historias, vista lateral y manejo; interfaz en columna sin superposiciones; 10… |
| 2.3.0 | 2026-11-19 | `674f32b` | Motor City 2.3.0: sombras del sol, mobiliario urbano y luces, fachadas por reglas (WFC), simulación de ciudad (zonas, demanda RCI, valor del suelo, s… |
| 2.4.0 | 2026-11-19 | `2f36afe` | Motor City 2.4.0: terreno y límites verosímiles (agua por tipo y profundidad: vadear, nadar, calado; pendientes, roca, monte, arena y nieve por vehíc… |
| 2.5.0 | 2026-11-19 | `44739d7` | Motor City 2.5.0: entrar al agua (bajarse y dejar el vehículo en la orilla, nadar, bucear con aire limitado, salir y volver a subirse; lancha que se… |
| 2.5.1 | 2026-11-19 | `80e101e` | Motor City 2.5.1: Mandados jugable de verdad y lista de pedidos |
| 2.6.0 | 2026-11-20 | `ecec497` | Motor City 2.6.0: estilo realista familiar, árboles de pie y tareas de cada IA |
| 2.7.0 | 2026-11-20 | `1e53fbd` | Motor City 2.7.0: estilos gráficos, peso y vida, y exportación a motores potentes |
| 2.7.1 | 2026-11-20 | `36bd08f` | Motor City 2.7.1: arte a escala, lluvia, agua MC4 y adaptadores probados |
| 2.8.0 | 2026-11-20 | `b3ed40a` | Motor City 2.8.0: la entrega maestra de referencias, al motor |
| 2.9.0 | 2026-11-20 | `919a45b` | Motor City 2.9.0: unión de la 2.8 (Claude) con la 2.7.1 (ChatGPT y Codex) y la entrega de Gemini |
| 2.9.1 | 2026-11-20 | `a08f36a` | Motor City 2.9.1: base de persistencia por sectores y nuevas referencias |
| 2.10.0 | 2026-11-20 | `c696a2b` | Motor City 2.10.0: todo unido, más liviano, skills de los videos y público simulado |
| 3.0.0 | 2026-11-20 | `27646aa` | Motor City 3.0.0: un solo mundo 3D y varias cámaras |
| 4.0.1 | 2026-11-20 | `c898a0a` | Motor City 4.0.1: relevo entre IAs y mejoras de los pedidos 4.0 |
| 4.0.2 | 2026-11-21 | `288a258` | Motor City 4.0.2: reversa, piloto de la IA y rutas por la calle; Run, carreras, guardias a pie y accesibilidad en Turno Cero |
| 4.0.3 | 2026-11-21 | `ae098eb` | Motor City 4.0.3: se terminan las tareas de ChatGPT/Codex y Gemini/Antigravity (línea de visión a 1 m, lenguaje suave con concordancia, contrato reno… |
| 4.1.0 | 2026-11-21 | `2d4118f` | Motor City 4.1.0: motores clásicos rehechos desde cero (Arcade de OutRun, Vuelo con Voxel Space de Comanche, gema y ruido de Thief, DDA de Wolfenstei… |
| 4.2.0 | 2026-11-21 | `7580543` | Motor City 4.2.0: recorte por región en el 3D, IA que no se tranca en el borde de la calle, vuelo sin pausa y en Turno Cero la historia se encuentra… |
| 4.3.0 | 2026-11-21 | `f150ea4` | Motor City 4.3.0: arreglos de la auditoría móvil de Antigravity (Arcade sin fantasmas, ⚡ es correr a pie, menú centrado, gema de color, faros solo de… |
| 4.5.0 | 2026-11-21 | `v4.5.0` | (release v4.5.0) Motor City v4.5.0 |
| 4.6.0 | 2026-11-21 | `v4.6.0` | (release v4.6.0) Motor City v4.6.0 |
| 4.6.1 | 2026-11-22 | `v4.6.1` | (release v4.6.1) Motor City v4.6.1 |
| 4.7.0 | 2026-11-22 | `9e86e6b` | 4.7.0: auditoría de ChatGPT resuelta (Run solo por ciclorruta, EnCicla sin estaciones, 📍 en vez de 🔒, semilla fija desde las marcas) y pruebas huma… |
| 4.8.0 | 2026-11-22 | `819ba58` | 4.8.0 · Turno Cero: 🆘 rescate (calle, grúa, taxi, estación, ambulancia, volver), 🚀 Ir en el mapa, un solo mapa con 🌍, pantalla en mitades (arriba… |
| 4.9.0 | 2026-11-22 | `0330a68` | 4.9.0 «Realismo»: versión, docs (bitácora, plan de realismo, pedidos §22, relevo, buzón, TURNO-CERO), luz del cielo con sol bajo y prueba tres.mjs en… |
| 5.0.0 | 2026-11-23 | `252d060` | Motor City 5.0.0 «Que se sienta»: el manejo real del carro (MC.Dinamica) y el plan para ChatGPT y Gemini |
| 5.1.0 | 2026-11-23 | `70d7b10` | Motor City 5.1.0 «Todo junto»: lo nuevo de ChatGPT y Gemini unido, pulido y optimizado |
| 5.2.0 | 2026-11-23 | `df80193` | Motor City 5.2.0 «Ciudad viva»: documentos, relevo, pedidos y guía para medir en el celular |
| 5.3.0 | 2026-11-23 | `80716ea` | 5.3 · Los 30 sitios icónicos de Medellín en el 3D realista (C5-02, primera versión con las fichas G5-07 de Gemini) |
| 5.3.1 | 2026-11-23 | `012f5b2` | Motor City 5.3.1 «Skills para todas las IA»: un comando las integra y un prompt para compartir |
| 5.3.2 | 2026-11-25 | `e3f4b1c` | Motor City 5.3.2 «Mundos saneados» y el informe de la Fase 2 del renacimiento cenital |
| 5.4.0 | 2026-11-25 | `bcda232` | Motor City 5.4.0 «Carreras retro»: MC.Pista y «🏎️ Carreras retro» en Turno Cero (Fase 4 del renacimiento cenital) |
| 5.4.1 | 2026-11-25 | `19d0c83` | Motor City 5.4.1 «Cápsulas»: 🧰 el garaje, 📏 de las carreras retro y el paso entre cápsulas (Fase 5 del renacimiento cenital) |
| 5.4.2 | 2026-11-25 | `a61ec5a` | Motor City 5.4.2: guardián del sonido (Turno Cero calla al salir de la app) |
| 5.5.0 | 2026-11-25 | `5285614` | Motor City 5.5.0: la cámara única en Turno Cero y el pedido del autor por escrito |
| 5.5.1 | 2026-11-25 | `b50499a` | Motor City 5.5.1: la cámara de persecución de cerca, la QA que corre y la fase F en el pedido del autor |
| 5.5.2 | 2026-11-27 | `a8f87d6` | Motor City 5.5.2: Turno Cero sin nombres de IA a la vista y la revisión de comentarios que tragan código |
| 5.5.4 | 2026-12-05 | `03528fb` | Unir el #65 y el #66 de Eón en Motor City 5.5.4: ceder el cruce al jugador y los carriles curvos |
| 5.5.5 | 2026-12-05 | `7bcbd70` | Motor City 5.5.5: el carro ya no queda trabado en la línea de parada con el jugador detrás |
| 5.6.0 | 2026-12-06 | `54d3be4` | Motor City 5.6.0: la cámara que mira adelante (A‑P2) y la utilería que sale volando (A‑P5 y A‑P15) |
| 5.6.1 | 2026-12-06 | `b6efdd9` | Motor City 5.6.1: la utilería en una malla por tipo, y un tipo sin piezas no se dibuja |
| 5.7.0 | 2026-12-06 | `c755b16` | Motor City 5.7.0: el GPS común (F6.0), con su reporte y la prueba más fina |
| 5.7.1 | 2026-12-06 | `388d634` | Motor City 5.7.1 (la silueta con los colores de su ciudad, de Claude B) y el historial de la obra al día con Run City 0.29.0 |
| 5.8.0 | 2026-12-07 | `3e021a3` | Motor City 5.8.0: el choque que desliza (A‑P3) |
| 5.9.0 | 2026-12-08 | `55fa60b` | Motor City 5.9.0: la red de seguridad del suelo (§ 3.1 del pedido del 7‑dic) |
| 5.9.1 | 2026-12-09 | `7907149` | Motor City 5.9.1: el borde de las bajadas fuertes (§ 3.1 del pedido del 7‑dic) |

**Las releases publicadas en GitHub**, con la huella de cada APK:

| Release | Publicada | Archivo | Bytes | SHA‑256 |
|---|---|---|---|---|
| v4.5.0 | 2026-11-21 | MotorCity-carreras.apk | 4885502 | `a6091429ad882932bdb9956f4553cde17ff33a67873e1885ef685b49385eff87` |
| v4.5.0 | 2026-11-21 | MotorCity-extremo.apk | 4885463 | `c80a0b9d1876a1d346436d922f6e595420f398fb51070807a31c607af2255406` |
| v4.5.0 | 2026-11-21 | MotorCity-getaway.apk | 22665409 | `73100a99da3c33ec6f9c50282f04707fe0cfd8ace883dca124c101b876a41586` |
| v4.5.0 | 2026-11-21 | MotorCity-mandados.apk | 7819560 | `4add0133e0fe1e01f349461056b65b05652416d55dc971e2f6e21c520d85c102` |
| v4.6.0 | 2026-11-21 | MotorCity-getaway.apk | 22690702 | `5ac10e02c30420411582e516d275285458def9a2df6805e423fd3b7203cbde9b` |
| v4.6.1 | 2026-11-22 | MotorCity-getaway.apk | 22692832 | `b1fb4178d6fe890d420bb362c3be73a1ce55d10aa35076ff320dea583ca84dea` |
| v4.7.0 | 2026-11-22 | MotorCity-getaway.apk | 23092034 | `5f33f127cdcfe94482323a13edc0eccbb6ad5f93197ab1e73cc04c73e206218a` |
| v4.8.0 | 2026-11-22 | MotorCity-getaway.apk | 23102709 | `967a643282795ec422f4112d5fd4df2e6720e93d37a351e419ee9486f13c6dea` |
| v4.9.0 | 2026-11-22 | MotorCity-getaway.apk | 23319723 | `b06f27e5461460ae2fb4e3713de2ea1e739f17ce662fbe11fa4dad74a6daf04b` |
| v5.0.0 | 2026-11-23 | MotorCity-getaway.apk | 24741406 | `92bd860c140240a579b2eaab9b481425f8e702d63a40ef5fdeb8b43058f453c8` |
| v5.1.0 | 2026-11-23 | MotorCity-getaway.apk | 25330014 | `7118c34b976302dabf98ca532ff08ccb08d4ae6e31452dcc48e75f6c6a520f3c` |
| v5.2.0 | 2026-11-23 | MotorCity-getaway.apk | 25355918 | `eae009e7f82aa505c510e4a0ac2651a51b32db1b40be9dfb73683d0e5a8e685c` |
| v5.3.0 | 2026-11-23 | MotorCity-getaway.apk | 25401522 | `6c14185c8c16117f4a1a5c038b1570d00fc9ab2e8fb64c32be6764d09237537f` |
| v5.4.1 | 2026-11-25 | MotorCity-getaway.apk | 25825137 | `94f7668e897c56e4038573675d6016f691b80c61a6aa0f0a75764d66b72ff26b` |
| v5.5.1 | 2026-11-26 | MotorCity-getaway.apk | 25830163 | `69417408e567f25997e9e1cb78242d2cc00aedbe7ec6587a8df8c70fc118dc5e` |
| v5.5.2 | 2026-11-27 | MotorCity-getaway.apk | 25830157 | `6ddcbac0b21476b7c2a26f484c1dbf221f9114b565d2d0b1915cf845885a7738` |

## 6.6 Run City · `Run-City`

- **Primer commit:** 2026-11-27T17:52:53-05:00 (`0017acc49e4d96c74e4bf9f44357b4682d5fa2a3`), «Initial commit».
- **Hoy:** 760 commits en `origin/main`; 85 uniones entraron a la rama principal, 85 de ellas hechas con tu cuenta; el último commit, 2026-12-12T21:57:58-05:00 (`c8250c9d4bb5ca250cbb852b27df1b5b4cf823b0`).
- **Etiquetas:** 58, de v0.3.0-9f09aee (2026-11-29) a v0.38.0-c8250c9 (2026-12-12).

**Las versiones** (primera aparición de cada una):

| Versión | Fecha | Commit | Lo que trajo (el mensaje del commit) |
|---|---|---|---|
| 0.3.0 | 2026-11-29 | `9f09aee` | Unir el #58: Run City 0.3.0 «La llegada», un solo juego, con la web y el APK publicados |
| 0.4.0 | 2026-11-29 | `47e0dee` | Unir el #59: Run City 0.4.0 «El Centro», con el arte del #49 en el juego y un solo acto 1 |
| 0.5.0 | 2026-11-30 | `a44d1cd` | Run City 0.5.0 «La libertad»: la ruta 1 del reparto del 30-nov |
| 0.5.1 | 2026-11-30 | `ee10452` | Run City 0.5.1: el mapa de verdad (se acerca, se mueve, un toque marca, «Ir aquí» y el cambio de ciudad al instante) |
| 0.6.0 | 2026-11-30 | `c74a380` | Run City 0.6.0 «El viaje»: el mapa de verdad, elegir la ciudad en el mapa, viajar en avión o barco viendo el viaje, y nadar |
| 0.7.0 | 2026-11-30 | `2a79949` | Run City 0.7.0 «Agua y cielo»: el agua con olas y el jetpack que vuela |
| 0.8.0 | 2026-11-30 | `39b6b7c` | Run City 0.8.0 «La lancha»: la lancha que se maneja por el agua y la espuma de la orilla |
| 0.9.0 | 2026-12-01 | `9d7b086` | Run City 0.9.0 «La ciudad con cuerpo»: techos que se pisan, radar, HUD translúcido, mundo redondeado y la cara de Medellín |
| 0.9.1 | 2026-12-01 | `6e0f0f3` | Run City 0.9.1 «La ciudad que se hace sola»: 20 tipologías de Medellín y 20 personalidades combinables |
| 0.10.0 | 2026-12-02 | `9e9bf3f` | Run City 0.10.0 «El aeropuerto de Rionegro»: la ruta 2a de la F3, cerrada |
| 0.11.0 | 2026-12-02 | `bd724b3` | Run City 0.11.0 «El río y el Olaya Herrera»: la ruta 2b, tanda 1 |
| 0.12.0 | 2026-12-02 | `51d5636` | Run City 0.12.0 «El norte del río»: la ruta 2b, tanda 2; el río que se ve y los ids estables |
| 0.12.1 | 2026-12-02 | `7a72a67` | Run City 0.12.1 «Los viajes seguros y el estadio»: la versión del § 2c |
| 0.13.0 | 2026-12-02 | `cec803e` | Run City 0.13.0 «Bello y Niquía»: la ruta 2b, tanda 3 |
| 0.14.0 | 2026-12-02 | `0ce4202` | Run City 0.14.0 «El nororiente»: la ruta 2b, tanda 4 |
| 0.15.0 | 2026-12-02 | `7c62ff1` | Run City 0.15.0 «El occidente»: la ruta 2b, tanda 5 |
| 0.16.0 | 2026-12-02 | `90c7de5` | Run City 0.16.0 «Belén y la Aguacatala»: la ruta 2b, tanda 6 (el primer tramo del sur) |
| 0.17.0 | 2026-12-02 | `8495ebd` | Run City 0.17.0 «Itagüí, Envigado y Sabaneta»: la ruta 2b, tanda 7 (el segundo tramo del sur) |
| 0.18.0 | 2026-12-02 | `9e8ad45` | Run City 0.18.0 «El valle liviano»: el formato 2 de los sectores y el índice compacto |
| 0.19.0 | 2026-12-02 | `9b74cae` | Run City 0.19.0 «Copacabana, La Estrella y los cables»: la versión, la bitácora y el relevo |
| 0.20.0 | 2026-12-02 | `06a7ef1` | Run City 0.20.0 «El paseo en cable»: la versión, la bitácora, el relevo y la guía del craqueo |
| 0.21.0 | 2026-12-02 | `3714898` | Run City 0.21.0 «El valle fluido y el paseo en Metro»: la versión, la bitácora y el relevo |
| 0.21.1 | 2026-12-02 | `067dbae` | Run City 0.21.1: la versión, la bitácora, el relevo y el aviso en el buzón (los cables, los paseos y el rendimiento del 2-dic) |
| 0.22.0 | 2026-12-03 | `7f49e61` | Run City 0.22.0 «Cielo, sensación y vida en el valle»: avioneta, animaciones, partículas por suelo, vida en la ciudad y Edificio Inteligente del Río |
| 0.22.1 | 2026-12-03 | `422c603` | Run City 0.22.1: encargos táctiles en Pausa y pistas aéreas 18/36 · 02/20 |
| 0.23.0 | 2026-12-03 | `5e6f565` | Run City 0.23.0 (Fase 4): Actos 2 y 3, implementos de seguridad y flota acuática de 4 embarcaciones |
| 0.24.0 | 2026-12-05 | `8a2f5d4` | Run City 0.24.0 «Todo en orden»: la optimización de Orbe II, el relevo del 5-dic (el trabajo de Claude A y Claude B), la bitácora y el buzón |
| 0.25.0 | 2026-12-05 | `3579922` | Run City 0.25.0 «El valle entero»: la bitácora, el relevo, el aviso del buzón y la versión |
| 0.26.0 | 2026-12-06 | `4b03610` | Run City 0.26.0 «Puertas abiertas»: la versión, la bitácora, el relevo y un solo aviso vigente |
| 0.27.0 | 2026-12-06 | `8868942` | Run City 0.27.0 «A tu ritmo»: «Sin prisa» y «Leer en voz alta» (A‑8 y A‑9), apagados por defecto, y un solo documento de preguntas |
| 0.28.0 | 2026-12-06 | `74606f3` | Run City 0.28.0 «Conos al aire»: la utilería que sale volando en Orbe, con sus tres sonidos |
| 0.29.0 | 2026-12-06 | `a7b2e3c` | Run City 0.29.0 «Al toque»: el GPS común del motor 5.7.0, con las mismas rutas y unas 30 veces más rápido en el valle |
| 0.30.0 | 2026-12-07 | `555ce19` | Run City 0.30.0 «Desde el cerro»: la versión, el relevo del 8‑dic y las preguntas nuevas |
| 0.31.0 | 2026-12-07 | `d641d2e` | Run City 0.31.0 «De refilón»: el choque que desliza (A‑P3) y la web que abre el juego |
| 0.32.0 | 2026-12-08 | `2e913bc` | (VERSION.json) § 3.1 y el plano primero: el relleno dentro de las manzanas oficiales, la boca de los cruces empinados abierta y el piloto que sigue e… |
| 0.33.0 | 2026-12-09 | `38ea030` | 0.33.0 «Como es»: lo genérico del valle, las canchas en terrazas sobre la montaña y la física de las vías empinadas |
| 0.34.0 | 2026-12-09 | `a71d3b5` | 0.34.0 «De barrio»: las UVA, los colegios, el trabajo, las tiendas y los centros comerciales como son |
| 0.35.0 | 2026-12-09 | `9351cff` | 0.35.0 «La versión central»: los emblemáticos del centro y de las laderas, y la skill del estilo y las interfaces |
| 0.35.1 | 2026-12-09 | `5cfa29e` | Run City 0.35.1 «El valle que vio el autor»: las cintas sobre el relieve, la estación que manda y los cerramientos |
| 0.36.0 | 2026-12-12 | `e8dfa92` | Run City 0.36.0 «De esquina a esquina»: las ciclorrutas del valle enteras y verdes |
| 0.37.0 | 2026-12-12 | `7cf9058` | Run City 0.37.0 «Mapa en mano»: el radar y el mapa grande nítidos, con las ciclorrutas verdes, y las cuñas resueltas |
| 0.38.0 | 2026-12-13 | `9622c71` | Run City 0.38.0 «Calles a ras»: el relieve del valle se corta bajo cada vía, ciclorruta y cruce (A1) |

**Las releases publicadas en GitHub**, con la huella de cada APK:

| Release | Publicada | Archivo | Bytes | SHA‑256 |
|---|---|---|---|---|
| v0.3.0-9f09aee | 2026-11-29 | RunCity.apk | 7963420 | `d61051e05aceca8b7d6d9566a981644d7dbf090fa51e583ae6c5a2d50bd59d83` |
| v0.4.0-47e0dee | 2026-11-30 | RunCity.apk | 7996260 | `ababceecc110c5f4d399937f80464d19df96179878299c4a9f18a67f2a60bcbe` |
| v0.5.0-baaf9f3 | 2026-11-30 | RunCity.apk | 8896620 | `b4b815ea21177ea42b42d31af4e8ace53460adf7c97dad6b60699bf94088c0e0` |
| v0.6.0-0b28402 | 2026-11-30 | RunCity.apk | 8909114 | `41eaa0fbf6139c8d278b47255900338673dd2bc1a589809b917a09a167610020` |
| v0.7.0-e2a50fb | 2026-11-30 | RunCity.apk | 8911102 | `4c965172bcf2c67dff29c0729fd70d9efa783b9baf59c81c390ca25e26aa91dc` |
| v0.8.0-4181921 | 2026-11-30 | RunCity.apk | 9173423 | `6d9a1eb233df3e8d7113fd9665db9297a2faf2b4ac58652425f5e56358b87a00` |
| v0.8.0-625bec0 | 2026-11-30 | RunCity.apk | 9173419 | `a72384fa8e2e143c0a7ff37a76d27f5d564fe79f9b2389aff61875cd1e667b67` |
| v0.9.0-243d44d | 2026-12-01 | RunCity.apk | 9191596 | `e7fbc05cca05472594fa55f9eb36d89115b31fb6b9814023aafbf2ad125daba7` |
| v0.9.0-cc9fb70 | 2026-12-01 | RunCity.apk | 9191588 | `3ae0f0218104791a0f7a1a2c6e3620a820146ca4cc3aa6aeecf424b94f3bd43e` |
| v0.9.0-56af1a0 | 2026-12-01 | RunCity.apk | 9193372 | `7ea4bcc0707e5bfe283412deca3681b06e4c4d0e8a40936d2d6fa8ebba243913` |
| v0.9.0-c483603 | 2026-12-01 | RunCity.apk | 9193380 | `dad85263517be21708808b8999cc8c3b3502e5050cb5c30b331fd5e390c71dde` |
| v0.9.1-526efe9 | 2026-12-01 | RunCity.apk | 9203922 | `6d18ab122ba91e5267e4bf862c21798c373bbe357a081e0a1ed356003492a86e` |
| v0.9.1-c9f7c22 | 2026-12-01 | RunCity.apk | 9204586 | `537d98c9eb0ea2db43fcad2e9ff76fa659c09369d08c747cb67f0ea6b77fa95f` |
| v0.10.0-d734aaf | 2026-12-02 | RunCity.apk | 10326709 | `752fecbbe669be3050271b5e0f8fe2f6e3f5a841eaef333dcc754f63c05a2e5d` |
| v0.11.0-1eb465a | 2026-12-02 | RunCity.apk | 15605693 | `9ee4c60a2c30edab4f3cb3ad5a6cc40572caa37216908c280c850f78bfbb4391` |
| v0.11.0-9f84693 | 2026-12-02 | RunCity.apk | 15606053 | `fa660f81fdc6d089d1a545658516a553c248dade2a7774ed1765b0c8e4d52dbc` |
| v0.12.0-1158eff | 2026-12-02 | RunCity.apk | 24431813 | `7e82e96b16e15084769d32b3edd6e2750b7157e5d82842ae69ae7ccce486e9d5` |
| v0.13.0-730e9a9 | 2026-12-02 | RunCity.apk | 29748355 | `b50ef4ec7bdda814d59833164531a008cc7787f0fcffd06bd8223c9a7f9cd7cf` |
| v0.15.0-1bdec6c | 2026-12-02 | RunCity.apk | 39019601 | `716ff7741e206fd4f90b6dc4d138b4079424c3194924df08870b63617a81cb10` |
| v0.16.0-cdd11b9 | 2026-12-02 | RunCity.apk | 44409641 | `34bbbfc543f264e7d5669bf14451071a22e361b777d154ccfed8764b7fba8db0` |
| v0.17.0-4641d2c | 2026-12-02 | RunCity.apk | 51953584 | `26902f007607e3c39de2627034c9edcb2594c41e9b57b01184a1b02bfd581cbd` |
| v0.18.0-c3c3812 | 2026-12-02 | RunCity.apk | 37965911 | `a2511ab267eabd1e9ef449116c538f097e4cc3c32f45a7b9c2416ea1847b0cf2` |
| v0.19.0-b631b69 | 2026-12-02 | RunCity.apk | 40560255 | `3803557afd5ec23080918cc4678395b78b971a54c544ede9cc781daf5b52e518` |
| v0.20.0-2195c83 | 2026-12-02 | RunCity.apk | 43752639 | `7152b13dbb50c9657bbea9249748ec669b55456bef1016cb4f5fbe0403bf8435` |
| v0.21.0-6f5a848 | 2026-12-02 | RunCity.apk | 43759166 | `0a7d7e2680505a9d212257a191ac8ef11243033fab3388ac82cd3013d15cab82` |
| v0.21.1-84f1dca | 2026-12-02 | RunCity.apk | 43760706 | `066ece2e7260ff36becacb8522716f2d2c360ecbc5857c652bf6e84b1487998c` |
| v0.21.1-de3c3bf | 2026-12-03 | RunCity.apk | 43760974 | `634fdf0f45bc75b3dcac6f781a7d560a12581cef21bb0d3310b9675b93ee8509` |
| v0.22.1-93e547a | 2026-12-03 | RunCity.apk | 43776008 | `28b7996b4656037a1bcc5f12d1ed510da176e8aa105a3ccbf24c1b509a8df8a4` |
| v0.22.1-0cd207e | 2026-12-03 | RunCity.apk | 43784669 | `dc547b3bf62adf87c6e4df0e0f0264ed85f310f3d406cfbc29df4cd1b011892d` |
| v0.22.1-1cc98f6 | 2026-12-03 | RunCity.apk | 43784745 | `2b83d2981a87834f0f0c8b241d1044f3a5fbae5f7f7b331f2e5c9760547ea9e2` |
| v0.23.0-d415537 | 2026-12-04 | RunCity.apk | 43997646 | `8334721479a09b27a06d25acecfe78b5be19bc9799d0f1b3d5fe00e2513945a6` |
| v0.23.0-0184893 | 2026-12-04 | RunCity.apk | 44000487 | `2997980c2198431950865f669dab7055308e03882e2119bf9141d374e44a167d` |
| v0.23.0-e4e8995 | 2026-12-04 | RunCity.apk | 44000627 | `c74a232af7e7e4621f33d357d78c01f1caa79a297a8bc573e9c116129df6c5dd` |
| v0.23.0-0d2a95e | 2026-12-04 | RunCity.apk | 44009673 | `76eb45f01e6c1a99bb004c9a8decc5ca1a575497b32794ac90a8ee57126058c1` |
| v0.23.0-7e19624 | 2026-12-05 | RunCity.apk | 44013309 | `bc3773aa33582d1faa15112a0e0881680626a120b0827d05f9576c3d14a77783` |
| v0.23.0-9231d59 | 2026-12-05 | RunCity.apk | 44020466 | `c883054489e588738b42f1f0113ad06a60f52393120c0edfcfc22e46f33f8216` |
| v0.23.0-43b0802 | 2026-12-05 | RunCity.apk | 44024934 | `ec49021d65650f4c508c079bc7fede4ec17e42b1c98577e25a4b03dba96855c7` |
| v0.23.0-75e8ef9 | 2026-12-05 | RunCity.apk | 44031486 | `35308b832a73836e5e68ff8041f2e0a1b11ae80cb3fa0063020450a0a3970ad6` |
| v0.23.0-3d3c727 | 2026-12-05 | RunCity.apk | 44033922 | `1fe59a8c58abf1804024f4e083a7221ac459fb5f7e61ac42d30280d93d77b347` |
| v0.23.0-16fbd0d | 2026-12-05 | RunCity.apk | 44034854 | `6694750b69d0a208133520e09e27da03ca01b8c73bfab7af40e6c556c2e36071` |
| v0.24.0-ab10720 | 2026-12-05 | RunCity.apk | 44048973 | `562a2de17625afba60b95e8fdc7009b19187bbf6cf65a536d5631a38cbb17b5e` |
| v0.25.0-6176349 | 2026-12-05 | RunCity.apk | 52030606 | `1b771c350b3786434d52dfbfcbe400853ab7db007e896a29d4f0852f4f0c5827` |
| v0.25.0-e0b253f | 2026-12-05 | RunCity.apk | 52030606 | `e59b5a04ca8315c41d9a57e2b7a3c5524509a15dfc757e5d8f51b0d876c094ac` |
| v0.25.0-baf9930 | 2026-12-05 | RunCity.apk | 52030602 | `e8c5403481e149957b81de13dbcbee8ba763401737dd44e96a2d31fe4ddb5bb3` |
| v0.26.0-9d8a7dc | 2026-12-06 | RunCity.apk | 52145044 | `18adac562000fb214e8c38aa94d10dea477600272e718c95f3b95f08ac0ed33e` |
| v0.27.0-48d85a0 | 2026-12-06 | RunCity.apk | 52157565 | `ea369bde3ed1be2e91b0f31774fc9bfdb1ab47872b5f8927280efdf7a47ab63d` |
| v0.28.0-1576d49 | 2026-12-06 | RunCity.apk | 52174623 | `2fe5198671e93b32e35dbfb2af3048f108b32952eb73968acda69025889d708c` |
| v0.29.0-ba5576c | 2026-12-06 | RunCity.apk | 52180405 | `eeeaa74d8e66412ac4f690c41d5baf5ea0143ee2b800866393258559c18cf866` |
| v0.30.0-5715f5c | 2026-12-07 | RunCity.apk | 52503701 | `6351b28ea2addf606b357dbe52e267ab78317af298ff570752dff25f5185037e` |
| v0.30.0-derivados-b3e484f | 2026-12-07 | ElMetro.apk | 52503785 | `64abf3a65479bf2e3da4684c773a2510c8373076b590b5d5372e16f533965ed5` |
| v0.30.0-derivados-b3e484f | 2026-12-07 | EnCicla.apk | 52503785 | `3f677d24fb53b9258cd7e9ca6df36c4dff1e0a5c1de4a5fba7ba87f20ed06b41` |
| v0.31.0-c04c689 | 2026-12-07 | RunCity.apk | 52506409 | `7f2796c2dc53d739e8c26de6172b6fa602bed8929cc63944d27dae3940939721` |
| v0.31.0-derivados-c04c689 | 2026-12-07 | ElMetro.apk | 52506497 | `e1f0b7e4f2f1b451690088d15a93050009914ec1bacc38a3d87ebe155e575eec` |
| v0.31.0-derivados-c04c689 | 2026-12-07 | EnCicla.apk | 52506489 | `3072684dcbf75e28f3652eb420f99e638b323fc89a7334c75fec6d0f31b671d0` |
| v0.35.0-44f47f5 | 2026-12-09 | RunCity.apk | 66822882 | `ec8edcb459337939b586b5eaa95a437b74445de2e45a16dae1950d58727546ff` |
| v0.35.0-derivados-44f47f5 | 2026-12-09 | ElMetro.apk | 66822946 | `12a29a77f5b6fb7b3013e13f417abe771845cf3cea43a41c5b53d610225b09f0` |
| v0.35.0-derivados-44f47f5 | 2026-12-09 | EnCicla.apk | 66822942 | `0225f64c1262aa216a4294cac1f5c253f10535ab265a6e54c1bc5ac757172f11` |
| v0.35.1-80d7acb | 2026-12-10 | RunCity.apk | 66832450 | `c94715e6f7b109d8a44271fca55ea946b210812a31f043b887e8752f259ada1d` |
| v0.36.0-6a547db | 2026-12-12 | RunCity.apk | 66952578 | `4d6728883e360e239255320423891d41dc4051422f9f92f02ada1ca2ea8ba4bd` |
| v0.37.0-3eab48d | 2026-12-13 | RunCity.apk | 67109386 | `3ebe6e7c8858cffe0f371d46f73da43af5c451bb9efde14c419658ba0d6e88f2` |
| v0.38.0-c8250c9 | 2026-12-13 | RunCity.apk | 67226651 | `aed7ec29ab4dda811b18dd5aff09f7a1c9110b15ef6e617dc80c586721541af0` |

---

Generado con 5 de 5 repositorios y sus releases. Para rehacerlo: `node motor.mjs historial`.
