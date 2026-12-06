# El GPS común sube al motor

- **Fecha:** 6 de diciembre de 2026.
- **Juegos:** Run City y Turno Cero.
- **Autor:** Claude A.
- **Motor de partida:** 5.6.1. **Versión nueva:** 5.7.0.

## Por qué
- Es la F6.0 de Turno Cero: lo común sube al motor (decisión 2 del autor, 5‑dic).
- Run City tenía su GPS en `juego/src/gps-red.js`, y Turno Cero escribió otro en `juegos/turno-cero/juego/src/gps.js`: dos copias de lo mismo.
- El de Run City recorría todo su conjunto en cada paso de Dijkstra, y `cerca()` miraba todas las vías. En el valle, con 50 440 nodos y 62 554 vías, eso costaba:
  - 268 ms por ruta en promedio, y hasta 579 ms;
  - 4,4 s la primera vez que se abría la lista de destinos.

  Todo corre en el hilo del juego, y en un celular de los de referencia es varias veces más lento.

## Qué cambió (`motor-v6/src/mundo/gps.js`)
- **`RedGPS`** se arma de los sectores, como antes, o del archivo liviano `red-gps.json` con `RedGPS.desdeArchivo`.
- **`cerca()`** busca en una rejilla de 64 m, anillo por anillo, y para cuando ya nada puede quedar más cerca. Si dos vías quedan a la misma distancia, gana la primera, como antes.
- **`ruta()`** es Dijkstra con un montículo.
  - Entre costos iguales, desempata por el orden en que se descubrió cada nodo. Es el mismo orden en que el de antes recorría su conjunto, y por eso las rutas salen iguales, punto por punto.
  - Se detiene cuando lo que sale del montículo cuesta más que la mejor llegada que ya se conoce.
  - Guarda sus arreglos entre una ruta y otra, y al terminar limpia solo lo que tocó.
- **Opciones nuevas**, apagadas por defecto:
  - `aPie`: va contra el sentido único;
  - `sinTipos`: las clases de vía que no se usan, por ejemplo las peatonales para un carro;
  - `accesoMax`: los 80 m de siempre.
- **Iguales a los de Run City:** `progreso`, `instruccion` y `rutaRestante`.
- **Vienen de Turno Cero:**
  - `puntoAdelante(r, g, metros)`, para una flecha que apunte por la ruta;
  - `enCuadras(m, cuadra)`, con la cuadra de 80 m de Manhattan.

## Medido (Node 22, contra el código de Run City)
| Red | Ruta en promedio | Ruta, la peor | La lista de destinos | Rutas distintas |
|---|---|---|---|---|
| El valle | 268 → 8 ms | 579 → 26 ms | 4,4 s → 15 ms | 0 de 100 |
| Manhattan | 33 → 1,8 ms | 83 → 7,7 ms | 1,3 s → 18 ms | 0 de 100 |
| Guatapé | 0,6 → 0,14 ms | — | — | 0 de 100 |

En las tres redes, `cerca()` dio lo mismo en 400 puntos. La red tarda algo más en armarse, porque arma la rejilla: en el valle, unos 270 ms contra unos 150.

## La prueba (`motor-v6/tests/gps.mjs`, en la CI de componentes)
- **Los casos de Run City**, de `pruebas/gps-orbe.mjs`.
- **La comparación con el código de antes**, que va copiado en la prueba como referencia:
  - 900 puntos y 450 rutas en tres cuadrículas: una de enteros, llena de empates exactos, y otra torcida;
  - con vías de sentido único, islas, una vía en bucle, una de largo cero y vías repetidas entre sectores.
- **Lo nuevo:**
  - a pie por en medio de una de sentido único;
  - el atajo peatonal que un carro no toma;
  - el archivo compacto;
  - el punto de adelante y las cuadras;
  - que una ruta corta en una red de 1 600 nodos asiente menos de 60.
- **Once cambios a propósito; nueve la hicieron fallar:**
  - el desempate sin el orden;
  - sin parada temprana;
  - los arreglos sin limpiar;
  - `cerca()` que para antes;
  - `cerca()` sin desempate;
  - `cerca()` sin las celdas de en medio;
  - a pie sin ir contra el sentido;
  - `sinTipos` solo en `cerca()`;
  - todas de un solo sentido.

  Los otros dos dan lo mismo en la práctica: parar también en el empate, y sumar la vuelta en el orden de la ida. Solo cambiarían un empate con un tramo de largo cero, o el último bit de una suma.

## Lo que sigue
- **Run City** trae el motor 5.7.0, toma el GPS por `motor.js` y deja `juego/src/gps-red.js`. La prueba `pruebas/gps-orbe.mjs` pasa igual.
- **Turno Cero** cambia su `gps.js` por este. Le toca a Claude B, y va con aviso en el buzón. Con `sinTipos: ['peatonal']` para el carro y `aPie` para caminar, queda igual a lo que hace hoy. Además gana el sentido único, cuando el archivo lo traiga.
