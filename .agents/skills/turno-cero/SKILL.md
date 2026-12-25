---
name: turno-cero
description: Trabajar en Turno Cero, el juego de carreras 3D de Medellín sobre Motor City 6 (repositorio Turno-Cero). Úsala al tocar su código, su mundo de El Poblado y Las Palmas, sus carreras, vistas, grabado, taller, música o documentos, o al retomar la sección de Turno Cero.
---
# Turno Cero · cómo se trabaja

1. **Lee primero:** `CLAUDE.md`, `docs/RELEVO-TURNO-CERO.md` (lo último y el prompt), `docs/PLAN-T1.md` (el plan vivo con estados) y `docs/BIBLIA-TURNO-CERO.md` (el juego entero).
2. **Dónde va cada cosa:**
   - la campaña de cien noches: `index.html`, `src/principal.js`, `src/carrera/`, `src/juego/`, `src/idiomas/` y `src/sonido/`; el mundo abierto: `mundo.html` y `src/arranque.js`;
   - el motor: `motor/`, la copia exacta de `motorcity/motor-v6/src`, traída con `node herramientas/traer-motor.mjs`; nunca se edita aquí (`--comprobar`). Lo que sirve a más de un juego (vistas, grabado, moto, vuelo, emisoras, circuitos) se hace en `motorcity/motor-v6/` con su prueba, por PR, sin romper Run City (su cámara única no se toca), y se trae;
   - el mundo: `mundo/valle/`, traído de Run City con `node herramientas/traer-mundo.mjs`; nunca se edita a mano (`--comprobar`);
   - las demos viejas de motorcity (`juegos/getaway/` y `juegos/turno-cero/`): se toma de ellas, no se editan.
3. **Los tres propósitos (el autor, 20‑dic):** cada versión profesional y completa; diseño original (las referencias inspiran, nada ajeno entra); divertido, atractivo, intuitivo y profundo.
4. **Cómo se verifica mientras se desarrolla:** `node --check`, que cada `import` y cada nombre llamado de otro archivo exista, y las pruebas rápidas de Node. Las pruebas largas de navegador, solo cuando el autor lo pida. Nada de capturas ni chat de avance.
5. **Reglas que no se negocian:** solo mecánicas de los juegos de referencia; ninguna marca, persona real, arma, droga ni narcotráfico; español de Colombia; el guardado `turnocero.v1` no se rompe; 30 fps en un Android de gama media; nadie sube directo a `main`; nunca se fuerza un push.
6. **Al cerrar:** el estado en `PLAN-T1.md`, una entrada corta en `BITACORA.md` y en `CONTEXTO-RELEVO.md`, un aviso en `coord/buzon/` y el relevo al día.
