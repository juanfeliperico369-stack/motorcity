# Física arcade y recorrido

`src/fisica/arcade.js` implementa el plan Run City §12 en metros y segundos: a velocidad máxima en 1,8 s, frenada en 0,7 s, rodar en 1,35 s y giro de 90° en 0,5 s. A pie, `pie: true` llega a la velocidad indicada en 0,25 s; `VELOCIDADES.caminar` y `correr` son 3,5 y 7 m/s. El perfil `foot` de RunRunZero conserva su multiplicador de carrera 0,62; `velocidadVehiculo` normaliza los 17 multiplicadores de carrera respecto a bicicleta 0,96 y 11 m/s. No sustituye las velocidades de caminar y correr.

La distancia integra la aceleración lineal hasta alcanzar la meta y después la velocidad constante, incluso cuando un paso cruza ese instante. La dirección usa el rumbo medio por paso y es una aproximación; usar paso fijo pequeño. Son parámetros de diseño, no una simulación de fuerzas.

**El choque que desliza (A‑P3, motor 5.8.0).** `choquePared({ desde, quiso, quedo, velocidad, rumbo, rozando, velocidadMax, dt })` decide qué pasa con la rapidez y el rumbo cuando el mundo saca al cuerpo de una pared. Solo necesita tres puntos: de dónde salió el paso, adónde quiso llegar y dónde lo dejó la pared. El empujón de la pared es su normal, y de ahí sale el ángulo θ entre el avance y la pared:
- **de refilón** (θ < 60°): al tocarla se conserva el 70 % de la rapidez, o cos θ si es más. No hay golpe, y mientras se siga rozando (`rozando`) no se cobra otra vez. El rumbo se alinea con el borde a 5 rad/s, así que el cuerpo sigue de largo por la pared;
- **de frente** (θ ≥ 60°): queda v·cos θ, y es un golpe (`golpe: true`) si iba a más de 8,5 m/s. El juego decide si eso tumba al jugador. Mientras se siga empujando, la rapidez no pasa de `velocidadMax`·cos θ y las pérdidas no se acumulan: a 90° se queda quieto, y a 70° se arrastra despacio por el borde.

Las cifras están en `CHOQUE_PARED` y se cambian con el segundo argumento. Una bici a 11 m/s que roza una pared a 30° seguía antes a 1,2 m/s al segundo y se caía; ahora sigue a 11 m/s y avanza 10,7 m por el borde (`reportes/2026-12-07-el-choque-que-desliza.md`).

`src/fisica/recorrido.js` ofrece una guía poligonal 3D para rieles o cables: `crearRecorrido([{x,y,z}, ...])` y `avanzarRecorrido(ruta, distancia, velocidad, dt)`. Distancia en metros, velocidad firmada en m/s, tiempo en segundos; el resultado incluye posición y si está en un extremo. Se limita al principio o al final, sin reversa automática. No gestiona estaciones, aceleración, catenaria, colisiones ni conexiones y aún requiere integración con el transporte.

Pruebas: desde la raíz de motorcity ejecutar `node motor-v6/tests/fisica.mjs`.

**La red de seguridad del suelo (motor 5.9.0, `src/fisica/seguridad.js`).** Es el § 3.1 del pedido del autor del 7‑dic en Run City: «una pendiente máxima por vehículo (más allá, una pared que desliza; nunca una rampa al vacío) y una vuelta al último punto seguro de la vía».
- `pendienteMaxima(id)`: lo que sube y baja cada vehículo fuera de la vía (a pie 90 %, en bici 40 %, en carro 45 %, en patines 30 %; el jetpack vuela). En la vía no hay tope.
- `muroDePendiente({ desde, quiso, suelo, limite })`: el juego da `suelo(x, z) → { h, via }`. Si a 0,8 m adelante (y a la mitad) el suelo está fuera de la vía y su pendiente pasa del tope, es una pared: el paso queda a lo largo de la curva de nivel, y `choquePared` decide la rapidez. Cuenta la pendiente del suelo, no la del camino, porque de lado una ladera del 150 % también es una rampa al vacío. Un suelo sin cargar (`null`) es pared, sin deslizar. Quien ya está en una ladera muy empinada puede bajar por ella, pero no subir.
- **Desde la vía (5.9.1):** el tope es el del vehículo o la pendiente de la vía en ese punto más `HOLGURA_VIA` (15 %), lo que sea mayor. En una bajada del 42 % la ladera de al lado cae igual que la calle, y el borde ya no es una pared de frente que tumba al que se arrima. Una ladera que cae de lado sigue siendo pared, y en la calle plana el tope es el del vehículo. La pendiente de la vía se mide solo con las muestras que caen en ella.
- `PuntoSeguro`: guarda cada medio segundo dónde estuvo el jugador sobre la vía. Si empuja 3 s sin avanzar, o cae 25 m bajo el último punto, `atascado()` es verdadero y `ultimo(cerca)` da adónde volver (a 3 m o más del atasco).
- **Probado:** `node motor-v6/tests/seguridad-suelo.mjs`. Una bici a 11 m/s que empuja 60 s en diagonal contra un borde con caída del 150 % nunca sale de la vía y sigue por el borde, sin golpe.

## El manejo de carreras (5.10.0, `src/fisica/manejo-carrera.js`)
El pedido del autor del 13‑dic (N4): el manejo y las carreras de los juegos conocidos de carros, en algunos vehículos de Run City, para que Turno Cero lo herede. Se toman solo las mecánicas; nada se pinta en el suelo.
- **Tres perfiles** (`PERFILES`):
  - **calle:** el derrape con el freno de mano y el nitro que se gana derrapando, en el rebufo y pasando cerca sin tocar;
  - **pista:** la carga aerodinámica, el aire sucio detrás de otro, el modo adelantamiento (a menos de 1 s en la detección, nunca en la primera vuelta, con 0,5 MJ), las llantas blanda, media y dura que se gastan y los pits a 80 km/h;
  - **óvalo:** el rebufo en fila, el tándem (el de atrás casi no siente el aire y el de adelante también gana), el golpe si llega a más de 2,5 m/s y el rebufo de lado.
- **Cómo se usa:** `crearManejo(perfil, { ayudas, compuesto })`, `rebufo(yo, otros, perfil)` y `pasoManejo(m, s, c, dt, e)` en cada paso. Devuelve multiplicadores que el juego aplica con `aplicarDinamica` (la dinámica de Run City) o `aplicarArcade` (`fisica/arcade.js`). El tope sube ∛(potencia/aire), como pide la física.
- **Las ayudas** (encendidas por defecto, se apagan): el control de tracción cerca del límite del agarre y el modo adelantamiento solo en la zona.
- **Probado:** `node motor-v6/tests/manejo-carrera.mjs`, con valores que se calculan a mano: el tope con la estela contra un integrador de potencia constante, los 2,2 s del nitro, los 0,5 MJ del adelantamiento, las llantas, los pits y el tándem.
