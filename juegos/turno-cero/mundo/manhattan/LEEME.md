# Manhattan · la isla entera de Turno Cero (F6.1 y F6.2)

Estos son los datos del mundo de Turno Cero: Manhattan entero, de la Battery a la punta de Inwood, en 1 045 sectores de 250 m del formato 2 de Run City.
- Se craquea por tandas, y cada tanda suma a las anteriores; la tanda 5 es la isla entera.
- El juego los carga desde `juegos/turno-cero/juego/`, y la base (F6.0) la arman Claude A y Claude B.
- El plano de la fase está en `Run-City/docs/F6-TURNO-CERO.md` (§ 4.2 y § 5).

## Cómo se arma
Con Run City clonado al lado (`../Run-City`) y desde la raíz de motorcity:

```
pip install duckdb shapely pillow numpy pyarrow
python3 juegos/turno-cero/tuberia/craquear_manhattan.py --run-city ../Run-City --tanda 5
python3 ../Run-City/mundo/tuberia/orbe.py juegos/turno-cero/mundo/manhattan/V*.json
python3 juegos/turno-cero/tuberia/craquear_manhattan.py --revisar   # solo el contrato de las dependencias, sin craquear
```

- Tarda 1 min 20 s.
- La primera vez baja de Overture y del 3DEP lo que necesita a `geo/cache/manhattan/`, que no se sube. Del relieve son 98 teselas.
- Sale igual byte a byte cada vez que se corre. Se comprobó con dos corridas de la isla entera: los 1 045 sectores salieron iguales.
- Los ids salen de la posición, así que una tanda nueva no reescribe lo que no cambió. De los 207 sectores de la tanda 1, la isla entera cambia 36: los de los bordes que ahora se juntan con las otras tandas y los de las fuentes del Memorial. Los otros 171 salen iguales.
- `resumen.json` trae los conteos y el peso.

## Las tandas
| Tanda | Lo que suma | Para el juego |
|---|---|---|
| 1 | El Bajo Manhattan, Chelsea y Gansevoort: de la Battery a la calle 34. Al oriente llega hasta el puente de Brooklyn, Chatham Square, el Bowery y la Tercera Avenida | El acto I |
| 2 | El Lower East Side, el East Village y el East River, con los puentes de Brooklyn, de Manhattan y de Williamsburg | El acto II |
| 3 | Midtown, hasta la calle 59 y el puente de Queensboro | |
| 4 | El norte: el Upper West Side, el Upper East Side, el Central Park, Harlem, El Barrio y Washington Heights, hasta el puente George Washington y el puente Robert F. Kennedy | |
| 5 | Fort Tryon e Inwood, hasta la punta de la isla y el puente Henry Hudson | |

## Qué trae la isla entera
| | |
|---|---|
| Sectores | 1 045, todos válidos con `orbe.py`. Las celdas que son solo agua no van, porque las cubre el plano del agua |
| Calles | 14 510 tramos y 998,9 km. Con carros son 14 253, y el 80 % es de una sola vía. Hay 257 peatonales, 3 388 semáforos y 875 tramos elevados |
| Ciclorrutas | 154 tramos y 14,2 km: la red conectada más grande, la del río Hudson. Quedan fuera 45,7 km de ciclorrutas sueltas (ver «Lo que falta») |
| Edificios | 55 707 piezas, de las que 12 558 son partes de edificio |
| Alturas de los edificios | 55 323 medidas (el 99,3 %), 100 sacadas de los pisos y 284 estimadas |
| Lo demás | 919 parques, 55 barrios, 37 hitos con nombre inventado y su dato, 11 lagos y 10 puertas |
| Relieve | Va de −10 a 80,1 m. Lo más alto queda en Hudson Heights, junto al Bennett Park |
| Dependencias | 5 482 en el índice, 9 como máximo por celda, con la regla del contrato del motor |
| Peso | 21,0 MB sin comprimir y 5,4 MB comprimido (deflate 9 por archivo, como en la APK). El sector más grande pesa 56 KB, y el tope es de 200 KB |

## Lo que sumó la F6.2
1. **Las tandas 2 a 5:**
   - **Los hitos:** 37 en total, cada uno con su nombre inventado (lo decidió el autor) y su dato. El dato se revisó para que sea cierto. Algunos ejemplos: el Edificio Aguja, la Terminal de la Calle 42, el Gran Museo del Parque, el Museo del Caracol, los Claustros del Norte y el Faro Rojito.
   - **Los barrios:** 55, con su nombre en español cuando lo tiene: el Distrito de los Teatros, el Distrito de los Diamantes, el Barrio Coreano y El Barrio. Quedan fuera los puntos de Overture que no son barrios, como las plazas y Columbus Circle.
2. **El relieve del norte.**
   - El 3DEP trae estructuras sin limpiar, y `sin_picos` las quita con una mediana. Al sur de la calle 59 no cambia nada.
   - Al norte, en cambio, recortaba rocas de verdad: la loma de Fort Tryon, los riscos de Morningside y de St. Nicholas, y el bosque de Inwood Hill.
   - Por eso, dentro de los parques del norte de la calle 59 el relieve se queda como viene: son 265 píxeles.
3. **Los lagos.**
   - Son 11: el Reservorio (36,9 m), The Lake (16,8 m), el Harlem Meer (5,6 m), The Pond, Conservatory Water, Turtle Pond, The Pool, Morningside Pond, uno sin nombre y las dos fuentes del Memorial del 11 de Septiembre.
   - Van en el `agua` de cada sector como lagunas, en el formato de las de Orbe en Run City: `{id, tipo: 'laguna', nivel_m, poligono, nombre}`, un trozo por sector.
   - El relieve queda 1 m bajo su nivel.
   - **La regla:** el agua de Overture que no es mar, río, arroyo, canal, piscina ni fuente; con 1 000 m² o más; con el 80 % o más sobre la tierra de la isla; y sin tocar el mar. Su nivel es la mediana del relieve en una rejilla de 5 m.
   - **Bank Rock Bay y Wagner Cove** son brazos de The Lake: OpenStreetMap los marca como bahías. Por eso, una bahía cuenta como mar solo si toca el océano o un río.
4. **Lo de la otra orilla no entra** (`de_aqui`). En la tierra de la isla todo entra; en la otra tierra, nada. Sobre el agua, entra lo que queda más cerca de Manhattan que de la otra orilla. Así se quedan fuera los edificios y los parques de los muelles de Nueva Jersey y de Brooklyn.
5. **Las puertas:** son 10.
   - Tres son del viaje rápido: el barco en la Terminal Whitehall, el helicóptero en el muelle 6 y el tren en la Terminal de la Calle 42.
   - Siete son los puentes: el George Washington, el de Brooklyn, el de Manhattan, el de Williamsburg, el de Queensboro, el Robert F. Kennedy y el Henry Hudson.
   - **La puerta de un puente** está en su punta, en la otra orilla. Es el nodo sin salida del tramo elevado más cercano a un punto aproximado (a menos de 450 m), y se prefiere el carril que entra a la isla.
   - Cada una trae `tipo`, `orilla`, `nodo`, `altura_m` y `rumbo_grados`, que es el rumbo hacia Manhattan.
   - El juego pone ahí una valla de obra (`cierresDePuentes` y `crearCierres` en `juego/src/manhattan.js`). Las carreteras largas y el viaje rápido llegan en la F6.4.
6. **La Tumba de Grant** es el segundo lugar de respeto. Riverside Drive se abre en dos a su alrededor, así que los carros pasan por la calle y solo a pie se entra al monumento.

## Lo que el cargador debe entender
1. **`tipo: 'ciudad'`.**
   - Es denso como el valle: hay tierra donde haya sector.
   - Lleva el agua de Guatapé (`agua_por_relieve`): hay agua donde el relieve queda bajo −0,15 m, y el nivel del agua está en −0,05 m.
   - **La tierra es la isla menos el mar.** El condado de Nueva York llega hasta la orilla de Brooklyn y de Queens, porque el East River es de Manhattan. Por eso la tubería le quita el mar de Overture, que es la costa de OpenStreetMap, con el West Channel y el East Channel de la isla Roosevelt.
   - **Lo de la otra orilla no entra.** Quedan fuera Brooklyn, Queens, el Bronx y Nueva Jersey, y también las otras islas del condado y Marble Hill. Los puentes sí llegan hasta la otra orilla.
   - El plano del agua se mide con `limites` del índice: 9 500 × 20 250 m.
2. **Calles de una vía.**
   - `sentido: 'desde_hasta'` o `'hasta_desde'` dice hacia dónde va el tramo; sin `sentido`, es de doble vía.
   - `restringido: true` marca una calle cerrada a los carros.
3. **Edificios por partes.**
   - `elevacion_m` dice dónde empieza la parte: los retranqueos del Edificio Atalaya y la aguja de la Torre Centinela.
   - `parte_de` dice a qué edificio pertenece.
   - `base_m` ya trae el suelo más `elevacion_m`.
4. **Hitos con nombre inventado**, como decidió el autor, y con su dato en `dato`.
   - Las calles, los barrios, los puentes y los parques conservan su nombre real.
   - El Memorial del 11 de Septiembre y la Tumba de Grant llevan `respeto: true`: el juego no pone ahí misiones, persecuciones ni peleas.
5. **Los lagos** van en `sector.agua`, como las lagunas de Orbe. El juego los dibuja con el material del agua y no deja pisarlos (`crearLagunas`).
6. **`puertas` e `inicio`.**
   - Las puertas son las 10 de arriba.
   - El inicio sigue en la Terminal Whitehall, y es provisional porque la historia se reescribe.
7. **Las dependencias del índice cumplen el contrato del motor** (`motor-v6/src/mundo/sectores-3d.js`, `_planificar`).
   - Cuando una celda se ve, el motor arma los tramos de los sectores cargados que tocan esa celda. Para cada tramo exige sus dos extremos, pero solo garantiza cargados la celda y sus dependencias, no las dependencias de las dependencias. Si falta un solo extremo, la escena se queda cargando.
   - **La regla** (Claude A, en la revisión del #69): las dependencias de cada celda incluyen a los dueños de los extremos de todo tramo, de cualquier sector, cuya caja con medio ancho toque la celda.
   - **La tubería falla** si queda algún caso. Revisa que cada tramo del sector S que toque la celda V tenga sus extremos en S, en V o en las dependencias de V. Revisa también que ninguna celda pase con sus dependencias de los 44 sectores de la caché de la escena.

## Cómo se probó
- **El 5‑dic, la tanda 1, en el cargador de Run City.** Se usó un servidor de prueba que la hace pasar por Guatapé, sin cambiar nada del juego.
  - Cargó sin errores y sin archivos faltantes, y el repartidor quedó de pie en Whitehall.
  - Claude A revisó el #69: la escena de Turno Cero queda lista en 2 s y se camina con la W real.
- **El 6‑dic, la isla entera, solo con la tubería.**
  - `orbe.py` valida los 1 045 sectores.
  - El contrato da 0 casos, con 9 dependencias como máximo por celda.
  - Dos corridas dieron los mismos bytes.
- **Lo que todavía no se ha probado:** la escena, con los lagos y las vallas de los puentes, está escrita y su sintaxis está revisada, pero no se ha probado en el navegador. El autor pidió primero el código y después las pruebas.

## Lo que falta
- **El High Line:** necesita escaleras y enlaces con la calle.
- **Los túneles, el metro y los puentes peatonales.**
- **La altura real del tablero de los puentes.** Overture marca los niveles, y aquí cada nivel sube unos metros, así que las puntas quedan entre 7 y 13 m. En la realidad, el tablero del puente de Brooklyn pasa a unos 40 m sobre el agua en el centro del río.
- **Las ciclorrutas sueltas** (45,7 km: la del East River, la del río Harlem y otras). La regla del valle deja solo la red conectada más grande de cada tipo. Para manejar en Turno Cero no hacen falta. Si se quieren, la tubería del valle necesitaría una opción para conservar las redes de más de cierto largo.
- **La otra orilla se ve como agua:** Brooklyn, Queens, el Bronx y Nueva Jersey quedan bajo el nivel del agua en el relieve. Una silueta lejana, como la de `render/silueta.js` del motor, podría mostrarlas.
- **Las islas del condado:** la Roosevelt, la de Randalls y Wards, y la del Gobernador no entran, y tampoco Marble Hill.
- **La búsqueda y la persecución** (F6.2), que son de Eón.

## Lo que se sabe y lo poco conocido
- **Murray Hill** toma su nombre de la familia Murray, que tenía allí su finca. Según la leyenda, en 1776 Mary Murray entretuvo con té a los generales británicos mientras las tropas de Washington se retiraban al norte.
- **El Mercado de la Galletera** no tiene nombre en el edificio de OpenStreetMap, así que se ubica por su dirección, el número 75 de la Novena Avenida.
- **El Bennett Park**, en Hudson Heights, es el punto natural más alto de Manhattan: 265 pies, unos 80,8 m. El relieve del craqueo llega a 80,1 m a unos 90 m del parque, sin que nadie lo hubiera puesto a mano.
- **La Tumba de Grant** tiene una adivinanza con trampa: «¿quién está enterrado en la tumba de Grant?». La respuesta es nadie, porque los sarcófagos de Grant y de su esposa están sobre el suelo.
- **El Reservorio del Central Park** se construyó entre 1858 y 1862 para el agua de la ciudad, y dejó de usarse para eso en 1993. Desde 1994 lleva el nombre de Jacqueline Kennedy Onassis, que trotaba a su alrededor. Su agua queda a 36,9 m, más de 30 m por encima del Harlem Meer, que está en la esquina norte del mismo parque.
- **East Harlem** se llama **El Barrio**, en español, por la comunidad puertorriqueña que llegó en el siglo XX. Así sale en el juego.

## Fuentes
- Overture Maps Foundation, versión 2026‑11‑18.0: © colaboradores de OpenStreetMap (ODbL) y edificios de Microsoft.
- El relieve: AWS Terrain Tiles (3DEP del USGS).
- Los barrios: los puntos de barrio de Overture.
