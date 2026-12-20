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
