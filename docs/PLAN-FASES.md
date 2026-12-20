# Plan vivo por fases · Motor City y Turno Cero

> **Cómo se usa:** es el tablero de la sección del motor. Cada pedido del autor entra aquí en una línea: qué se pidió, qué se hará y su estado (**Completado** · **En proceso** · **No completado** · **Espera al autor**). El plan es flexible: se reordena cuando llegan ideas nuevas o fallas que el autor reporta. Las fallas reportadas pasan siempre al primer lugar.
> **Cómo se trabaja (el autor, 19‑dic):** versiones profesionales, nunca demos a medias; diseño original (el documento del autor inspira, no se copia); divertido, intuitivo y profundo. Revisión rápida de sintaxis y conexiones; pruebas largas solo cuando el autor lo pida o en la auditoría final, cuando todo esté por quedar completo.

## Fase E · Estabilizar (20‑dic‑2026)
| Pedido | Qué se hizo | Estado |
|---|---|---|
| Unir lo que estaba listo | PR #85 (5.10.0, cierre de `Todo`, prompt de la sección), #83 y #84 en `main` | Completado |
| CI en verde | `pruebas/tres.mjs` esperaba 8 s fijos y en la CI llegaban 11 de 20 regiones: ahora espera por estado | Completado |
| Web y APK de la 5.10.0 | La web responde; la release trae APK, web, código y huellas | Completado |
| Un solo arranque para todas las IA | `CLAUDE.md`, `AGENTS.md` y `GEMINI.md` con un bloque «Arranque» y la lista de lo que es historia | Completado |
| Skills y plugins en los otros repositorios | Kit (6 skills + `docs/SKILLS-IA.md` + catálogo) en 8 repositorios, por PR: BicicletasUno #37, MetroZero #34, RunRunZero #21, RobloxPower #4, UnoCero #3, doczero #4, expreso #3, unonexus #8 | En proceso (espera la unión de cada sección o del autor) |
| `Todo` y `Run-City` | La sesión solo tiene lectura: se registra aquí y en el buzón | No completado (falta permiso de escritura) |

## Fase T1 · Turno Cero, la rebanada vertical
| Pedido | Qué se hará | Estado |
|---|---|---|
| Preguntas T‑1 a T‑7 (`docs/turno-cero/BIBLIA-TURNO-CERO.md` § 13) | El autor (20‑dic): «haz lo que mejor convenga». Adoptadas las propuestas: +12 años, personaje a elegir (Mara Vega, la tía del taller), nombre Turno Cero, código en `motorcity/turno-cero/`, el autor reescribe coro e idea de cada canción, «El Festival del Turno Cero», sin disparos (solo en la maquinita pixel) | Completado (provisional, el autor puede cambiarlas) |
| Ganchos en `motor-v6/` | Cuatro vistas, grabado cenital, motos, vuelo y música por emisoras, cada uno con su prueba | No completado |
| T1 jugable | El Poblado y Las Palmas, 3 carros y 1 moto, pique, sprint, circuito, derrape, taller, una emisora y 3 temas del festival, con web y APK | No completado |
| Plan T1 a su sección | El autor abrió `Turno-Cero`: biblia, música, mercado, prompt, `CLAUDE.md` y `docs/PLAN-T1.md` (6 entregas) quedaron allá (PR #1). Desde ahora T1 la hace esa sección | Completado |

## Pendientes del autor
| Qué | Para qué | Estado |
|---|---|---|
| Secreto de firma de la APK | Que la APK deje de cambiar de firma en cada release | Espera al autor |
| Registro en la DNDA | Los derechos de autor (`docs/propiedad-intelectual/08-RECLAMAR-DERECHOS.md`) | Espera al autor |
| Ajustes de seguridad de GitHub | Lo que lista `SECURITY.md` | Espera al autor |
| Licencias R3 (catastro) y R5 (LiDAR) | Pisos oficiales y relieve a 1 m | Espera al autor |

## Plan único del motor (20‑dic‑2026) · dos IA al mismo tiempo, cada una en su fase
> Lo acordaron las secciones del motor, de Turno Cero y de Run City por pedido del autor. Turno Cero empieza M2 cuando el autor lo ordene. Cada IA trabaja en **archivos distintos**, para no pisarse. Lo común (`motor-v6/src/main.js`, `nucleo/` y este plan) se toca en PR cortos y avisando por el buzón. Ningún cambio puede romper a Run City, que trae el motor a un commit fijo.

| Fase | Qué | Quién | Sus archivos | Estado |
|---|---|---|---|---|
| **M0 · Ordenar** | Una sola cámara (retirar `src/camara.js` viejo cuando nadie lo use); el mapa del motor (qué hace cada módulo y qué usa Run City); las 6 pruebas de Orbe se saltan con aviso si faltan los datos; el motor 5 congelado (solo arreglos); Motor City 6 con su versión propia (6.0.0) y su registro de cambios | Sección del motor | `motor-v6/README.md`, `motor-v6/docs/`, `motor-v6/tests/` (las de Orbe), `motor-v6/VERSION.json` | En proceso |
| **M1 · Vehículos** | Motos que se inclinan, derrapan y se caen (también las pide Run City, M‑27); la ficha de cada carro (peso, potencia, agarre) para la colección; la avioneta común: se sube al motor la que hoy vive en `Run-City/juego/src/`, y Run City pasa a usarla | Sección del motor | `motor-v6/src/fisica/` (archivos nuevos: `moto.js`, `fichas.js`, `vuelo.js`) | No completado |
| **M2 · Vistas y grabado** | Las cuatro vistas (panorámica, cenital, general y tercera persona) como modos de la cámara única; el grabado: grabar la entrada y repetirla igual, vista desde arriba en 3D | **Sección de Turno Cero** (es lo primero que necesita la T1) | `motor-v6/src/camara/`, `motor-v6/src/grabado/` (nuevo) | No completado |
| **M3 · Sonido y música** | Emisoras por género, el festival, el motor que suena según las RPM y la mezcla; listo para las 200 canciones, sin incluirlas | Sección del motor | `motor-v6/src/sonido/` | No completado |
| **M4 · Rendimiento y estilo** | 30 fps en un Android de gama media, con un render más barato (lo pide Run City); el estilo 2D y pixel sobre el 3D como opción del render; firma visual propia | Las dos, al terminar sus fases: el motor mide, Turno Cero define el estilo | `motor-v6/src/render/` | No completado |
| **M5 · Kit para otros juegos** | API estable y documentada, un ejemplo mínimo y la llave estable de la APK (cuando el autor cree el secreto) | Sección del motor | `motor-v6/docs/API.md`, `motor-v6/ejemplos/` | No completado |

**Run City** (acordado el 20‑dic, `Run-City/docs/PLAN-VIVO.md`, «El reparto»): no edita el motor y trae cada cambio con `node herramientas/traer-motor.mjs`, en un PR suyo; el motor le avisa qué cambia en el buzón de Run-City. Sigue con su cámara única del 25‑nov (las vistas de M2 son de Turno Cero). El motor no toca los datos del valle, la tubería del craqueo, `juego/src/trafico-vivo.js`, `comun/bici/` ni las interfaces de Run City. Ninguna audita a la otra: cada fallo lo arregla la dueña de esa parte.

**Orden:** el motor hace M0, después M1 y M3; Turno Cero hace M2 y con eso arma la T1 en su repositorio. Cada gancho llega con su prueba corta, su nota en el buzón y su línea en esta tabla.
