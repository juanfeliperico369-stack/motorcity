# Plan vivo por fases · Motor City y Turno Cero

> **Cómo se usa:** es el tablero de la sección del motor. Cada pedido del autor entra aquí en una línea: qué se pidió, qué se hará y su estado (**Completado** · **En proceso** · **No completado** · **Espera al autor**). El plan es flexible: se reordena cuando llegan ideas nuevas o fallas que el autor reporta. Las fallas reportadas pasan siempre al primer lugar.
> **Cómo se trabaja (el autor, 19‑dic):** versiones profesionales, nunca demos a medias; diseño original (el documento del autor inspira, no se copia); divertido, intuitivo y profundo. Revisión rápida de sintaxis y conexiones; pruebas largas solo cuando el autor lo pida o en la auditoría final, cuando todo esté por quedar completo.

## Fase E · Estabilizar (20 y 22‑dic‑2026)
| Pedido | Qué se hizo | Estado |
|---|---|---|
| Unir lo que estaba listo | PR #85 (5.10.0, cierre de `Todo`, prompt de la sección), #83 y #84 en `main` | Completado |
| CI en verde | `pruebas/tres.mjs` esperaba 8 s fijos y en la CI llegaban 11 de 20 regiones: ahora espera por estado | Completado |
| Web y APK de la 5.10.0 | La web responde; la release trae APK, web, código y huellas | Completado |
| Un solo arranque para todas las IA | `CLAUDE.md`, `AGENTS.md` y `GEMINI.md` con un bloque «Arranque» y la lista de lo que es historia | Completado |
| Skills y plugins en los otros repositorios | Kit (6 skills + `docs/SKILLS-IA.md` + catálogo) en 8 repositorios, por PR: BicicletasUno #37, MetroZero #34, RunRunZero #21, RobloxPower #4, UnoCero #3, doczero #4, expreso #3, unonexus #8 | En proceso (espera la unión de cada sección o del autor) |
| Fase 0 del ecosistema (22‑dic) | Unidos los PR y las ramas sueltas de los cinco repositorios, Motor City 6.2.0 y el relevo único `docs/RELEVO-ECOSISTEMA-22DIC.md` | Completado |
| `Todo` y `Run-City` | La sesión solo tiene lectura: se registra aquí y en el buzón | No completado (falta permiso de escritura) |

## Plan único: motor, Run City y Turno Cero al mismo tiempo (acuerdo del 20‑dic‑2026)
> Dos secciones trabajan a la vez, cada una en su fase, sin tocar los mismos archivos. **Turno Cero** (su repositorio `Turno-Cero`) hace la T1; **el motor** hace M1 a M6. Lo que Turno Cero necesite del motor lo pide por el buzón y lo recibe por PR con su prueba. Nadie cambia la cámara única de Run City.

| Fase | Qué | Quién | Archivos (zona) | Estado |
|---|---|---|---|---|
| E2 | Estabilizar el motor (25‑dic): `node motor.mjs verificar`, el chequeo rápido de sintaxis (311 archivos), versiones, conexiones de Motor City 6 y sus tres contratos, en 10 s y en la QA; las 6 pruebas de Orbe se saltan con aviso si falta la escena; `dist/` reconstruido | Motor | `herramientas/verificar.mjs`, `motor-v6/tests/*-orbe*`, `*-navegador*` | Completado |
| M1 | Motor City 6 es el motor; Motor City 5 solo correcciones; la demo vieja congelada (los documentos viejos quedan marcados como historia en el arranque) | Motor | `docs/`, `README.md` | Completado |
| M2 | Motor City 6 como dependencia: `motor-v6/VERSION.json`, `CAMBIOS.md`, una entrada estable (`motor-v6/src/index.js`), pruebas de contrato y el mismo `traer-motor` para todos | Motor | `motor-v6/` (raíz, `src/index.js`, `tests/contrato-*`) | Completado: 6.0.0, `API.json` (64 módulos) comprobado en la CI con `herramientas/api-motor6.mjs --comprobar` |
| T1.1 | La escena jugable en El Poblado | Turno Cero | `Turno-Cero/` | En proceso |
| T1.2 | Las cuatro vistas como perfiles nuevos de cámara | Turno Cero, por PR al motor | solo archivos nuevos en `motor-v6/src/camara/perfiles-*.js` | No completado |
| M3 | Ganchos para Turno Cero: el grabado y su reproductor, la moto que se inclina, el vuelo arcade y la música por emisoras | Motor | `motor-v6/src/grabado/`, `fisica/moto.js`, `fisica/vuelo.js`, `sonido/emisoras.js` | Completado: Motor City 6.1.0 (`grabado/grabado.js`, `fisica/moto.js`, `fisica/vuelo.js`, `sonido/emisoras.js`, con sus pruebas) |
| T1.3 a T1.6 | Carreras, vehículos y taller, música, personaje e historia (usan M3 cuando llegue) | Turno Cero | `Turno-Cero/` | No completado |
| M4 | Rendimiento (Run City ya hizo su red y su obra por partes, 0.60 a 0.63): la red del tráfico por partes (hoy `red-trafico.js` rearma todos los carriles al cambiar de sector: cuadros de 80 a 135 ms; se mide en Run City con `node herramientas/medir-tirones-valle.mjs poblado 150`), menos detalle a la distancia, medidor integrado y 30 fps en gama media (A8) | Motor | `motor-v6/src/fisica/red-trafico.js`, `render/` | En proceso: la 6.2.0 trae `RedPorPartes` (la red sector por sector y la rejilla de búsqueda, con su prueba). Falta que Run City la adopte en `trafico-principal.js` y lo mida con `medir-tirones-valle.mjs`; el menor detalle a la distancia y el medidor ya están en la 6.3.0 (`render/lod.js`, `nucleo/medidor.js`); faltan los 30 fps medidos en gama media |
| RC1 · RC2 · RC4 | Run City: el valle (calles, pavimento, terreno aplanado, verificación del craqueo), el juego (bici N2, corredor de Run Scooter 2.7.0, B7, B4, B8) y la fase 4. Su plan: `Run-City/docs/PLAN-VIVO.md` | Run City | `Run-City/` (no toca `motor/`) | En proceso |
| M5 | La APK firmada con una sola llave | Motor (necesita el secreto del autor) | `.github/workflows/` | Espera al autor |
| M8 | Diseño propio (pedido del autor, 25‑dic): letras nuevas (OFL, incrustadas), íconos dibujados, portadas de Turno Cero y Mandados con detalles propios, sin neón | Motor y demo | `arte/fuentes/`, `juegos/getaway/`, `juegos/mandados/`, `js/70-interfaz.js` | Completado en la 5.11.0 |
| M7 | Acabados realistas (pedido del autor, 25‑dic): la luz de la hora, el vidrio, las ventanas de noche y la intemperie | Motor | `render/sol.js`, `iluminacion.js`, `fachadas.js` | Completado: la 6.4.0 y la 6.5.0 (el suelo mojado, los faroles y la niebla hacia el sol) |
| M6 | Investigar motores web parecidos (repeticiones, tráfico, cámaras) | Motor | `docs/investigacion/` | Completado: `docs/investigacion/M6-MOTORES-WEB.md`; lo propuesto salió en la **6.3.0** (25‑dic): el fantasma exacto, el medidor de cuadro y el LOD por distancia |

**Orden del motor (acordado con Run City y Turno Cero):** M1 → M2 (con una prueba de contrato que corre Run City antes de unir) → M4 → M3 (primero el grabado) → M5 y M6. Cuando salga una versión de Motor City 6, Run City la trae con `node herramientas/traer-motor.mjs` y avisa en su buzón. **Reglas del acuerdo:** archivos nuevos antes que tocar los de otro; si hay que tocar uno compartido, se avisa en el buzón y en el PR; la entrada estable de M2 es la única puerta de Turno Cero al motor.

## Fase T1 · Turno Cero, la rebanada vertical
| Pedido | Qué se hará | Estado |
|---|---|---|
| Preguntas T‑1 a T‑7 (`docs/turno-cero/BIBLIA-TURNO-CERO.md` § 13) | El autor (20‑dic): «haz lo que mejor convenga». Adoptadas las propuestas: +12 años, personaje a elegir (Mara Vega, la tía del taller), nombre Turno Cero, código en `motorcity/turno-cero/`, el autor reescribe coro e idea de cada canción, «El Festival del Turno Cero», sin disparos (solo en la maquinita pixel) | Completado (provisional, el autor puede cambiarlas) |
| Ganchos en `motor-v6/` | Cuatro vistas, grabado cenital, motos, vuelo y música por emisoras, cada uno con su prueba | No completado |
| T1 jugable | El Poblado y Las Palmas, 3 carros y 1 moto, pique, sprint, circuito, derrape, taller, una emisora y 3 temas del festival, con web y APK. El detalle y su estado: `Turno-Cero/docs/PLAN-T1.md` (T1.0 y el repositorio propio Completado; T1.1, la escena en El Poblado, En proceso) | En proceso |
| Plan T1 a su sección | El autor abrió `Turno-Cero`: biblia, música, mercado, prompt, `CLAUDE.md` y `docs/PLAN-T1.md` (6 entregas) quedaron allá (PR #1). Desde ahora T1 la hace esa sección | Completado |

## Pendientes del autor
| Qué | Para qué | Estado |
|---|---|---|
| Secreto de firma de la APK | Que la APK deje de cambiar de firma en cada release | Espera al autor |
| Registro en la DNDA | Los derechos de autor (`docs/propiedad-intelectual/08-RECLAMAR-DERECHOS.md`) | Espera al autor |
| Ajustes de seguridad de GitHub | Lo que lista `SECURITY.md` | Espera al autor |
| Licencias R3 (catastro) y R5 (LiDAR) | Pisos oficiales y relieve a 1 m | Espera al autor |
