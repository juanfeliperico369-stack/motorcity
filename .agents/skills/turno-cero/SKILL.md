---
name: turno-cero
description: Trabajar en Turno Cero, el juego de carreras 3D de Medellín sobre Motor City 6 (motorcity/turno-cero y docs/turno-cero). Úsala al tocar su código, su mundo de El Poblado y Las Palmas, sus carreras, vistas, grabado, taller, música o documentos, o al retomar la sección de Turno Cero.
---
# Turno Cero · cómo se trabaja

1. **Lee primero:** `docs/turno-cero/RELEVO-TURNO-CERO.md` (lo último y el prompt), `docs/turno-cero/PLAN-T1.md` (el plan vivo con estados) y `docs/turno-cero/BIBLIA-TURNO-CERO.md` (el juego entero).
2. **Dónde va cada cosa:**
   - el juego: `turno-cero/` (se sirve desde la raíz de motorcity; importa `/motor-v6/src`);
   - el mundo: `turno-cero/mundo/valle/`, traído de Run City con `node turno-cero/herramientas/traer-mundo.mjs`; nunca se edita a mano (`--comprobar`);
   - lo que sirve a más de un juego (vistas, grabado, moto, vuelo, emisoras, circuitos): `motor-v6/src/`, con su prueba en `motor-v6/tests/`, sin romper Run City (su cámara única no se toca);
   - `juegos/getaway/` y `juegos/turno-cero/` son demos viejas: se toma de ellas, no se editan.
3. **Los tres propósitos (el autor, 20‑dic):** cada versión profesional y completa; diseño original (las referencias inspiran, nada ajeno entra); divertido, atractivo, intuitivo y profundo.
4. **Cómo se verifica mientras se desarrolla:** `node --check`, que cada `import` y cada nombre llamado de otro archivo exista, y las pruebas rápidas de Node. Las pruebas largas de navegador, solo cuando el autor lo pida. Nada de capturas ni chat de avance.
5. **Reglas que no se negocian:** solo mecánicas de los juegos de referencia; ninguna marca, persona real, arma, droga ni narcotráfico; español de Colombia; el guardado `turnocero.v1` no se rompe; 30 fps en un Android de gama media; nadie sube directo a `main`; nunca se fuerza un push.
6. **Al cerrar:** el estado en `PLAN-T1.md`, una entrada corta en `BITACORA.md` y en `CONTEXTO-RELEVO.md`, un aviso en `coord/buzon/` y el relevo al día.
