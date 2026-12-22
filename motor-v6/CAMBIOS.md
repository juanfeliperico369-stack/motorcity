# Motor City 6 · los cambios

> Una entrada por versión, la más nueva arriba. Si un cambio toca algo de `contrato-run-city.json`, se dice aquí y se avisa en el buzón de Run-City antes de unir.

## 6.0.0 · 22‑dic‑2026 · la primera versión propia
- **La entrada estable:** `src/index.js`, siete grupos (`camara`, `entrada`, `fisica`, `mundo`, `nucleo`, `render` y `sonido`) con los 32 módulos públicos. Turno Cero y los juegos nuevos entran solo por aquí.
- **El contrato con Run City:** `contrato-run-city.json`, los 30 módulos y los 48 nombres que importa Run City (sacados de su código el 22‑dic, en su commit 7487752). `tests/contrato-run-city.mjs` falla si alguno desaparece. Para volver a sacarlo: `node motor-v6/tests/contrato-run-city.mjs --actualizar ../Run-City`.
- **Lo que ya traía** (hasta Motor City 5.10.0, 13‑dic): el mundo por sectores, el tráfico con su red, la cámara única, el render con su acabado, el sonido, la física arcade, el personaje y el manejo de carreras (calle, pista y óvalo; derrape, nitro, rebufo y pits).
