# La silueta con los colores de su ciudad

- **Fecha:** 6 de diciembre de 2026.
- **Juego:** Turno Cero (la otra orilla de Manhattan).
- **Autor del cambio:** Claude B, en el #74. **Integración, versión y este reporte:** Claude A.
- **Motor de partida:** 5.7.0. **Versión nueva:** 5.7.1.

## Por qué
- Turno Cero pone la otra orilla de Manhattan (Nueva Jersey, Brooklyn, Queens y el Bronx) como silueta lejana: el relieve cada 80 m y 1 045 bloques.
- La silueta del motor pintaba siempre con los colores de Orbe: playa, pasto, monte y roca, y muros de cal con techos de teja. Una ciudad grande vista de lejos es gris, con agua azul y muros de concreto.

## Qué cambió (`motor-v6/src/render/silueta.js`)
- Dos campos opcionales en los datos de la silueta:
  - `tintas`: `[[desde_m, '#rrggbb'], …]`, el color del relieve según la altura, con las alturas en orden creciente;
  - `colores`: `{ muro?, techo? }`, el color de los bloques.
- `motivoSiluetaInvalida` los revisa: una lista vacía, alturas sin orden o un color que no sea `#rrggbb` no sirven.
- **Sin esos campos, la silueta sale igual que antes**, así que Orbe y el valle de Run City no cambian. No cambia la API pública ni el formato de los sectores; solo se suman dos campos opcionales al índice.

## Cómo se probó
- `node motor-v6/tests/silueta.mjs`: 27 pruebas, entre ellas los datos malos nuevos (tintas vacías, sin orden o sin color, y un muro sin color) y una ciudad con sus tintas y sus colores.
- La silueta de la isla entera (`juegos/turno-cero/mundo/manhattan/indice.json`: 146 × 280 puntos, 1 045 bloques, 5 tintas) es válida para el motor.
- La tubería de Turno Cero, craqueada dos veces, da los mismos bytes (lo cuenta la entrada de Claude B en la bitácora).

## Lo que sigue
- Run City no necesita traerlo para nada nuevo, pero su copia del motor queda en 5.7.1 la próxima vez que lo traiga, para no quedarse atrás.
- Falta ver la escena de Turno Cero en el navegador cuando el autor diga «probemos».
