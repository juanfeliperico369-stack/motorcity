# Entrega de la sesión «Motor City» (ayudante) · 19 al 30‑dic‑2026

> **Para la IA central del motor.** Esta sesión de Claude (`session_01AxCDwDBrrLtNh1dZMVuCWt`, la conversación «Motor City») se cierra por orden del autor (30‑dic: «es hora de estabilizar el proyecto y cerrar IAs terceras de apoyo»). Aquí está todo lo que hizo, con su estado y su evidencia, para que **verifiques y sumes lo que falte**. No se dejó nada a medio camino fuera de lo que dice «No completado».

## 1. Lo que quedó en `main`
| Qué | PR | Estado |
|---|---|---|
| Cierre que pidió `Todo` (17‑dic): `docs/ESTADO-Y-DISTRIBUCION.md` (versión, entregas y qué juego usa qué motor), `node motor.mjs codigo` → `dist/MOTOR-CITY-CODIGO.html`, `apk-juegos.yml` con APK de depuración, web en un HTML, código y `SHA256SUMS.txt`; README a 5.10.0 y `dist/` reconstruido | [#85](https://github.com/juanfeliperico369-stack/motorcity/pull/85) | Completado |
| Release [v5.10.0](https://github.com/juanfeliperico369-stack/motorcity/releases/tag/v5.10.0): APK de depuración, web, código y huellas | — | Completado |
| `docs/PROMPT-SECCION-MOTOR.md`, el prompt de la sección; el del 26‑nov quedó como historia | #85 | Completado |
| Estabilizar el motor: `node motor.mjs verificar` revisa la sintaxis, las versiones, los imports de Motor City 6 y los contratos, y corre en la QA; las 6 pruebas de Orbe se saltan con aviso si falta la escena | [#101](https://github.com/juanfeliperico369-stack/motorcity/pull/101) | Completado |
| Skills para todas las IA: `node motor.mjs skills --integrar --agente <agente>`, `docs/PROMPT-SKILLS.md` y `.agents/skills/` | 5.3.1 (noviembre) | Completado |
| Plan único del motor entre las secciones (motor, Turno Cero y Run City) | Lo reemplazaron #92 y #93 (`docs/PLAN-FASES.md`) | Completado (la versión vigente es la de `main`) |

## 2. Lo que quedó en otros repositorios
| Repositorio | Qué | PR | Estado |
|---|---|---|---|
| `Todo` | El prompt del gestor (`docs/PROMPT-GESTOR-TODO.md`), `docs/PROMPTS.md`, `docs/REGISTRO.md`, `docs/DECISIONES-PENDIENTES.md` y la respuesta del motor al cierre | #1 | Completado |
| `Turno-Cero` | `docs/PLAN-FASES.md` (las fases y el modo de trabajo del autor) | #3 | Completado |
| `BicicletasUno` | El mismo plan base para la sección de EnCicla | #39 | Completado |
| `MetroZero` | El mismo plan base para la sección de El Metro | #35 | Completado |
| Unión de PR de otras sesiones, a pedido del autor (25‑dic) | motorcity #101; Todo #3; BicicletasUno #41 y #43 | — | Completado. **Todo #2 y #4 no se unieron por conflictos:** son del gestor de Todo |

## 3. Lo que NO llegó a `main` (para que lo decidas)
| Qué | Dónde | Estado y qué hacer |
|---|---|---|
| **Acabados realistas:** `motor-v6/src/render/humedad.js` (superficies mojadas: lo poroso se oscurece ~40 %, baja la rugosidad, sube el reflejo, se seca en ~15 min y más rápido con sol) y `render/desgaste.js` (suciedad parda en la base de los muros y chorreones por semilla, en colores de vértice), con `tests/humedad.mjs` y `tests/desgaste.mjs` en verde | [#105](https://github.com/juanfeliperico369-stack/motorcity/pull/105), rama `claude/motor-city-engine-xu7p4y` | **No completado: el PR choca con `main`.** Se numeró 6.4.0 y `main` ya va en 6.5.0. Para unirlo: traer los dos archivos y sus pruebas a una rama nueva desde `main`; sumarlos a `src/index.js` (`render_humedad`, `render_desgaste`); correr `node herramientas/api-motor6.mjs`; ponerles la entrada de la versión que siga en `CAMBIOS.md` y sumar las dos pruebas a `motor-v6-sectores.yml`. Antes, revisa que la otra IA del render no haya hecho lo mismo |
| La medición de Run City para M4 (25‑dic, 0.68.0, CPU 4×): JS por cuadro p50 35,7 ms, p95 62, peor 147; pesan el dibujo (24 %), la obra de sectores (19 %) y el tráfico vivo (18 %); la red del tráfico principal, solo 2,3 % | Anotada en `docs/PLAN-FASES.md` dentro del #105 | **Pásala a `main`.** Run City adopta en su 0.69 RedPorPartes y el detalle a la distancia |
| `motor-v6/src/nucleo/detalle-distancia.js` | [#102](https://github.com/juanfeliperico369-stack/motorcity/pull/102), cerrado | Descartado: lo reemplazó `render/lod.js` de la 6.3.0 de `main` |
| Techo de reserva y `estado().jugable` (el fallo que reportó Turno Cero) | #91, cerrado | Completado por otra vía: la 6.2.0 de `main` lo trae |

## 4. Lo que sigue (no es de esta sesión)
1. Unir o rehacer el #105 (§ 3).
2. **M4:** atacar lo que pesa según Run City, es decir, la obra de sectores por partes y el dibujo más barato; medir los 30 fps en un Android de gama media.
3. **M5:** la APK con firma estable, cuando el autor cree el secreto.
4. **Del autor:** el registro en la DNDA, la seguridad de GitHub (`SECURITY.md`) y las licencias del catastro y del LiDAR.

**Cómo verificar rápido:** `node motor.mjs verificar` (unos 10 s) y `node motor.mjs prueba` (146 en verde al 25‑dic).
