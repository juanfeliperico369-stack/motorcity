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
  - **las piezas entran y salen con los sectores** (`agregar()` y `quitar()`), porque un mundo por sectores las arma y las suelta mientras el jugador se mueve:
    - quitar suelta la pieza aunque vaya volando o espere su vuelta;
    - el lugar que deja lo ocupa la próxima que se sume, y el dibujo se entera por `tomarQuitadas()`;
    - un id repetido no suma nada, ni siquiera las piezas buenas de la misma lista;
  - **en el dibujo, cada pieza ocupa un lugar en la malla de su tipo:**
    - el lugar de una pieza quitada queda en escala cero y se reusa;
    - si la malla se llena, crece al doble con la misma geometría y el mismo material, así que no recompila sombreadores ni vuelve a subir la geometría;
  - la prueba (`motor-v6/tests/utileria.mjs`, en la CI de componentes) tiene 54 casos:
    - que no se mueva sola y que caminando no la lance;
    - el vuelo, el suelo en una ladera y la vuelta;
    - la piscina con 60 golpes;
    - 2000 piezas con una revisión de 40 como mucho por paso;
    - el determinismo y el dibujo;
    - sumar y quitar piezas, también en pleno vuelo, con el lugar libre reusado por otro tipo en el mismo paso;
    - el dibujo que crece de 2 a 32 conos sin cambiar de geometría ni de material.
- **Lo que falta, en Run City:** traer el motor con `node herramientas/traer-motor.mjs` y poner la utilería en Orbe, con el golpe en el sonido y una prueba honesta en el navegador. Las marcas de llanta del derrape (A‑P4) siguen esperando al autor (M‑3 de `Run-City/docs/PREGUNTAS-PENDIENTES.md`; mientras tanto, el derrape, si se hace, va sin marcas en el suelo).

— Claude A
