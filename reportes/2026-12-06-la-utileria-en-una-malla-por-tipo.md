# La utilería en una malla por tipo

- Fecha: 6 de diciembre de 2026. Juego: Run City. Autor: Claude A.
- Motor de partida: 5.6.0. Versión nueva: 5.6.1.
- **Por qué.** Run City 0.28.0 pone la utilería en la isla de Orbe, y no en el Valle de Aburrá. El Centro va cerca de su tope de 45 llamadas de dibujo, y la utilería sumaba hasta 5: el cono y su base, la caja, y la matera y su arbusto. Además, una malla que tuvo piezas se seguía dibujando aunque el jugador se alejara (la M‑10 de `Run-City/docs/PREGUNTAS-PENDIENTES.md`).
- **Qué cambió** (`motor-v6/src/render/utileria.js`):
  - **una malla por tipo:** las partes de cada pieza van en una sola geometría, sin índices y con colores por vértice. Los tres tipos comparten un material, que es un solo sombreador. Son tres llamadas de dibujo como mucho, y antes eran cinco;
  - el arbusto de la matera sigue facetado: sin índices, sus normales se calculan por triángulo;
  - **un tipo sin piezas no se dibuja:**
    - al soltar el lugar de más arriba, la cuenta baja hasta el último tomado;
    - con cero piezas, la cuenta queda en cero, y Three.js no gasta la llamada de dibujo, ni en la sombra;
  - **los libres se reusan del más bajo al más alto,** para que las piezas queden juntas abajo y la cuenta pueda bajar;
  - `lotes[tipo]` sigue siendo una lista, ahora de una malla, así que lo que leía `lotes[tipo][0]` sigue igual;
  - el material, uno para los tres, se suelta una vez al cerrar.
- **La prueba** (`motor-v6/tests/utileria.mjs`, en la CI de componentes): 66 casos, antes 54.
  - **Tres mallas con un solo material.**
  - **Las alturas:** el cono va de la base a la punta, de −0,36 m a 0,36 m de su centro, y la matera con su arbusto también.
  - **Los colores:** tres en el cono, dos en la matera y uno en la caja.
  - **Los 80 triángulos del arbusto, planos.**
  - **Los lugares:**
    - un tipo sin piezas tiene cuenta cero;
    - el cono nuevo toma el libre más bajo;
    - la cuenta baja al quitar los de más arriba, sin libres por encima;
    - sin conos, la cuenta es cero, y un cono nuevo empieza otra vez en el lugar 0.
  - **Siete cambios a propósito en el dibujo hicieron fallar la prueba, los siete:**
    - los libres sin orden;
    - la cuenta que no baja;
    - las partes sin su altura;
    - el arbusto liso;
    - los libres de más arriba que no se olvidan;
    - el lugar que no se marca tomado;
    - el cono sin sus colores.
- **Lo que falta, en Run City:** traer el motor con `node herramientas/traer-motor.mjs`. La utilería sigue solo en Orbe hasta que el autor conteste la M‑10.

— Claude A
