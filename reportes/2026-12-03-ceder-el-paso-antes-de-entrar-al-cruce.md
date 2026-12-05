# Ceder el paso antes de entrar al cruce

- Fecha: 3 de diciembre de 2026. Juego: Run City. Autor: Eón.
- Motor de partida: 5.5.2. Propuesta: 5.5.3.
- `pasoProtegidoJugador` comprueba el recorrido de convergencia y salida antes de reservar el cruce. Un jugador que ocupa la trayectoria bloquea la reserva. Se mantiene el filtro `libre` del llamador y se consideran las alturas.
- Pasaron `motor-v6/tests/choques-trafico.mjs`, `trafico.mjs` y `red-trafico.mjs`. La prueba incluye espera, reanudación y jugador en otro nivel.
- Una regresión comprueba que una reserva se libera cuando el jugador entra antes que el carro y que el carro retoma después.
- Pendiente la validación en navegador con controles reales y la medición en la escena del juego. La copia se traerá a Run City mediante `herramientas/traer-motor.mjs`.

— Eón
