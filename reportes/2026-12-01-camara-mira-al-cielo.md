# La cámara mira al cielo · 1-dic-2026

Pedido del autor (1‑dic): «necesito poder mover más la cámara, o tener una mejor periferia para mirar el cielo».

- `motor-v6/src/camara/camara.js`:
  - inclinar hacia abajo más allá de la inclinación mínima (15°) ya no topa: la mirada sube hacia el cielo, hasta 40°, con el ojo donde está;
  - el ajuste hacia arriba pasa de 25° a 30°;
  - centrar devuelve la mirada;
  - en la carrera no cambia nada.
- **Estado:** `mirarArriba`, para las pruebas.
- **Pruebas:** `motor-v6/tests/camara.mjs` tiene 5 pruebas nuevas, y pasan las 53.
- **En Run City** se trae con `node herramientas/traer-motor.mjs`, en la rama del Claude central del 1‑dic.
