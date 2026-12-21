---
name: doc-element-desarrollo
description: Trabajar en Doc Element (juego educativo de química, repositorio doczero) - estructura src/, cómo agregar temporadas, problemas, compuestos y reacciones, Modo Familia, ediciones Original y Lab, validación rápida y publicación. Úsala antes de tocar el código o el contenido del juego.
---

# Doc Element · desarrollo

0. Esta skill es del repositorio `juanfeliperico369-stack/doczero`; si estás en otro, clónalo primero.
1. Lee `docs/RELEVO.md` §0 (estado y prompt de relevo) y `docs/GUIA_IA.md` (§4 arquitectura, §8 contenido, §7l lo último).
2. Contenido: un archivo por temporada (`src/seasonN.js`, dentro de una IIFE si declara constantes). Añádelo a `files` en `tools/build.mjs`, a `tools/biblia.mjs` y a `tools/selftest.cjs`.
3. Formatos de problema: `m` síntesis, `r` reacción, `f` forja (`r:'A+B+Nn'`, `isl`/`det`), `p` polímero, `s` destilación, `b` batalla (`w`/`h` etiquetas, `hp`, `dps`, `ph2`, `mut`, `fat`), `g` genes, `o` cultivo, `e` observatorio.
4. Verifica rápido: `node --check` en cada archivo tocado, `node tools/selftest.cjs` y `node tools/selftest.cjs --familia`. Si una batalla no se puede ganar, baja `hp` un 8 % por paso.
5. Compila: `node tools/build.mjs` y `node tools/build.mjs --edition lab`. La prueba larga (`node tools/bot.mjs`) solo cuando el autor la pida o antes de publicar.
6. Reglas: un solo HTML sin red; no romper el guardado (`sanitize` en engine.js, ajustes nuevos con valor por defecto); seguridad de contenido (sin rutas de sustancias controladas ni protocolos de patógenos); créditos «One Zero por Infinite Tree»; llaves nunca en el repositorio.
7. Al cerrar: estado de cada pedido en `docs/BITACORA.md`, prompt de `docs/RELEVO.md` al día, `docs/coordinacion/estado-claude.json`.

Otras IA (Codex, Gemini CLI, Antigravity, Cursor): copien esta carpeta a `.agents/skills/` o léanla como instrucciones.
