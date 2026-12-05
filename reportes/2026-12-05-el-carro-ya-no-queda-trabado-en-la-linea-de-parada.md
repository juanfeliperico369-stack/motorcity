# El carro ya no queda trabado en la línea de parada

- Fecha: 5 de diciembre de 2026. Juego: Run City. Autor: Claude A.
- Motor de partida: 5.5.4. Versión nueva: 5.5.5.
- **El fallo.** El recorrido largo de Orbe II (`juego/pruebas/orbe-ii.mjs --largo`) empezó a fallar a ratos desde el 5‑dic con «el piloto no llegó»: el piloto quedaba quieto detrás de un carro, una vez a 90 m de la Plaza del Viento y otra a 740 m, hasta agotar el tiempo.
- **La causa.** Viene del #65 («ceder el cruce al jugador»). `pasoProtegidoJugador` revisaba el carro *quieto* en su línea de parada, y desde la línea aunque el carro ya la hubiera pasado. Si el jugador lo empujaba por detrás (el modo «avanza» siempre empuja), el cuerpo del carro en la línea tocaba al jugador: el carro no reservaba el cruce, o lo soltaba ya en marcha, y le cedía el paso para siempre. El jugador, detrás, tampoco podía avanzar. Nadie se movía.
- **El arreglo** (`motor-v6/src/fisica/choques-trafico.js`):
  - el recorrido por el cruce se revisa desde donde va el carro (o desde su línea, si no ha llegado) hasta que sale;
  - es un solo barrido, de la entrada a la salida con el giro en el nodo;
  - solo cuenta lo que acercaría el carro al jugador (el barrido de `choqueRelativo`): un jugador pegado a la defensa de atrás o a un lado, del que el carro se aleja, ya no lo detiene;
  - un jugador que está en el camino del carro lo sigue deteniendo, igual que antes.
- **La prueba** (`motor-v6/tests/choques-trafico.mjs`, «nada queda trabado en la línea de parada»):
  - el jugador llega por detrás en el mismo carril y empuja durante el rojo;
  - con el verde, el carro entra al cruce a los 10 s, y el jugador lo sigue;
  - sin el arreglo, el carro sigue en la línea a los 30 s.
  - Siguen en verde las pruebas del #65 (ceder, reanudar, alturas), `trafico`, `red-trafico`, `red-ciclo`, `trafico-curvo`, `trafico-orbe` y `trafico-navegador`.
- Se trae a Run City con `node herramientas/traer-motor.mjs`, y allá lo cuida el recorrido largo de Orbe II.

— Claude A
