# Instrucciones para agentes (Codex, Gemini, Claude, Cursor…)

> **Desde el 15‑dic‑2026 (el autor reorganizó el proyecto), manda esto sobre lo de abajo:**
> - **Aquí vive el proyecto principal del Claude central: el motor (Motor City 5 y Motor City 6) y, después, Turno Cero.** Lee primero `docs/BIBLIA-MOTOR-CITY.md` (todo en un documento; todo junto, en MD y HTML: `node motor.mjs documento`).
> - **Run City tiene su propia sección** (`Run-City/docs/RELEVO-SECCION-RUN-CITY.md` y `Run-City/docs/BIBLIA-RUN-CITY.md`). **EnCicla 3D y El Metro 3D** siguen con las suyas, en `BicicletasUno` y `MetroZero`.
> - **Turno Cero** pasa a ser el juego de carreras en Medellín: `docs/turno-cero/` (la biblia, las 200 canciones y el prompt de su sección). El thriller viejo de `docs/TURNO-CERO.md` queda como historia.
> - El negocio y los derechos: `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md` y `docs/propiedad-intelectual/` (07 patentes posibles, 08 reclamar los derechos). La seguridad: `SECURITY.md`.

> **Lo vigente (6‑dic‑2026) está en el repositorio `Run-City`. Si lo de abajo choca con esto, manda esto** (las rutas que empiezan por `Run-City/` son de ese repositorio; las demás, de este):
> - **El relevo:** `Run-City/docs/RELEVO-5DIC.md`, con lo hecho, lo que falta y el trabajo de cada IA, con sus prompts.
> - **El plan:** `Run-City/docs/PLAN-RUN-CITY.md`. Run City es el juego central, sin marcas: el nuevo Run Scooter, en la isla de Orbe y el Valle de Aburrá. Va sobre **Motor City 6**, que vive aquí en `motor-v6/` y se hace con sus planos (`Run-City/docs/planos/motor-city.md`). Sobre el mismo mundo van EnCicla y El Metro, y después Turno Cero.
> - **La F7, pulir y publicar:** `Run-City/docs/F7-PULIR-Y-PUBLICAR.md`.
> - **Nadie sube directo a `main`.**
>
> **El pedido del autor del 25‑nov sigue mandando** sobre las cámaras, las vistas y el arte del mundo: `docs/PEDIDO-DEL-AUTOR-2026-11-25.md`. Pide una sola cámara, que se acerca hasta casi tercera persona, y que nada quede pintado en el suelo. El plan de Run City lo conserva. Léelo antes de tocar cámaras, vistas o el arte del mundo.
>
> **Ya no mandan, son historia:**
> - el plan «Valle 3D» del 27‑nov (`docs/valle3d/`): Run City lo reemplazó y conserva su mundo, su cámara y sus reglas;
> - el relevo del 26‑nov (`docs/PROMPT-RELEVO.md`). De él sigue en pie una cosa: **la fase F, la lámina de la apertura y el cierre, es solo un plan hasta que el autor diga.**
>
> Lo que no cambió: la propiedad intelectual está en `docs/propiedad-intelectual/`, el aviso en `AVISO-LEGAL.md` y la misión y la visión en `docs/VISION-Y-MISION.md`.

> **5.0 · El plan es `docs/PLAN-5.0.md`.** ChatGPT y Codex (lo fuerte): **`docs/PEDIDOS-CHATGPT-5.0.md`**. Gemini y Antigravity (lo fácil y mediano): **`docs/PEDIDOS-GEMINI-5.0.md`**.
> **Primero lee `CONTEXTO-RELEVO.md`:** el relevo entre IAs (plan, lo hecho, lo que falta y el protocolo `coord/`). Al terminar tu turno, **deja tu entrada en su § 8** y tu ficha en `coord/agentes/`. Pídele lo mismo a la IA que siga.


> **¿Te dijeron «mira el repositorio y haz tu parte»?** Abre **`TAREAS-IA.md`**: la lista corta de tu IA, en orden. Gemini con Antigravity usa ahora «hydrogen» (tareas fáciles); ChatGPT con Codex usa «astra» (arte y código fuertes).

**Lee primero `docs/DOCUMENTO-UNICO.md`** (todo el contexto, el código a usar y el plan de cada IA). Después, si vas a tocar el motor: `CONTEXTO-IA.md` → `MOTOR.md` → `CONTRIBUIR.md`. Todo junto en un archivo: `node motor.mjs documento` → `dist/MOTOR-CITY-TODO.md`.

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
