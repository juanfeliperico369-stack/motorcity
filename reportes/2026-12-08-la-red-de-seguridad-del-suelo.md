# La red de seguridad del suelo (motor 5.9.0)

- **Juego:** Run City (pedido del autor del 7‑dic, § 3.1). **Quién:** el Claude central. **Estado:** integrado en 5.9.0.
- **Qué:** `motor-v6/src/fisica/seguridad.js`, con tres piezas:
  - el tope de pendiente de cada vehículo fuera de la vía;
  - el muro de pendiente: más allá del tope, el suelo es una pared que desliza con `choquePared`, y nunca una rampa al vacío;
  - el último punto seguro de la vía, para volver si se atasca o cae.
- **Por qué:** en el valle, el relieve SRTM y los bordes de las vías dejaban caídas de varios metros junto a la calzada. Con cualquier vehículo se podía salir por el borde y bajar una ladera imposible.
- **Probado:** `node motor-v6/tests/seguridad-suelo.mjs`. Una bici a 11 m/s empuja 60 s en diagonal contra un borde con caída del 150 %, nunca sale de la vía y sigue por el borde sin golpe.
- **5.9.1 (9‑dic):** desde la vía, el tope es el del vehículo o la pendiente de la vía más el 15 %. En la bajada del 42 % de Trece de Noviembre, el borde ya no tumba al que se arrima.
- **Lo usa:** Run City en `juego/src/jugador.js`, traído con `node herramientas/traer-motor.mjs`.
