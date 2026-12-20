---
name: turno-cero
description: Trabajar en Turno Cero, el juego de carreras de Medellín sobre Motor City 6 (motorcity/turno-cero/ y motor-v6/). Qué leer, dónde va cada cosa, las reglas (solo mecánicas de las referencias, sin marcas reales, nada de narcotráfico), la forma de trabajar del autor (profesional, original, ahorro, pruebas cortas) y cómo dejar el relevo. Úsala antes de tocar Turno Cero o sus documentos.
---
# Turno Cero

## Leer, en orden
1. `docs/turno-cero/PLAN-VIVO.md` (estado, pedidos, lo siguiente).
2. `docs/turno-cero/BIBLIA-TURNO-CERO.md` (el juego).
3. Si toca música: `MUSICA-200.md` y `canciones.json` (`node motor.mjs canciones`).

## Dónde va cada cosa
- El juego: `turno-cero/` (página, `src/`, `datos/`, `pruebas/`). Importa el motor desde `../motor-v6/src/`.
- Lo genérico (vistas, grabado, motos, vuelo, emisoras): `motor-v6/src/` con su prueba en `motor-v6/tests/`. **Run City usa `motor-v6/`: nada puede romperla.** Cambios grandes: aviso en `coord/buzon/`.
- No se tocan `juegos/getaway/` ni `juegos/turno-cero/` (las demos viejas).
- Guardado: `turnocero.v1`, con migraciones (`motor-v6/src/nucleo/guardado.js`).

## Cómo trabaja el autor
- Cada versión profesional y completa; lo inconcluso no se muestra.
- Diseño original: de las referencias solo la mecánica.
- Pruebas cortas (`node --check`, carga de `import`, unitarias). Largas solo si el autor lo pide o en la auditoría final.
- Poco chat, casi sin capturas. Esfuerzo según la tarea.
- Documentos en corto: pedido → qué se hará → estado (✅ 🔄 ⏳ ❌ 💡) en el plan vivo.

## Reglas
Sin marcas, personas ni lugares acusados; nada de narcotráfico, armas ni drogas; español de Colombia; 412 × 860; 30 fps en gama media; nadie sube a `main`; nunca forzar push; nunca subir llaves.

## Al terminar
Plan vivo al día, entrada en `BITACORA.md` y `CONTEXTO-RELEVO.md`, aviso en `coord/buzon/`, informe al autor de 5 a 10 líneas.
