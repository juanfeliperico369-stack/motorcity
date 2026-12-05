# Manhattan · la tanda 1 de Turno Cero (F6.1)

Son los datos del mundo de Turno Cero: el Bajo Manhattan, Chelsea y Gansevoort, en 207 sectores de 250 m del formato 2 de Run City.
El juego los carga desde la F6.0, la base que arma Claude A. El plano de la fase es `Run-City/docs/F6-TURNO-CERO.md` (§ 4.2 y § 5).

## Cómo se arma
Con Run City clonado al lado (`../Run-City`) y desde la raíz de motorcity:

```
pip install duckdb shapely pillow numpy pyarrow
python3 juegos/turno-cero/tuberia/craquear_manhattan.py --run-city ../Run-City --tanda 1
python3 ../Run-City/mundo/tuberia/orbe.py juegos/turno-cero/mundo/manhattan/V*.json
python3 juegos/turno-cero/tuberia/craquear_manhattan.py --revisar   # solo el contrato de las dependencias, sin craquear
```

- Tarda unos 30 s. La primera vez baja de Overture y del 3DEP lo que necesita a `geo/cache/manhattan/`, que no se sube.
- El resultado es el mismo byte a byte cada vez que se corre.
- `resumen.json` trae los conteos y el peso.

## Qué trae
| | La tanda 1 |
|---|---|
| Lugar | De la Battery a la calle 34. Al oriente llega hasta el puente de Brooklyn, Chatham Square, el Bowery y la Tercera Avenida |
| Sectores | 207, todos válidos con `orbe.py`. Las celdas que son solo agua no van, porque las cubre el plano del agua |
| Calles | 3 522 tramos y 221,6 km. El 87 % de los tramos con carros son de una sola vía. Hay 711 semáforos y 94 tramos elevados |
| Ciclorrutas | 102 tramos y 8,7 km, entre ellas la del río Hudson |
| Edificios | 14 829 piezas, de las que 4 546 son partes de edificio |
| Alturas de los edificios | 14 712 medidas, 42 sacadas de los pisos y 75 estimadas |
| Lo demás | 233 parques, 27 barrios y 12 hitos |
| Relieve | Va de −10 a 22,9 m. El agua queda entre −10 y −2,5 m, y lo más alto es la loma de Murray Hill, en la calle 34 |
| Dependencias | 1 009 en el índice, 8 como máximo por celda (las vecinas), con la regla del contrato del motor |
| Peso | 5,13 MB sin comprimir y 1,27 MB comprimido (deflate 9 por archivo, como en la APK). El sector más grande pesa 54 KB, y el tope es de 200 KB |

## Lo que el cargador de la F6.0 debe entender
1. **`tipo: 'ciudad'`.**
   - Es denso como el valle: hay tierra donde haya sector.
   - Lleva el agua de Guatapé (`agua_por_relieve`): hay agua donde el relieve queda bajo −0,15 m, y el nivel del agua está en −0,05 m.
   - **La tierra es el condado menos el mar.** El condado de Nueva York llega hasta la orilla de Brooklyn y de Queens, porque el East River es de Manhattan. Por eso la tubería le quita el mar de Overture, que es la costa de OpenStreetMap. Antes no lo hacía, y el East River y la bahía salían como tierra plana a 0,6 m.
   - **Lo de la otra orilla no entra.** Quedan fuera los edificios, las calles y los parques de Brooklyn, Queens, el Bronx y Nueva Jersey, y los de las otras islas del condado. Los puentes sí llegan hasta la otra orilla.
   - El plano del agua se mide con `limites` del índice: 4 000 × 7 000 m. No sirve el tamaño fijo de Guatapé, que en Run City es de 5 200 × 4 200 m y no alcanzaría para Chelsea.
2. **Calles de una vía.**
   - `sentido: 'desde_hasta'` o `'hasta_desde'` dice hacia dónde va el tramo; sin `sentido`, es de doble vía.
   - `restringido: true` marca una calle cerrada a los carros.
3. **Edificios por partes.**
   - `elevacion_m` dice dónde empieza la parte: los retranqueos del Edificio Atalaya y la aguja de la Torre Centinela.
   - `parte_de` dice a qué edificio pertenece.
   - `base_m` ya trae el suelo más `elevacion_m`.
4. **Hitos con nombre inventado**, como decidió el autor, y con su dato en `dato`.
   - Las calles, los barrios, los puentes y los parques conservan su nombre real.
   - El Memorial del 11 de Septiembre lleva `respeto: true`: el juego no pone ahí misiones, persecuciones ni peleas.
5. **`puertas` e `inicio`.**
   - Las puertas son la Terminal Whitehall (el ferri) y el helipuerto del sur (el muelle 6).
   - El inicio es provisional, porque la historia se reescribe.
6. **Las dependencias del índice cumplen el contrato del motor** (`motor-v6/src/mundo/sectores-3d.js`, `_planificar`).
   - Cuando una celda se ve, el motor arma los tramos de los sectores cargados que tocan esa celda. Para cada tramo exige sus dos extremos, pero solo garantiza cargados la celda y sus dependencias, no las dependencias de las dependencias. Con un solo extremo que falte, la escena se queda cargando.
   - **La regla** (Claude A, en la revisión del #69): las dependencias de cada celda incluyen a los dueños de los extremos de todo tramo, de cualquier sector, cuya caja con medio ancho toque la celda.
   - **La tubería falla** si queda algún caso. Revisa que cada tramo del sector S que toque la celda V tenga sus extremos en S, en V o en las dependencias de V. Revisa también que ninguna celda pase con sus dependencias de los 44 sectores de la caché de la escena.
   - Con la regla de antes, que solo tomaba los extremos de los tramos de la celda misma, Pearl Street quedaba en `V7_10` con un extremo en `V7_11`: 350 casos en 162 celdas.

## Probado en el cargador de Run City
Se probó el 5‑dic con un servidor de prueba que lo hace pasar por Guatapé, sin cambiar nada del juego.
- Carga sin errores y sin archivos faltantes.
- El repartidor queda de pie en Whitehall.
- Se ven las calles, las ciclorrutas, los parques y los edificios.

## Lo que falta (después de la tanda 1)
- **El High Line:** necesita escaleras y enlaces con la calle.
- **Los túneles, el metro y los puentes peatonales.**
- **Los puentes sobre el East River, en la tanda 2.** Necesitan la altura real del tablero. Overture los marca con nivel 3, y aquí ese nivel queda en 12,5 m.
- **El relieve del norte:** el 3DEP trae estructuras sin limpiar, y aquí se quitan con una mediana de unos 120 m. En las tandas del norte, con los riscos de Washington Heights y de Inwood, hay que revisar ese radio antes de craquear.

## Lo que se sabe y lo poco conocido
- **Murray Hill**, el punto más alto de la tanda, toma su nombre de la familia Murray, que tenía allí su finca. Según la leyenda, en 1776 Mary Murray entretuvo con té a los generales británicos mientras las tropas de Washington se retiraban al norte.
- **El Mercado de la Galletera** no tiene nombre en el edificio de OpenStreetMap, así que se ubica por su dirección, el número 75 de la Novena Avenida.

## Fuentes
- Overture Maps Foundation, versión 2026‑11‑18.0: © colaboradores de OpenStreetMap (ODbL) y edificios de Microsoft.
- El relieve: AWS Terrain Tiles (3DEP del USGS).
- Los barrios: los puntos de barrio de Overture.
