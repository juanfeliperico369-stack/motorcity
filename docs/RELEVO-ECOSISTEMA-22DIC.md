# Relevo del ecosistema · 22‑dic‑2026 (Fase 0 · Estabilizar)

> **Para cualquier IA que retome.** Primero esto, luego el plan vivo de la sección que te toca. Forma de trabajar: la skill `plan-vivo-y-relevo` (en `.claude/skills/` y `.agents/skills/` de cada repositorio).

## El estado (todo en `main`, pruebas rápidas en verde)
| Repositorio | Juego | Versión | Prueba rápida | Plan vivo |
|---|---|---|---|---|
| `motorcity` | Motor City 6 (`motor-v6/`) · MC5 solo correcciones | 6.2.0 · MC5 5.10.0 | `node motor.mjs prueba --navegador` (158 bien) · contrato 69 módulos | `docs/PLAN-FASES.md` |
| `Run-City` | Run City (valle y Orbe) | 0.64.0 | `comentarios-tragados` · `traer-motor --comprobar` | `docs/PLAN-VIVO.md` |
| `BicicletasUno` | EnCicla y EnCicla 3D | 3.18.0 | `node tests/run.js` | `docs/PLAN-FASES.md` |
| `MetroZero` | El Metro, Edición Claude y El Metro 3D | 3.18.0 | `node tools/test.mjs 100` (0 errores) | `docs/PLAN-FASES.md` |
| `RunRunZero` | Run Scooter (Original y Orbe) | 2.9.0 | `node tools/sim.mjs 100 240` | `docs/PLAN-VIVO.md` |
| `Turno-Cero` | Turno Cero | T1 | su repositorio | `docs/PLAN-T1.md` |

## Fase 0 · Estabilizar
| Pedido | Qué se hizo | Estado |
|---|---|---|
| Unir lo que estaba listo | PR unidos: motorcity #86; BicicletasUno #37, #39 y #40; MetroZero #32 a #36 | Completado |
| Unir las ramas sueltas | El Metro 3.18.0 (`ccr-2a67f935-oat714`), EnCicla 3.18.0 (`ccr-6f184fb6-vtpkye`), la verificación del valle por zonas (Run City) y las skills compartidas (`plan-vivo-y-relevo`, `metodo-del-autor`, `protocolo-autor`, `industry-art`, `like-music-desarrollo`, `nucleo-unico-3d-roblox`, `doc-element-desarrollo`) en los cinco repositorios | Completado |
| Motor City 6.2.0 | La red del tráfico por partes (`fisica/red-por-partes.js`), el techo de reserva de `sectores-3d.js` (un edificio dañado ya no tumba el sector; `estado().jugable`) y el contrato con Run City (`contrato-run-city.json` + prueba) | Completado (Run City la trae con `traer-motor.mjs` cuando la quiera adoptar) |
| Trabajo repetido | Dos sesiones hicieron una 2.9.0 de Run Scooter a la vez: quedó la de `main` («La hora de Orbe»); de la otra (`gracious-babbage`) solo se tomó su protocolo. El PR #91 del motor quedó absorbido en la 6.2.0 | Completado |

## Lo que sigue (en orden)
1. **Run City trae Motor City 6.2.0** y decide si adopta `RedPorPartes` en `trafico-principal.js` (lo mide con `medir-tirones-valle.mjs`). Sección Run City.
2. **Fase 1 · el mundo de Run City** (su `PLAN-VIVO.md`): valle y Orbe, ciclorrutas, tráfico, controles fluidos; una sola cámara y nada pintado en el suelo (pedido del 25‑nov).
3. **Fase 2 · las ediciones 3D**: EnCicla 3D y El Metro 3D con el juego original entero sobre el valle, sin perder su identidad.
4. **Fase 3 · diversión y profundidad** · **Fase 4 · Turno Cero** · **Fase 5 · pulir y publicar** (aquí va la prueba completa).

## Para no repetir trabajo
- **Antes de empezar una versión, mira las ramas abiertas del repositorio** (`git branch -r` con commits de las últimas 48 h). Si otra sesión ya hace lo mismo, súmate a su rama o elige otra fila del plan.
- Al terminar: rama → PR → unir con las pruebas rápidas en verde. Nada directo a `main`, nada de forzar.
- Espera al autor: el secreto de firma de la APK, el registro en la DNDA, los ajustes de seguridad de GitHub y las licencias R3 y R5.
