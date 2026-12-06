# La cámara que mira adelante y la utilería que sale volando

- Fecha: 6 de diciembre de 2026. Juego: Run City. Autor: Claude A.
- Motor de partida: 5.5.5. Versión nueva: 5.6.0.
- **Por qué.** El autor pidió el 6‑dic seguir desarrollando los motores con licencias creativas. Son dos pedidos de PAKO 2 que seguían pendientes (`Run-City/docs/peticiones/2026-11-28-pako-2.md`): A‑P2, la anticipación de la cámara, y A‑P5, la utilería liviana, con la piscina de A‑P15.
- **A‑P2 · la cámara mira adelante** (`motor-v6/src/camara/camara.js`):
  - en «lo justo» mira 0,8 s adelante: unos 6 m a 8 m/s, y hasta 13 m a 16 m/s o más (antes, 0,55 s y 9 m como mucho);
  - al ir rápido se abre hasta un 20 % entre 4 y 14 m/s (antes, un 12 %). Con «menos movimiento» no se abre, como antes;
  - el jugador queda siempre arriba de los controles de la pantalla: medido en las tres perspectivas hasta 30 m/s, la posición más baja es y = −0,44 (la palanca y los botones empiezan más abajo de −0,5);
  - la prueba (`motor-v6/tests/camara.mjs`) lo mide: de 6 a 8 m a 8 m/s, de 12 a 14 m a 16 m/s, la apertura entre el 18 y el 25 %, y el jugador arriba de −0,5. Siguen en verde las 53 pruebas de antes de la cámara.
- **A‑P5 y A‑P15 · la utilería que sale volando** (`motor-v6/src/fisica/utileria.js` y `motor-v6/src/render/utileria.js`):
  - conos, cajas y materas. Quien pasa encima a 2,5 m/s o más (el jugador o un carro) las lanza con su velocidad por un factor de cada tipo, un poco hacia arriba y girando. Caen, rebotan, se arrastran y se quedan acostadas;
  - quietas 1,2 s, se encogen en 0,25 s y desaparecen. Vuelven a su lugar a los 6 s, creciendo, si no hay nadie a menos de 4 m;
  - quieta no cuesta: una rejilla de 8 m, y cada paso revisa solo las piezas vecinas de quien se mueve. Solo las que vuelan se integran, con un tope de 24 (la piscina). El dibujo es por instancias y solo rehace las piezas que cambiaron;
  - determinista, sin `Math.random`;
  - a 10 m/s el cono cae a 10,6 m y sube 0,65 m; la caja y la matera llegan menos lejos;
  - la prueba (`motor-v6/tests/utileria.mjs`, en la CI de componentes) tiene 32 casos: que no se mueva sola, que caminando no la lance, el vuelo, el suelo en una ladera, la vuelta, la piscina con 60 golpes, 2000 piezas con una revisión de 40 como mucho por paso, el determinismo y el dibujo.
- **Lo que falta, en Run City:** traer el motor con `node herramientas/traer-motor.mjs` y poner la utilería en Orbe, con el golpe en el sonido y una prueba honesta en el navegador. Las marcas de llanta del derrape (A‑P4) siguen esperando al autor (M‑3 de `Run-City/docs/PREGUNTAS-PENDIENTES.md`; mientras tanto, el derrape, si se hace, va sin marcas en el suelo).

— Claude A
