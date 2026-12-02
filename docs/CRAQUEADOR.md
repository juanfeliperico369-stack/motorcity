# El Craqueador de Motor City (Motor City 6)

> **El pedido del autor (1‑dic‑2026):** «Mira el vídeo, saca capturas e investiga, porque debemos implementar un sistema así que modele rápidamente la ciudad con alta fidelidad de craqueo. Si recuerdas bien, desde que iniciamos el motor esa ha sido la idea: un motor que craquee rápidamente una ciudad en píxeles, 2D y vectorial, y 3D, entre otras formas de diseño por computador y animación.»

El Craqueador toma cualquier lugar del planeta y produce su maqueta en minutos, en todas esas formas.

**Para usarlo:**
```bash
node motor.mjs craquear --id plaza-botero --centro=6.2518,-75.5682 --radio 500 --video
```
El resultado va a `salida/craqueos/<id>/`, que no se sube a git: se rehace con el mismo comando.

**La página, como la de archiMap:** `node motor.mjs craqueador` y abrir `http://localhost:8790`. Ahí se hace todo sin escribir comandos:
1. buscar el lugar;
2. tocar el mapa para marcar el centro;
3. elegir círculo o rectángulo, el radio, el relieve, las curvas, el estilo y las salidas;
4. **Craquear**.

La página muestra la bitácora mientras trabaja. Al terminar, muestra el mapa, la figura‑fondo, el píxel art y el video, con un botón para cada descarga y otro para «Ver en 3D».

## 1. La referencia: archiMap (MassLabs)

El video que mandó el autor muestra **archiMap**, una herramienta web de MassLabs para estudiantes y oficinas de arquitectura. Las capturas se sacaron una por segundo y se revisaron todas (31). En el video, archiMap trabaja así:

1. **Buscar el lugar.** Es un buscador de direcciones y lugares; el video busca «Jakarta».
2. **Marcar el área**, con un **círculo** o un **rectángulo** sobre el mapa. En el video es un círculo de 2 236 m de diámetro alrededor del Monas.
3. **Cargar la información** («Load info»): edificios, vías, agua, verde, relieve y nombres. Las capas se prenden y se apagan en un árbol:
   - la base: la rejilla, el área y la pantalla;
   - los textos, los límites, el ambiente, la información de los edificios y los equipamientos;
   - los edificios;
   - el tráfico, con su capa de cada tipo de vía (autopista, vía, sendero, ciclorruta, escalas, puentes, túneles, rampas, ferri, tren, tranvía y cable).
4. **Los diagramas** (DIAGRAM, RATIOS y ENVIRONMENT), en modo despiece o apilado:
   - la manzana, el uso, la altura, los pisos y el área construida;
   - el verde, el tráfico, las curvas de nivel y los equipamientos;
   - el viento, la trayectoria del sol, la sombra, las horas de sol, la radiación y el confort térmico;
   - la vista del cielo, el ruido del tráfico, las inundaciones, la caminabilidad, el calor del suelo y la vegetación.
5. **Exportar** en 3D:
   - el área: la vista actual o lo que está dentro del área;
   - el relieve: con curvas o aplanado, suave o escalonado, con su intervalo (1 m);
   - el formato: Rhino (3DM), SketchUp (DXF) o Revit (RVT);
   - las capas: en 2D, el límite, el catastro, los edificios, el transporte, las curvas, el verde y el agua; en 3D, el relieve, los edificios, las vías, el agua, los bosques, el pasto, los cultivos, la arena y los árboles.
6. **El resultado** se abre en el programa de modelado: los edificios blancos con sus aristas, las vías oscuras, el verde con árboles 3D, algunos hitos con modelo propio (el Monas) y hasta carros.

Su sitio ([archimap.masslabs-archi.com](https://archimap.masslabs-archi.com/)) agrega más cosas:
- los atributos de 2 500 millones de edificios en 195 países;
- 17 capas del ambiente;
- el informe en páginas A4;
- los diagramas en PNG, DXF, SVG y PDF;
- el 3D para Rhino, SketchUp, Revit y STL.

En el pie del mapa se ve que sus datos son los mismos que usa Motor City: **OpenStreetMap y Overture Maps**.

## 2. Lo que hace hoy el Craqueador (la primera versión, 2‑dic‑2026)

`geo/craqueador.py`, con `node motor.mjs craquear`:

| Paso | Cómo |
|---|---|
| El lugar | `--centro=lat,lon` y `--radio`, `--bbox=lon0,latS,lon1,latN` o `--buscar "lugar"` (Nominatim de OpenStreetMap). Va con «=» porque una latitud del sur empieza con «-». |
| El área | `--forma circulo` (por defecto con `--centro`) o `rectangulo` (por defecto con `--bbox`). |
| Los datos | Overture Maps, la última versión, sin credenciales: edificios con altura o pisos, vías y rieles con su clase y si son puente o túnel, agua, usos y cobertura del suelo (solo la de detalle, la del zoom 13 o más), árboles sueltos de OSM y lugares con nombre. Quedan en caché por lugar (`geo/cache/craqueos/<id>/`). |
| El relieve | Terrain Tiles de AWS (terrarium): z15 hasta 1,6 km de radio y z14 hasta 6 km. Se quitan los picos del radar y se desenfoca 15 m, porque el SRTM mide 30 m y también mide edificios y árboles. La rejilla va cada 2 a 5 m, según el tamaño. `--relieve suave`, `escalonado` (en terrazas de `--curvas` m, como una maqueta de cartón) o `plano`. |
| La fidelidad | Las reglas del craqueo de Motor City, las mismas del Motor del Valle y de Run City (más abajo). |

**Las salidas:**

| Archivo | Forma | Para qué |
|---|---|---|
| `mapa.png` | píxel | El plano a color con el relieve sombreado, las curvas, las vías, los árboles y los edificios con su sombra, recortado al área (hasta 3 600 px). |
| `figura-fondo.png` | píxel | La lámina de los arquitectos: los edificios en negro sobre blanco. |
| `lamina.svg` y `lamina.png` | la lámina | Los seis planos de análisis del lugar en una hoja de 2 400 × 1 870 px, a la misma escala: la figura‑fondo, las vías por su jerarquía, las alturas por pisos, el verde y el agua, el relieve con sus curvas (cada quinta, más gruesa) y el conjunto. Trae el título, los números del lugar (edificios, ocupación del suelo, alturas, kilómetros de vías, verde y cotas), la escala, el norte y la atribución. El SVG es vectorial, para imprimir o editar; el PNG sale del mismo dibujo. |
| `pixel.png` | píxel art | El mismo plano a 1/8, con 24 colores y ampliado sin suavizar (el estilo pixel de los juegos). |
| `plano.svg` | 2D vectorial | Por capas, con nombre (`limite`, `cultivo`, `verde`, `bosque`, `arena`, `agua`, `curvas`, `vias`, `rieles`, `arboles`, `edificios`, `lugares`, `norte`, `escala`). Las medidas van en metros y las curvas llevan su cota. Se abre en Illustrator, Inkscape, Figma o el navegador. |
| `plano.dxf` | 2D CAD | DXF R12 por capas: límite, curvas con su cota, agua, verde, vías por jerarquía con su borde, túneles, rieles, edificios, árboles y nombres. **Cada edificio va con su altura como espesor** (sale extruido en AutoCAD y Rhino). |
| `modelo.glb` | 3D | glTF 2.0: una malla por capa (relieve, falda, edificios, vías, marcas, agua y árboles), con color por vértice, más las aristas de los edificios. Se abre en Blender, three.js, Windows, Godot, Unity y Unreal. |
| `modelo.obj` + `.mtl` | 3D | Un grupo y un material por capa (Rhino, SketchUp, 3ds Max). |
| `modelo.stl` | 3D para imprimir | El bloque del relieve con su falda y su fondo, y los edificios. Va en mm y a una escala redonda (1:2 000, 1:5 000…) para que mida unos 20 cm. |
| `modelo-3d.dxf` | 3D CAD | Caras 3DFACE por capa (Rhino, SketchUp Pro, AutoCAD). |
| `visor.html` | 3D en la web | El visor con three.js: girar, acercar, prender o apagar capas y las sombras del sol. Se sirve desde la carpeta (por ejemplo, con `python3 -m http.server`). |
| `orbita.mp4`, `orbita.gif`, `vista.png` | animación | Con `--video` (`herramientas/craqueador-video.mjs`): la vuelta completa alrededor de la maqueta, cuadro por cuadro, unida con ffmpeg. |
| `resumen.json` | datos | Lo que salió (cuántos edificios, de dónde salió su altura, vías, árboles y curvas), las fuentes, la atribución y los tiempos. |

**Las reglas de fidelidad** (las del craqueo de Motor City):
1. **La soberanía vial:** ningún edificio sobre la calzada de una vía de carros a nivel. Lo que la pisa se recorta, y si queda muy chico, se quita.
2. **Las vías a ras de piso:** cada vía se muestrea cada 2 m sobre el relieve y se suaviza a lo largo. El relieve se iguala a esa rasante bajo todo su ancho, con una transición de 6 m. Los puentes van rectos entre sus extremos y por encima, y los túneles no salen en 3D (en 2D salen punteados).
3. **La base de cada edificio** es el punto más bajo del suelo bajo su huella: nada flota y nada se entierra.
4. **Los anchos de las vías** van por su clase: 22 m una autopista y 2,5 m un sendero.
5. **Las alturas:**
   - la medida, si está;
   - si no, la de los pisos (3,2 m cada uno, más 1 m);
   - si no, la de su clase (casa, apartamentos, iglesia, bodega…);
   - si no, la de su área.
   El resumen dice cuántas salieron de cada fuente.
6. **El agua y el verde:** el agua hunde el suelo 0,6 m y lleva su lámina; el verde, el bosque, la arena y los cultivos pintan el relieve. Los árboles son los sueltos de OSM más los que se siembran en bosques y parques, con una semilla fija por la posición: la misma corrida da lo mismo.

**Lo medido** en el contenedor de la nube:

| Lugar | Área | Contenido | Primera vez (baja Overture) | Desde la caché |
|---|---|---|---|---|
| La Plaza Botero (Medellín) | círculo de 1 km | 1 093 edificios, 319 vías, 677 curvas | 50 s | 13 s |
| El Monas (Yakarta) | círculo de 2,2 km, el del video | 3 013 edificios, 1 579 vías, 9 000 árboles | 53 s | 20 s |

El video de 150 cuadros de la órbita tarda unos 65 s más.

## 3. Frente a archiMap: lo que ya está y lo que falta

| | archiMap | El Craqueador (2‑dic) |
|---|---|---|
| Buscar el lugar, círculo o rectángulo | ✅ en la web | ✅ en la página local (`node motor.mjs craqueador`) y por comando |
| Edificios, vías, agua, verde, relieve y nombres | ✅ | ✅ |
| Relieve con curvas, aplanado o escalonado, con intervalo | ✅ | ✅ |
| 2D: PNG, SVG, DXF | ✅ (y PDF) | ✅ (PDF: se imprime el SVG) |
| 3D: Rhino, SketchUp, Revit, STL | ✅ 3DM, DXF, RVT y STL | ✅ GLB, OBJ, STL y DXF 3D (que Rhino y SketchUp leen); RVT no |
| Píxel art y animación | — | ✅ `pixel.png` y el video de la órbita |
| Al juego | — | Lo hacen ya `geo/territorio.py` (MC4) y el craqueo de Run City (sectores de 250 m); la fase 3 los une al Craqueador |
| Diagramas (uso, altura, pisos, sol, sombra, viento, ruido…) | ✅ | 🟡 la lámina (fase 3): figura‑fondo, vías, alturas, verde y agua, relieve y conjunto; faltan el sol, la sombra, el viento y el ruido |
| Catastro (predios) | ✅ | ⏳ (en Medellín, las capas oficiales del Motor del Valle) |
| Hitos con modelo propio (el Monas) | ✅ | ⏳ (los hitos de Run City, `comun/modelos/hitos.js`) |

## 4. Lo que sigue
1. **La lámina, segunda parte:** ya están los seis planos (fase 3, 2‑dic, `lamina.svg` y `lamina.png`). Faltan los usos del suelo por categoría (los lugares de Overture) y la trayectoria del sol con la sombra a una hora.
2. **Más fidelidad:**
   - los techos de dos aguas en las casas y las partes de los edificios (`building_part` de Overture);
   - las pilas de los puentes y los viaductos;
   - los hitos con su modelo propio y los predios del catastro;
   - en Colombia, las alturas del Motor del Valle donde OSM no las trae: hoy, en el Centro de Medellín, 1 079 de 1 093 alturas salen de la clase o del área.
3. **Al juego (fase 3):** que la misma área salga también como mundo jugable, con los sectores de 250 m de Run City (RCS1) o el MC4 de Motor City, para craquear una ciudad nueva y jugarla.
4. **La animación con títulos:** el video de la órbita, con el nombre del lugar y las cifras, hecho con HyperFrames (la skill del autor).

**Atribución de cada salida:** © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation (con huellas de Microsoft y Google). El relieve viene de Terrain Tiles de AWS Open Data (SRTM/NASA y otros).
