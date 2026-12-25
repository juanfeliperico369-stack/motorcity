# Instrucciones para agentes (Codex, Gemini, Claude, Cursor…)

> **Protocolo del autor (vale para toda IA y manda sobre lo viejo): `PROTOCOLO-AUTOR.md`.** Las skills del ecosistema están en `.claude/skills/` y `.agents/skills/`; cómo instalarlas en cada IA: `docs/SKILLS-ECOSISTEMA.md`.

> **Lo último (22‑dic): `docs/RELEVO-ECOSISTEMA-22DIC.md`**, el estado de los cinco repositorios, lo unido en la Fase 0 y lo que sigue.

> **Arranque (20‑dic‑2026). Esto manda; lo demás de este repositorio es historia si choca.**
> 1. **Quién eres:** la sección del **motor** (Motor City 5 en `js/`, Motor City 6 en `motor-v6/`) y, hasta que el autor le abra sección propia, de **Turno Cero**. Tu prompt: `docs/PROMPT-SECCION-MOTOR.md`.
> 2. **Lee, en orden:** `docs/PLAN-FASES.md` (el plan vivo y el estado de cada cosa) → `docs/BIBLIA-MOTOR-CITY.md` → `docs/ESTADO-Y-DISTRIBUCION.md` → la última entrada de `CONTEXTO-RELEVO.md`.
> 3. **Las otras secciones:** Run City (`Run-City/docs/RELEVO-SECCION-RUN-CITY.md`), EnCicla 3D (`BicicletasUno`), El Metro 3D (`MetroZero`), Run Scooter (`RunRunZero`) y el gestor de todo (`Todo/docs/PROMPT-GESTOR-TODO.md`). Turno Cero, cuando tenga sección: `docs/turno-cero/PROMPT-SECCION-TURNO-CERO.md`.
> 4. **Siguen mandando:** el pedido del 25‑nov sobre cámaras y arte del mundo (`docs/PEDIDO-DEL-AUTOR-2026-11-25.md`); la propiedad intelectual (`docs/propiedad-intelectual/`, `AVISO-LEGAL.md`); la misión y la visión (`docs/VISION-Y-MISION.md`); la seguridad (`SECURITY.md`).
> 5. **Cómo se trabaja (el autor, 19‑dic):** versiones profesionales, nunca demos a medias; diseño original (el documento del autor inspira, no se copia); divertido, intuitivo y profundo. Revisión rápida de sintaxis y conexiones; pruebas largas solo cuando el autor lo pida o en la auditoría final. Poco chat. Cada pedido se anota en `docs/PLAN-FASES.md` con su estado (Completado · En proceso · No completado).
> 6. **Reglas:** nadie sube directo a `main` (rama + PR); nunca `push --force`; un solo HTML sin internet; español de Colombia; no romper guardados; sala limpia; nunca llaves ni datos personales.
>
> Historia (no manda): `docs/PROMPT-RELEVO.md` (26‑nov), `docs/valle3d/`, `docs/PLAN-5.0.md`, `docs/PEDIDOS-*-5.0.md`, `TAREAS-IA.md`, `docs/DOCUMENTO-UNICO.md`.

Las skills del proyecto están en `.agents/skills/` (Codex, Antigravity, Gemini CLI y Cursor las cargan solas) y en `.claude/skills/` (Claude Code). **Síguelas aunque no seas Claude:**

| Skill | Para qué |
|---|---|
| `motor-city-desarrollo` | Desarrollar el motor |
| `motor-city-territorio` | Mapas y mundos |
| `motor-city-juegos` | Hacer juegos |
| `motor-city-ciencia` | Números reales |
| `motor-city-arte` | Arte |
| `motor-city-web-moderna` | Plataforma web moderna y Baseline (basada en Modern Web Guidance) |
| `motor-city-diseno-ui` | Auditoría anti-clichés de IA para HUD y portadas (basada en Hallmark) |
| `motor-city-qa-playwright` | QA táctil `412 × 860`, inspección visual y telemetría con Playwright |
| `motor-city-revision-ia` | Revisión de PRs IA, procedencia de plugins y simulación como hipótesis |

Catálogo de plugins externos verificados y sus comandos de instalación: `docs/SKILLS-Y-PLUGINS.md`.

**Integra las skills con un comando (5.3.1):** `node motor.mjs skills --integrar --agente codex` (o `antigravity`, `gemini-cli`, `cursor`, `claude-code`).
- Deja las propias en las dos carpetas, completa el `.gitignore`, instala las 4 externas con su commit revisado y lo verifica.
- Las externas no se suben.
- Los pasos y las reglas, para pasárselos a otra IA: `docs/PROMPT-SKILLS.md`.

**Comandos:** `node motor.mjs construir` · `node motor.mjs prueba --navegador` (todo en verde) · `node motor.mjs reporte "título" --juego X` (obligatorio si cambias el motor desde otro juego) · `node motor.mjs documento`.
