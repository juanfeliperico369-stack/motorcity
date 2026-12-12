# El choque que desliza

- **Fecha:** 7 de diciembre de 2026.
- **Juego:** Run City. Sirve también a EnCicla 3D, El Metro 3D y Turno Cero.
- **Autor:** Claude A.
- **Motor de partida:** 5.7.1. **Versión nueva:** 5.8.0.
- **El pedido:** A‑P3 de PAKO 2 (`Run-City/docs/peticiones/2026-11-28-pako-2.md`): «contra una pared a menos de 60°, se conserva el 70 % de la velocidad a lo largo del borde, sin frenar en seco ni voltear». Viene de Gemini, § 1.3 (debilidad 2) y § 3.1 B.

## Por qué
En Run City, cada cuadro en que la pared sacaba al jugador le quitaba el 10 % de la rapidez, y eso se acumulaba. Además, a más de 8,5 m/s cualquier roce lo tumbaba. Rozar una fachada en bici era frenar en seco y caerse. Va contra la regla R10 del plan: «nada se siente lento».

## Qué cambió (`motor-v6/src/fisica/arcade.js`)
`choquePared({ desde, quiso, quedo, velocidad, rumbo, rozando, velocidadMax, dt })` decide qué pasa con la rapidez y el rumbo después de que el mundo saca al cuerpo de una pared.

**Cómo mide el choque.** Solo usa tres puntos: de dónde salió el paso, adónde quiso llegar y dónde lo dejó la pared. El empujón de la pared es su normal, y de ahí sale el ángulo θ entre el avance y la pared.

**De refilón (θ < 60°):**
- se conserva el 70 % de la rapidez, o cos θ si es más;
- no hay golpe;
- mientras se siga rozando, no se cobra otra vez;
- el rumbo se alinea con el borde a 5 rad/s, como un carro que raspa la baranda. La palanca manda otra vez enseguida.

**De frente (θ ≥ 60°):**
- queda v·cos θ, lo que avanza a lo largo del borde;
- es un golpe si iba a más de 8,5 m/s. El juego decide si eso lo tumba;
- mientras se siga empujando, la rapidez no pasa de `velocidadMax`·cos θ, sin acumular pérdidas.

Las cifras están en `CHOQUE_PARED` (`refilon`, `conserva`, `golpe`, `alinear` y `empujeMin`) y se cambian con el segundo argumento. No usa Three.js ni el mundo: sirve con cualquier `resolver`.

## Antes y después
Es una bici a 11 m/s contra una pared, sin tocar el giro, durante un segundo. «Antes» es lo que hacía Run City 0.30.0 (`juego/src/jugador.js`).

| Ángulo | Antes: a 0,5 s · a 1 s · por el borde · ¿se cae? | Ahora: a 0,5 s · a 1 s · por el borde · ¿se cae? |
|---|---|---|
| 10° | 2,9 · 2,1 m/s · 4,7 m · sí | 11,0 · 11,0 m/s · 11,0 m · no |
| 30° | 1,5 · 1,2 m/s · 2,8 m · sí | 11,0 · 11,0 m/s · 10,7 m · no |
| 45° | 1,4 · 0,9 m/s · 2,1 m · sí | 10,5 · 11,0 m/s · 9,9 m · no |
| 59° | 1,4 · 0,9 m/s · 1,4 m · sí | 10,6 · 11,0 m/s · 9,7 m · no |
| 70° | 1,4 · 0,9 m/s · 1,0 m · sí | 3,8 · 3,8 m/s · 1,4 m · sí |
| 90° | 1,4 · 0,9 m/s · 0,0 m · sí | 0,0 · 0,2 m/s · 0,0 m · sí |

## Cómo se probó
`node motor-v6/tests/fisica.mjs`, con una pared y un cuerpo de 0,4 m que la busca a toda marcha:
- **de refilón, a 10°, 30°, 50° y 59°:**
  - mide el ángulo;
  - conserva el 70 %, o cos θ si es más;
  - no hay golpe, y mientras roza no se cobra otra vez;
  - nunca entra en la pared;
  - en un segundo va a lo largo del borde, a toda marcha;
- **de frente, a 61°, 70° y 90°:**
  - queda v·cos θ;
  - hay un solo golpe;
  - empujando, la rapidez no pasa de `velocidadMax`·cos θ;
  - a 90° se queda quieto, y a 70° se arrastra despacio;
- **el umbral del golpe:** a 8,4 m/s no hay golpe, y a 8,6 m/s sí. Empujando la misma pared, el golpe no se repite;
- **los casos sin choque:** lejos de la pared no pasa nada, y un empujón que no va contra el avance no frena;
- **los datos malos** lanzan `RangeError`.

## Lo que sigue
- Run City 0.31 «De refilón» lo usa en `juego/src/jugador.js`, contra los edificios. El juego lo trae con `node herramientas/traer-motor.mjs`.
  - **De refilón**, como dice arriba. En ruedas el rumbo sigue el borde; a pie no (`{ alinear: 0 }`). La cámara del juego sigue el rumbo, y contra una fachada daba la vuelta sola: la palanca quedaba al revés. Lo encontró la prueba del navegador.
  - **De frente** (60° o más), el juego se queda con lo que deje seguir más rápido: el arrastre de aquí (v·cos θ, y `velocidadMax`·cos θ mientras empuja) o su freno de antes (el 10 % por cuadro). Cada uno solo se queda corto en un lado. Medido con una bici que empuja una pared recta con un tope de 12,5 m/s, la rapidez por el borde ya asentada:

    | Ángulo | El arrastre de aquí | El freno de antes (0.30) | Lo que usa Run City 0.31 |
    |---|---|---|---|
    | 70° | 1,48 m/s por el borde | 0,38 | 1,48 |
    | 80° | 0,39 | 0,19 | 0,39 |
    | 87° | 0,037 | 0,058 | 0,058 |

    Casi de frente, el arrastre de aquí es más lento que el de antes. El piloto de las pruebas del valle apunta a veces a un punto detrás de un edificio, y una vez se quedó sin tiempo contra una fachada. El golpe sigue siendo el de aquí: a más de 8,5 m/s, una vez, se oye y tumba al jugador.
  - Los carros del tráfico siguen con su propio choque, de `fisica/choques-trafico.js`.
  - **Desde el 8‑dic** (Run City con la física de verdad del 3‑dic): con los vehículos dinámicos el golpe empieza a 4,2 m/s (15 km/h, `{ golpe: 4.2 }`), y en el roce el borde ya no tuerce el rumbo contra el giro que pide el jugador. En un rincón, el borde le ganaba al giro y la bici se quedaba contra la esquina: la palanca siempre manda.
- Para Turno Cero queda a mano: su choque contra las fachadas puede usar la misma función.
- Lo que el autor puede decidir está en `Run-City/docs/PREGUNTAS-PENDIENTES.md` (M‑17): el ángulo de 60°, el 70 % y que el rumbo se alinee con la pared.
