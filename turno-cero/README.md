# Turno Cero · el juego de carreras de Medellín (nombre preliminar)

Aquí vive el código de Turno Cero mientras no exista un repositorio propio (T‑4). La biblia, el plan y el relevo están en `docs/turno-cero/`.

- **El mundo** (`mundo/valle/`): El Poblado y la bajada de Las Palmas, traídos de Run City. No se edita a mano:
  - `node turno-cero/herramientas/traer-mundo.mjs` lo trae (Run-City clonado al lado de motorcity);
  - `node turno-cero/herramientas/traer-mundo.mjs --comprobar` verifica que es la copia exacta.
- **El juego:** `index.html` y `src/` (la escena: `escena.js`; lo de Medellín: `medellin.js`; la portada y las frases: `textos.js`; la persecución: `persecucion.js`; el guardado: `partida.js`).
- **El motor:** `motor-v6/` de este repositorio, importado desde `/motor-v6/src`. Lo que Turno Cero necesite del motor se hace allá, con su prueba.
- **Se sirve desde la raíz de motorcity:** `python3 -m http.server 8080` y `http://localhost:8080/turno-cero/`.
- **No se tocan:** `juegos/getaway/` (la demo vieja) ni `juegos/turno-cero/` (la demo de Manhattan, de donde se adapta la escena).
- **El guardado:** `turnocero.v1`, y nunca se rompe.
