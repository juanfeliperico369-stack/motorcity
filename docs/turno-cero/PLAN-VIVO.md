# Turno Cero · el plan vivo (cambia con cada entrega) · 20‑dic‑2026

> **Se mudó (20‑dic):** Turno Cero tiene su repositorio, **`juanfeliperico369-stack/Turno-Cero`**; ahí sigue al día este plan (`docs/PLAN-VIVO.md`). Esta copia queda como historia.

> **Qué es:** el estado de Turno Cero en una página. Lo lee primero cualquier IA que retome. Cada entrega lo actualiza: no se reescribe, se marca.
> **Estados:** ✅ Completado · 🔄 En proceso · ⏳ No empezado · ❌ No completado (con el porqué) · 💡 Idea nueva (sin fase aún).
> **La biblia** (`BIBLIA-TURNO-CERO.md`) dice *qué* es el juego; **este plan** dice *dónde vamos*. Si chocan, manda la biblia, salvo lo que el autor diga después.

## 1. Cómo trabajamos (el autor, 19‑dic)
1. **Cada versión, profesional:** nada a medias ni «demo». Lo que no está terminado no se muestra; se marca 🔄 aquí.
2. **Diseño original:** las referencias son inspiración (mecánicas, ingeniería inversa), nunca material copiado al juego.
3. **Divertido, atractivo, intuitivo y profundo:** cada cambio se juzga por estas cuatro.
4. **Código a fondo, pruebas cortas:** sintaxis y conexión de archivos bien revisadas (`node --check`, que los `import` carguen, pruebas unitarias rápidas). **Pruebas largas solo cuando el autor lo pida** o en la auditoría final.
5. **Ahorro:** poco chat, casi ninguna captura (solo si aporta algo que no es obvio), esfuerzo según la tarea; si algo pide más modelo o más esfuerzo, se le dice al autor.
6. **Documentos al día, en corto:** pedido → qué se hará → estado (§ 4).
7. **Sin auditar a los compañeros:** lo de los otros Claude se integra; los fallos los señala el autor y se corrigen al momento.
8. **Plan flexible por fases:** se vuelve atrás a pulir cuando haga falta; las ideas nuevas entran como 💡.
9. **La auditoría completa** (todo: documentos, HTML, APK y links) se hace solo cuando el proyecto esté por terminarse.
10. **Investigar proyectos parecidos** antes de cada bloque grande, y anotar qué se toma (solo la idea) en § 5.

## 2. Las preguntas T‑1 a T‑7 (biblia § 13)
El autor no las ha contestado (20‑dic). Se sigue con lo propuesto, todo reversible:
| # | Decisión provisional | Estado |
|---|---|---|
| T‑1 | Mayores de 12 | ⏳ espera al autor |
| T‑2 | Se elige personaje; Mara Vega es la tía del taller | ⏳ |
| T‑3 | Nombre: Turno Cero | ⏳ |
| T‑4 | El código vive en `motorcity/turno-cero/` (el autor agregó `motorcity` a la sección; no hay repo `TurnoCero`) | ✅ decidido por el autor |
| T‑5 | El autor escribe o reescribe el coro y la idea de cada canción | ⏳ |
| T‑6 | «El Festival del Turno Cero» | ⏳ |
| T‑7 | Sin disparos; solo carreras, acrobacias y esquivar (disparos solo en la maquinita pixel) | ⏳ |

## 3. Las fases (biblia § 11), con su estado
| Fase | Estado | Nota |
|---|---|---|
| T0 · Las bases | ✅ 15‑dic | Biblia, 200 canciones, prompt |
| **T0.5 · Estabilizar** | ✅ 20‑dic | Motor en verde (146/146; `dist/` reconstruido a 5.10.0), pruebas de `motor-v6` en verde, este plan, la skill `turno-cero`, la estructura de `turno-cero/` |
| **T1 · La rebanada vertical** | ⏳ siguiente | Ver § 3.1 |
| T2 · El valle | ⏳ | |
| T3 · Regiones y festival | ⏳ | |
| T4 · Pulir y lanzar | ⏳ | |

### 3.1 T1, en bloques (el orden puede cambiar)
| Bloque | Qué | Dónde | Estado |
|---|---|---|---|
| B1 | El esqueleto jugable: `turno-cero/index.html` sobre `motor-v6`, un carro con `manejo-carrera.js` (perfil `calle`) en El Poblado, pausa y guardado `turnocero.v1` | `turno-cero/src/` | ⏳ |
| B2 | Las 4 vistas (cenital, general, tercera, panorámica) como modos de la cámara del motor, sin romper la cámara única de Run City | `motor-v6/src/camara/` + prueba | ⏳ |
| B3 | Las carreras: pique, sprint, circuito y derrape (puntos de control, rivales con piloto de IA, resultado) | `turno-cero/src/carreras/` | ⏳ |
| B4 | El grabado: 20 muestras/s por vehículo, repetición en vista cenital 3D con cámara libre y filtro pixel | `motor-v6/src/` (grabado genérico) + `turno-cero/` | ⏳ |
| B5 | Los 3 carros y la moto (formas propias, por época), y el taller | `turno-cero/src/vehiculos/`, `taller/` | ⏳ |
| B6 | Las Palmas (descenso), el HUD pixel y el minimapa estilo EnCicla | | ⏳ |
| B7 | La emisora (10 canciones) y 3 temas del festival: Web Audio, Opus; mientras no haya canciones, el respaldo procedural | | ⏳ (depende de la música del autor) |
| B8 | Web en Pages y APK; 30 fps en gama media | | ⏳ |

## 4. Registro de pedidos del autor
| Fecha | Pedido (resumen) | Qué se hace | Estado |
|---|---|---|---|
| 15‑dic | Turno Cero pasa a juego de carreras de Medellín | Biblia, música, prompt (T0) | ✅ |
| 19‑dic | Tomar el mando de Turno Cero; agregar `motorcity` a la sección; estabilizar antes de seguir | T0.5 (§ 3) | ✅ |
| 19‑dic | Forma de trabajar: profesional, original, divertido; ahorro; plan vivo; relevo al día | § 1 de este plan, la skill `turno-cero` | ✅ |
| 19‑dic | Compartir skills y plugins a los otros repositorios con instrucciones por IA | La skill vive en `.claude/skills/` y `.agents/skills/`; instalarla en otra IA: § 6 | 🔄 (copia a otros repos cuando se toquen) |
| 19‑dic | Investigar proyectos parecidos | Se hace al abrir cada bloque de T1 (§ 5) | 🔄 |

## 5. Investigación (solo ideas, nunca material)
| Tema | Referencia | Qué idea se toma | Estado |
|---|---|---|---|
| Manejo | Ya en `manejo-carrera.js` (calle, pista, óvalo; derrape, rebufo, pits) | Base de B1 y B3 | ✅ |
| Vistas y repetición | GTA 1‑2, Chinatown Wars, Forza (modo foto) | La repetición por datos y no por video | ⏳ al abrir B2/B4 |

## 6. Para quien retome (el relevo)
- **Prompt:** el de `PROMPT-SECCION-TURNO-CERO.md` § 1, y luego este plan.
- **Skill:** `turno-cero` (`.claude/skills/turno-cero/SKILL.md`, copiada a `.agents/skills/` con `node motor.mjs skills --sincronizar`). Otras IA: `node motor.mjs skills --integrar --agente <codex|antigravity|gemini-cli|cursor|claude-code>`.
- **Lo siguiente:** el bloque B1.

— El Claude de Turno Cero, 20‑dic‑2026
