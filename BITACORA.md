# Bitácora de Motor City

## 25-dic-2026 · Motor City 5.11.0 y 6.5.0: diseño propio, letras nuevas y lo que faltaba de los acabados
- **Letras:** Bricolage Grotesque en los títulos y Atkinson Hyperlegible en los textos y las cifras, ambas con licencia OFL y en `arte/fuentes/`. El constructor las incrusta en cada HTML, así que funcionan sin internet. También van en el HUD (`MC.UI`) y en los textos del lienzo.
- **Turno Cero:**
  - íconos propios dibujados (volante, bandera, llave, expediente, ciudad, dron, pin) en vez de emojis;
  - el menú como una hoja de ruta numerada del 01 al 06;
  - el sello de «Solo para adultos» como un timbre;
  - el subtítulo ya no se parte mal.
- **Mandados:**
  - sin el verde neón: los colores de Guatapé (ocre, teja, azul y verde);
  - una franja de zócalos dibujada (casa, barca, flor y el Peñol), con diseño propio;
  - botones sin emojis.
- **El HUD del tema `motorcity`:** de neón verde y magenta a ocre y teja.
- **6.5.0:**
  - el suelo mojado (`luz.mojado`), con charcos;
  - los faroles de noche en las vías;
  - la niebla que se tiñe hacia el sol.
- **Optimización:** la lluvia y los faroles solo cuestan con lluvia o de noche; en las fachadas, el reflejo solo se calcula en el vidrio y la mancha fina solo de cerca.
- **Pruebas:** `node motor.mjs prueba` (146 bien), `verificar` sin fallas y `acabados-navegador.mjs` (fachadas, vía seca y mojada, faroles). Estado: Completado.

## 25-dic-2026 · Motor City 6.4.0: acabados realistas
- `render/sol.js`: el sol de Medellín según la hora y el día, con el color de la masa de aire. Da el perfil completo de la luz.
- `luz.hora(h)` y `luz.perfilar()`: cambian la luz en vivo. El cielo trae el halo y el disco del sol.
- Fachadas:
  - el vidrio refleja el cielo según el ángulo;
  - de noche se encienden ventanas y locales;
  - las paredes tienen manchas de humedad, chorreado bajo los alféizares y salpicado al pie del muro.
- Se aplica solo a los mundos de `sectores-3d.js` (Run City y Turno Cero, cuando traigan el motor).
- Pruebas: `sol.mjs` (13 de 13) y `acabados-navegador.mjs`, que compila los sombreadores en Chromium y mide el día, el atardecer y la noche. Las pruebas del aspecto, los sectores y el contrato con Run City siguen en verde. Estado: Completado.

## 25-dic-2026 · Motor City 6.3.0: fantasma exacto, medidor de cuadro y detalle según la distancia
- `grabado/entradas.js`: graba las entradas en cada paso fijo (solo los cambios, con semilla y huella). La prueba corre 90 s de carro a 47 cuadros por segundo, y el fantasma llega al mismo punto bit por bit.
- `nucleo/medidor.js`: tiempos por cuadro con p50, p95 y p99, los tirones y el tramo que más pesa. Trae una línea para el HUD.
- `render/lod.js`: el nivel de detalle según la distancia, con histéresis y escritura directa en `InstancedMesh`.
- `src/index.js` decía 6.1.0; ahora `verificar` compara su versión con `VERSION.json`.
- Prueba: `node motor-v6/tests/m6-fantasma-medidor-lod.mjs` (25 de 25), en la QA. Estado: Completado.

## 25-dic-2026 · estabilizar el motor (sin cambio de versión)
- **`node motor.mjs verificar`** (`herramientas/verificar.mjs`) revisa en unos 10 s, sin navegador:
  - la sintaxis de los 311 archivos propios;
  - que las versiones cuadren (5.10.0 y 6.2.0);
  - los 98 imports de Motor City 6;
  - la entrada estable, el contrato de la API y el contrato con Run City.

  Corre también en la QA.
- **Las 6 pruebas de Orbe** (adoquín, mobiliario, tráfico y vida urbana) se saltan con aviso cuando falta la escena. En la CI `motor-v6-trafico-orbe.yml` siguen corriendo con ella.
- **Probado:** `node motor.mjs construir`, `node motor.mjs prueba` (146 bien), las 48 de `motor-v6/tests` y `node motor.mjs verificar`.

## 22-dic-2026 · Motor City 6.1.0 · la red del tráfico por partes (M4)
- `motor-v6/src/fisica/red-por-partes.js`: `RedPorPartes` mantiene la red del tráfico sector por sector, en lugar de repasar todos los sectores en cada cambio:
  - un sector entra o sale en 0,1 ms, contra 2,5 a 3,4 ms de armar la red entera en la prueba;
  - los carriles que siguen en una ruta no se sueltan, y los tramos de borde esperan a que llegue su nodo;
  - `cerca` y `salidas` buscan los carriles por una rejilla de 64 m.
- La regla de qué tramo da carriles queda en el juego (`carrilesDe`); por omisión es la de Run City (`carrilesRectos`).
- Prueba: `motor-v6/tests/red-por-partes.mjs`, en la CI. `API.json` va con 65 módulos. Aviso a Run City en el buzón.
- **Falta:** que Run City la adopte y la mida; el menor detalle a la distancia, el medidor y los 30 fps (M4).
## 20-dic-2026 · Turno Cero T1.1: la escena en El Poblado (en proceso) · el Claude de Turno Cero
- **Qué (desde el 20‑dic vive en el repositorio `Turno-Cero`):** `turno-cero/index.html` y `turno-cero/src/`, adaptados de la escena de Manhattan sin rehacerla: el mundo de El Poblado y Las Palmas, la cara de Medellín, la portada, el arranque en el carro propio, el GPS sobre la red real, la persecución con los agentes de tránsito (sin armas), el guardado `turnocero.v1` y el lenguaje de calle o suave.
- **Verificado:** `node --check`, cada id y cada importación; el GPS traza Parque El Poblado → Alto de Las Palmas (11 km) con los datos reales. Falta jugarla a 412 × 860.
- **Firma:** — el Claude de Turno Cero

## 20-dic-2026 · Turno Cero: la sección abierta y el proyecto estabilizado · el Claude de Turno Cero
- **Qué:** el motor en verde otra vez (`dist/` reconstruido en 5.10.0: la prueba de la versión fallaba); el mundo de la T1 traído de Run City (`turno-cero/herramientas/traer-mundo.mjs`: El Poblado y la bajada de Las Palmas, 353 sectores, 7,3 MB, con huellas); las preguntas T‑1 a T‑7 decididas con lo propuesto; el plan vivo de la T1 con estados (`docs/turno-cero/PLAN-T1.md`), el relevo (`docs/turno-cero/RELEVO-TURNO-CERO.md`) y la skill `turno-cero`.
- **Por qué:** el autor abrió la sección de Turno Cero (20‑dic) y pidió estabilizar el proyecto antes de los siguientes pasos.
- **Probado:** `node motor.mjs prueba` 146 de 146; las 36 pruebas de Node de `motor-v6`; el índice nuevo pasa la validación del cargador de sectores del motor.
- **Firma:** — el Claude de Turno Cero

## 19-dic-2026 · 5.10.0 (sin cambio de versión) · el cierre que pidió el repositorio Todo y los prompts de cada sección
- **El autor:**
  - «analiza el proyecto y toma el mando; retoma lo que quedó»;
  - un prompt nuevo para quien maneje el repositorio `Todo`, donde se registran todos los trabajos.
- **Reconciliado:**
  - el README decía 4.0.0 y ya dice 5.10.0;
  - el «estado» de `VERSION.json` se había quedado en la 5.4.1, y sus «copias» ya dicen qué usa cada juego;
  - lo publicado en `dist/` estaba armado con la 5.9.1 y se reconstruyó.
- **`docs/ESTADO-Y-DISTRIBUCION.md`:** la versión, qué trae cada release, qué juego usa qué motor (Run City trae Motor City 6 a 81c0241; los demás tienen `motor-city/` 5.5.1 solo de referencia) y en qué quedaron los issues #6 y #14.
- **`node motor.mjs codigo`** (`herramientas/codigo-html.mjs`): `dist/MOTOR-CITY-CODIGO.html`, el código fuente propio para leer (197 archivos, 2,25 MB, sin three.js).
- **`apk-juegos.yml`:** la release lleva la APK de depuración (dicha así), la web en un HTML, el código y `SHA256SUMS.txt`.
- **Prompts:**
  - `docs/PROMPT-SECCION-MOTOR.md`, el de esta sección; el del 26‑nov queda como historia;
  - en `Todo`: el del gestor (`docs/PROMPT-GESTOR-TODO.md`), el índice de prompts, el registro y las decisiones pendientes.
- **Probado:**
  - `node motor.mjs construir` y `node motor.mjs prueba` (146 bien);
  - 44 de las 50 de `motor-v6/tests`: las 6 de Orbe necesitan los datos de Run City y corren en su flujo de GitHub.

## 15-dic-2026 · Motor City 5.10.0: la reorganización del autor, Turno Cero de verdad y los documentos · el Claude central
- **Qué:**
  - **Las bases de Turno Cero como juego de carreras** (`docs/turno-cero/`): la biblia, las 200 canciones con su registro (`node motor.mjs canciones`) y el prompt de su sección.
  - **La biblia del motor** (`docs/BIBLIA-MOTOR-CITY.md`), y el documento único ahora también en HTML.
  - **Los derechos:** las patentes posibles y cómo reclamar los derechos de autor.
  - **El mercado:** el futuro y el lanzamiento, con su simulación.
  - **La seguridad:** `SECURITY.md`.
- **Por qué:** el pedido del autor del 15‑dic. Run City pasa a su sección; el Claude central se queda con el motor y Turno Cero.
- **Pruebas:** no se tocó el código del motor (`js/` ni `motor-v6/`), así que las pruebas del motor no cambian. Las herramientas nuevas se corrieron y son reproducibles.
- **Firma:** — el Claude central

## 13-dic-2026 · Motor City 5.10.0: el manejo de carreras · Claude A (el central)
- **Qué:** `motor-v6/src/fisica/manejo-carrera.js`, nuevo. Son los tres perfiles del pedido del autor del 13‑dic (N4, `Run-City/docs/PEDIDO-DEL-AUTOR-13DIC.md` § 4.2):
  - **calle:** el derrape con el freno de mano y el nitro ganado con maniobras;
  - **pista:** la carga, el aire sucio, el modo adelantamiento, las llantas y los pits;
  - **óvalo:** el rebufo en fila, el tándem, el golpe y el rebufo de lado.
  
  Es lógica pura en SI. Devuelve multiplicadores para la dinámica de Run City y para `fisica/arcade.js`.
- **Por qué:** el autor pidió el manejo de los juegos de carreras para algunos vehículos de Run City, y que sirva para Turno Cero. Por eso va en el motor.
- **Probado:** `node motor-v6/tests/manejo-carrera.mjs`, que también corre en la CI de componentes.
- **Lo que sigue:** Run City lo usa en los carros y las motos de sus modos de carrera, en circuitos cerrados con vallas y banderas. Turno Cero lo puede tomar cuando Claude B lo decida.
- **Firma:** — Claude A

## 9-dic-2026 · Turno Cero 6: la demo de la huida · Claude central
- **Qué:** `juegos/turno-cero/juego/src/persecucion.js` y su enlace `juegos/turno-cero/juego/?demo=huida`. El autor pidió que Turno Cero se juegue al estilo de los GTA en 3D, *True Crime* o *Mafia*, con un manejo arcade frenético como el de *Reckless Getaway 2* o *Pako*. Tiene:
  - la cámara de persecución del motor en el vehículo (`entrarCarrera`) y una cámara cerca a pie;
  - de 1 a 5 estrellas, con patrullas que siguen el rastro del carro y lo embisten;
  - perderlas fuera de su vista, o que te agarren si te quedas quieto;
  - el 🔥 nitro, el derrape con humo (nada pintado en el suelo), la sacudida de los golpes y la sirena con el guardián del sonido.
- **Probado en Chromium:** la escena de Turno Cero 6 no se había abierto nunca en un navegador; se abrió por primera vez, con el aviso 18+, Manhattan y la caminata. Después, la huida con las teclas reales, esperando por estado:
  - salen las patrullas y embisten;
  - suben de 2 a 4 estrellas;
  - el nitro llega a 115 km/h;
  - te agarran quieto;
  - 0 errores.
- **Falta (para las otras IA):** el helicóptero, las patrullas que cierran adelante, el arte de los carros y la prueba de que el derrape arranca a más de 32 km/h. Está en el LEEME.
- **Firma:** — Claude central

## 9-dic-2026 · Motor City 5.9.1: el borde de las bajadas fuertes · Claude central
- **Qué:** en `motor-v6/src/fisica/seguridad.js`, desde la vía el tope del muro de pendiente es el del vehículo o la pendiente de la vía más el 15 % (`HOLGURA_VIA`), lo que sea mayor.
- **Por qué:** en la bajada del 42 % de Trece de Noviembre (Run City) la ladera de al lado cae igual que la calle. El borde era una pared de frente, y el patinete, la bici y la moto se caían al arrimarse.
- **Probado:** `node motor-v6/tests/seguridad-suelo.mjs`, con el caso nuevo 7b: el borde de la bajada no es pared; la ladera que cae de lado y la calle plana siguen como antes.
- **Firma:** — Claude central

## 8-dic-2026 · Motor City 5.9.0: la red de seguridad del suelo · Claude central
- **Qué es:** `motor-v6/src/fisica/seguridad.js`, el § 3.1 del pedido del autor del 7‑dic. Trae tres cosas:
  - el tope de pendiente de cada vehículo fuera de la vía;
  - el muro de pendiente, que desliza con `choquePared` (nunca una rampa al vacío, y un suelo sin cargar es pared);
  - `PuntoSeguro`, para volver a la vía si el jugador se atasca o cae.
- **Probado:** `node motor-v6/tests/seguridad-suelo.mjs`. La guía está en `motor-v6/docs/fisica.md` y el reporte en `reportes/2026-12-08-la-red-de-seguridad-del-suelo.md`.
- **Lo que sigue:** Run City lo trae con `traer-motor.mjs` y lo usa en `juego/src/jugador.js`.
- **Firma:** — Claude central

## 7-dic-2026 · Motor City 5.8.0: el choque que desliza (A‑P3) · Claude A
- **Qué es:** `choquePared` en `motor-v6/src/fisica/arcade.js`. Es A‑P3 de PAKO 2: «contra una pared a menos de 60°, se conserva el 70 % de la velocidad a lo largo del borde, sin frenar en seco ni voltear».
- **De refilón** (menos de 60°):
  - se conserva el 70 % o más, sin golpe;
  - el rumbo se alinea con el borde, así que el cuerpo sigue de largo.
- **De frente:**
  - queda lo que avanza a lo largo del borde (v·cos θ);
  - es un golpe a más de 8,5 m/s;
  - empujando, las pérdidas no se acumulan.
- **Medido:** una bici a 11 m/s que roza una pared a 30° seguía a 1,2 m/s al segundo y se caía. Ahora sigue a 11 m/s, sin caerse. La tabla está en `reportes/2026-12-07-el-choque-que-desliza.md`.
- **Probado:** `node motor-v6/tests/fisica.mjs`, con ángulos de 10° a 90°, el umbral del golpe, los casos sin choque y los datos malos.
- **La versión** sube en `VERSION.json` y `js/00-nucleo.js`. La guía está en `motor-v6/docs/fisica.md`.
- **Lo que sigue:** Run City lo trae con `node herramientas/traer-motor.mjs` y lo usa en `juego/src/jugador.js`.
- **Firma:** — Claude A

## 6-dic-2026 · Motor City 5.7.1 (la silueta con los colores de su ciudad) y el historial de la obra al día · Claude A
- **5.7.1:** es el cambio de Claude B al motor en el #74 (`motor-v6/src/render/silueta.js`: `tintas` y `colores`, opcionales, para la otra orilla de Manhattan). Lo integro por esta rama, subo la versión en `VERSION.json` y `js/00-nucleo.js` y dejo su reporte: `reportes/2026-12-06-la-silueta-con-los-colores-de-su-ciudad.md`. Sin esos campos la silueta sale igual, así que Orbe y el valle no cambian. `node motor-v6/tests/silueta.mjs`: 27 pruebas en verde.
- **El historial de la obra para la DNDA, al día con Run City 0.29.0** (el pedido del autor del 6‑dic):
  - `node motor.mjs historial` vuelve a armar el anexo 6 con la 0.29.0, su APK y su huella, y con el #76 en main;
  - `docs/propiedad-intelectual/huellas-2026-12-06-b.txt`: las huellas SHA‑256 de los APK de Run City 0.27.0, 0.28.0 y 0.29.0, sus commits, los de Motor City 5.6.1 y 5.7.0, y la huella de la copia del motor que lleva cada versión. Va enlazado en el README de la carpeta.
- **Probado:** `node motor-v6/tests/silueta.mjs`, y la CI del PR.

## 6-dic-2026 · Motor City 5.7.0: el GPS común (F6.0, «lo común sube al motor») · Claude A
- **Qué es:** `motor-v6/src/mundo/gps.js`, el GPS de Run City (`juego/src/gps-red.js`) subido al motor, para que Run City y Turno Cero usen uno solo. De Turno Cero trae las cuadras (`enCuadras`) y el punto de adelante para la flecha (`puntoAdelante`). Lo nuevo:
  - `RedGPS.desdeArchivo` para el `red-gps.json`;
  - `aPie`, que va contra el sentido único;
  - `sinTipos`, para que un carro no vaya por las peatonales.
- **Da las mismas rutas que hoy, punto por punto.** Es Dijkstra con un montículo que desempata como el de antes, por el orden en que se descubrió cada nodo, y se detiene cuando ya nada puede mejorar la mejor llegada. `cerca()` busca en una rejilla de 64 m, no en todas las vías.
- **Medido contra el de Run City**, con 100 rutas iguales en cada red:

  | Red | Ruta (promedio) | Ruta (la peor) | La lista de destinos |
  |---|---|---|---|
  | El valle (50 440 nodos) | de 268 ms a 8 ms | de 579 ms a 26 ms | de 4,4 s a 15 ms |
  | Manhattan | de 33 ms a 1,8 ms | — | de 1,3 s a 18 ms |
  | Guatapé | iguales | — | — |

  La red tarda algo más en armarse por la rejilla: en el valle, unos 270 ms contra unos 150.
- **La prueba:** `motor-v6/tests/gps.mjs`, en la CI de `motor-v6-sectores`. Trae:
  - los casos de Run City;
  - la comparación con el código de antes en 900 puntos y 450 rutas, con empates exactos, sentido único, islas y bucles;
  - a pie por en medio de la ruta, el atajo peatonal que un carro no toma, el archivo compacto, el punto de adelante, las cuadras y la parada temprana.
- **Once cambios a propósito en el GPS:** nueve hicieron fallar la prueba. Los otros dos dan lo mismo en la práctica: parar también en el empate, y sumar la vuelta en el orden de la ida. Solo cambiarían un empate con un tramo de largo cero, o el último bit de una suma.
- **Lo que sigue:**
  - Run City lo trae por `motor.js` y deja su `gps-red.js`;
  - Turno Cero cambia su `gps.js` por este. Eso le toca a Claude B, y va con aviso en el buzón.
- El reporte: `reportes/2026-12-06-el-gps-comun-sube-al-motor.md`.

## 6-dic-2026 · Turno Cero · Claude B: los puentes a su altura real y la otra orilla como silueta
- **El autor:** «continúa por ahora desarrollando más los videojuegos y los motores […] por ahora tómate licencias creativas y sigue trabajando». Son la **c** y la **d** de la pregunta T‑3 (`Run-City/docs/PREGUNTAS-PENDIENTES.md`), hechas como licencia creativa mientras el autor no diga otra cosa.
- **Los puentes a su altura real** (`juegos/turno-cero/tuberia/puentes.py`, nuevo):
  - **10 puentes** van a su gálibo real más 3 m de estructura: el George Washington a 67,6 m en el centro del río; el de Brooklyn, el de Manhattan, el de Williamsburg y el de Queensboro entre 41,7 y 43,8 m; el Henry Hudson a 46,6 m; el Robert F. Kennedy a 10,3 m, con su tramo levadizo bajado; y los tres del río Harlem;
  - **el tablero** es más alto en el centro y baja a la orilla en una curva que allí no pasa del 5 %; sobre la tierra baja un 4 % más;
  - **sin escalones:** lo elevado que llega a un puente sube con él al 5 % (21 rampas), y donde una calle del suelo lo toca, el tablero baja a su encuentro al 5 %. Debajo quedan siempre 6,5 m libres sobre la calle de abajo;
  - **quién es del puente:** el tramo con su nombre que pasa 20 m o más sobre el agua, a menos de 600 m del centro, y lo elevado pegado a él. Overture nombra el tablero del puente de Manhattan «Canal Street» y «Chrystie Street», y el del Alexander Hamilton «Cross Bronx Expressway»;
  - **los huecos de Overture:** un pedazo sin nivel entre dos pedazos de puente toma el nivel más alto de sus vecinos (`nivel_del_hueco`);
  - **el tramo alzado se corta cada 60 m o menos**, para que la curva se vea: los tramos elevados pasan de 875 a 1 247. Lo que no es de un puente sale igual que antes, bit a bit, y cambian solo 53 de los 1 045 sectores;
  - **las puertas** de los 7 puentes ya no quedan entre 7 y 13 m sino en lo alto (el George Washington, a 65,6 m), salvo la del Robert F. Kennedy (7,1 m);
  - **los tres del río Harlem quedan más bajos:** en los datos, su punta de Manhattan llega a media cuesta del acantilado y no arriba. El Washington queda a unos 35 m, el Alexander Hamilton a 32,6 m y el High Bridge entre 9 y 14 m, cuando en la realidad pasa a 43 m. Es la pregunta T‑3 e.
- **La otra orilla como silueta lejana** (`silueta_lejana` en la tubería):
  - Nueva Jersey, Brooklyn, Queens y el Bronx: el relieve cada 80 m (146 × 280 puntos) y 1 045 bloques, uno por manzana de 160 m, con las 188 torres de 45 m o más una por una. La más alta mide 185,6 m;
  - va en `indice.silueta` (174 KB) y el motor la arma solo, con la niebla. Solo lleva los edificios a menos de 1,3 km de la isla, porque más lejos la niebla ya los borra;
  - junto a la isla queda 0,4 m bajo el relieve más bajo de cada celda, para que no se asome por las calles.
- **El motor** (`motor-v6/src/render/silueta.js`): la silueta acepta `tintas` (el color del relieve según la altura) y `colores` (el muro y el techo de los bloques), con su validación. Sin ellos sale igual que antes, así que Orbe no cambia.
- **Probado:**
  - `python3 -B juegos/turno-cero/tuberia/probar_puentes.py`: un río de prueba de 600 m con un puente, una pasarela, una rampa, una calle por debajo y un malecón. Pasa todo;
  - `node motor-v6/tests/silueta.mjs`: 27 pruebas, con las tintas y los colores nuevos; la silueta de la isla entera es válida para el motor;
  - la isla entera, craqueada dos veces: los mismos bytes, 1 045 sectores válidos con `orbe.py` y el contrato de las dependencias en 0 casos (5 455, 9 como máximo por celda);
  - el peso: 5,48 MB comprimido (antes 5,42).
- **Falta:** probar la escena en el navegador cuando el autor diga «probemos»; los tres puentes del río Harlem a su altura real, si el autor lo pide (T‑3 e).
## 6-dic-2026 · Motor City 5.6.1: la utilería en una malla por tipo · Claude A
- **Por qué:** Run City 0.28.0 pone la utilería en Orbe, y no en el valle, porque el Centro va cerca de su tope de 45 llamadas de dibujo y la utilería sumaba hasta 5. Es la M‑10 de `Run-City/docs/PREGUNTAS-PENDIENTES.md`.
- **Qué cambió** (`motor-v6/src/render/utileria.js`):
  - las partes de cada pieza van en una sola geometría con colores por vértice, y los tres tipos comparten un material. Son tres llamadas de dibujo como mucho, antes cinco;
  - un tipo sin piezas no se dibuja: al soltar los lugares de más arriba, la cuenta baja, y con cero piezas no gasta su llamada, ni en la sombra;
  - los lugares libres se reusan del más bajo al más alto.
- **La prueba:** `motor-v6/tests/utileria.mjs`, con 66 casos (antes 54). Siete cambios a propósito en el dibujo la hicieron fallar, los siete.
- El reporte: `reportes/2026-12-06-la-utileria-en-una-malla-por-tipo.md`.
## 6-dic-2026 · Motor City 5.6.0: la cámara que mira adelante y la utilería que sale volando · Claude A
- **El autor pidió el 6‑dic** seguir desarrollando los motores con licencias creativas. Lo que no ha podido contestar quedó en `Run-City/docs/PREGUNTAS-PENDIENTES.md`.
- **A‑P2 de PAKO 2, la cámara mira adelante** (`motor-v6/src/camara/camara.js`): en «lo justo» mira 0,8 s adelante (unos 6 m a 8 m/s y hasta 13 m), y al ir rápido se abre hasta un 20 %. El jugador queda siempre arriba de los controles de la pantalla. Con «menos movimiento» no se abre.
- **A‑P5 y A‑P15, la utilería que sale volando** (`motor-v6/src/fisica/utileria.js` y `motor-v6/src/render/utileria.js`): conos, cajas y materas que el jugador o un carro lanzan a 2,5 m/s o más. Caen, se acuestan, se encogen y vuelven a su lugar a los 6 s. Quieta no cuesta, y la piscina tiene un tope de 24. Las piezas entran y salen con los sectores (`agregar()` y `quitar()`), y el dibujo reusa los lugares libres y crece sin recompilar.
- **Las pruebas:** `motor-v6/tests/camara.mjs` (57 casos) y `motor-v6/tests/utileria.mjs` (54 casos, nuevo, en la CI de componentes). Pasan las 39 pruebas de componentes de la CI.
- El reporte: `reportes/2026-12-06-la-camara-que-mira-adelante-y-la-utileria-que-vuela.md`.
- **Las huellas de Run City 0.26.0 «Puertas abiertas»** (`docs/propiedad-intelectual/huellas-2026-12-06.txt`), para la DNDA (las obras 9, 10 y 11 del inventario):
  - el commit publicado en `main` de Run-City (`9d8a7dc`, el #123) y el de Motor City que lleva su copia del motor (`277a0da`: no cambió desde la 0.25.0);
  - la de `Run-City/motor/VERSION.json`, con la huella de cada uno de los 58 archivos de `motor-v6/src`;
  - la del APK de la release `v0.26.0-9d8a7dc` (52 145 044 bytes). Coincide con el digest de GitHub y con su `.sha256`. Desde la 0.26.0 sale un solo APK por versión, así que esta huella vale para todas sus descargas.
  - El README de la carpeta la enlaza.

## 6-dic-2026 · Las tres pruebas que esperaban por el reloj y un solo aviso vigente · Claude A
- **Las pruebas de la historieta, los anillos y la medición ya esperan por el tiempo del juego** (`pruebas/historieta.mjs`, `pruebas/anillos.mjs` y `pruebas/medir.mjs`). Son las tres que quedaban, después de ciudad-viva y retos-semaforo del #70. Ninguna aserción cambió:
  - **historieta:** falló en la CI porque `msUltimoCuadro` se medía en el primer cuadro del pase, el que compila los sombreadores (de 600 a 820 ms en la CI, y la prueba pide menos de 16). Ahora espera el pase por estado, con un tope de 14 s de juego, y mide un cuadro ya asentado (0,3 s de juego después). Las demás esperas también son de juego (`TURNO.t`);
  - **anillos:** las esperas de Mandados, EnCicla y el vuelo son de tiempo de juego (`G.t`). La espera de la fase 0 de EnCicla no tenía tope y podía colgar la prueba: ahora tiene 20 s de juego. El despegue y el descenso de la avioneta tienen 6 s de juego. Todo con un tope de reloj de 2 minutos;
  - **medir:** el informe se copiaba al portapapeles y se leía una sola vez, 600 ms después. Ahora se lee cada 100 ms, hasta 30 s, hasta que trae el total.
- **Comprobado aquí con cuadros de 400 ms**, como los de la CI con el 3D por software: la versión vieja de anillos falla y la nueva pasa. Las tres nuevas pasan con cuadros normales (16 s, 9 s y 28 s) y con cuadros lentos (43 s, 25 s y 94 s).
- **Un solo aviso «vigente» en `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`:**
  - tenían cuatro avisos que se contradecían: el plan de Run City del 28‑nov decía que el «Valle 3D» quedaba reemplazado, y justo debajo el «Valle 3D» del 27‑nov seguía diciendo «plan vigente»;
  - ahora el primer bloque dice qué manda: el relevo, el plan y la F7, en el repositorio Run-City;
  - el pedido del autor del 25‑nov sigue mandando sobre las cámaras y el arte;
  - el «Valle 3D» y el relevo del 26‑nov quedan como historia. Del relevo del 26‑nov sigue en pie que la fase F, la lámina de la apertura y el cierre, es solo un plan hasta que el autor diga.
- **El #71 de Claude B (Turno Cero F6.2), revisado y unido** (`cee0422`), antes de este PR. Su entrada va justo debajo.
  - El contrato de las dependencias da 0 casos en las 1045 celdas.
  - En Chromium a 412 × 860, la escena queda lista en 2 s en la Terminal Whitehall y camina 8,1 m por Whitehall Street.
  - Una partida de la tanda 1 (`manhattan-t1`) abre en el Central Park, al sur del Reservorio, con 9 lagos y 7 cierres cargados.
  - Caminando 10 s al norte, el jugador se detiene en la orilla del Reservorio, sin entrar nunca al agua.
  - Ningún error. Las pruebas honestas de la escena siguen esperando a que el autor diga «probemos».

## 6-dic-2026 · Turno Cero, F6.2 · Claude B: Manhattan entero, los lagos y los puentes como puertas
- **El autor:** «Continua desarrollando más el juego, creando puro código, después probamos […] por ahora es tiempo de desarrollar», y después «Continúa». Es la F6.2 del plano (`Run-City/docs/F6-TURNO-CERO.md`, § 5), sin la búsqueda ni la persecución, que son de Eón.
- **La tubería** (`juegos/turno-cero/tuberia/craquear_manhattan.py`):
  - **las tandas 2 a 5:**
    - la 2: el Lower East Side, el East Village y el East River;
    - la 3: Midtown;
    - la 4: el norte hasta el puente George Washington;
    - la 5: Fort Tryon e Inwood, hasta la punta de la isla.

    Cada tanda suma a las anteriores, y la 5 es la isla entera;
  - **37 hitos** con nombre inventado y su dato, revisado para que sea cierto;
  - **55 barrios**, con su nombre en español cuando lo tiene: el Distrito de los Teatros, el Barrio Coreano, El Barrio… Quedan fuera los puntos de Overture que no son barrios (las plazas y Columbus Circle);
  - **el relieve del norte:** `sin_picos` recortaba rocas de verdad en Fort Tryon, Morningside, St. Nicholas e Inwood Hill. Dentro de los parques del norte de la calle 59 el relieve se queda como viene (265 píxeles);
  - **los lagos:**
    - son 11, entre ellos el Reservorio, The Lake y el Harlem Meer;
    - van como lagunas en `sector.agua`, en el formato de Orbe, con el relieve 1 m bajo su nivel;
    - una bahía cuenta como mar solo si toca el océano o un río, porque Bank Rock Bay y Wagner Cove son brazos de The Lake;
  - **lo de la otra orilla no entra** (`de_aqui`): ni los edificios ni los parques de los muelles de Nueva Jersey y de Brooklyn;
  - **las 10 puertas:**
    - tres del viaje rápido: el barco, el helicóptero y el tren;
    - siete puentes, cada uno en su punta en la otra orilla, con `orilla`, `nodo`, `altura_m` y `rumbo_grados` hacia Manhattan;
  - **la Tumba de Grant**, segundo lugar de respeto;
  - **dos arreglos:**
    - el cálculo del rumbo de las puertas pisaba la variable de los argumentos;
    - el punto del Queensboro estaba en Queens Plaza, a 530 m de la orilla, y la puerta no salía;
  - **la frase de los lagos** en el relieve va solo en los sectores que tienen lagos. Así, lo que no cambió sale igual.
- **Los datos** (`juegos/turno-cero/mundo/manhattan/`, con su `LEEME.md` al día):
  - 1 045 sectores, que pesan 21,0 MB sin comprimir y 5,4 MB comprimido; el más grande pesa 56 KB;
  - 998,9 km de calles, el 80 % de los tramos con carros de una sola vía, 3 388 semáforos y 55 707 piezas de edificio (el 99,3 % con la altura medida);
  - el relieve va de −10 a 80,1 m, y lo más alto queda junto al Bennett Park;
  - de los 207 sectores de la tanda 1 cambian 36 (los bordes y las fuentes del Memorial), y los otros 171 salen iguales.
- **La escena** (`juegos/turno-cero/juego/src/`):
  - **`manhattan.js`:**
    - `crearLagunas`: los lagos llegan y se van con su sector, con el material del agua;
    - `cierresDePuentes` y `crearCierres`: la valla de obra de cada puente, una sola malla con los colores en los vértices (una llamada de dibujo), que solo se ve a menos de 700 m;
  - **`escena.js`:**
    - los lagos no se pisan;
    - las vallas chocan y avisan una vez al acercarse;
    - a un puente, el GPS lleva hasta su valla;
    - junto a un lugar de respeto, los carros pasan por la calle de carros (Riverside Drive rodea la Tumba de Grant);
    - el estado para las pruebas trae `lagunas`, `enLaguna`, `cierres` y `cierre`;
  - **`aviso-18.js`:** «El puente de Brooklyn: el paso a Brooklyn está cerrado por obras», y los avisos de respeto dicen el nombre del lugar;
  - **`partida.js`:** el mundo se llama `manhattan`. Las partidas de `manhattan-t1` siguen sirviendo, porque el marco es el mismo en todas las tandas.
- **Cómo se revisó** (el autor pidió el código primero y las pruebas después):
  - `py_compile` de la tubería y `node --check` de los módulos;
  - los módulos cargados en Node, para que el enlace de ES verifique cada `import`;
  - `orbe.py` valida los 1 045 sectores;
  - `--revisar` da 0 casos del contrato, con 9 dependencias como máximo por celda;
  - dos corridas de la isla dieron los mismos bytes;
  - una comprobación rápida en Node con los datos reales:
    - las 7 vallas quedan en su puente, con el frente hacia Manhattan;
    - la valla choca en el tablero, pero no a la lancha que pasa por debajo;
    - el Reservorio aparece a su nivel (36,87 m);
    - una partida de la tanda 1 se lee con el nombre nuevo.
- **Lo que no se probó:** la escena en el navegador. Queda para cuando el autor diga «probemos».
- **Qué falta:**
  - la búsqueda y la persecución (Eón);
  - la altura real del tablero de los puentes;
  - el High Line, los túneles y el metro;
  - las ciclorrutas sueltas (45,7 km, que la regla del valle deja fuera);
  - la otra orilla, que hoy se ve como agua (una silueta lejana);
  - la F6.0 con Claude A.
- Firma: — Claude B

## 5-dic-2026 · Las huellas de Run City 0.25.0 · Claude A
- **`docs/propiedad-intelectual/huellas-2026-12-05.txt`:** las huellas SHA‑256 para la DNDA (las obras 9, 10 y 11 del inventario):
  - el commit de Run City 0.25.0 «El valle entero» en `main` (`baf9930`: el #121, el #120 y los documentos del #122 de Run-City) y el de Motor City 5.5.5 que lleva (`277a0da`, el #68);
  - la de `Run-City/motor/VERSION.json`, que guarda la huella de cada uno de los 58 archivos de `motor-v6/src`;
  - la del APK de la release `v0.25.0-baf9930` (52 030 602 bytes), la que baja el enlace fijo. Coincide con el digest de GitHub y con su `.sha256`.
  - Las releases `v0.25.0-6176349` (la del #121) y `v0.25.0-e0b253f` (la del #120) tienen el mismo juego: después solo cambiaron documentos. Cada APK se compiló aparte y por eso tiene otra huella.
- El README de la carpeta ya la enlazaba desde el #68.
- **El #69 de Claude B** (la F6.1, Manhattan), unido en `e515389` después de la revisión: las dependencias del índice cumplen el contrato del motor, el East River y la bahía son agua, y la escena queda lista en 2 s y se camina con la W real.
- **Run City sigue con el motor de `277a0da`.** El formato 2 que trajo el #69 (`motor-v6/src/mundo/sector-formato.js`) todavía no está en su copia, y no le hace falta: Run City decodifica sus sectores con su propio `comun/sector-formato.js`. Se trae en la F6.0, con `traer-motor` y Run City en verde.
- **La prueba de «ciudad viva» ya no depende de lo rápida que vaya la máquina** (`pruebas/ciudad-viva.mjs`, la parte del navegador):
  - falló dos veces seguidas en la CI de este PR, que solo cambiaba documentos, y antes había fallado a ratos en otras ramas: a veces nadie llamaba y no llegaba la ambulancia, y otras veces sí llamaban, pero el aviso no alcanzaba a llegar;
  - la causa: la prueba esperaba segundos de reloj, pero el juego avanza a lo sumo 0,15 s por cuadro (`juegos/getaway/20-juego.js`). En la CI, con el 3D por software, unos segundos de reloj eran menos de medio segundo de juego. Las escenas de las bancas, que se revisan cada 0,5 s de juego alrededor del jugador, seguían siendo las del primer sitio: 11 personas en vez de 15, y faltaba la que llama. El aviso del testigo llega entre 3 y 6 s de juego después del atropello, y la prueba solo esperaba 10 s de reloj;
  - ahora espera por el tiempo del juego, con un tope de reloj: 1 s de juego después de cada movida, hasta 9 s de juego para el testigo y hasta 20 s de juego para la ambulancia. El atropello se hace junto a alguien de las escenas, como decía el comentario, porque los de las rutinas caminan. Ninguna aserción cambió;
  - aquí, con el hilo del navegador ocupado como en la CI (de dos maneras: 900 ms de cada 1000 y cada cuadro de 400 ms), la versión vieja armaba otro escenario con 11 personas en las bancas. La nueva da siempre el mismo: 15 personas, «ayuda, ayuda, mira, llama», el testigo avisa y la ambulancia llega, atiende y se va. Sin carga pasó 3 de 3, en unos 22 s.
- **Y la de los retos del semáforo** (G5‑06, `pruebas/retos-semaforo.mjs`), que cayó después en la misma CI, por la misma causa:
  - el gesto pide 0,6 s de juego, y la prueba lo sostenía 1,1 s de reloj. Así había fallado antes en otras ramas: no se ofrecía el reto;
  - la cuenta 3‑2‑1 y la salida del rival no cabían en 15 s de reloj, y el rival iba en 6 m;
  - ahora todas sus esperas son de tiempo de juego (`G.t`), con un tope de reloj. Los diálogos no pausan el juego. Ninguna aserción cambió;
  - con cada cuadro de 400 o de 600 ms, la versión vieja falla (no alcanza a contar el truco) y la nueva pasa. Sin carga, 3 de 3 en unos 16 s.
- Firma: — Claude A

## 5-dic-2026 · Turno Cero, F6.1 · Claude B: la primera escena jugable de Manhattan (escrita, sin probar)
- **Qué es:** se camina, se corre y se maneja por la tanda 1, sobre motor-v6.
  - Está en `juegos/turno-cero/juego/`, con su `LEEME.md`.
  - Lleva la cámara única, el norte real (el Hudson al occidente), el agua de la bahía y los ríos, y los árboles de los parques.
  - Hay carros estacionados junto al andén para subirse y bajarse.
  - El GPS va por cuadras, con una flecha y nada pintado en el suelo.
  - El Memorial del 11 de Septiembre es una zona de respeto: se entra a pie.
  - El aviso 18+ deja el lenguaje fuerte o suave y no guarda datos personales.
- **El motor, una pieza que sube (F6.0, «lo común sube al motor»):**
  - `motor-v6/src/mundo/sector-formato.js`: `decodificar` y `normalizarIndice`, de Run City.
  - El trabajador de los sectores decodifica el formato 2 antes de validar, con su propia copia porque no importa código. El formato 1 pasa igual.
- **Cómo se revisó (el autor pidió código primero y las pruebas después):**
  - `node --check` y ESLint, sin nombres sin definir ni sin usar;
  - los módulos cargados en Node, para que el enlace de ES verifique cada `import`, el motor incluido;
  - las ids de la página contra las de los scripts;
  - el revisor de comentarios que se tragan código;
  - los 271 sectores, que dan lo mismo con las dos copias de `decodificar` y pasan la validación del trabajador;
  - una pasada de los datos reales por las calles, los árboles, los barrios, el estacionamiento y el GPS: la salida queda sobre Whitehall Street, y la ruta al Ayuntamiento mide 1,6 km, «a 20 cuadras», en 4 ms.
- **La revisión de Claude A: la escena se quedaba en «Cargando Manhattan…».** Las dependencias del índice no cumplían el contrato del motor (`_planificar` en `mundo/sectores-3d.js`): el motor arma los tramos que tocan una celda visible y exige sus dos extremos, pero solo garantiza cargados la celda y sus dependencias.
  - El caso de la salida fue Pearl Street, en `V7_10`, con un extremo en `V7_11`.
  - **El arreglo, en `tuberia/craquear_manhattan.py`:**
    - la regla de Claude A: las dependencias de cada celda incluyen a los dueños de los extremos de todo tramo cuya caja con medio ancho toque la celda;
    - la tubería falla si queda algún caso. La revisión es más estricta que la del comentario: cuenta también los tramos de sectores que carga otra celda visible. Con el índice de antes daba 350 casos en 162 celdas; el revisor del comentario veía 122 en 81;
    - `--revisar` repasa el contrato sin volver a craquear.
  - **El recraqueo:** 30 s. Salen 1009 dependencias, 8 como máximo por celda, y 0 casos. Los 271 sectores y la red del GPS quedan iguales byte a byte; cambian el índice y el resumen.
  - La prueba en el navegador queda para la ronda de pruebas que pidió el autor. Claude A ya la corrió con el mismo índice: la escena queda lista en 2 s y se camina por Whitehall con la W real.
- **El agua de la tanda 1 salía como tierra** (lo hallé al preparar la F6.2).
  - La tubería tomaba como tierra el polígono del condado de Nueva York, que llega hasta la orilla de Brooklyn y de Queens, porque el East River es de Manhattan. Con eso, el East River, la bahía y una franja del Hudson quedaban como tierra plana, de 0,6 a 5,5 m.
  - **El arreglo:** la tierra es ahora el condado menos el mar de Overture, que es la costa de OpenStreetMap. Lo de la otra orilla y lo de las otras islas del condado no entra: ni edificios, ni calles a ras de suelo, ni parques. Los puentes llegan hasta la otra orilla. Los muelles cuentan si están pegados a la isla.
  - El fondo del agua queda entre −10 y −2,5 m. El mosaico del relieve trae en la bahía píxeles sin datos de hasta −974 m.
  - **Resultado:**
    - quedan 207 sectores, porque las 64 celdas que eran solo agua las cubre el plano del agua;
    - la red es la misma (2688 nodos y 3624 tramos) y las dependencias también (1009);
    - hay un edificio y 8 pedazos de parque menos;
    - pesa 1,27 MB comprimido;
    - `orbe.py` valida los 207 sectores y el contrato se cumple.
- **Lo que falta:**
  - las pruebas honestas en el navegador (Claude B, lo siguiente);
  - el tránsito de un solo sentido y la persecución (Eón);
  - el arte y la interfaz 18+ (Gemini);
  - la historia (F6.3) y la APK (F6.0).
- Firma: — Claude B

## 5-dic-2026 · Turno Cero, F6.1 · Claude B: Manhattan, la tanda 1 craqueada
- **Qué es:** el mundo de Turno Cero empieza con el Bajo Manhattan, Chelsea y Gansevoort. Son 271 sectores de 250 m del formato 2 de Run City, según el plano de la F6 (`Run-City/docs/F6-TURNO-CERO.md`, § 4.2).
- **Dónde vive:** en `juegos/turno-cero/`, con la tubería en `tuberia/` y los datos y su `LEEME.md` en `mundo/manhattan/`.
  - El motor no cambia.
  - La carpeta no tiene `juego.json`, así que `construir.mjs` todavía no la arma. El juego llega con la F6.0 de Claude A.
- **La tubería** (`craquear_manhattan.py`):
  - Toma Overture 2026‑11‑18.0 y el relieve del 3DEP.
  - Reutiliza del craqueo del valle de Run City la red, la soberanía de las calles y el relieve de cada sector.
  - Le suma lo de Manhattan:
    - las calles de una vía (`sentido`);
    - los niveles y los puentes, con sus rampas;
    - los edificios por partes (`elevacion_m`);
    - los 12 hitos con nombre inventado y su dato, y el Memorial del 11 de Septiembre con `respeto`;
    - los parques y los barrios;
    - el relieve sin las estructuras que el 3DEP no limpió.
- **Lo que trae:**
  - 221,6 km de calles: el 87 % de los tramos con carros son de una sola vía, y hay 711 semáforos;
  - 8,7 km de ciclorrutas;
  - 14 829 piezas de edificio, con el 99 % de las alturas medidas;
  - 241 parques y 27 barrios.
- **El peso exacto:** 5,27 MB sin comprimir y 1,32 MB comprimido. El sector más grande pesa 54 KB.
- **Qué se probó:**
  - `Run-City/mundo/tuberia/orbe.py` valida los 271 sectores;
  - dos corridas dan los mismos bytes;
  - en el cargador de Run City, con un servidor de prueba que lo hace pasar por Guatapé, carga sin errores y el repartidor queda de pie en Whitehall.
- **Lo que se arregló en el camino:**
  - el 3DEP traía un píxel de 76 m y manchas de 44 y 33 m que no eran suelo (se quitan con una mediana de unos 120 m);
  - un edificio de 374 m con un piso: si los datos se contradicen, mandan los pisos;
  - los retranqueos de las partes: cada parte se rellena hasta donde empieza la de encima;
  - el Mercado de la Galletera, que no tiene nombre en OpenStreetMap, se ubica por su dirección.
- **Lo que falta:**
  - el High Line, que necesita escaleras;
  - los túneles, el metro y los puentes peatonales;
  - los puentes del East River con la altura real del tablero (tanda 2);
  - revisar el radio del relieve antes de las tandas del norte.
- Firma: — Claude B

## 5-dic-2026 · Motor City 5.5.5 · Claude A: el carro ya no queda trabado en la línea de parada
- **El fallo:** el recorrido largo de Orbe II, en Run City, empezó a fallar a ratos. El piloto quedaba quieto detrás de un carro hasta agotar el tiempo.
- **La causa:** desde el #65, `pasoProtegidoJugador` revisaba el carro quieto en su línea de parada. Si el jugador lo empujaba por detrás, el carro le cedía el paso para siempre, y el jugador tampoco podía pasar.
- **El arreglo** (`motor-v6/src/fisica/choques-trafico.js`):
  - un solo barrido desde donde va el carro hasta que sale del cruce;
  - solo cuenta lo que lo acercaría al jugador;
  - un jugador en su camino lo sigue deteniendo.
- **La prueba:** la regresión nueva de `motor-v6/tests/choques-trafico.mjs`. Sin el arreglo falla, y con él pasan también las del #65, `trafico-orbe` y `trafico-navegador`.
- El reporte: `reportes/2026-12-05-el-carro-ya-no-queda-trabado-en-la-linea-de-parada.md`.
- Firma: — Claude A

## 5-dic-2026 · Motor City 5.5.4 · Claude A: el #65 y el #66 de Eón, juntos
- Unidos en una sola versión, porque los dos subían a la 5.5.3:
  - el #65: ceder el cruce al jugador;
  - el #66: los carriles curvos (`motor-v6/src/fisica/trayectoria-vial.js`).
- Sus pruebas (`choques-trafico`, `trafico-curvo` y `trayectoria-vial`) corren en la CI de este PR.
- Firma: — Claude A

## 3-dic-2026 · Motor City 5.5.3 · Ceder el cruce al jugador

- El tráfico comprueba el recorrido de entrada y salida antes de reservar un cruce. Un jugador presente en el trayecto hace esperar al carro antes de la transición.
- La comprobación usa la forma del vehículo y la altura de la vía, preserva el filtro de prioridad del llamador y mantiene el barrido habitual mientras el vehículo se mueve.
- `motor-v6/tests/choques-trafico.mjs` verifica la espera, la reanudación y el paso si el jugador está en otro nivel. Pasan también las pruebas de tráfico y reserva de red.
- La reserva se vuelve a comprobar antes de entrar en la transición; si el jugador acaba de entrar, el carro espera y retoma al despejarse. Una regresión cubre esa secuencia.
- Falta comprobar el recorrido en un navegador con controles reales y medir el rendimiento en el juego. — Eón
## 4-dic-2026 · 5.5.3 · Seguimiento vial curvo — Eón
- `muestraVial` acepta una trayectoria poligonal precalculada, conserva el comportamiento de las rectas y calcula sentidos, altura y transición hacia los cruces. La creación de carriles curvos no se activa automáticamente.
- Se probaron 1.800 pasos de una ruta curva con salida y reserva de cruce, ambos sentidos, continuidad y compatibilidad con rectas; además se muestrearon 53 polilíneas del Alto y 13 del aeropuerto. Eso no valida la huella completa del vehículo, su posición dentro de la calzada ni los obstáculos.
- Pendiente: validar ancho, curvas, intersecciones y barridos sobre la red real antes de traerlo al juego; quedan pruebas de CI y prueba jugable con controles reales. — Eón

## 4-dic-2026 · 5.5.3 · Geometría para trayectorias viales curvas — Eón
- Se agregó un módulo de geometría en `motor-v6/src/fisica/trayectoria-vial.js`, con distancia acumulada, muestreo lateral continuo y rumbo en ambos sentidos. No cambia todavía la simulación ni las carreteras usadas en el juego.
- Pruebas deterministas para continuidad, extremos, sentidos y datos inválidos; se incluyeron en CI. Con datos del Alto y Rionegro se ensayaron 66 polilíneas, sin asumir que sean seguras para los vehículos.
- Falta validar ancho, curvatura, huellas, pendientes y colisiones; integrar con la física y el juego; y probar con controles reales y rendimiento antes de habilitar tránsito en esas zonas. — Eón

## 2-dic-2026 · El Craqueador, fase 3: la lámina (herramienta de Motor City 6; el motor sigue en 5.5.2) · el Claude central
- **Lo que faltaba** (`docs/CRAQUEADOR.md` § 4, punto 1): los diagramas de análisis, como las láminas de los arquitectos y las de archiMap.
- **Qué se hizo:** `lamina.svg` y `lamina.png` (2 400 × 1 870 px), con los seis planos del mismo lugar a la misma escala:
  - la figura‑fondo;
  - las vías por su jerarquía (autopistas, principales, secundarias, locales, peatonales y ciclorrutas, y rieles);
  - las alturas, por rangos de pisos y con la cuenta de cada rango;
  - el verde y el agua (parques, bosque, cultivos, agua y árboles);
  - el relieve, sombreado del verde gris de lo bajo al ocre de lo alto, con las curvas (cada quinta, más gruesa);
  - el conjunto.

  Trae además el título, los números del lugar (los edificios y la ocupación del suelo, la altura media y la más alta, los kilómetros de vías y de caminos, el verde y las cotas), la escala, el norte y la atribución.
  - **El SVG y el PNG salen del mismo dibujo** (una clase `Lienzo` con las dos salidas), así que no se puede dibujar distinto en uno y en otro;
  - los edificios se simplifican a menos de un px y no se dibuja lo que mide menos de medio px, para que la lámina de un lugar grande no pese de más;
  - va en las salidas por defecto (`--salidas …,lamina,…`) y en la página: una casilla, y la lámina se muestra primero entre los resultados.
- **Qué se probó:** la Plaza Botero, con un radio de 500 m, desde la caché: la lámina sale en 4 s (SVG de 1,4 MB y PNG de 0,8 MB) y la revisé en la imagen. Se corrigieron el norte, que se montaba sobre el texto de la escala, y las curvas, que no salían cuando se pedía solo la lámina.
- **Falta:** los usos del suelo por categoría (los lugares de Overture) y el sol con la sombra a una hora.

## 2-dic-2026 · El Craqueador (herramienta de Motor City 6; el motor sigue en 5.5.2) · el Claude central
- **El pedido del autor (1‑dic):** «Mira el vídeo, saca capturas e investiga, porque debemos implementar un sistema así que modele rápidamente la ciudad con alta fidelidad de craqueo». El video muestra archiMap (MassLabs): se busca el lugar, se marca un círculo o un rectángulo, se cargan los datos y se exporta a 2D y 3D. Las capturas (31, una por segundo) y lo investigado están en `docs/CRAQUEADOR.md` § 1.
- **Qué se hizo:**
  - `geo/craqueador.py`: cualquier lugar del planeta (centro y radio, rectángulo o búsqueda en Nominatim), con Overture y el relieve de AWS;
  - las salidas: PNG (mapa, figura‑fondo y píxel art), SVG por capas, DXF 2D (los edificios con su altura como espesor), DXF 3D (3DFACE), GLB, OBJ + MTL y STL en mm a escala;
  - las reglas del craqueo de Motor City: la soberanía vial, las vías a ras con el relieve igualado bajo ellas, la base de cada edificio en el suelo, los anchos por clase y las alturas medidas, por pisos o por clase;
  - `herramientas/craqueador/visor.html`: el visor three.js, que lee el GLB sin cargadores externos;
  - `herramientas/craqueador-video.mjs`: las vistas y el video de la órbita;
  - `node motor.mjs craquear [--video]`;
  - **la página** (`herramientas/craqueador/`, `node motor.mjs craqueador`): un servidor pequeño, sin dependencias, con el mapa de OpenStreetMap. Busca en Nominatim desde el servidor; en el mapa se marca el círculo o el rectángulo, se eligen el relieve, el estilo y las salidas, y se craquea viendo la bitácora. Al final muestra los resultados, sus descargas y el visor 3D. Se probó con toques reales en Chromium: buscar el Parque de Bolívar, marcar el área, craquear y ver el resultado.
- **Dos arreglos al probar:**
  - la cobertura del suelo de Overture viene generalizada por zoom (un «bosque» de media Suramérica pintaba el Centro de verde y sembraba 8 800 árboles falsos): solo va la de `max_zoom >= 13`;
  - el SRTM, en una ciudad plana como Yakarta, daba lomas de 20 m: el relieve se desenfoca 15 m.
- **Qué se probó:**
  - la Plaza Botero de Medellín (1 km, 50 s; 13 s desde la caché) y el Monas de Yakarta (el área del video, 2,2 km, 53 s);
  - los formatos se revisaron: la cabecera y los nodos del GLB, el número de triángulos del STL, el EOF del DXF y el SVG bien formado;
  - las vistas y el video de 150 cuadros (65 s).
- **Qué sigue** (`docs/CRAQUEADOR.md` § 4): la página con el mapa y la lámina de diagramas, más fidelidad (techos, partes de edificios, pilas, hitos y catastro) y la salida a los juegos.

## 29-nov-2026 · Motor City 6: los carros ya no encierran al jugador (Claude A)
Lo encontró la CI del candidato único de la F2 (Run-City #42 y #45, «el piloto no llegó» en Brisamar): el piloto de Orbe II se quedaba quieto junto a una calle, y la bici de la escena de Orbe, en «Avanza solo», a veces no arrancaba en el Kilómetro Cero.
- **La causa** (`fisica/choques-trafico.js`): cada carro era un disco de 2,19 m de radio, el que lo cubre aunque gire, para un carro de 1,8 m de ancho. Con el jugador a menos de 2,64 m del centro de un carro parado, ninguno de los dos se podía mover: el jugador no podía ni alejarse, porque el barrido empezaba tocando, y el carro le cedía el paso para siempre.
- **El arreglo:**
  - cada carro es una **cápsula de su ancho real**: el segmento de su eje largo, engordado en medio ancho. Sin rumbo, el disco de antes;
  - con cápsulas, el barrido va en tramos de un cuarto del radio menor, con el margen del medio tramo. Dos discos siguen con el barrido exacto;
  - **dos cuerpos que ya se tocan pueden separarse o deslizarse, pero no acercarse más.** Sin movimiento, tocarse es chocar: así se sigue revisando dónde nace un carro.
- **Probado** en `choques-trafico.mjs`:
  - el jugador a 2 m del centro de un carro parado (0,65 m de hueco) sigue derecho, se aleja y no se mete en el carro, ni lo atraviesa de frente;
  - pegado al carro, se separa y se desliza, pero no se hunde;
  - en la red, un carro pasa junto al jugador que espera a 2 m de su carril, y para si el jugador está en su carril;
  - las 28 pruebas de Node del motor siguen pasando.

## 29-nov-2026 · Motor City 6: la silueta lejana — la isla entera vista de lejos (O2‑A3 de Orbe II) (Claude A)
Lo pide Orbe II (Eón, O2‑A3): ver la cordillera, la costa y Brisamar más allá de los sectores cargados, sin simular el pueblo lejano y dentro del presupuesto de 45 llamadas de dibujo.
- **`render/silueta.js` (nuevo):**
  - el terreno de toda la isla en baja resolución, en **una malla y una llamada de dibujo**, con tintas de playa, pasto, monte y roca;
  - va 0,6 m por debajo del relieve de los sectores, que la tapan donde ya cargaron, y se funde con la niebla;
  - los pueblos lejanos son volúmenes sencillos (`bloques`), con muros de cal y techo de teja;
  - no da sombra.
- **`MundoSectores`** la arma sola si el índice trae el campo opcional `silueta`: `{ x0, z0, paso, nx, nz, alturas_m, bloques? }`. La dice en su estado y la suelta al cerrar. Una silueta mala no se dibuja, y el estado dice por qué. Sin silueta en el índice, todo sigue como antes.
- **El presupuesto:** Orbe II entera, cada 40 m, son unos 31 000 triángulos en una llamada.
- **Probado:**
  - `silueta.mjs` (20, nueva): los datos malos, la malla bajo el relieve, mirando hacia arriba y con los bloques hacia afuera, el presupuesto y `MundoSectores` con y sin silueta;
  - siguen pasando `mundo-sectores-navegador.mjs` (con el archivo nuevo en su lista), `vida-urbana-navegador.mjs` y las pruebas de Node.

## 29-nov-2026 · Motor City 6: carros de verdad apoyados en la vía que se ve (A‑R8), y ningún edificio de los datos flota (A‑P11) (Claude A)
Lo pidió la dirección visual de Run City (V3, V6 y B‑R5: «nada de juguete», «nada que se cruce»). Los carros de la vida urbana eran tres cajas y andaban por la rasante recta: en las lomas, el relieve (y la vía pegada a él) los tapaba hasta medio metro.
- **El carro** (`render/trafico.js`):
  - una sola malla de unos 580 triángulos: carrocería con capó, baúl y **pasos de rueda**, cabina de vidrio con techo pintado, farolas, stops y cuatro ruedas con su rin;
  - **colores de calle**: blancos, platas, grises y negros sobre todo, algo de rojo y de azul oscuro, y el amarillo de los taxis;
  - **una sola llamada de dibujo** para todos los carros (antes eran tres), y dan sombra;
  - `luces(0…1)` enciende farolas y stops, ya listo para la noche (A‑R1).
- **Apoyado en la vía que se ve (A‑R8):**
  - `VidaUrbana.dibujar({ suelo })` y `CapaTrafico.actualizar(…, { suelo })` reciben la altura de la vía en cada punto. En Orbe es la de `mundo/superficie.js`, la misma que pisa el jugador;
  - cada carro lee el suelo bajo sus ruedas de adelante y de atrás y en el centro. Sube a la altura media, **se inclina con la pendiente** y ninguna cresta le atraviesa el bajo;
  - las lecturas que no sirven (sin relieve cargado, fuera de la vía o un puente encima) se quedan con la rasante;
  - sin `suelo`, todo sigue como antes, y la simulación no cambia.
- **Ningún edificio de los datos flota (A‑P11, que señaló el Claude B en su relevo)** (`mundo/sectores-3d.js`, `pieEdificio`):
  - lo genérico ya traía la base enterrada. Los edificios diseñados empezaban el muro en su `base_m`, y en la ladera de abajo podía quedar un hueco;
  - ahora, si la base queda entre 0 y 1,5 m por encima del terreno más bajo de su huella (esquinas y tres puntos por lado), el zócalo baja hasta ese terreno, 0,3 m enterrado;
  - una base a más de 1,5 m es a propósito, como las piezas escalonadas de la sede de EMSAY, y se respeta;
  - en Orbe eran 5 edificios, con huecos de 6 a 12 cm.
- **Una prueba del motor viejo que fallaba a veces** (`pruebas/anillos.mjs`, el vuelo de G5‑02):
  - la avioneta despegaba donde terminó la prueba de EnCicla, que cambia en cada corrida. A veces quedaba de cara a un edificio, chocaba y volvía hacia atrás (−5,1 m/s);
  - ahora despega al comienzo de la vía recta más larga, como el ⏫ de `modos.mjs`;
  - además mide por estado: mantiene 🔼 hasta que pasa de 1,2 m, y con 🔽 espera a que pierda altura desde lo más alto que llegó. Antes miraba tras 1,1 s y 0,5 s fijos;
  - pasa 7 de 7, con las mismas exigencias: al menos 22 m/s, más de 1 m de altura y que baje.
- **Integra el #53 del Claude B:**
  - A‑P9 ya estaba en `main` con el #52, con el mismo código. Queda su comentario y suma sus 4 pruebas en `fisica.mjs`;
  - trae `docs/motor-v6/A-P8-espejo-del-mapa.md`, el plan del mapa en espejo, que es lo siguiente del motor.
- **Probado:**
  - `aspecto.mjs` (46, antes 32), con el edificio en la ladera y la pieza puesta encima: la malla y sus seis partes, una sola llamada, la rasante sin suelo, las cuatro ruedas sobre una loma del 10 %, el bajo por encima de punta a punta, la cresta, las lecturas raras y `mundo/superficie.js` de verdad. Sin `suelo`, sobre esa loma las ruedas quedaban 0,56 m bajo el relieve; con él, encima;
  - `trafico-orbe.mjs` y `trafico-navegador.mjs` cuentan ahora un lote: así cambió el carro, no se relajó nada;
  - pasan `vida-urbana-orbe.mjs` y `vida-urbana-navegador.mjs`.

## 29-nov-2026 · Motor City 6: el aspecto de una ciudad de verdad — arquitectura, asfalto, luz y nada que se cruce (Claude A)
El autor pidió «gráficos más realistas y mejor detallados, no de Roblox», «edificios con base, sin ventanas desde el principio del edificio», una «arquitectura verosímil», que «nada se cruce» y «flexibilidad» en todo.
- **La arquitectura** (`render/fachadas.js`, `mundo/sectores-3d.js`, `mundo/generico.js`):
  - **zócalo**: de la base enterrada hasta el suelo más alto de la huella; en la ladera de abajo queda a la vista, como en las lomas de Medellín;
  - **planta baja de 4 m**: locales con cortina metálica, puertas, vitrinas o portones, según el estilo, y su dintel;
  - **pisos de 3 m**: ventanas con marco y alféizar, **centradas en cada pared** (ninguna se corta en una esquina). En el ladrillo, la losa a la vista; balcones en algunos;
  - **remate**: cornisa y antepecho;
  - **estilos**: ladrillo a la vista, revoque, vidrio, casa y bodega;
  - **techos**: teja a dos aguas con alero en las casas, y terraza con antepecho y tanque o cuarto de escalera en los bloques;
  - **flexibilidad**: las fachadas se adaptan a cualquier alto y largo, y las medidas de lo genérico cuadran con la rejilla, así que ningún piso queda cortado. Cada estilo de manzana trae sus pesos de fachada y su parte de casas; el juego puede traer los suyos.
- **El suelo y las vías** (`render/vias.js`):
  - el suelo es natural, con manchas: ya no sale del color de «escenario» del corredor 2D, que se veía rosado o verde neón. Si la paleta trae `suelo`, manda ese;
  - el asfalto tiene su grano, el bordillo, las líneas blancas de borde, la amarilla discontinua y **las cebras** antes de los cruces con semáforo o paso de cebra. Las líneas se apagan en los cruces;
  - la ciclorruta es de asfalto rojizo con sus líneas blancas;
  - cada tramo termina con un **remate redondo**, que tapa las cuñas de los cruces.
- **Nada se cruza**: la cinta de cada vía se pega al relieve cada 4 m y nunca queda debajo, y `superficie.js` hace lo mismo. Lo que se ve es lo que se pisa.
- **La luz** (`render/iluminacion.js`, nuevo):
  - el sol con **sombras suaves** que siguen al jugador, movidas de a un texel para que no titilen;
  - el rebote del cielo y del suelo, el tono fílmico ACES, la niebla y el cielo con degradado;
  - la calidad se ajusta al celular: sombras de 2048, 1024 o ninguna;
  - todo sale de `PERFIL_LUZ` y se cambia por partes.
- **Los árboles**: verdes naturales, copa redondeada con volumen y pino de dos pisos, y dan sombra. El follaje del barrio queda de acento, como el guayacán.
- **Un granulado arreglado**: los datos de cada edificio y de cada tramo van sin interpolar (`flat`). Interpolados llegaban con un error mínimo que el azar de las bahías convertía en ruido.
- **Pedidos de Claude B**:
  - A‑P9: `pasoArcade` acota en lugar de lanzar un error;
  - A‑P1: `Camara.perspectiva('maqueta' | 'justa' | 'rumbo')` y `PERSPECTIVAS`;
  - A‑P6: `Controles.paso({ auto })`, el avance automático, y RB, LB, X e Y en `leerMando`.
- **Probado**:
  - `aspecto.mjs`, nueva, con 32 pruebas: medidas de la fachada, estilos, techos, antepechos, la vía sobre una loma sin que el relieve la atraviese y la física igual, la luz con su texel fijo y sus calidades, el paso que acota y las perspectivas;
  - se ajustaron `mundo-sectores` (la cuenta de triángulos nueva) y `mundo-generico` (la paleta en los muros de revoque; el ladrillo va con su barro);
  - pasan las 26 pruebas del motor, los bancos de navegador (39), el tráfico y la vida urbana.
- **Una prueba que fallaba los domingos** (`pruebas/ciudad-viva.mjs`, del motor viejo):
  - el motor usa el calendario real (`js/20-tiempo.js`), y los domingos y festivos cambian los servicios. Por eso el 29‑nov la ambulancia del testigo no salía: 41 bien y 4 mal, también en `main` sin ningún cambio;
  - ahora la prueba fija un miércoles hábil a las 11 a. m. de Medellín con `page.clock.setFixedTime`. Da 45 bien y 0 mal cualquier día, sin saltarse ninguna comprobación;
  - si otra prueba del navegador depende del día, que fije la fecha igual.
- **La medición que fallaba en los runners lentos** (`?medir` de Turno Cero y `pruebas/medir.mjs`):
  - contaba por tiempo fijo. A 4 cuadros por segundo juntaba 96 cuadros en total y el bot recorría 5 m, así que la QA del #52 falló dos veces sin relación con su código;
  - ahora cada cámara dura sus segundos **y además al menos 60 cuadros**: espera por estado. Para no quedarse midiendo, se corta a las 3 × SEG pase lo que pase;
  - `70-retro.js` le pasa a cada tramo su hora de inicio;
  - con la CPU 20 veces más lenta, la prueba tarda 51 s, junta 60 cuadros por cámara y pasa. Pasan también `capsulas.mjs` (📏 en las carreras retro) y `pista-retro.mjs`;
  - en un celular normal no cambia nada: a 30 fps, los 20 s de cada cámara ya dan 600 cuadros.

## 29-nov-2026 · Motor City 6: `pasoArcade` ya no se cae por encima del máximo, y el plan del espejo (Claude B, ayudando al Claude A)
- **`fisica/arcade.js` (A‑P9 de Run City):** si la velocidad pasa del máximo (al soltar «correr», al bajar de una loma o al cambiar a un vehículo más lento), ya no lanza `RangeError`; baja suave hacia la meta con la misma rampa. Antes el bucle se tragaba el cuadro y el jugador quedaba congelado; el juego lo rodeaba con `vTope`.
- **`docs/motor-v6/A-P8-espejo-del-mapa.md`:** por qué el mapa del motor sale en espejo (`x` al oriente y `z` al norte en una escena de mano derecha) y el camino corto para arreglarlo: un solo grupo reflejado en la raíz, la cámara y las luces convertidas en el adaptador, y una prueba de orientación.
- **Probado:**
  - `fisica.mjs`, con 4 casos nuevos: baja suave de 14 a 11 m/s en medio segundo, frenando baja más rápido y la velocidad negativa sigue siendo un error;
  - `sensacion.mjs` (1325 medidas), `verificar.mjs`, `bucle.mjs`, `sectores.mjs`, `relevo-sectores.mjs`, `camara.mjs` (48) y `entrada.mjs` (64).

## 28-nov-2026 · Motor City 6: el esquema «avanza», el control de un segundo (Claude A)
- **`entrada/esquemas.js`**: un tercer esquema, `avanza`, además de `directo` y `manubrio`. El autor pidió seguir el arcade de persecución que mandó en video (Run-City, `docs/referencias/pako-2.md`, sala limpia). Claude B ya lo había hecho en su escena; ahora es del motor, para todas las escenas y para EnCicla y El Metro:
  - se avanza solo;
  - una mitad de la pantalla gira (o A y D);
  - las dos a la vez frenan, y también abajo (S o la flecha).
- **`entrada/tactil.js`**: un modo `lados`, sin palanca ni gestos con el dedo. Cada dedo cuenta por la mitad donde se apoyó, aunque se deslice. El ratón sigue girando la cámara.
- **`entrada/controles.js`**: pasa sola la pantalla a `lados` cuando el esquema del momento (a pie o en vehículo) es `avanza`. El gatillo de freno del mando vale en `manubrio` y en `avanza`.
- **Probado:**
  - `entrada.mjs` (64, antes 50): el esquema, la física (llega a su máximo sola, la mitad derecha lleva a la derecha de la pantalla y las dos mitades la detienen) y `Tactil` en `lados` con toques;
  - el banco en Chromium (39): elegir «avanza» en los ajustes; con toques reales, la bici avanza sola, gira con un dedo y para con dos; la palanca no se dibuja;
  - siguen pasando `sensacion`, `camara` y `verificar`.

## 28-nov-2026 · Motor City 6: el cargador reintenta sin recargar (Claude A)
- **`CargadorSectores.reintentar()`** (`mundo/sectores.js`) vuelve a pedir, sin recargar la página, lo que falló ya con sus reintentos (sin red o con el servidor caído). Primero va lo que hace falta para lo visible.
  - Devuelve `false` si el trabajador se cayó o el cargador está cerrado; entonces el juego recarga.
  - Lo pidió la revisión de los fallos de carga de Orbe (Run-City #19 y #20): el botón «Reintentar» recargaba y perdía lo no guardado. Ahora la escena reintenta en el sitio, y lo hace sola cuando vuelve la red.
- **Probado:** `sectores.mjs` con un caso nuevo (tres sectores que fallan, nada se repite sin reintentar, primero lo visible, y no se puede con el trabajador caído ni con el cargador cerrado), `verificar`, `mundo-sectores` y `relevo-sectores`.

## 28-nov-2026 · Pulso musical original para Motor City 6
- Se añade una base procedural opcional que responde a la velocidad y al tiempo restante, con activación voluntaria, pausa y guardián.
- Las pruebas unitarias y Web Audio en Chromium pasan. Falta integrarla al juego, escucharla y ajustar la mezcla en dispositivo; no se afirma similitud con el video de referencia.

## 28-nov-2026 · Motor City 6: lo genérico, las fachadas, el regulador de calidad y dos arreglos de robustez (Claude A)
- **Lo genérico** (`mundo/generico.js`, plan de Run City § 13.3: «con una semilla y no se guarda»):
  - edificios que dan al frente de cada calle (con segunda fila en el centro y los barrios) y árboles en los andenes, con estilos de manzana: centro, barrio, puerto, costa, loma, campo, parque y ninguno;
  - las reglas del craqueo se cumplen por construcción: nada sobre vías, ciclorrutas, agua, hitos ni otro edificio; entero en su sector; anclado a la ladera; con el mismo resultado para la misma semilla.
- **En los sectores** (`mundo/sectores-3d.js`): opción `generico`, una vez por versión de cada celda con sus vecinos; color por edificio desde la paleta de su barrio, con la luminosidad acotada para que las ventanas se lean; árboles en instancias; y `objetos()` y `arboles()` como un solo registro para la cámara y los choques.
- **Las fachadas** (`render/fachadas.js`): ventanas por piso, vitrinas, antepecho y techo, en el sombreador, sin moiré de lejos y también en la copia fantasma de la oclusión.
- **El regulador de calidad** (`nucleo/calidad.js`): baja la resolución de dibujo por escalones si los cuadros van lentos y la sube si sobra, sin oscilar.
- **Robustez:** lo visible se recorta a lo que cabe en la caché (con la cámara de lejos el cargador lanzaba un error), y el bucle ya no se detiene por un error de un cuadro.
- **Probado:**
  - pruebas nuevas: `generico.mjs` (19), `mundo-generico.mjs` (13), `calidad.mjs` (9) y `bucle.mjs` (+1);
  - la prueba WebGL de Codex compila las fachadas;
  - en Orbe hay 524 edificios y 1.218 árboles en 9 sectores visibles, con 36 llamadas de dibujo y 29.000 triángulos; con CPU 4× y WebGL por software va a 33 fps de mediana (con el regulador).

## 28-nov-2026 · Motor City 6 · F1: la cámara del § 5, la entrada, la sensación del § 12, el sonido y el guardado (Claude A)
- **La cámara única** (`motor-v6/src/camara/`): lo justo a 36 m y 50°, el zoom de 120 m a 7 m, el rumbo con resorte críticamente amortiguado (90° en ~1,3 s, zona muerta de 12°, tope de 100°/s, quieta no gira), la espera de 2,5 s tras tocarla, centrar, subir como grúa o encoger el brazo ante una pared, nunca dentro de un edificio, y la transición a la persecución de Run Scooter en 0,8 s. La transparencia de lo que tapa va en el sombreador (`render/oclusion.js`), en dos pasadas y con borde suave.
- **La entrada** (`src/entrada/`): palanca fija o flotante (tamaño, opacidad, mano, zona muerta y sensibilidad), gestos de dos dedos, teclado, mando, los esquemas directo y manubrio, la recomendación al girar el celular y los ajustes guardados.
- **La física** (`fisica/arcade.js`): `moverArcade` con el giro de EnCicla (según la marcha y con inercia); `pasoArcade` sigue igual para la carrera.
- **El sonido y el guardado:** `sonido/guardian.js` (rescatado de `js/01-sonido-guardian.js`, sin parchear nada global) y `nucleo/guardado.js` (versiones y migraciones; no pisa una partida más nueva).
- **La estructura del plano § 4:** `nucleo/`, `camara/`, `entrada/`, `fisica/`, `mundo/`, `render/` y `sonido/`. La escena de Orbe y el catálogo de los 17 vehículos pasan a `Run-City/juego/orbe/`.
- **Probado:** `camara.mjs` (48), `sensacion.mjs` (1.325 medidas dentro de las metas del § 12), `entrada.mjs` (50), `guardado-sonido.mjs` (23), las de Codex con las rutas nuevas, y `banco-navegador.mjs` en Chromium móvil 412×860 con CPU 4× (34: toques reales, pellizco a los extremos, pausa, carrera, giro del celular; 45 fps de mediana con WebGL por software y 10 MB de memoria JS).
- **Falta:** pasar a la cámara única el prototipo de la 4 Sur (`demo.html`, `main.js`, `skatepark.js`) y llevarlo a Run City (F3); probar en un celular de verdad.

## 28-nov-2026 · Sectores y física de Motor City 6 para Run City
- Cargador con Worker, dependencias directas por celda, caché acotada, cancelación y recuperación de errores. Física con 17 perfiles y recorridos geométricos 3D.
- Pasan las cuatro suites Node de v6 y el ensayo HTTP/Worker real: 258,44 m a 30 km/h, espera máxima local de 16,7 ms, sin errores. Es una prueba de componente con datos sintéticos, no una escena ni un celular físico.
- Reporte y pendientes: `reportes/2026-11-28-carga-fisica-run-city.md`. Todavía se requiere integrar Orbe y el transporte; las APK no se han validado.

## 27-nov-2026 · Plan de Reconstrucción 3D v6 («Efecto GTA») y bases del nuevo código, datos y arte (`motor-v6/`)
- **Pedido del autor:** rehacer el mundo 3D desde cero con texturas detalladas, topografía y relieve real, cámara cenital que gira gradualmente hacia donde mira y se mueve el jugador, arquitectura híbrida «Efecto GTA» (zonas emblemáticas con medidas exactas + resto del valle genérico), skateparks 3D reales para trucos y paradas, parkour fluido y escala SI real (persona vs. bici, moto, carro, bus y Metro).
- **Planes publicados en los 4 repositorios:** `motorcity/docs/PLAN-RECONSTRUCCION-3D-V6.md`, `BicicletasUno/docs/PLAN-RECONSTRUCCION-3D-V6.md`, `MetroZero/docs/PLAN-RECONSTRUCCION-3D-V6.md` y `RunRunZero/docs/PLAN-RECONSTRUCCION-3D-V6.md`.
- **Bases creadas en `motor-v6/` (código limpio ES modular, sin tocar el motor viejo):**
  - `src/` (8 módulos ES: `escala.js`, `texturas.js`, `terreno.js`, `camara.js`, `skatepark.js`, `personaje.js`, `mundo.js`, `main.js`) + `demo.html` jugable (bucle fijo 60 Hz, auto-seguimiento gradual de cámara, zoom `72° → 34°`, *spring-arm*, desvanecimiento por edificio, Parkour/Skate/EnCicla y 3 Paradas de Trucos).
  - `datos/`: `zonas-hero-medellin.json` (**12 Zonas Hero + 5 Skateparks**, 5.407 edificaciones reales y 760 vías medidas sobre DEM SRTM de 1.454 a 1.860 msnm) y `hero-4sur.json` (**16,7 KB**, 90 edificios reales + 31 vías + DEM 33×33).
  - `arte/`: 4 láminas de diseño (`disenos/*.webp`), 9 texturas PBR sin costuras de Medellín (`texturas/*.webp`, **114 KB total**) y 4 capturas reales verificadas en Chrome (`capturas/*.webp`).
- **Probado:** `node motor-v6/tests/verificar.mjs` (`RESULTADO MOTOR-V6: OK`) y Chrome Playwright en `1280 × 720` y móvil `412 × 860` (`0` errores de consola/página, `0` solapamientos de HUD, giro automático de cámara y combo de trucos verificados).

## 27-nov-2026 · Auditoría crítica y forense completa del ecosistema (solo documentación)
- **Pedido del autor:** evaluar sin filtros por qué Motor City, Turno Cero, Juega EnCicla, El Metro y Run Scooter son malos juegos hoy, verificar si sus pedidos están bien o mal implementados, y publicar los hallazgos en los repositorios.
- **Publicado:** `docs/AUDITORIA-CRITICA-2026-11-27.md` y 12 capturas reales (`412 × 860`) en `docs/img/auditoria-2026-11-27/` (más informes dedicados en `BicicletasUno`, `MetroZero` y `RunRunZero`).
- **Hallazgos principales:** ningún juego hermano ejecuta `dist/motor.js` (150 MB en copias muertas); `getaway.html` pesa 30,12 MB (solo 1,1 % es código del juego); 8 renderizadores y 4 físicas en conflicto; mobiliario (`27-mobiliario.js`) invisible en 3D con colisión activa (`15-terreno.js:109`); `45-tres.js:242` encoge el radio de carga a 140 m al acercar; pruebas E2E que teletransportan y `medir.mjs` sin techo de FPS; portada y HUD saturados/recortados con nombres internos (`Codex`).
- **Código tocado:** ninguno (auditoría de solo lectura + documentación).

## 28-nov-2026 · Motor City 6 · F1: el corazón, el bucle de paso fijo (Claude)
- **Lo que pidió el autor:** con la luz verde de Run City (`Run-City/docs/PLAN-RUN-CITY.md`), rehacer el motor desde cero. El primer módulo es el corazón: `motor-v6/src/nucleo/bucle.js`.
- **Qué hace:**
  - la física va a paso fijo de 1/60 s y el dibujo se interpola (alfa);
  - tiene un tope de 5 pasos por cuadro, sin «espiral de la muerte» en un celular lento;
  - la pausa está probada: la física no avanza, el dibujo sigue y al reanudar no hay salto;
  - tiene escala de tiempo y un reloj de juego.
- **Qué se probó:** `node motor-v6/tests/bucle.mjs`, 7 pruebas en verde. También entró en la QA.
- **Sigue (Claude A):** la cámara del § 5 del plan, la entrada, la física con la sensación de EnCicla, el sonido y el guardado. Después, traerlo a `Run-City`.

## 27-nov-2026 · 5.5.2 · Turno Cero sin nombres de IA a la vista y la revisión de comentarios que tragan código (Claude)
- **De dónde sale:** las auditorías del 27‑nov (Gemini/Antigravity y Codex) y el OK del autor para arreglar antes de la muestra.
- **Qué cambió:**
  - la portada de Turno Cero ya no dice «Universo "Turno Cero" de Codex» ni «Misión de acción 3D (Codex)»;
  - nueva prueba `pruebas/comentarios-tragados.mjs`, en la QA: busca código tragado por un comentario de línea. Así se perdieron la pausa de El Metro y los árboles de las montañas de EnCicla. En el motor no hay ninguno.
- **Qué se probó:** `node motor.mjs prueba`: 146 bien.

## 26-nov-2026 · Documentos: propiedad intelectual, relevo y visión (Claude)
- **`docs/propiedad-intelectual/`** (nuevo):
  - el inventario de obras: lo que es del autor, lo que no, y las descripciones para la DNDA;
  - la guía del registro en la DNDA (en línea y gratis), la marca en la SIC y por qué no hay patente de software (Decisión 486, art. 15);
  - cómo «amarrarse» antes de presentar el proyecto, y los modelos de acuerdo de confidencialidad, carta para radicar, acta y declaración;
  - los negocios y los derechos;
  - las huellas SHA‑256 de las versiones publicadas.
- **`AVISO-LEGAL.md`:** todos los derechos reservados; las marcas ajenas son de sus titulares.
- **`docs/PROMPT-RELEVO.md` nuevo**, para las muestras y las fases B–E. El anterior quedó en `docs/relevos/`.
- **`docs/PEDIDO-DEL-AUTOR-2026-11-25.md`:** el cuarto mensaje, P13 (turismo), la fase F como plan solamente y la tabla de estado.
- **`docs/VISION-Y-MISION.md`** al 26‑nov: una sola cámara y nada pintado en el suelo.

## 25-nov-2026 · 5.5.1 «La cámara de persecución» y la QA que vuelve a correr (Claude)
- **Por qué:**
  - en Turno Cero, «casi tercera persona» a 52 px/m con el lente de 35° dejaba el carro llenando la pantalla: era un teleobjetivo inclinado y no daba sensación de tercera persona;
  - además, la QA de GitHub no corría desde la 5.4.0: un nombre de paso con «: » sin comillas dejaba inválido todo el YAML.
- **Hecho:**
  - `js/34-camara.js`: el tramo de casi tercera persona abre el lente de 35° a 55° (`fovTercera`), baja a 40° (`pitchTercera`) y gira detrás del rumbo, como una cámara de persecución alta con perspectiva;
  - Turno Cero: zoom de 2,4 a 30 px/m y acercamientos de 4, 9, 15 y 30; 📏 mide en 6, 15 y 30, y el sigilo queda hasta «de cerca» (15);
  - `.github/workflows/motor-city-qa.yml`: el nombre va entre comillas y corre en cada PR a `main`;
  - `pruebas/retos-semaforo.mjs`: espera a que el rival arranque, con un tope de 15 s, en vez de 6,5 s fijos (en el runner lento la cuenta regresiva se comía la espera);
  - `docs/PEDIDO-DEL-AUTOR-2026-11-25.md`: el plan quedó aprobado, va lo hecho en la fase A, y se suma la fase F (P12, la lámina de la apertura y el cierre de estaciones de EnCicla) al final, como lo pidió el autor.
- **Probado:**
  - `prueba --navegador`: 158 bien;
  - `medir.mjs`, `capsulas.mjs`, `sonido-guardian.mjs` y `retos-semaforo.mjs`: en verde;
  - también los pasos de la QA que no corrían en GitHub: sitios, vuelcos, minijuegos, química, R6-b, fachadas, C-M34, el prototipo y el 3D de Turno Cero (con xvfb), la portada, las 14 capturas y el público simulado.

## 25-nov-2026 · 5.5.0 «La cámara única» y 5.4.2 «Guardián del sonido» (Claude)
- **Lo que pidió el autor** (palabra por palabra en `docs/PEDIDO-DEL-AUTOR-2026-11-25.md`):
  - el mundo 3D en vista cenital, con la cámara centrada que se mueve, se acerca y se aleja («y así añadiría un poco la forma de tercera persona»);
  - «Hay que eliminar las cámaras, la de maqueta, la de panorámica 2D, etc.»;
  - que la música no siga sonando al salir de la app (Turno Cero «carece» de eso).
- **Hecho (5.4.2):**
  - `js/01-sonido-guardian.js` (`MC.GuardianSonido`): al salir de la app todo calla, también las notas ya programadas, y al volver sigue lo que sonaba.
    - Cada AudioContext queda registrado y se suspende; los medios se pausan y la voz se corta.
    - Mientras la app está afuera, `resume()` y `play()` esperan.
    - Escucha `visibilitychange`, `pagehide` y `pageshow`, `freeze` y `resume`, y el `pause`/`resume` que Capacitor da en `document`.
    - Antes, la APK de Turno Cero no pausaba nada: Capacitor no pausa el WebView.
  - La misma pieza va en EnCicla 3.9.1 y El Metro 3.10.1.
- **Hecho (5.5.0):**
  - `js/34-camara.js`: el perfil `cenital` suma un tramo de casi tercera persona.
    - El último tercio del zoom (`tercio`) baja de 66° a 36° (`pitchTercera`) y gira detrás del rumbo (`giraTercera`).
    - Mueve la misma yaw que leen los controles, así que la palanca va hacia donde se ve.
    - Lo prende el juego (`camara.tercio = true`); Mandados y Motor City siguen igual.
  - Turno Cero (`juegos/getaway/90-inicio.js`, `20-juego.js`, `58-sigilo.js` y `68-medir.js`):
    - el mundo abierto se ve solo en la cenital 3D (zoom de 2,4 a 60 px/m);
    - el 🔍 del HUD, el menú y la tecla C pasan por cuatro acercamientos: de lejos (76°), cenital (71°), de cerca (67°) y casi tercera persona (37°, detrás del carro);
    - se fueron la ciudad 3D, la tercera y la primera persona, el dron, la maqueta, Arcade y Vuelo como cámaras;
    - siguen las 🏎️ Carreras retro como su propio modo, el mirador con su vista de cine y el sigilo desde arriba (hasta «de cerca»);
    - 📏 mide la cámara única en tres acercamientos.
  - `docs/PEDIDO-DEL-AUTOR-2026-11-25.md`: el pedido literal, lo hecho y la propuesta de fases A–E (carga, fluidez, controles, nada pintado en el suelo y un solo mundo 3D), que espera el OK del autor. Avisos en `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`.
- **Probado:**
  - `node pruebas/sonido-guardian.mjs` ✓: el mundo abierto registra 2 contextos; al salir todo se suspende (también `MC.Musica`); al volver, sigue;
  - `node pruebas/medir.mjs` ✓: el bot maneja en los tres acercamientos de la cámara única, a 60 fps con p95 de 16,7 ms en Chromium de escritorio;
  - `node pruebas/capsulas.mjs` ✓: el paso a las Carreras retro y de vuelta sigue sin perder nada, y 📏 sigue en las carreras;
  - `node motor.mjs prueba`: 146 bien; `prueba --navegador`: **158 bien**;
  - las cuatro cámaras de Turno Cero en Chromium (412 × 860): zoom 4, 10, 20 y 52 px/m dan 76°, 71°, 67° y 37°.

## 25-nov-2026 · 5.4.1 «Cápsulas» · Fase 5 del renacimiento cenital (Claude)
- **Lo que pide el prompt de relevo, Fase 5:**
  - comprobar que el paso entre el mundo abierto cenital y las Carreras retro conserve el estado;
  - la cápsula 3, solo la interfaz: el garaje y la colección en 2D pixel con las fichas de `MC.Taller`, el perfil de moto de `MC.Dinamica` y los ganchos de la capa aérea, todo sin cargar el núcleo;
  - los controles táctiles para el WebView de Android, midiendo 60 cuadros por segundo con 📏.
- **Hecho:**
  - **🧰 Garaje y colección** (`juegos/getaway/71-garaje.js`, aditivo):
    - cada vehículo va en una ficha con su dibujo de lado en pixel art (procedural, 64 × 28, agrandado sin suavizar) y las cifras de `MC.Taller.disenar`: velocidad máxima, 0–100, frenada desde 100, potencia por peso y consumo, con su ficha real;
    - la moto trae su perfil de `MC.Dinamica` (reparto del peso, centro de masa, agarre y marchas; se inclina en las curvas);
    - la pestaña «Capa aérea» trae lo que vuela (capa 2: jetpack, avioneta y avión), con su techo y su velocidad mínima. Solo cifras del motor: sin una ficha con alas reales no se inventa la pérdida. `G.Garaje.capaAerea()` es el gancho para la cápsula del aire;
    - **sin cargar el núcleo:** se abre desde la portada (🧰) sin cargar ninguna ciudad, y el carro que eliges ahí es con el que empieza el mundo abierto;
    - en el mundo abierto se abre desde 🎮 Modos, pausa el mundo y cambia el carro;
    - la colección cuenta los kilómetros de cada vehículo mientras manejas (`turnocero` guarda `km`).
  - **📏 de las carreras retro:** `G.Retro.medir()` o `?medir=retro` hacen correr al bot en Las Palmas, y Medir cuenta cada cuadro y el tiempo de dibujo de la pista (`MC.Pista.entrar` da `ultimoMs`), con el mismo panel y 📋. El `?medir` de siempre (las tres cámaras) no cambia.
  - **En el celular:** vibración corta al chocar y con el nitro (`navigator.vibrate`, que el WebView de Android tiene); los controles táctiles de la 5.4.0 en las esquinas.
  - **Arreglo de raíz en `68-medir.js`:** el sello de tiempo del cuadro (`requestAnimationFrame`) puede ser anterior al inicio de la medición; entonces daba `i = −1` y `TRAMOS[−1][0]` rompía. Era la carrera intermitente de `pruebas/medir.mjs` («Cannot read properties of undefined (reading '0')»), que se veía también en `main`.
  - **Prueba nueva, `pruebas/capsulas.mjs`** (en `motor-city-qa.yml`).
- **Probado:**
  - `node pruebas/capsulas.mjs`: ✓ en 3 de 3 corridas:
    - el garaje en la portada, sin ciudad: 6 fichas con dibujo, cifras y la moto, y 3 en la capa aérea;
    - el mundo empieza en el carro elegido; el garaje en el mundo pausa y cambia el carro; los kilómetros suben;
    - de ida y vuelta a las carreras, la posición, el rumbo, el carro, la plata, la búsqueda, el clima, la cámara y el modo quedan iguales, y el reloj no avanza mientras se corre;
    - 📏 de las carreras: 60 fps y dibujo con p95 de unos 6 ms;
    - el módulo retro y el garaje pesan juntos 71 KB (la meta era menos de 150);
  - `node pruebas/medir.mjs`: ✓ en 3 de 3;
  - `node pruebas/pista-retro.mjs`, `modos.mjs` y `getaway-contenido.mjs`: ✓;
  - `node motor.mjs prueba` y `prueba --navegador` (**158 bien**): en verde.
- **Falta:** la APK y pasar a `main`, con el OK del autor; medir en el celular del autor (📏 → «Carreras retro»).

## 25-nov-2026 · 5.4.0 «Carreras retro» · Fase 4 del renacimiento cenital (Claude)
- **Lo que pide el prompt de relevo, Fase 4:**
  - `MC.Pista`, con la técnica clásica de segmentos, escrita desde cero (sala limpia), aparte de `MC.Arcade`, que se queda para la calle real;
  - dos circuitos;
  - «🏎️ Carreras retro» en Turno Cero;
  - una prueba con la cresta, la curva continua, el bot, el p95 y 0 errores;
  - la 5.4.0.
- **Hecho:**
  - **`js/47-pista.js` (`MC.Pista`):**
    - **la pista:** segmentos de 200 de largo con `p1` y `p2` (mundo, cámara y pantalla), curva, banda de color cada 3 segmentos, objetos y carros; colinas cosenoidales y curvas acumuladas, con fuerza centrífuga;
    - **la proyección:** la clásica (`d = 1/tan(FOV/2)`, 280 segmentos a la vista). En vertical se usa la misma escala en los dos ejes y el horizonte un poco más arriba: con `H/2` en el eje vertical, la imagen saldría estirada al doble.
    - **pasada 1, de cerca a lejos con `maxY`:** recorta cada segmento contra lo ya pintado, guarda `seg.clip` y pone niebla (6 niveles) en los últimos 45 segmentos. Las franjas de pasto, berma, pianos, asfalto, líneas y la baranda se juntan por color y nivel de niebla: **unos 40 rellenos por cuadro**.
    - **pasada 2, de lejos a cerca:** los objetos y los rivales de todos los segmentos frente a la cámara, recortados contra `seg.clip`. Un carro detrás de una cresta asoma el techo y nunca se pinta debajo de ella.
    - **lo demás:**
      - paralaje de 3 capas (cielo, montañas del Valle y la ciudad o las lomas con pinos), que se mueve con la curva, la velocidad y la altura;
      - el carro con 6 estados (recto, giro suave y brusco, en plano y en subida), vibración en la berma, chispas y humo al derrapar;
      - rebufo a menos de 15 segmentos y nitro (FOV de 100° a 116°, líneas de velocidad y una sacudida);
      - rivales que cambian de carril sin saltos y con un poco de goma;
      - HUD con posición, vuelta, tiempo, velocidad, nitro y minimapa, y controles táctiles en las esquinas (en vertical, el carro va encima de la fila de botones);
    - **los dos circuitos** (1,6 km cada uno):
      - «Subida a Las Palmas»: subida larga, curvas encadenadas, una horquilla, lomas con cresta, la bajada por Escobero, pinos y baranda continua;
      - «Autopista Regional nocturna»: alta velocidad, puentes y arcos sobre la vía, postes con luz y la silueta de la ciudad;
    - **sin pantalla, para las pruebas:** `carrera`, `paso` (paso fijo de 1/120 s), `bot`, `simular`, `perfil`, `crearDe` y `cieloDe`.
  - **Turno Cero, `juegos/getaway/70-retro.js` (aditivo):** «🏎️ Carreras retro» en 🎮 Modos, con los dos circuitos a 2 vueltas contra 5 rivales.
    - El mundo abierto se pausa mientras corres, y al salir vuelves al mismo punto, con el mismo carro.
    - Corres con el color de tu carro, y el cielo de Las Palmas sale de la hora y el clima del mundo (`cieloRetro`): de noche, la pista se oscurece y se prenden los faros.
    - Premio de 💵 500, 250 y 100 por puesto, y récord por circuito.
  - **Prueba nueva, `pruebas/pista-retro.mjs`** (en `motor-city-qa.yml`).
- **Probado:**
  - `node pruebas/pista-retro.mjs`: ✓
    - la cresta: 0 píxeles debajo con el recorte, 280 sin él; el carro asoma el techo;
    - la curva continua, con un salto de 0,25 como máximo, y la altura cierra la vuelta;
    - el bot gana los dos circuitos: 101,3 s y 76,3 s a 2 vueltas;
    - el paso y el dibujo dan un p95 de 5,2 a 5,9 ms en vertical y en horizontal (el intervalo entre cuadros, 16,7 ms: 60 fps);
    - Turno Cero: pausa, premio, récord, vuelta al mismo punto y salida con ✕;
    - 0 errores;
  - `node motor.mjs prueba` y `node motor.mjs skills --verificar`: en verde;
  - `node motor.mjs prueba --navegador`: **158 bien**;
  - `node pruebas/getaway-contenido.mjs`: ✓;
  - `node pruebas/modos.mjs`: ✓. Una corrida falló solo en el umbral del ⏫ acelerador fijo (8,7 m/s contra más de 10): depende de los cuadros reales de SwiftShader, como advierte la misma prueba, y en las dos corridas siguientes pasó.
- **Peso:** `js/47-pista.js` pesa unos 52 KB y `70-retro.js` 4 KB (la meta del módulo retro era unos 150 KB).
- **Falta:** la APK (`apk-juegos.yml`) y pasar a `main`, con el OK del autor; la Fase 5 (cápsulas y celular).

## 24-nov-2026 · 5.3.2 «Mundos saneados» · Fase 2 del renacimiento cenital (Claude)
- **Lo que pide el prompt de relevo, Fase 2 (Motor City):** el mismo saneamiento en `geo/territorio.py`, regenerar los mundos MC4 y, con los datos limpios, quitar la tolerancia de 1 m de la colisión (`js/32-fisica.js`).
- **Hecho:**
  - **`geo/territorio.py`:** la ley de soberanía vial del Motor del Valle 1.3 (regla A del autor): a cada huella se le quita el corredor de cada vía a nivel (ancho / 2 + 1,3 m en las de carros; + 0,3 m en peatonales, escalas, senderos y ciclorrutas; las aceras y cebras van dentro de su calle) y el agua; las casas de OSM conservan el andén de las calles menores, pero no el asfalto (en un juego ningún carro puede chocar con una casa pintada sobre la calle); los restos de menos de 16 m² se van, salvo que conserven el 90 % y 12 m². Los puentes, túneles y vías cubiertas o interiores no despejan nada y quedan con su nivel en `VIASJ` (`[5]`: 1 o −1; el cargador lo lee como `via.nivel`). Las huellas traen su fuente (`sources[1].dataset`).
  - **Los tres mundos, regenerados** (con su agua de `precalcular-agua.mjs` y su PVS de `pvs.mjs`):

    | Mundo | Huellas | Tocan | Recortadas | Se van | Marcadas (OSM) | Área que queda |
    |---|---|---|---|---|---|---|
    | Medellín (`fusionar.mjs`, de El Metro) | 639.457 → 622.086 | — | — | — | — | 98,45 % (Motor del Valle 1.3) |
    | Guatapé (`territorio.py`) | 2.661 | 524 | 430 | 93 | 48 | 94,7 % |
    | Nueva York (`territorio.py`) | 163.875 | 9.890 | 9.371 | 365 | 14.968 | 98,9 % |

    En Guatapé, las que se van son casi todas huellas automáticas (Google y Microsoft) de 28 m² de mediana sobre el embalse o sobre la calle: 2 de OSM.
  - **`js/32-fisica.js`:** la colisión con los edificios usa el mismo radio en la calle y fuera de ella (antes, sobre la calle, solo chocaba si uno se metía más de 1 m en la huella).
  - **Prueba nueva, `pruebas/calles-libres.mjs`** (en `motor-city-qa.yml`): recorre el eje de las calles de carros a nivel cada 2 m y pregunta lo mismo que la colisión: ¿un carro de radio 0,4 m chocaría con una casa?

    | Mundo | Antes (mundo viejo, sin la tolerancia) | Ahora |
    |---|---|---|
    | Medellín | 45.689 de 2.727.587 puntos (1,675 %) | 15 (0,001 %) |
    | Guatapé | 90 de 33.976 (0,265 %) | 0 |
    | Nueva York | 25.729 de 1.887.050 (1,363 %; con túneles y puentes) | ver el informe (0,074 % sin túneles ni puentes) |
  - `pruebas/prueba.mjs` ya no exige 639.457 huellas: exige las del mundo (622.086).
  - **Pruebas que elegían su escenario en el mapa** (la física no cambió):
    - manejo 4.5: el punto de partida debe ser calle;
    - el ruido: busca su edificio en 400 m;
    - el ladeo de la moto: compara con la teoría hasta su tope de 45°;
    - ciudad viva: mira el calor de la búsqueda (una llamada suma 8; el nivel 1 pide 15).
  - **Mejora de Turno Cero:** la ambulancia prueba otros puntos de partida si el primero no tiene ruta (`66-ciudad-viva.js`).
  - **R6‑b** (`precocinar-sectores.mjs`) acepta el ED1 v2 de El Metro.
  - `pruebas/medir.mjs` es intermitente también en `main` (una carrera en el arranque de `?medir`); queda anotado.
- **Probado:** ver `reportes/2026-11-24-claude-fase2-cenital.md`.
- **Las copias de los juegos** (`<juego>/motor-city/`) siguen en la 5.3.1: la 5.4.0 se copia una sola vez al cerrar la Fase 4 (cada copia mueve unos 70 MB de mundos y HTML).

## 24-nov-2026 · Fase 1 del renacimiento cenital · el Valle saneado (Motor del Valle 1.3.0; motor 5.3.1 sin cambios)
- **Lo que pide el prompt de relevo, Fase 1:** sanear el mapa del Valle en `motor-valle/` (BicicletasUno, copiado a MetroZero), sin tocar ningún render, con las decisiones del autor (regla A, trozos de 160 m, rehacer desde las fuentes originales y la prueba de craqueo).
- **Hecho:**
  - **la ley de soberanía vial** (`sanear.py`), la rasante (`rasante.py`), las capas de puentes y túneles (`niveles.py`), los anchos (`anchos.json`) y las pruebas `geometria.py` y `geometria.mjs`;
  - **El Metro:** `edificios.js` v2 con una guarda contra su recorte en tiempo real, y la cota al final de `vias.js`;
  - **EnCicla:** `edificios.bin` y `vias-cota.bin`, sin conectar.
- **La prueba de craqueo, en verde:**
  1. geometría exacta: 0 solapes sin marca;
  2. en el juego: 0 solapes, y el recorte de El Metro corta 0 de 622.086 (antes 107.546 y quitaba 17.190);
  3. se conserva el 98,45 % del área;
  4. la fidelidad contra OSM no baja (las casillas son idénticas);
  5. hay 44.538 conflictos en el GeoJSON;
  6. hay capturas en 6 zonas.
- **Probado:**
  - El Metro: 100 partidas con 0 errores;
  - EnCicla: 177 ✓ (HTML idéntico);
  - las dos copias del Motor del Valle, iguales.

  Motor City no cambió de código.
- **El informe:** `reportes/2026-11-24-claude-fase1-cenital.md`; la evidencia está en `reportes/fase1-cenital/` y las capturas en `reportes/img/claude-fase1/`.
- **Esperan al autor:**
  - el OK de la Fase 2;
  - las casas confiables de OSM en El Metro (su andén de 1,3 m);
  - las vías precisas en El Metro (+230 KB);
  - el ancho por fachadas (apagado).

## 24-nov-2026 · Decisiones del autor, el prompt de relevo en `main` y la misión y la visión
- **El autor decidió las cinco preguntas** de la Fase 0:
  1. el ancho **real** de las vías (con las ciclorrutas);
  2. trozos de **160 m**;
  3. EnCicla: **solo el modo libre**;
  4. El Metro: **Ciudad Libre y Bus**;
  5. «**la opción que pruebe que la ciudad será bien craqueada**»: rehacer desde las fuentes originales, con la prueba de craqueo (geometría exacta, ≥ 97 % del área construida, fidelidad contra OSM sin bajar de la auditoría del 17‑nov, conflictos y capturas).
- **`docs/PROMPT-RELEVO.md`** ya trae las decisiones (§ 3 y § 4) y la tabla de misión y visión. El autor pidió subirlo a `main`.
- **`docs/VISION-Y-MISION.md`:** la misión y la visión del motor, del Motor del Valle y de cada juego, sacadas de lo que el autor ya había escrito y puestas al día con estas decisiones.

## 24-nov-2026 · Fase 0 del «renacimiento cenital» · auditoría y línea base, sin cambiar los juegos
- **El autor:** «Ponte al día, atiende el prompt de relevo y el de skills, y continúa con estos archivos». Compartió tres cosas:
  - el *Master Prompt* (fases 0 a 5: saneamiento GIS, motor cenital 2.5D, integración y carreras pseudo‑3D en Turno Cero);
  - la *Investigación técnica*;
  - el ZIP de GPT‑6 «Eón», con su informe maestro y su prompt maestro.
- **Relevo y skills:**
  - `node motor.mjs skills --integrar --agente claude-code` terminó con «4) Verificación: ✓ todo en orden»;
  - con `--verificar` quedan en orden los cuatro repositorios.
- **Lo que pide el prompt, Fase 0 (solo lectura):** el mapa técnico real y el plan de la Fase 1, en `docs/AUDITORIA-FASE0-CENITAL.md`. La evidencia está en `reportes/2026-11-24-claude-fase0-cenital.md` y `reportes/fase0-cenital/`.
- **Línea base de hoy:**

  | Repositorio | Resultado |
  |---|---|
  | Motor City | 158 bien |
  | El Metro | 100 partidas, 0 errores |
  | EnCicla | 170 bien |
  | Compuerta de EnCicla | Sigue en rojo: p95 de 103,7 ms en la Carrera 43A y 61,2 ms en Las Palmas (meta < 50) |
- **Medido:** en los datos de El Metro, **120.187 de 638.303 edificios (18,8 %) pisan la vía** con la regla que ya usa el juego, y 151.055 (23,7 %) con los anchos del prompt.
  - Hoy cada motor lo tapa en tiempo real: El Metro recorta al cargar, EnCicla inventa lotes y Motor City tolera 1 m en la colisión.
  - **Lo poco conocido:** el 73 % de las huellas sale de modelos sobre imágenes de satélite (Google y Microsoft), corridas de 1 a 3 m frente a los ejes de OSM; además, el 95 % se guarda como rectángulo.
- **Correcciones a los documentos:**
  - Turno Cero no está en MetroZero, ni puede estar (18+).
  - `motor-city/` en los hermanos es solo de consulta; lo compartido es `motor-valle/`.
  - El Metro y EnCicla ya tienen un mundo 3D con cenital.
  - `MC.Arcade` no usa la curva acumulada: proyecta la calle real y las lomas tapan bien. Lo que le falta son las pistas diseñadas, el nitro, el rebufo y un FOV ancho (hoy, de 58° a 71°).
  - Los trozos de 250 m no se alinean con los cachés de 160 m.
- **Los cinco videos del autor,** identificados: Reckless Getaway 2, Super Arcade Racing, GTA Chinatown Wars, GTA 2 y GTA 1.
- **Sin cambios en los juegos ni en el motor:** solo documentos y evidencia. La Fase 1 (saneamiento en `motor-valle/`) **espera cinco decisiones del autor** (§ 7 de la auditoría).
- **Prompt de relevo:** `docs/PROMPT-RELEVO.md`. Trae las fases 1 a 5 completas, las seis decisiones del autor con lo recomendado, los comandos, los criterios de «hecho» y la línea base. El aviso está arriba en `CLAUDE.md`, `AGENTS.md` y `GEMINI.md`.

## 23-nov-2026 · 5.3.1 «Skills para todas las IA» · la lista, un comando que las integra y el prompt para compartir
- **El autor:** «dame la lista de skills y plugins que tenemos y cómo integrarlos, con un prompt para compartir entre IA y que las integren automáticamente».
- **La lista:**
  - **10 propias en el motor:** `motor-city-*`;
  - **8 en El Metro:** `el-metro-*`, `medellin-fiel`, `coordinacion-multi-ia` y tres copias públicas de Anthropic;
  - **4 externas con commit revisado:** Hallmark, Modern Web Guidance, find-skills y HyperFrames;
  - **3 plugins de Claude Code** en `.claude/settings.json`.

  `node motor.mjs skills` la muestra, y con `--json` la entrega en JSON.
- **Un solo comando:** `node motor.mjs skills --integrar --agente <tu-agente>` (`herramientas/skills-externas.mjs`). Hace cuatro cosas:
  1. deja las propias iguales en `.claude/skills/` (Claude Code) y en `.agents/skills/` (Codex, Antigravity, Gemini CLI y Cursor). Copia en las dos direcciones y, si una difiere, no pisa nada sin `--desde`;
  2. completa el `.gitignore`;
  3. instala las externas con `npx skills add`, en el repositorio donde se corre;
  4. lo verifica.

  También hay `--sincronizar`, sin internet, y `--verificar`, que ahora corre en la QA.
- **Cuatro fallas encontradas y arregladas:**
  - **Las propias solo estaban en `.claude/skills/`:** Codex, Gemini CLI y Antigravity, que buscan en `.agents/skills/`, no las cargaban solas. Lo confirmé con su documentación y con el instalador.
  - **En los juegos hermanos, `--instalar` dejaba las externas dentro de `motor-city/`**, donde nadie las encuentra.
  - **El instalador deja enlaces en `.claude/skills/<id>`,** y el `.gitignore` con `carpeta/` no los ignoraba: `git add -A` habría subido 4 enlaces rotos. También faltaba `find-skills`.
  - **`sincronizar` habría copiado a los juegos las externas** instaladas en el motor.
- **Probado de verdad:**
  - las 4 externas instaladas en el motor para Codex y Claude Code: `git status` no las ve;
  - con Claude Code solo, en un repositorio vacío: también instala y verifica;
  - el conflicto entre las dos carpetas: sin `--desde`, avisa y no pisa;
  - esta misma sesión de Claude Code cargó al instante `hallmark`, `modern-web-guidance`, `find-skills` y `hyperframes`;
  - la batería del motor: 158 bien.
- **El prompt para compartir entre IA:** `docs/PROMPT-SKILLS.md`. Están al día `docs/SKILLS-Y-PLUGINS.md` (§ 0), la skill `motor-city-skills-externas`, `CLAUDE.md`, `AGENTS.md`, `GEMINI.md` y `TAREAS-IA.md` (G‑H13).
- **El juego no cambia:** solo la versión. La APK v5.3.0 sigue vigente.

## 23-nov-2026 · 5.3.0 «Todo lo nuevo, unido» · las ramas de Gemini y ChatGPT, comprendidas y mejoradas
- **El autor:** «Retoma, continúa y termina; integra todo lo nuevo, compréndelo y mejóralo; y dame el prompt de relevo para la otra IA».
- **Unido de Gemini / Antigravity (5 ramas):**
  - **G5‑07:** fichas de los 30 sitios icónicos de Medellín (`docs/sitios/`, con `sitios.json`, receta de modelado, colores y referencia propia);
  - **G5‑01‑b:** Historieta de noche, con lluvia y en primera persona (bandas perceptuales, sin rayas en la calzada);
  - **G5‑05:** 🎬 guía sin flecha en el modo cine (hojas y palomas hacia el destino);
  - **G5‑08:** química del mundo (la lluvia apaga el fuego, los charcos salpican, el viento lleva el humo). Además, la proyección de `MC.Efectos` suma la cota en 3D, el mismo arreglo de la 5.2 para los globos: en Medellín los choques y el humo tampoco se veían;
  - **G5‑04:** minijuegos táctiles (puentear, chapa, llanta y cadena).
- **Unido de ChatGPT / Codex (2 ramas):**
  - **C5‑01:** vuelcos con auto‑enderezado y abolladuras de costado;
  - **R6‑b:** Worker con cajas LOD2 por sector.
- **Mejorado por Claude al unir:**
  - **Vuelcos:**
    - el modelo giraba alrededor de la línea del piso y, boca arriba, quedaba enterrado; ahora se apoya en el costado o en el techo;
    - volcado no se acelera ni se gira.
  - **R6‑b, apagado por defecto** (se prende con `?r6b`):
    - no mejoró nada medible, y al llegar cada sector borraba regiones ya armadas: tras 30 s había 65 regiones y 81 pendientes, contra 128 y 0 sin él;
    - ya no borra lo armado;
    - solo se incrusta Guatapé, así el HTML no carga 2,3 MB que no se usan.
  - **El minijuego entra al juego:** tras robar un carro aparece por 6 s «🔌 Puentear», opcional y sin bloquear nada; si se gana, nadie reporta el robo y la búsqueda baja (de 15 a 0 en la prueba).
- **Nuevo de Claude · los sitios icónicos en el 3D realista** (`js/45-y-sitios.js`, primera versión de C5‑02 con las fichas de Gemini). Cada uno de los 28 sitios con forma tiene la suya:
  - la aguja del Coltejer con sus ojos;
  - las torres y la nave de la Candelaria y de la Catedral, con el cimborrio de la Catedral;
  - las bandas del Palacio de la Cultura;
  - la cúpula del Planetario y las rocas de la Biblioteca España;
  - el óvalo del Atanasio con sus torres de luz;
  - los cubos de Explora y la pirámide invertida de la Biblioteca EPM;
  - los postes del Parque de las Luces y las esculturas de la Plaza Botero;
  - las flores del Orquideorama, el Pueblito Paisa y el Monumento a la Raza.

  De noche, sus ventanas brillan. Los sitios que son un edificio reemplazan solo al genérico que cae dentro de su planta; las plazas solo suman. Son 6.698 triángulos en total y no pesan nada (no hay modelos ni texturas). **El Coltejer y el Planetario no aparecían en el 3D**, porque la capa de hitos solo se dibujaba en la panorámica.
- **Juegos hermanos:**
  - **EnCicla 3.7.0:** la 3.5.0 de la otra sesión de Claude más las dos 3.6, de Antigravity y de GPT‑6. `tests/run.js` está en verde (170). La página sigue en la 3.4.0: el `publicar.yml` de GPT‑6 exige un benchmark (p95 < 50 ms con la CPU 4×) que todavía da 131 y 77 ms. No se cambió esa compuerta; decide el autor.
  - **El Metro 3.8.0:** la 3.6/3.7 «Épocas» de la otra sesión de Claude más la 3.7 de Antigravity y CX‑36 de Codex. 100 partidas con 0 errores; publicado con la APK 36.
- **Pruebas nuevas en la QA:** `sitios-3d`, `sitios-medellin`, `vuelcos`, `puentear-robo`, `minijuegos`, `guia-cine`, `quimica-mundo`, `r6b-datos` y `r6b-browser`.

## 23-nov-2026 · 5.2.0 «Ciudad viva» · fase 2 del plan 5.0 y lo de las otras IA, retomado
- **El autor:** «Haz tu parte; en algún momento ya dejarán de proveer, así que retómalos». Claude hizo la fase 2 y tomó los pedidos de Gemini y ChatGPT que más se notan en el juego.
- **Fase 2 · la ciudad viva** (`js/26-vida-ciudad.js`, `MC.CiudadViva`; idea de los «escenarios» de los mundos abiertos y de las reglas de respuesta de los diálogos de Valve, en sala limpia):
  - **Eventos con radio de oído:** choque, derrape, bocina, atropello, disparo, explosión, sirena y servicio.
  - **Reacciones:** según el evento, la distancia y el «valor» de cada persona (sale de su semilla), la gente **mira**, **huye**, **llama** por celular o **se acerca a ayudar**. La rutina se pausa y, al terminar, vuelve caminando a su sitio; nadie se mete a un edificio.
  - **Escenas de la calle:** gente sentada en las bancas y esperando en los paraderos del mobiliario real, según la hora y la lluvia (de noche, menos). Son estables: la misma persona en la misma banca.
  - **Frases** (G5‑03, escritas por Claude porque Gemini no alcanzó): `datos/frases/ciudad.json`, 56 de familia y 17 de adultos, con condiciones de evento, lugar, hora y lluvia. Gana la más específica y no se repite en 90 s. Se incrustan al construir (`MC_FRASES`).
  - **Turno Cero** (`juegos/getaway/66-ciudad-viva.js`): el testigo que llama por un atropello, un disparo o una explosión **sube la búsqueda** («un vecino llamó a la policía») y pide el servicio. 🚑 La ambulancia o 🚒 los bomberos salen a unos 300 m, llegan por la ruta real con la sirena, atienden (la ambulancia se lleva a los heridos) y se van. Globos con lo que dice la gente y 📞 ❗ 🩹 💨 sobre quien llama, mira, ayuda o huye. Poses nuevas: sentado y con el celular.
- **Lo de las otras IA, retomado:**
  - **C5‑01 · motos que se inclinan** (de ChatGPT): motos, bicis, patinetes y patines se inclinan hacia adentro de la curva, φ = atan(v·ω/g) con la gravedad real y un tope (45° la moto, 32° lo de ruedas), en los dos manejos. El 3D inclina el modelo, el piloto y las ruedas. Faltan los vuelcos y la deformación.
  - **R8 · cuartos falsos** (de ChatGPT): detrás de cada ventana encendida de las fachadas R1, de noche, un cuarto de 2,7 × 3 × 3–5 m trazado en el sombreador (interior mapping): pared del fondo con un cuadro o un mueble, piso de madera o baldosa, techo con su lámpara y luz cálida, blanca o el azul de un televisor. Las rejas y las cortinas se conservan. Solo con GPU media o alta; en gama baja y en la Historieta queda la ventana plana. Captura en `reportes/r8-cuartos-falsos-5.2.webp`. Faltan el SSAO, los faroles con luz y el agua con reflejo.
  - **G5‑06 · retos desde cualquier semáforo** (de Gemini; idea de Burnout Paradise): quieto junto a uno de los 355 semáforos reales, 🛑 y acelerar a la vez quema llanta en el sitio y reta al de al lado a una carrera hasta un sitio con nombre (lugares, hitos o estaciones) a 0,5–1,6 km. Es la 🏁 de Modos con un solo rival que sale al lado.
  - **G5‑12 · 📏 medir el rendimiento** (de Gemini): `?medir` en la dirección o ⏸ Menú → 📏. Un bot maneja 60 s en tres cámaras y sale un panel con fps, p50, p95, p99, tirones, memoria y GPU, y **📋 Copiar resultados**. Guía en `docs/MEDIR-EN-EL-CELULAR.md`.
- **Arreglos que salieron al probar:**
  - **La proyección 3D no sumaba la cota.** `Vistas.aPantalla` recibía la altura sobre el suelo, pero el 3D trabaja con la cota absoluta (unos 1.500 m en el centro de Medellín): la flecha al objetivo, los globos y los destellos de las sirenas quedaban fuera de la pantalla en las lomas. Ahora la vista suma la cota (y `tres.mjs` pasa la altura sobre el suelo, como el resto).
  - **El carro no arrancaba con el joystick de lado.** Casi quieto, la deriva de la llanta delantera se medía contra un piso de 0,5 m/s y, con el volante a tope, el modelo inventaba un derrape que frenaba tanto como empujaba el motor. Ahora las fuerzas de lado entran de a poco desde 0 m/s (a esa velocidad manda el modelo cinemático).
- **Pruebas nuevas:** `ciudad-viva.mjs` (45 comprobaciones, en Node con el mundo real y en el navegador con el despacho), `retos-semaforo.mjs` y `medir.mjs`; `dinamica.mjs` suma la inclinación de motos y bicis (25). Las cuatro, más `anillos.mjs`, entran a la QA.

## 23-nov-2026 · 5.1.0 «Todo junto» · lo nuevo de ChatGPT y Gemini, unido y pulido
- **El autor:** «Listo lo nuevo: ármalo todo, mejóralo, púlelo y optimízalo; piensa cuál será el siguiente paso y dame los prompts para Gemini/Antigravity y ChatGPT/Codex, y lo que harás tú mientras vuelven».
- **De ChatGPT y Codex** (cuatro ramas, sin tocar el juego):
  - **R3:** `geo/auditar_pisos_catastro.py`. Claude lo corrió (solo conteos): la capa *Construccion (8)* tiene **1.135.621 construcciones y el 96,7 % trae pisos válidos**, en `reportes/r3-cobertura-catastro.json`.
  - **R4:** auditoría de los techos de Overture, cruce seguro de huellas y reproyección.
  - **R5:** informe de licencias del relieve. Existe un **MDT LiDAR de 1 m de Medellín (2024), CC BY-SA 4.0**; espera la decisión del autor.
  - **R6:** `herramientas/precocinar-sectores.mjs`, mallas por sector de 1 km en 3 niveles, formato v2 i16.
  - Más dos flujos de QA que corren solo en los pull requests de esas herramientas.
- **De Gemini y Antigravity:**
  - **G5‑01, vista Historieta** (⚙️ Gráficos → historieta; cámara a 55° que gira con el carro);
  - **V4, paralaje por biomas** en 🏁 Arcade (6 biomas × 3 capas).
- **Pulido de Claude:**
  - **Historieta en la GPU.** Antes, cada cuadro pasaba por la CPU (`getImageData`, Sobel y `putImageData`: unos 8 ms, y el grano de las texturas salía como puntos negros). Ahora es un pase en la GPU de unos 2 ms: la tinta sale del laplaciano de la profundidad, que en un plano es cero, y se apaga con la niebla. Colores por bandas suaves; muros y suelo sin grano ni texturas de fachada (`uPlano`).
  - **Ganchos nuevos en `VistaTres`:** `posRender` y `uPlano`.
  - **Biomas:** las 18 imágenes ya no van en el código (769 KB → 30 KB); se incrustan al construir desde su manifiesto (`MC_BIOMAS_V4`).
- **Juegos hermanos**, cada uno tenía dos versiones paralelas:
  - **EnCicla 3.4.0:** la 3.3.0 de la otra sesión de Claude más la 3.3.0 de Antigravity;
  - **El Metro 3.5.0:** la 3.4.0 «Jugo y ciclovías» de la otra sesión de Claude más la 3.4.0 «Mundo 3D y Realismo» de Antigravity, con la colisión barrida que le faltaba a la carrera por ciclorruta.
- **Pruebas:** `historieta.mjs` y `paralaje-biomas.mjs` entran a la QA.
- **Dos tropiezos que salieron al unir** (las pruebas humana y de modos fallaban):
  - **El presupuesto de regiones.** Las dos ramas de Gemini envolvían `VistaTres.dibujar` para construir de un golpe 28 regiones (biomas) o 95 (Historieta) cuando había pocas. Así salían completas sus capturas, pero en el juego era un tirón de segundos al empezar, al teletransportarse o con el rescate. Se quitó: el presupuesto lo decide `MC.Vistas` según la calidad. Las pruebas de Gemini siguen en verde.
  - **El manejo real en un atasco.** La prueba humana fallaba según la hora: el reloj del juego sigue la hora real y, con el semáforo en rojo, los rivales quedaban quietos junto a una torre, donde la pista roza el edificio. Ahora:
    - los rivales y la policía se pueden **empujar** (impulso por masas, `cuerpo` en sus obstáculos);
    - un roce suave contra una pared **desliza** y conserva la rapidez;
    - si queda **encajado** más de 0,6 s, toma el movimiento del arcade mientras siga rozando y vuelve al real 0,4 s después.
  - La prueba humana pasa 3 de 3 (249 a 450 m).
  - El modo Extremo de la prueba de modos falla a veces, como ya pasaba en la 4.8: teletransporta al jugador, así que no depende de la física.


## 23-nov-2026 · 5.0.0 «Que se sienta» · el manejo real del carro y el plan para las tres IA
- **El autor:**
  - «¿Cómo podemos llegar hasta el nivel del motor de GTA San Andreas o Chinatown Wars?»;
  - «¿Qué otros motores podríamos copiar?»;
  - luego: «Sí. Agrega también a Gemini, que ya está disponible, dame los prompts para cada uno, mira lo nuevo de ChatGPT con Codex y retoma lo que quedó».
- **`MC.Dinamica` (`js/37-dinamica.js`):** el carro con física de verdad.
  - **Hoja de manejo por vehículo:** masa, batalla, reparto de peso, centro de masa, μ, rigidez de llantas, tracción, kW, N·m, rpm, marchas, frenos, dirección y suspensión. Sale de la ficha del taller.
  - **Carga que cambia entre ejes** y llantas que se saturan («fórmula mágica»), con círculo de fricción.
  - Subviraje de fábrica; el freno de mano suelta la cola.
  - **Marchas automáticas,** corte de rpm y freno de motor.
  - **Carrocería con resortes** (cabeceo, alabeo, rebote), dibujada en el 3D.
  - **Choques con impulso:** contra paredes y contra el tráfico, que sale corrido y vuelve a su carril.
  - **Ayudas para celular:** control de estabilidad con el joystick, la velocidad baja si el dedo apunta de lado, reversa corta si queda trancado y ayuda de esquinas.
  - El juego da un poco más de agarre y de empuje que un carro de calle (×1,3 y ×1,6), como hacen los juegos de mundo abierto.
- **Sonido:** el tono del motor sale de las rpm (f = rpm/60 × cilindros/2), en `MC.PersecucionAudio.motor`. El velocímetro de Turno Cero muestra la marcha.
- **⚙️ Flexibilidad → 🛞 Manejo de los carros:** real (lo de fábrica) o arcade. La IA sigue en arcade.
- **Prueba nueva `pruebas/dinamica.mjs`:** 19 comprobaciones.
  - Sedán Vega: de 0 a 100 en 6,6 s; de 100 a 0 en 41,1 m (la fórmula da 41,4).
  - Curva sostenida a 1,3 g sin trompo; en mojado, la mitad del agarre lateral.
  - Curva de 90° con el joystick; choque contra un edificio; golpe a un carro del tráfico.
- La prueba humana (solo entradas) sigue en verde con el manejo real: la carrera avanza 429 m a 30 m/s.
- **Unión:**
  - **R1 de ChatGPT/Codex** (fachadas de Medellín) con menos peso: copias de juego de 1024 y 512, 1,4 MB en vez de 6,7 por HTML;
  - **EnCicla 3.2.0** de la otra sesión de Claude a main y a la web (APK 3.2.0 en `descargas/`).
- **Plan y pedidos:**
  - `docs/PLAN-5.0.md` (diagnóstico frente a San Andreas, motores de los que se toman ideas, fases);
  - `docs/PEDIDOS-CHATGPT-5.0.md` (lo fuerte);
  - `docs/PEDIDOS-GEMINI-5.0.md` (lo fácil y mediano; Gemini vuelve).


## 22-nov-2026 · R1 fachadas de Medellín (rama de revisión)
- Doce texturas de ChatGPT integradas en VistaTres con emisión nocturna y respaldo procedural.
- Capturas y pruebas en reportes/2026-11-22-codex-integracion-arte-chatgpt-r1.md.
- R4 y R3 investigados, pendientes de fuentes y regeneración verificadas.


## 22-nov-2026 · 4.9.0 «Realismo» · three.js incrustado y el 3D realista
- **El autor:**
  - «Nuestro motor no logra mapear todo tal cual: los relieves, las casas y los edificios no son como son, y los gráficos aún son básicos. ¿Qué debemos hacer?».
  - Luego aprobó incrustar three.js: «haz todo eso que propones y sigue mejorando».
  - Sobre las imágenes: las fotos de la ciudad son solo para mirar y adaptar; no se montan en el motor.
- **three.js 0.170 (MIT) dentro de `dist/motor.js`:**
  - la construcción convierte su módulo en el objeto `THREE`, sin internet;
  - la licencia va en `js/vendor/LICENSE-three.txt` y en la cabecera;
  - `motor.js` pasa de 1,0 a 1,7 MB.
- **`MC.VistaTres` (`js/45-tres.js`):** dibuja las mismas regiones y mallas que `VistaGL` (que arma los datos y sigue de respaldo).
  - Luz: materiales físicos y sol con sombras de verdad (mapa que sigue a la cámara, alineado a sus texeles); luz de cielo hemisférica casi neutra (el azul lo pone el domo); reflejos solo en los objetos; exposición «Khronos PBR Neutral»; niebla del clima.
  - De noche: las ventanas encendidas brillan con luz cálida, y lo que el clásico aclaraba (carros, letreros) recibe un leve brillo propio.
  - Grano procedural en los muros, con las juntas del ladrillo, y en el suelo, con grano fino y manchas.
- **⚙️ Gráficos:** automático (realista salvo en GPU de gama baja), realista o clásico, con cambio en caliente (`MC.Vistas.reiniciarGL`).
- **Lección:** en three.js 0.163 y posteriores, `scene.environment` usa `scene.environmentIntensity` y no el `envMapIntensity` del material: teñía de azul todo lo que mira hacia arriba. Se encontró midiendo píxeles con las luces apagadas una por una.
- **Plan de datos para que la ciudad sea «como es»:** `docs/PLAN-REALISMO.md` (catastro en todas las comunas, techos de OpenStreetMap, relieve según la licencia, planos históricos, atlas de fachadas, mallas pre-cocinadas, «modo nube»).
- **Prueba nueva:** `pruebas/tres.mjs`.


## 22-nov-2026 · 4.8.0 · Flexibilidad, lo que dejaron Gemini y ChatGPT, y optimización
- **El autor:** «Retoma el trabajo de las otras IAs (Gemini y ChatGPT), termina de unir lo que falta en el Motor y el juego de prueba, más EnCicla y El Metro, dedícate a optimizarlos. Añade a todo *Flexibilidad*.»
- **Unión:** ramas de ChatGPT (`ia/chatgpt/4.7-auditoria-arcade-20261122`), Codex (`ia/codex/reporte-metrozero-20261122`) y Gemini (`ia/gemini/4.7-evolucion-arte-render`, solo coordinación) en el motor. EnCicla: la 3.0.0 de su otra sesión y la auditoría de GPT-6. El Metro: la 3.2.0, Antigravity, Codex y las dos de GPT-6.
- **⚙️ Flexibilidad (`js/37-flexibilidad.js`, `MC.Flex`):** diez ajustes para cualquier juego del motor:
  - control (según la cámara, apuntar, volante o un pulgar), giro, velocidad de los vehículos y distancia de la cámara;
  - acelerador fijo al subir y tren con palanca;
  - mano zurda, tamaño de la interfaz, calidad fija y vibración en choques.
  En Turno Cero: ⏸ Menú → ⚙️ Flexibilidad, guardado en `leerG().flex`. Prueba nueva: `pruebas/flexibilidad.mjs`.
- **Lo de ChatGPT (auditoría 4.7, 11/11 contratos):**
  - el metro con teclado o mando es palanca (↑ acelera, ↓ frena en cualquier cámara);
  - Run solo ofrece doblar hacia otra ciclorruta;
  - la carrera lejos de la salida pregunta «🚗 Ir manejando / ⚡ Llevarme ya» (sin teletransporte sin aviso);
  - la guardia de EnCicla quedó dentro de `60-modos.js` y se retiró `61-chatgpt-guardia-encicla.js`;
  - su prueba estática apunta a `pruebas/humano.mjs` (E2E solo con entradas) y su E2E de entradas reales pasa los cuatro escenarios.
- **Lo de Gemini (su plan de render, que no alcanzó a entregar):**
  - el Raster 3D por software dibuja el tráfico (`E.trafico`), respeta `_sinJugador` en el tren y tiene `aPantalla` (flechas, conos y efectos también sin WebGL);
  - la primera persona va a la altura de los ojos de quien maneja (1,15 m en carro, 2,3 m en bus) y solo dibuja el capó;
  - luz hemisférica, brillo especular Blinn-Phong y contorno, por vértice;
  - la niebla y la distancia siguen al escalador de resolución (`E.factorNiebla`, que nadie leía);
  - 🌄 miradores en el mundo abierto: la cámara de cine orbita, se cuentan y dan una propina.
- **Optimización medida (CPU 4×, manejando con ⏫):**
  - el caché de sectores de suelo tenía 16 sectores y el mapa grande, armándose en ratos libres, recorría 44 por fila: el LRU se vaciaba en ciclo (34 000 descompresiones en 8 s, 26 % de la CPU);
  - ahora guarda hasta 400 (unos 4 MB);
  - p95 del cuadro: cenital de 166 a 33 ms, tercera de 133 a 50 ms y ciudad 3D de 150 a 50 ms.
- **Interfaz:** en horizontal el minimapa sube junto a los botones (antes tapaba la fila Modos/Cámara); en zurdo los botones van a la izquierda y el minimapa a la esquina libre.
- **Pedidos nuevos en la misma sesión (Turno Cero):**
  - 🆘 **Rescate** (`juegos/getaway/63-rescate.js`, como el 🆘 de El Metro): salir a la calle más cercana, 🔧 grúa y mecánico, 🚕 taxi, 🚇 la estación más cercana, 🚑 ambulancia, 🏠 volver a donde empezaste y 🗺️ elegir un punto; un vigía lo ofrece si llevas 3,5 s empujando sin moverte o vas en carro lejos de las calles. Con la policía encima o en un capítulo, no hay saltos.
  - 🗺️ **Un solo mapa:** el minimapa, 🗺️ y M abren el mismo; al poner un punto aparece **🚀 Ir** (calle más cercana o, si no hay a 400 m, el sitio transitable más cercano al punto); 🌍 y alejar más allá de la ciudad pasan al planeta, y 🗺️ en el planeta vuelve. El botón suelto 🌍 se quitó (la tecla G sigue).
  - ✂️ **Pantalla en mitades** (motor, `MC.Controles({ mitades: true })`): abajo se maneja (joystick en el cuarto de su mano, botones al otro); arriba es siempre la cámara: arrastrar gira e inclina, pellizcar acerca o aleja, el encuadre se queda y el doble toque lo endereza. El dedo del joystick no se suelta aunque otro mueva la cámara. ⚙️ Flexibilidad permite volver a la clásica.
  - Prueba nueva: `pruebas/rescate-mapa.mjs`.
- **Juegos hermanos:** EnCicla 3.1.0 (giro, velocidad de la cicla y pedaleo fijo al empezar, junto a lado, tamaño y vibración) y El Metro 3.3.0 (arcade o realista, mano zurda, joystick, giro, velocidad, acelerador fijo y tamaño de botones), ambos con sus pruebas en verde.


## 22-nov-2026 · Ilustraciones de actos y accesibilidad del menú
- Cinco imágenes originales WebP aparecen en las transiciones de Turno Cero.
- MC.UI limpia el manejador Escape, cierra el menú anterior y devuelve el foco.
- Pruebas de modos admiten HTTP local. Ver CONTEXTO-CODEX-TURNO-CERO.md para resultados y pendientes.


## 22-nov-2026 · 4.7.0 · Plan de evolución, ritmo arcade, todo liberado y los modos en el mundo abierto
- **El autor** (a tres IA a la vez):
  - revisar el juego contra los mejores e investigar jugabilidad, controles, mundos grandes con pocos recursos, render y optimización;
  - un plan verosímil en un documento con la marca de cada IA;
  - arreglar los modos (lentos, engorrosos, «no se mueven»);
  - todo liberado; cada modo presente en el mundo abierto con la misma experiencia;
  - Run solo en ciclovías;
  - luego arte, cámaras y un solo mundo 3D.
- **Documento:** `docs/PLAN-EVOLUCION-CLAUDE.md`. Contiene:
  - una auditoría con «dedo» real en 6 cámaras × 5 vehículos;
  - la comparación con las ~40 referencias (técnica, no arte);
  - la investigación transversal, con fuentes;
  - ideas por género bajo el marco de la «doble vida» de Mara;
  - el mundo vivo (RPG y «MMO sin servidor»), Run, cámaras y arte;
  - la hoja de ruta 4.8–5.0 repartida entre Claude, Gemini y Codex;
  - las ideas que no tienen cabida.
- **Ritmo arcade** (a pie ≈ 43 % de la bici, como en EnCicla):
  - a pie camina a 2,2, trota a 4 y corre a 6,4 m/s;
  - bici: 9; e‑bike y MTB: 10,5; skate: 7; patines: 7,5;
  - se trota con el joystick a fondo en cualquier vista.
- **Modos más cortos y vivos:**
  - EnCicla y Mandados: 0,3 a 1,3 km;
  - Extremo: hasta 2,6 km;
  - tren: 2,4 m/s² al acelerar y 3,2 al frenar, ×3 lejos de la estación, sin espera inicial; el joystick empuja hacia donde va.
- **Todo liberado:** los 5 capítulos y todos los vehículos desde la primera partida.
- **Actividades en el mundo abierto** (`G.Actividades`):
  - marcas por celdas de 1,2 km con datos reales: 🏁 avenidas, 🚵 lomas, 📦 lugares, 🛹 plazas, 🛴 ciclorrutas, 🚲 EnCicla y 🚇 estaciones;
  - se ven en la calle, el minimapa y el mapa;
  - ▶ Jugar arranca el mismo modo ahí.
- **🛹 Zona de trucos y parkour:** saltos, giros en el aire con el joystick, caer derecho y combos ×5. **🛴 Run** también en el menú 🎮.
- **Cámaras:**
  - por contexto: Arcade solo en carretera y carreras, Vuelo solo volando; primera persona y dron en el selector;
  - la cenital de verdad (79° y 66°) se aleja con la velocidad, como GTA 2;
  - en las vistas de volante, el joystick de lado avanza.
- **Hallazgos de Gemini en las zonas de Claude:** resueltos (metro, cenital, volante, cámaras, Run, puente del raster).
- **Coordinación:** `coord/buzon/2026-11-22-claude-4.7-en-curso.md` y `20261122-1500-claude-4.7-respuesta.md`. Unida la entrega de Codex (`c3fc286`).
- **Pruebas:** 146 Node y `pruebas/modos.mjs` (cinco modos, ⏫, mapa y vuelta al carro).


- **El autor:** «el joystick está bien, pero el problema es el arranque: si se suelta el joystick se deja de acelerar; coloca un botón que, presionado, siempre esté acelerando sin parar, y para detenerse simplemente se desactiva».
- **Motor:** `MC.Manejo.aplicar(…, { acelFijo })` (`js/37-manejo.js`): prendido, acelera a fondo y el joystick solo da la dirección (sin joystick sigue derecho y el imán de calle lo alinea); apagado, frena suave hasta parar (`frenoK` 0,55 en `js/32-fisica.js`), salvo que se toque el joystick. El 🛑 manda mientras se oprime (y con giro, derrapa). `ui.alternar` (`js/70-interfaz.js`): botón que se prende y se apaga, verde y brillante cuando está prendido.
- **Turno Cero:** ⏫ junto a 🛑 y ⚡ (tecla V), visible en carro, moto, bici y manejando el tren de 🎮 Modos; a pie se esconde y se apaga; un aviso la primera vez. En vertical la velocidad sube sobre la fila de botones; en horizontal la columna izquierda ya no invade la zona libre.
- **Pruebas:** §27 (sin joystick llega a 25 m/s derecho en 4 s; con el joystick a un 35 % gira sin soltar el acelerador; apagado para en 2,1 s) y `pruebas/modos.mjs` toca el botón de verdad en Turno Cero (114 km/h en 3,5 s y luego para).

## 21-nov-2026 · 4.6.0 · El manejo de EnCicla, el mapa de EnCicla, horizontal y un solo juego de prueba con todo
- **El autor:** «injugables: toscos como GTA IV; derrapa por nada, va lento, avanza lento, retoma lento; no hay horizontal; te basaste en El Metro: básate en EnCicla y arregla El Metro de paso; el mapa no deja elegir en la brújula y al abrirlo el juego deja de funcionar; el de EnCicla acerca, aleja y no se ralentiza». Luego: «la idea no era tener 4 juegos de prueba sino uno: entrega los cuatro en Turno Cero y rescata lo de EnCicla y El Metro».
- **Manejo (motor, `js/32-fisica.js`, `js/31-vehiculos.js`):** el modelo de `BicicletasUno/src/js/30-ride.js` para carros, motos, bicis y a pie: el vehículo gira hacia donde apunta el joystick con una velocidad de giro que baja con la velocidad, la velocidad persigue un objetivo (empuje × (0,3 + 0,7·cos Δ)) con aceleración y frenado firmes, las llantas agarran (derrape solo con freno de mano), asistencia de esquinas de EnCicla y reversa. Tabla `Vehiculos.ARCADE` por tipo. El modelo de llantas de Turno Cero (`ManejoCarro`) queda solo en «simulación».
- **Al ritmo del reloj:** la física da subpasos de 25 ms (antes, con dt topado en 50 ms, a pocos cuadros por segundo todo iba en cámara lenta); búsqueda, persecución, objetos y guardias a pie, igual. Prueba §26: 0→90 % en 2,7 s, radio de 4,8 m a 20 m/s sin derrapar, freno de mano que derrapa y se endereza en 0,1 s, y a 15 y a 60 cuadros por segundo el carro recorre lo mismo.
- **Cámara:** mira menos adelante (0,45·v, tope 1/6 de la vista) y sigue más rápido.
- **Mapa grande (`js/70-mapa.js`):** como el de EnCicla: una vista general del mundo armada de a poco (y en los ratos libres mientras se juega), el detalle con presupuesto por cuadro, el juego en pausa mientras está abierto, ✕ + − ◎ 🧭 (norte o rumbo arriba), tocar = destino (pegado al lugar o la estación más cercana), nombres que no se montan y la escala. Tocar el minimapa (que ahora marca la N) lo abre. Antes repintaba más de mil losas de Medellín en cada movimiento del dedo.
- **Horizontal:** portada de Turno Cero a dos columnas, HUD que no se monta (artefactos arriba al centro, subtítulos más abajo); el APK gira con el celular (antes, fijo en vertical); Run Scooter también.
- **Un solo juego de prueba:** `juegos/getaway/60-modos.js`, 🎮 Modos en Turno Cero (portada, botón y ⏸ Menú): 🏁 Carreras (circuito o sprint con 3 rivales, récords), 🚵 Extremo (bajada en bici de montaña, saltos y derrapes), 📦 Mandados (tres entregas con reloj y paquete que se daña), 🚲 EnCicla (rebalanceo de estaciones, racha por la ciclorruta, multa por semáforo en rojo) y 🚇 Metro, tranvía y Metroplús (manejas el tren por la línea real y paras en el andén), más 🧪 Laboratorio (estilo, hora, clima y cualquier vehículo). Sin policía mientras dura un modo. `juegos/carreras/` y `juegos/extremo/` se borraron (su código vive en Turno Cero); Mandados queda solo como banco interno de pruebas (público simulado y capturas), fuera de la portada y de las entregas.
- **El Metro (MetroZero):** la sesión de El Metro ya publicó en paralelo la 3.1.0 «Fluido» con el manejo de EnCicla (APK 29). Esta sesión también lo había hecho, pero lo retiró para no pisarlo: en MetroZero solo quedan el motor 4.6.0 en `motor-city/` y `docs/INFORME-MOTOR-CITY-4.6.md`. En EnCicla otra sesión prepara la 2.1.0 en su rama: tampoco se avanzó su `main`.
- **Pruebas:** 145 Node y 157 en navegador; `pruebas/modos.mjs` juega los cinco modos de punta a punta y abre el mapa (reemplaza a `pruebas/carreras.mjs`); los hermanos, en verde con el motor 4.6.0 copiado.
- **Falta:** probar la sensación con las manos en un celular (autor); el globo en la misma escena 3D (C‑M31) sigue pendiente.

## 21-nov-2026 · 4.5.0 · PVS, modelos y ciudad pulidos, manejo que no se traba, efectos, rostros, Hunter Assassin, y los juegos Motor City y Extremo
- **El autor:** retocar modelos 3D, 2D y pixel; el PVS; Guatapé en los juegos hermanos; topografías, relieve, casas y edificios; luego, «mejor un informe detallado a cada repositorio y que sigan con su motor del Valle, solo compárteles el motor»; y en el motor y el juego de prueba, todo lo que falta, sin cambiar el mapa. Después: manejo y controles («ahí yace toda la jugabilidad»), rostros detallados, árboles con lógica, vehículos que suben por algunas cosas, la forma cenital de *Hunter Assassin* y explosiones, choques, derrapes y cosas rotas.
- **PVS de Quake (C‑M37):** `herramientas/pvs.mjs` hornea, para cada celda de 160 m, qué celdas se ven (horizonte de Comanche desde ojos en la calle y sobre las vías, 4 núcleos); `js/45-pvs.js` y la vista 3D lo usan con la cámara a ras de calle. Recorta 26 % en Manhattan y 28 % en Guatapé, sin fugas grandes (`pruebas/pvs.mjs`). Medellín se midió (15 %) y no se mete al HTML.
- **Modelos y ciudad:** generador 0.3.1 (carros con capó, cabina y baúl, rines, faros y espejos; personas con cara, manos y peinado; AO horneada; malla indexada); techos a cuatro aguas; terrazas con aires y escalera; coronas y agujas; relieve cercano a 10 m. El mapa no se tocó.
- **Peso y sin conexión:** GLB comprimidos (2 MB → 0,4 MB); `sw.js` con prueba (`pruebas/sin-conexion.mjs`).
- **Manejo (`docs/INVESTIGACION-MANEJO.md`):** deslizar contra la pared, pérdida según el ángulo, desatascar, asistencia que evita estrellarse (se apaga), derrape con freno de mano, andén, ladrillo, arena, nieve y roca suelta; la moto por escalas. Lo mismo para el modelo de bicicleta de los carros de Turno Cero, que era el que frenaba en seco.
- **Efectos y rotos:** `js/88-efectos.js` y `js/32-rotos.js`.
- **Rostros:** `js/71-rostros.js`, retratos en los diálogos y subtítulos de Turno Cero; caras en los modelos 3D.
- **Árboles:** nada en canchas, piscinas ni en la mitad de las plazas duras.
- **Turno Cero:** linternas que se cortan en los muros y cámara cenital en el sigilo a pie (*Hunter Assassin*), el carro destrozado arde y estalla, HUD en rejilla de 8 px.
- **Juegos nuevos:** `juegos/carreras/` (Motor City · Carreras) y `juegos/extremo/` (Extremo), mundo abierto en Guatapé con banderas de carrera; `pruebas/carreras.mjs`.
- **Pruebas:** 144 Node, 156 navegador, PVS, sin conexión, carreras y la historia entera de Turno Cero (Final A en 162 s, 0 errores); todo en la integración continua.

## 21-nov-2026 · 4.4.0 · Claude asume lo que dejaron las otras IA
- **El autor:** «Y ya ni lo harán, resuelve tú lo que falta».
- **Unidas las últimas entregas:**
  - ChatGPT: C‑M34 raster espacial (sectores de suelo y nivel de 1 km comprimidos, bajo demanda y con LRU);
  - Antigravity:
    - pool circular sin basura en `MC.Vida`;
    - escalador EMA con histéresis y niebla acoplada en `ResDinamica` (*Shadow of the Colossus*).
- **Turno Cero:**
  - **🎬 Modo cine (C‑M40, *The Getaway*):**
    - sin flecha ni minimapa;
    - las direccionales del carro marcan la próxima esquina de la ruta (a menos de 90 m);
    - al llegar se encienden las estacionarias.
  - **A pie (C‑M32):**
    - 🧱 cubierta: quieta y pegada a un muro, los guardias ven a 0,45 de la distancia;
    - 💨 esquivar (botón o Q): 3 m en 0,4 s sin que te alcancen a golpear.
  - **🕹️ Retro 1993 (C‑M39):** el COLORMAP de Doom (`js/47-colormap.js`):
    - paleta propia de 256 colores;
    - tabla RGB15 de 32 768 entradas;
    - 32 niveles de luz por distancia y por la noche;
    - unos 1,3 ms por cuadro.
- **EnCicla:** los 5 arreglos que describió Codex, con su regresión (ver su bitácora).
- **Run Scooter:**
  - 🛣️ «Run por la carretera de la nada» (C‑R40): costa, desierto, nevado y bosque de lagos, con arena, hielo y troncos;
  - el regalo diario se entrega solo, sin ventana;
  - el motor lo reimporta (`herramientas/importar-run.mjs`; las 12 adaptaciones aplican).
- **Probado:**
  - Node: 142, con el COLORMAP en § 23;
  - el contenido;
  - C‑M34;
  - Chromium;
  - EnCicla en verde;
  - El Metro: 100 partidas;
  - Run Scooter: 100 partidas.
- **Pendiente** (`CONTEXTO-RELEVO.md` § 5):
  - el PVS calculado por adelantado;
  - Guatapé en El Metro y EnCicla;
  - las crónicas de El Metro;
  - el globo en la misma escena;
  - el celular real.

## 21-nov-2026 · 4.3.0 · La auditoría móvil de Antigravity, arreglada; mundo abierto primero en los tres juegos
- **Unidas:**
  - **la auditoría de Antigravity:** `reportes/2026-11-21-gemini-clasicos-4.1.md` (G‑H25, G‑H26 y G‑H28, con 18 capturas) y el catálogo G‑H27 (`reportes/2026-11-21-gemini-tecnicas-clasicas-extra.md`);
  - **la caché del planeta de ChatGPT:**
    - cada ciudad se carga una sola vez aunque la pidan varias veces;
    - LRU con presupuesto;
    - la ciudad donde uno juega queda protegida;
    - pruebas `planeta-cache-cm34.mjs` y `planeta-cache-browser.mjs`.
- **Arreglos de la auditoría:**
  - **🏁 Arcade:**
    - en la ciudad, debajo del horizonte ya no queda el cuadro anterior (ni el «carro fantasma»);
    - sin costuras entre segmentos;
    - el haz de los faros de noche ya no quema el horizonte.
  - **Correr a pie en el celular:** ⚡ a pie ahora es correr (`js/33-controles.js`). Antes, con el dedo, Mara no pasaba de 1,53 m/s; ahora llega a 4,25 m/s.
  - **Sigilo:**
    - «agachada» solo cuando va casi quieta;
    - correr hace ruido también en pasto o en el andén;
    - los faros cuentan solo de noche y no atraviesan muros (`MC.DDA.bloqueado`);
    - la gema cambia de color (azul apagado → ámbar → amarillo) y la primera vez explica qué es.
  - **Menú ⏸:** ya no se corta arriba a 412 × 860 (lo empujaba un estilo en línea). Ahora queda centrado y se desplaza.
  - **⛰️ Vuelo:**
    - se reusan los búferes de la ventana anterior (sin 2,8 MB nuevos en cada cambio);
    - de noche, el carro lleva halo y los stops encendidos.
- **Mundo abierto primero en los tres juegos** (regla del autor, medida por Antigravity):
  - **El Metro:** ▶ Jugar entra directo a Ciudad Libre, y «Todos los modos» queda debajo. Sus íconos ya no dan 404.
  - **EnCicla:** ▶ Jugar entra directo al modo libre. «🏆 Oficios y modos» lleva al escalafón; la bienvenida y el personaje son opcionales.
  - **Turno Cero:** ya cumplía.
- **Probado:**
  - Node: 141;
  - el contenido de Turno Cero;
  - la caché del planeta en Node y en Chromium;
  - la batería de Chromium;
  - El Metro: 100 partidas, 0 errores;
  - EnCicla: en verde;
  - capturas a `412 × 860`.

## 21-nov-2026 · 4.2.0 · Las entregas de las otras IA unidas, recorte por región, la historia se encuentra en el mundo abierto
- **Unidas:**
  - **ChatGPT/Codex** (`ia/chatgpt/4-0-2-gemini-auditoria`, 13 commits):
    - el arte de Gemini en la portada (WebP adentro del HTML);
    - 6 GLB con UV y PBR;
    - una sola ciudad en memoria al viajar;
    - el globo en celular vertical;
    - piezas y humo también en 2D y en Raster.
  - **C‑M34** (`ia/chatgpt/cm34-cache-20261120`, 26 commits): Turno Cero carga los MC4 **por capas comprimidas bajo demanda**, con caché LRU de sectores de Manhattan. Pruebas en Node y en Chromium.
  - **Antigravity** (`ia/antigravity/motorcity-4.0`):
    - las técnicas clásicas probadas sobre datos MC4 reales: `experimentos/tecnicas-clasicas/`, con laboratorio interactivo y 6/6 pruebas;
    - `docs/MOTORES-CLASICOS-INGENIERIA.md` (RenderWare, *Driver*, Silent Hill, *Shadow of the Colossus*, Unreal…);
    - la verificación visual 4.0.3.
  - **Las paradas de carretera:** 56 (28 de Gemini y 28 de ChatGPT), con `id`, `nombre_es`, `nombre_en` y `rutas`. El generador las usa tal cual.
- **Motor:**
  - **recorte por región en el 3D (`js/45-gl.js`):**
    - lo que está más allá del muro de niebla no se dibuja (Silent Hill);
    - en las cámaras de manejo, lo que queda detrás de la cámara tampoco;
    - en tercera persona se dibujan **17–18 de 58 regiones**; las cámaras aéreas no se recortan.
  - **IA:**
    - los carros de la IA atropellan lo menor del andén (poste, banca, paradero, caneca, hidrante) en lugar de trancarse; árboles y rocas sí los paran;
    - cruzan las casillas de borde (ladrillo, o edificio sin edificio real encima).

    Esa era la causa de la prueba que a veces fallaba: el rival de la carrera chocaba con un ladrillo del borde. Ahora avanza 55–87 m en 6 s.
  - **⛰️ Vuelo sin pausa:** la primera ventana también se arma por franjas, con un aviso de carga. El peor cuadro baja de unos 300 ms a 24 ms.
- **Turno Cero:**
  - **la historia se encuentra en el mundo abierto** (`56-abierto.js`):
    - un 📖 en la calle y en el minimapa donde empieza el próximo capítulo, o donde quedó la historia;
    - al pasar cerca **solo avisa**; se juega si uno toca 📖 Historia;
    - si el capítulo es en otra ciudad, lo dice al entrar;
  - **la carrera callejera:**
    - la meta queda hacia adelante;
    - el rival sale en el carril de al lado, sin encimarse;
    - si todavía no tiene ruta, va derecho a la meta.
  - el HUD dice «🌎 Mundo abierto».
- **Probado:**
  - Node: 141;
  - el contenido de Turno Cero;
  - C‑M34 en Node y en Chromium;
  - la técnica clásica de Antigravity (6/6);
  - la batería de Chromium completa;
  - capturas a `412 × 860`.

## 21-nov-2026 · 4.1.0 · Motores clásicos: lo que hicieron Comanche, OutRun, Thief, Wolfenstein y Elite, rehecho para Motor City
- **El pedido del autor:**
  - investigar motores viejos que hoy son livianos pero potentes;
  - ver cómo los usaron los mejores juegos;
  - traer sus partes al motor.
- **Regla:** sala limpia. Se toman las ideas publicadas y se escribe el código desde cero. No se copia código GPL, ni de licencias propias, ni filtrado. Licencias y fuentes en `docs/INVESTIGACION-MOTORES-CLASICOS.md`.
- **`js/47-clasicos.js`:**
  - **🏁 Arcade (`MC.Arcade`):** la carretera pseudo-3D de Pole Position y OutRun, sobre la vía real:
    - proyección por segmentos con recorte en el plano cercano;
    - franjas fijas al mundo y lomas del relieve;
    - montañas en paralaje con el rumbo;
    - pinos, palmas y cactus según el bioma; postes; letreros de veredas;
    - edificios del mapa como cajas; carros y patrullas con sirena;
    - faros de noche;
    - en celular vertical, la cámara se ajusta para no abrir demasiado el campo.
  - **⛰️ Vuelo (`MC.VoxelSpace`):** el Voxel Space de Comanche:
    - mapa de alturas y de color desde el MC4, con los edificios encima y la luz horneada;
    - columnas con y-buffer de adelante hacia atrás;
    - la ventana nueva se arma por franjas, para no trabar el juego.
  - **`MC.Sigilo` (Thief):**
    - la gema de luz: sol, sombra de los edificios hacia el sol, postes de noche y faros;
    - el ruido que rodea los edificios (Dijkstra en una rejilla de 4 m).
  - **`MC.DDA` (Wolfenstein 3D):** las casillas exactas de un rayo.
  - **`MC.Semilla` (Elite):** nombres de veredas siempre iguales desde tres números de 16 bits.
- **Turno Cero: mundo abierto desde el principio.** Pedido del autor: «quiero mundo abierto desde el principio; el tutorial o el contexto de la historia es opcional».
  - En la portada, el primer botón es ▶ **Jugar · mundo abierto**: Medellín (la ciudad más liviana en memoria) o donde quedaste, sin tarjetas ni diálogos. En la VM tarda 1,7 s.
  - La historia es opcional: 📖 en la portada, el botón 📖 Historia en el juego, ⏸ Menú y la tecla H (seguir, empezar o repetir un capítulo).
  - La casilla «Entrar directo» salta la portada la próxima vez, solo si ya se aceptó el 18+. Con `?portada` vuelve.
  - El HUD dice «🌎 Mundo abierto».
- **Turno Cero (`juegos/getaway/55-clasicos.js`):**
  - en las misiones de sigilo hay una gema ◆ que brilla según la luz; en lo oscuro, los guardias ven a un tercio de la distancia;
  - correr a pie o el motor cerca hace que un guardia vaya a mirar («👂 Un guardia oyó tus pasos»);
  - en 🎥 Cámara están las cámaras 🏁 Arcade y ⛰️ Vuelo.
- **Probado:**
  - § 22 de `pruebas/prueba.mjs`:
    - el DDA visita las casillas `0,0 1,0 2,0 3,0`;
    - Elite da los mismos 64 nombres, 64 distintos;
    - la luz vale 0,96 a mediodía y 0,24 a medianoche bajo un poste;
    - un guardia ve a 9,7 m en lo oscuro y a 24 m a pleno sol;
    - el ruido rodea un edificio: 55 m de camino contra 34 m en línea recta;
    - el camino arcade queda 100 % en la calle;
    - el voxel pone edificios de hasta 56 m;
  - el banco ahora tiene 11 vistas;
  - capturas en Chromium `412 × 860` de Medellín y de la Autopista del Embalse, de día y de noche.

## 21-nov-2026 · 4.0.3 · Terminar las tareas de las otras IA antes de que se queden sin uso
- **El pedido del autor:** «ayúdalos a completar las tareas, están por quedar sin uso». Claude unió y terminó lo que dejaron a medias.
- **ChatGPT / Codex** (`ia/chatgpt/4-0-2-gemini-auditoria`):
  - se unieron sus 6 arreglos nuevos:
    - ocho lugares corregidos;
    - diálogos que se cancelan al pasar a Calle libre;
    - portada compacta y menú con fondo;
    - guardias que solo persiguen si ven;
    - lenguaje suave en singular y plural;
  - su prueba de la persecución a pie estaba en rojo en su propia rama: `AccionPie.ocluido` miraba cada 3 m y se saltaba muros de 2 m. Ahora mira cada metro y la prueba pasa.
- **Gemini / Antigravity:**
  - las 56 paradas (28 suyas y 28 de ChatGPT) quedan en `PARADAS_RUTA`, con la prueba ajustada a 8 por bioma;
  - del informe G-H21/G-H23 se suman, sobre lo de ChatGPT:
    - el contrato «El sapo» pasa a llamarse «El testigo incómodo»;
    - el lenguaje suave cubre los finales y concuerda en género y número (`jodida` → `complicada`, `cabrones` → `canallas`);
    - el botón `G SEÑUELO` de la escena 3D se acorta a `G CEBO`;
    - la ruta de `arte3d/pruebas-modelos.py` apunta a `arte/modelos/turno-cero/` (42/42).
- **El Metro, zonas Z1 y Z2 de Antigravity:** sus 6 errores de `412 × 860` quedan arreglados en `MetroZero/src/js/98-relevo-z1.js`. Detalle en la bitácora de El Metro.
- **EnCicla, lo de Codex:** sus arreglos de código no llegaron a GitHub; solo su ficha. Quedan anotados en `CONTEXTO-RELEVO.md` § 5 para que los suba.

## 21-nov-2026 · 4.0.2 · La IA que maneja de verdad, Run en Turno Cero, carreras y guardias a pie
- **Pedido:** «Continúa mejorando».
- **Hallazgos al probar una carrera:**
  - **los carros no tenían reversa:** frenar con el carro quieto lo dejaba en cero, y si el destino quedaba atrás, el modelo frenaba para siempre;
  - **`MC.Manejo.rutaA` unía el punto de salida y el de llegada con el primer y el último nodo en línea recta**, por encima de casas y laderas.
  - Las dos cosas afectaban a toda la IA (patrullas, banda y El Contador), al «tocar para ir» y al jugador (el joystick hacia atrás no daba la vuelta).
- **Motor:**
  - **reversa** en `ManejoCarro`: quieto, frenar es reversa hasta 8 m/s;
  - **vuelta en tres puntos** cuando el destino queda atrás;
  - **`rutaA` sigue la forma de la calle** al salir y al llegar, y cuesta por distancia sobre la vía (prueba: 0 tramos sobre casas);
  - **`MC.Manejo.pilotar`**, el piloto de la IA:
    - mira adelante en la ruta y frena según la curva que viene;
    - retoma la ruta nueva por delante (no vuelve al nodo de atrás);
    - con el destino atrás, gira en su sitio (arcade, solo la IA);
    - si se atasca, retrocede, y si se traba dos veces se reacomoda hacia la calle, sin cruzar casas;
  - los carros de la IA, sobre la calle, no chocan con árboles, postes ni bancas (`C.ia`).
  - **Medido:** en Medellín una patrulla recorre 1,7 km de ruta en unos 60 s, a unos 32 m/s; en Guatapé llega en 3 de 4 casos (el que falla arranca sobre una calle que los datos marcan como edificio).
- **Turno Cero:**
  - **Run en la ciclovía**, el modo de Medellín: 🛴 sobre una ciclorruta, a pie, en EnCicla, patinete, skate o patines; si sales con más de 300 m, la policía te pierde, y los puntos dan plata;
  - **carreras callejeras** contra un coupé dorado por la red vial real, con apuestas;
  - **guardias que persiguen a pie** con la alarma, golpean de cerca y se reducen con ✊;
  - **accesibilidad**: menos destellos, sin sacudidas de cámara y subtítulos grandes (con el lenguaje suave, en ♿ del menú);
  - las metas de los contratos solo caen en calles para carro.
- **Pruebas:**
  - 152 de 152 en verde, con la sección 21 (reversa y piloto) y la prueba de rutas que siguen la calle;
  - en Chromium, Run y la carrera;
  - el bot de la historia completa sin errores.


## 20-nov-2026 · 4.0.1 · Relevo entre IAs y mejoras de los pedidos 4.0
- **Pedido del autor:** «Retoma, continúa y termina: el HTML, el link, todo actualizado y siempre un documento de contexto con todo el plan, lo hecho y lo que falta (y que la otra IA haga el suyo). Retoma las nuevas peticiones y mejora el motor, el juego de prueba, el arte y la tecnología».
- **Relevo:**
  - `CONTEXTO-RELEVO.md` contiene el plan, el estado, lo hecho, lo que falta (con dueño), las reglas y la entrada de cada IA;
  - es obligatorio que cada IA deje la suya y le pida lo mismo a la siguiente;
  - se adoptó en el motor el protocolo `coord/` de Antigravity y Codex (ficha por agente y buzón donde solo se suma);
  - el documento único empieza por el relevo.
- **Motor:**
  - **luces de los GLB:** los faros y las luces traseras se encienden de noche, y cada modelo tiene un mínimo de luz propia (`Modelos.brillo`);
  - **abolladuras por zona** en los carros 3D (`op.dano` = frente, atrás, izquierda, derecha), con faro roto, a partir de los golpes;
  - `MC.Busqueda` guarda dónde se abolló cada rival y avisa al jugador (`abolladura`);
  - la sirena se apaga en el rival aturdido.
  - Esto avanza C‑M35.
- **Turno Cero:**
  - sonido de motor por capas de rpm y sirena con efecto Doppler (C‑M36);
  - dron policial en 3D con el modelo de Codex;
  - **reducción no letal a pie** de los guardias (✊), con la animación de golpe de Codex;
  - al alejar la cámara más allá del tope se pasa al planeta con animación (C‑M31, primera parte);
  - eventos de carretera al azar en Calle libre (banda, retén, emboscada, un camionero que paga);
  - tres contratos nuevos, uno de ellos contrarreloj;
  - arte de portada: ilustración SVG procedural con Manhattan, el Metrocable, la Piedra del Peñol y la carretera.
- **Pruebas:** en Node, faros y abolladuras; el bot de la historia completa sin errores; las capturas.


## 20-nov-2026 · 4.0.0 · El planeta y *Turno Cero*
- **Pedido del autor:**
  - «empieza con la creación del monstruo; nada de *family friendly*»;
  - «combina ese mundo con Guatapé y la mejor versión de Medellín y el valle, todo en un mismo planeta, con caminos largos en medio de la nada»;
  - y luego: «adapta todo lo nuevo que se agregó».
- **Lo nuevo de Codex, unido a la rama:**
  - *Turno Cero: Manhattan*, en `docs/GETAWAY-MANHATTAN-BIBLIA.md` y `docs/GETAWAY-ESPIONAJE-3D.md`;
  - las 13 referencias;
  - el prototipo 2D;
  - el generador de 42 GLB, con su CI.
- **`MC.Planeta`** (`js/13-planeta.js`):
  - un anillo con Nueva York, la Ruta del Atlántico (16 km), Medellín y el Valle, la Autopista del Embalse (12 km), Guatapé y la Carretera del Norte (15 km);
  - las carreteras se generan con `Generador.carretera` y tienen sus biomas;
  - las puertas son reales (los puentes George Washington y de Brooklyn, las autopistas Norte y Medellín–Bogotá, la vía a El Peñol);
  - vista de globo y horizonte curvo (`uCurv` en el sombreador).
- **`MC.Busqueda`** (`js/28-busqueda.js`):
  - búsqueda de 0 a 5 con los umbrales de Codex (15/35/55/70/85) y un tope de 4;
  - los rivales nacen fuera de la vista y van a la última posición vista;
  - tácticas seguir, cerrar y embestir, con empuje por masa;
  - disparos, púas, retenes y helicóptero con reflector;
  - cebo, pulso y disparos del jugador, y captura.
- **`MC.Modelos`** (`js/45-glb.js`):
  - lector GLB sin librerías;
  - los 42 modelos de Codex, guardados en `arte/modelos/turno-cero/` (CC0);
  - la cámara 3D los usa en carros, patrullas (con barra de luces), camionetas, guardias, retenes y contenedores.
- **Construcción:**
  - juegos con varios mundos (`"mundos"`; cada MC4 va en un `<script type="text/plain">`);
  - GLB dentro del HTML (`"modelos"`).
  - Además: `Vistas.liberar()` y el tema de interfaz «noche».
- **Turno Cero** (`juegos/getaway/`, 25 MB, 18+):
  - cinco actos y siete misiones por las tres ciudades;
  - artefactos T01, T02, T03, T05, T06, T08, T09, T11 y T04;
  - sigilo con conos de visión;
  - el metro, los cables, el tranvía y el Metroplús de Medellín para perder a la policía;
  - EnCicla, lancha en el embalse, robo de carros, talleres que reparan y repintan, y escondites;
  - Calle libre con contratos;
  - finales A, B y C según las pruebas y las decisiones;
  - lenguaje fuerte, con opción de suavizarlo.
  - El diseño está en `docs/TURNO-CERO.md`.
- **Pruebas:**
  - en Node, las secciones 19 (planeta) y 20 (búsqueda y GLB);
  - en Chromium, Turno Cero de Manhattan a Medellín por la Ruta del Atlántico;
  - un bot recorrió la historia completa hasta el final A en 161 s, sin errores.
- **Corregido en el camino:**
  - al cerrar un capítulo se saltaban capítulos (el último paso se completaba varias veces);
  - el Muelle 4 caía sobre el agua;
  - los subtítulos y el letrero de la carretera tapaban el joystick y las barras.
- **Lo último de Codex** (`b2fd2e4`: la escena 3D de acción y los actores con esqueleto) quedó unido e integrado:
  - **piel y animación glTF** en `MC.Modelos.posar`: huesos, matrices de enlace y clips con interpolación, en caché por cuadro;
  - Mara a pie y los guardias se animan en la cámara 3D, y Rook, Nadia, Noah y los intermediarios esperan en sus escenas;
  - su misión 3D autónoma se copia a `dist/juegos/` (`"extras"` en `juego.json`) y se abre desde la portada.
- **Pendiente:** medir en un celular real con GPU. Los nuevos pedidos para Gemini, Codex y ChatGPT están en `TAREAS-IA.md` § 4.0.


## 20-nov-2026 · C-M27 (parcial), dirección visual y catalogación
- Sombras solares proyectadas sobre el suelo en WebGL1 (sin texturas de profundidad), mezcladas antes que los volúmenes, con cache por celda de cámara y posición solar; prueba sintética en `pruebas/prueba.mjs`.
- G-H1: 14 capturas reales auditadas, avisos duplicados corregidos, HUD atenuado más legible, nombres protegidos frente a los botones y cierre real de diálogos por el capturador.
- G-H18: `contenido/nueva-york-lugares.json` generado desde NYC CommonPlace con 50 lugares, coordenadas e IDs; excluye instalaciones municipales internas y marca accesibilidad pendiente de comprobar.
- La tabla de estado vigente, con límites y prioridades, está en `docs/ESTADO-3.1.0.md`.
- **C-M27 requiere CI del nuevo commit y prueba en GPU física**; no se afirma rendimiento móvil ni tilt-shift terminado.


## 20-nov-2026 · 3.1.0 · Persecución optativa en Mandados
- C-M26: clase pública `MC.Persecucion` con patrullas y pilotos que recomputan rutas A* por calles, un seguidor y otro que busca cortar el paso. Motor físico de `MC.Cuerpo`, sin atravesar edificios por «IA» de línea recta.
- Reto voluntario de 90 segundos con botón para iniciar/salir; disponible en moto o carro, con huellas de vehículo en el mismo mundo 3D/2D, cámara de seguimiento sin saltos y captura si el jugador se detiene.
- Los casi choques con tráfico no dan puntos en contacto ni a baja velocidad; bonus de turbo de duración corta y máximo una recompensa por ID de vehículo.
- Comprobaciones deterministas de aparición fuera del jugador, física, bonos y cierre en `pruebas/prueba.mjs`. **Validado** en el commit `ff5977ec4`: CI [#44758766581](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/44758766581), con 131 tests Node y 141 en Chromium, incluido E2E de persecución. La evaluación en celular real sigue pendiente.


## 20-nov-2026 · 3.0.1 · Objetos de barrio y persistencia (ChatGPT)
- C-M29 / G-H17 (entrega parcial): 30 tipos de mobiliario urbano en `js/32-objetos.js` y tamaños **aproximados para diseño** en `contenido/objetos-gemini.json`.
- IDs estables por origen de los objetos: restauración de desplazamientos, velocidad, orientación y daño con `MC.GuardadoSectores`.
- Mandados guarda cambios de Guatapé periódicamente y al ocultar/cerrar la pestaña; los mundos aleatorios no heredan esos datos.
- Regresiones agregadas a `pruebas/prueba.mjs`. Comprobación aislada del código realizada; **batería Node/Chromium pendiente** en clon completo.
- Falta arte individualizado de cada objeto y medición con hardware móvil.


## 20‑nov‑2026 · 3.0.0 · Los tres juegos actualizados y Nueva York preparado (Claude Code)
- **EnCicla** (`src/js/97-motor30.js`):
  - la calidad automática del 3.0;
  - artilugios físicos a escala de sprite: conos de obra en las ciclorrutas y balones en las plazas, con su prueba.
- **El Metro** (`src/js/69-tutorial.js`): tutorial opcional «❓ Cómo se juega», que nunca sale solo y se puede saltar o apagar.
- **Run Scooter:** el tutorial ya no se impone en la primera partida; se pide en Ajustes.
- **Lo que sigue:** `docs/PROXIMO-NUEVA-YORK.md`, con «Getaway Nueva York» (Manhattan, el mundo de alrededor, el planeta redondo y la persecución) y las 10 reglas del feedback para todas las IA. Pedidos G‑H18, G‑H19, C‑A15, C‑M30 y C‑M31.

## 20‑nov‑2026 · 3.0.0 · Un solo mundo 3D y varias cámaras (Claude Code)
**Pedido:** el autor probó y lo sintió básico:
- las dimensiones mal ideadas;
- cosas en 2D que debían ser 3D;
- vistas como menús separados;
- casas sin fachada;
- cámara muy aérea y sin tope;
- todo el mundo cargado a la vez.

Pidió investigar #DRIVE, Pako Forever, Getaway, Reckless Getaway 2 y la distancia de GTA San Andreas. La investigación está en `docs/INVESTIGACION-CAMARA.md`.

**Lo que se hizo:**
1. **Mundo único 3D** (`js/45-gl3d.js`):
   - edificios con fachada: zócalo, ventanas con marco y vidrio encendidas de noche, puerta, balcones, cornisa, alero, pretil y tanque;
   - árboles low-poly que son los MISMOS de las vistas 2D (`MC.Arboleda`);
   - carros, busetas, motos y personas con detalle;
   - el suelo en 3D ya no trae árboles ni techos pintados.
2. **Cámaras aéreas sobre ese mundo** (`MC.Camara` perfiles `cenital`, `oblicua` y `maqueta`):
   - el mismo encuadre que la 2D;
   - más oblicua de cerca;
   - mirada adelante;
   - `persecucion` (se aleja, se inclina y se mece) y trauma.
   Sin GPU caen a su respaldo 2D.
3. **Periferia definida:** radio de carga y niebla según la cámara. Lo que se carga no se ve llegar.
4. **Topes de zoom, cámara continua y mapa grande:**
   - el zoom va de 2,6 a 22 px por metro;
   - al tope de cerca pasa a la vista detrás del jugador;
   - para ver todo, el mapa al tocar el minimapa.
5. **Rayos X del jugador** en las cámaras aéreas.
6. **Artilugios físicos** (`js/32-objetos.js`, `MC.Objetos`): conos, balones, canecas, cajas y vallas, con su prueba.
7. **Jerarquía:** una cámara de juego y la de detrás del jugador. Lo demás va en «Más vistas y filtros».

**Fluidez** (2.11, incluida aquí):
- `MC.DensidadLienzo`;
- la capa de suelo de la 2D;
- `Estilo.imprimir` medido en cada aparato.

Las vistas quedan entre 16,6 y 18 ms de mediana en un celular simulado sin GPU.

**Pruebas:** 137 en verde. Hay pruebas nuevas de la densidad dinámica y de los objetos físicos.

## 20‑nov‑2026 · 2.10.0 · Todo unido, más liviano y con las skills de los videos (Claude Code)
**Pedido:** «retoma y continúa, revisa los repositorios ya actualizados, une todo, mejora todo y optimiza todo, y añade nuevas peticiones para Gemini y ChatGPT». Llegaron 11 enlaces, y después «añade las skills y plugins de los videos y sigue desarrollando».

**Unir:**
- El Metro recibió el Motor del Valle 1.2.0 desde EnCicla. Su rama `plan-unico-el-metro` ya estaba dentro de la v2.0.0, así que no se fusionó.
- EnCicla recibió de `revolucion-v2` el alto contraste y el metro sin casas debajo (`src/js/96-accesible.js`).

**Optimizar:**
- `Estilo.imprimir` ya no lee la pantalla: usa `grayscale`, un patrón de umbrales al 50 % y `contrast(1000)`, con el respaldo por píxel a media resolución.
- Los atlas sin pérdida pasaron a WebP con calidad 88 y alfa sin pérdida. Mandados bajó de 8,2 a 5,1 MB.

**Mejorar:**
- El tramado del 1 bit y del cómic se ancla al desplazamiento del mundo con celdas de 1 px. Así se acaba el muaré de la maqueta.
- `Red.caminoEntre` (A* con varias salidas y metas) y `rutaA` corregido.
- `legacy-scan` de Modern Web Guidance: `toSorted`, `toReversed`, `replaceChildren` y `Promise.withResolvers`, con respaldo en `00-nucleo.js`.

**Skills:**
- `skills-externas.json` (Hallmark, Modern Web Guidance, find-skills y HyperFrames), con el commit revisado y la licencia de cada una.
- `node motor.mjs skills [--instalar --agente …]` y `.claude/settings.json` con los plugins.
- La skill `motor-city-skills-externas` y la política de navegadores.

**Desarrollar:** `MC.Publico` (`js/92-publico.js`) y `node motor.mjs publico`. Hay 4 perfiles con puntería, reacción, fuerza y paciencia propias, que siguen las calles con `rutaA`; el informe sale en `dist/publico.md`. Primer resultado:
- el abuelo, la gamer y el turista: «bien»;
- la niña: «revisar», atascada el 43 %. De ahí sale el encargo C‑M24.

**Lo que sigue:** G‑H10 a G‑H13, C‑M23 a C‑M25 y C‑A12 (`TAREAS-IA.md`).

## 20 de noviembre de 2026 · 2.9.1 · Persistencia por sectores

Se añadió `MC.GuardadoSectores`, con claves estables, cambios JSON por sector, transición entre sectores activos y dormidos, guardado atómico y migradores versionados. Las pruebas verifican retorno, migración y fallo de almacenamiento. La integración de esos cambios con los objetos y huellas de Mandados sigue pendiente.

La auditoría de los enlaces nuevos y las tareas abiertas está en `ENTREGA-CHATGPT-MOTOR-CITY-2.6.md`.


## 20‑nov‑2026 · 2.9.0 · Unión de la 2.8 (Claude) con la 2.7.1 (ChatGPT/Codex) (Claude Code)
Codex entregó la 2.7.1 en paralelo con la 2.8:
- 6 atlas de ChatGPT, con 676 cuadros;
- el agua precalculada en los MC4;
- el gancho `textura` y los charcos;
- el estilo de 1 bit con ruido azul;
- la caché de fachadas en la maqueta;
- los adaptadores de Godot y three.js probados;
- la auditoría C‑M1, con sus arreglos.

Se unió todo en la rama sin perder nada:
- las huellas y las palomas de la 2.8 conviven con los charcos de Codex;
- los faros y las luces de freno funcionan también con el vehículo de la piel de ChatGPT (`vehiculoArriba`);
- la cubierta sobre columnas y las ventanas de las casas de un piso pasan por la caché de fachadas;
- el hitstop se combina con la lluvia en el bucle de Mandados.

Son 12 estilos. Versión 2.9.0.

## 20‑nov‑2026 · 2.8.0 · La entrega maestra de referencias, al motor (Claude Code)
**Pedido:** el autor trajo `MOTOR-CITY-ENTREGA-MAESTRA.md` («prepara todo»). Reúne los 14 reels, los videos y el análisis de ChatGPT y de Gemini:
- 25 fichas;
- el peso y la vida;
- la arquitectura portable;
- el rendimiento en móvil y las fases.

**Lo que se hizo:**
1. La entrega quedó en `docs/referencias/` y como anexo del documento único. Su resumen, ficha por ficha y con lo que ya está en el motor, está en `docs/INSPIRACION-VISUAL.md` §1.
2. **Vida (R12, R19):**
   - palomas que comen en plazas, andenes y parques, y alzan vuelo cuando el jugador se acerca rápido (evento `fauna`);
   - huellas de llantas y pisadas en arena, tierra, nieve y barro (con lluvia, también en el pasto), que duran 4 minutos.
3. **Peso y luz (R13, R19):** faros de noche y luces de freno del jugador. El hitstop también corre en el bucle de Mandados.
4. **Filtros (R17, R22):** los estilos vintage, CRT y visión térmica, para 11 en total.
5. **Accesibilidad (§10.3, §13):** `MC.opciones.sacudida` y `particulas`, en Ajustes.
6. **Medir (§13, §14, R20):** `MC.Telemetria` con fps y tiempos de cuadro en p50, p95 y p99; en Ajustes → Telemetría, con la física del jugador. También calidad automática, baja, media o alta.
7. **Contratos (§12.3, §16):** `schemas/` (escena, puente y entidad, `schema_version: 1`) y `MC.Contratos.validar`. La tabla de los contratos mínimos de la entrega y dónde están en Motor City está en `docs/MOTORES-POTENTES.md`.
8. **Repartido en `TAREAS-IA.md`:**
   - Codex: C‑M20 (API de construcción por código y pincel de mundo), C‑M21 (suspensión, balanceo, cosas que se rompen, IK, tablero y taller con rayos X) y C‑M22 (guardado versionado y sectores);
   - ChatGPT: C‑A10 (tipografía propia) y C‑A11 (interfaz de libreta);
   - Gemini: G‑H7 (verificar las 13 URL y las 7 fichas que solo describe su informe) y G‑H9 (medición en un celular real con la telemetría).

9. **Llegó la entrega de Gemini (G‑H1…G‑H8)** y se unió a la rama. De sus capturas se corrigió:
   - la zona libre deja margen para la columna de botones (80 %): en su máquina, la prueba fallaba por 4 px;
   - `ui.aviso(texto, ms, clave)`: el aviso de la vista reemplaza al anterior y nunca queda desfasado;
   - ventanas encendidas en las casas de un piso;
   - las cubiertas sin muros se dibujan sobre columnas;
   - cebras sin cruzarse en «#»;
   - en Mi casa, el botón «Comprar» completo, la burbuja dentro de la casa y el rótulo de los cuartos pequeños;
   - la sombra horneada de las copas, más pequeña.

   También se sacaron las paletas de las obras colombianas de su lista. Wikimedia limita las descargas, así que algunas quedaron para después.
10. **Rendimiento:** las huellas se dibujan en lote (16 trazos en vez de cientos). En esta máquina nueva, la cenital de Medellín mide 14–16 ms tanto en la 2.7 como en la 2.8: no es una regresión, es el contenedor.

**Probado:** 125 pruebas:
- huellas y palomas;
- partículas apagadas por accesibilidad;
- telemetría en percentiles;
- la escena, el puente y la entidad pasan su esquema y uno roto no;
- los 11 estilos en Mandados.

Además se hizo una revisión visual de noche (faros), de las palomas y de los filtros nuevos.

## 20 de noviembre de 2026 · 2.7.1 · Arte a escala y adaptadores

Mandados incorpora seis atlas de ChatGPT con 676 cuadros. Los 997 cuadros del paquete de Gemini pasan el revisor tras reparar los recortes y márgenes. Guatapé y Medellín cargan su hidrografía desde MC4. Godot 4 y three.js abrieron escenas del motor.

El banco integrado pasó 130 pruebas. La maqueta midió 34,9 ms con CPU 4×, por encima de la meta de 20 ms. El informe enlaza las pruebas de los tres juegos, las capturas y los pendientes. [Entrega del motor compartido](ENTREGA-CHATGPT-MOTOR-CITY-2.6.md)


## 20‑nov‑2026 · 2.7.0 · Estilos gráficos, peso y vida, y motores potentes (Claude Code)
**Pedido:**
- 14 reels de referencia;
- «Necesito peso y vida en el motor, y que se pueda adaptar a motores más potentes.»
- «Estéticas de cómic, manga, anime y novelas gráficas.»
- «Investiga y aprende de las mejores obras visuales e inspírate en ellas. Recopila y adapta arte de verdad.»

**Lo que se hizo:**
1. **Reels:** se leyeron 4 de 14 sin iniciar sesión:
   - un RPG inspirado en Dragon Ball;
   - *Cairn*;
   - un *rover* en la web;
   - carreras cinematográficas tipo Dakar.

   Los otros 10 quedan para Gemini (G‑H7).
2. **`MC.Estilo`** (`js/16-estilos.js`): 8 estilos hechos de datos (mapa de color, tinta, trama, sombra, árboles, cielo y pase final):
   - realista y clásico;
   - **cómic**: tinta, semitono y onomatopeyas;
   - **manga**: grises, tramado y líneas de velocidad;
   - **anime**: *cel* en 6 bandas, línea fina, sombras azul violeta y cielo de Shinkai;
   - **novela gráfica**: tres tonos de papel y tinta, sombras negras, árboles en silueta y el rojo como acento;
   - **ukiyo-e**: paleta de Hokusai;
   - **acuarela**: papel y pigmento en el borde.

   Las losas, los muros, los techos, las sombras, el cielo y los árboles pasan por el estilo. En Mandados: 🗺️ Vista → 🖌️ Estilo.
3. **Arte de verdad:** paletas de 10 obras de dominio público bajadas de Wikimedia Commons (Hokusai, Hiroshige, Van Gogh, Monet, McCay, Mucha, Doré, la Comisión Corográfica y Winslow Homer), en `arte/dominio-publico/`. En el repositorio solo quedan los colores, con fuente y licencia.
4. **`MC.Vida`** (`js/88-vida.js`):
   - al aterrizar, el cuerpo se aplasta, la cámara se sacude según la caída y salta polvo;
   - el vehículo cabecea al acelerar y al frenar;
   - en los choques hay **hitstop** (60 ms; `MC.Bucle`);
   - bandadas de garzas y palomas con su sombra, que aletean a dos cuadros;
   - hojas que caen y salpicaduras;
   - el viento mece las copas de cerca;
   - onomatopeyas en los estilos dibujados.
5. **`MC.Exportar` y `MC.Puente`** (`js/89-exportar.js`) y `node motor.mjs exportar`: el mundo sale en **glTF 2.0** (terreno, edificios, vías y árboles, con colores por vértice), con alturas RAW 16 y escena JSON. El GLB de Guatapé:
   - pasa el **validador de Khronos con 0 errores y 0 avisos**;
   - three.js lo dibuja tal cual.
6. **Investigación:** `docs/INSPIRACION-VISUAL.md` (Spider‑Verse, Arcane, Shinkai, Ghibli, *Sin City*, Moebius y *ligne claire*, *Obra Dinn*, Vlambeer, Disney y ukiyo-e, con fuentes) y `docs/MOTORES-POTENTES.md` (Godot, Unity, Unreal, Blender y three.js).
7. **Tareas nuevas** en `TAREAS-IA.md`:
   - Gemini: G‑H7 (describir los reels) y G‑H8 (40 obras de dominio público, también colombianas);
   - ChatGPT: C‑A8 (láminas guía de los estilos) y C‑A9 (personaje en *cel*);
   - Codex: C‑M18 (Godot, Unity, Unreal y una vista three.js o WebGPU) y C‑M19 (1 bit con trama estable).

**Probado** (123 pruebas):
- estilos (manga en grises, novela con acento, ukiyo-e con la paleta de Hokusai);
- vida (aterrizaje, partículas y bandadas);
- un GLB bien formado;
- los 8 estilos en Mandados, sin errores.

La maqueta de Medellín, con la CPU 4× más lenta, mide 31 ms.

## 20‑nov‑2026 · 2.6.0 · Estilo realista familiar, árboles de pie y tareas de cada IA (Claude Code)
**Pedido:**
- «Haz una revolución para que los gráficos sean más realistas: desde la vista cenital los árboles se ven como tapetes en el suelo.»
- «Deja el estilo *family friendly*, pero dale más realismo, rudeza y crudeza.»
- «Los tutoriales deben ser opcionales.»
- «Copia todos tus pedidos en los repositorios para que cada uno continúe.»
- «Gemini con Antigravity pasa a *hydrogen*: déjale las tareas fáciles. ChatGPT con Codex sigue con *astra*: encárgale mejores pedidos; GPT genera mejores imágenes.»

**Lo que pasaba:** los árboles eran discos pintados en el piso de las losas. Desde una vista inclinada, el piso se aplasta y los discos quedaban como elipses acostadas: «tapetes».

**Lo que se hizo:**
1. **`MC.Arboleda`** (`js/29-arboleda.js`):
   - los mismos árboles (y los mismos con que se choca) se levantan en la maqueta, la oblicua y la lateral: tronco que se afina, ramas, copa de lóbulos con luz de arriba a la izquierda, hojas, y flores en los guayacanes;
   - desde arriba, la copa tiene volumen;
   - 6 especies (guayacán amarillo y rosado, ceiba con raíces tablares, mango, urapán y monte), 3 variantes cada una;
   - sprites horneados una vez, con versiones reducidas y copia nocturna;
   - sombra según el sol de cerca, y la sombra bajo la copa horneada en el piso.
2. **`MC.Rudeza`**, horneada en las losas (no cuesta por cuadro):
   - asfalto con parches, grietas, manchas de aceite y alcantarillas;
   - centro de carril más gastado;
   - andén de baldosa con bordillo;
   - pasto con parches secos y verdes;
   - tejas de barro en hileras y planchas con humedad;
   - grano;
   - paleta 30 % menos saturada.

   Además, los muros tienen la base sucia y sombra bajo el alero.
3. **`MC.estilo`** (`'realista'` por defecto o `'clasico'`) y el selector 🖌️ en Vista.
4. **Tutorial opcional:** ya no se abre solo; está en la portada («❓ Cómo se juega (opcional)») y en ⚙️ Ajustes.
5. **Tareas de cada IA:**
   - **`TAREAS-IA.md`** en los cuatro repositorios;
   - Gemini («hydrogen»): G‑H1…G‑H6, tareas fáciles;
   - ChatGPT («astra»): arte C‑A1…C‑A7 y código C‑M13, C‑M16, C‑M17…;
   - `node motor.mjs capturas` y `revisar-arte` para que las tareas fáciles sean comprobables;
   - el gancho `arbol` para el arte de ChatGPT.
6. **Rendimiento:** la maqueta de Medellín con la CPU 4× más lenta mide 30–38 ms (el límite es 40). Los árboles de pie se ralean parejo si son muchos, y con calidad media salen desde un poco más cerca.

**Probado:** 119 pruebas:
- los árboles que se ven son los que chocan;
- Mandados en un celular táctil: tutorial opcional, árboles de pie y arte cargado;
- la CPU 4× más lenta.

Capturas de día, tarde y noche en la maqueta, la cenital y la lateral.

## 19‑nov‑2026 · 2.5.1 · Mandados jugable de verdad (Claude Code)
**Pedido:** «Traté de probar el minijuego pero es injugable. No hay controles de verdad, no se puede mover nada. No está completamente liberado porque hay que pagar cosas. Mejóralo con lo nuevo. ¿Ya están todos los pedidos en el repositorio?»

**Lo que pasaba:**
- El personaje sí se movía, pero la cámara estaba tan lejos que en un celular medía unos 3 píxeles.
- El joystick era invisible.
- Por eso parecía que nada respondía.
- Además, casi todo costaba plata.

**Lo que se hizo:**
1. **Cámara cerca:** unos 45 m en el lado corto de la pantalla, en celular y en computador. El jugador tiene un **anillo verde con flecha**.
2. **Joystick visible** abajo a la izquierda (`ui.joystick`), con la guía «Arrastra para moverte» (en computador: «Flechas o WASD»).
3. **Botones de acción** redondos abajo a la derecha (`ui.accion`): ⤒ saltar y ⚡ turbo; 🔽 bajar y 🔼 subir aparecen en el agua o en el aire.
4. **Flecha al objetivo** con la distancia (`MC.UI.indicador`), siempre dentro de la zona libre, sin tapar la interfaz.
5. **Modo libre**, prendido por defecto: los 34 vehículos, la lancha, la gasolina, la casa, los lugares y el modo alcalde son gratis. Se apaga en ⚙️ Ajustes.
6. **Tutorial** «Cómo se juega» al empezar, y otra vez desde Ajustes. Los menús quedaron en **Vista** (vistas, pixel y zoom) y **Ajustes** (modo libre, controles y rescate).
7. **El primer mandado empieza cerca**, y la distancia crece con cada entrega.
8. La interfaz:
   - las barras pasaron arriba y la velocidad, abajo al centro;
   - la tarjeta del mandado lleva el título en una línea y, primero, la distancia y el tiempo.
9. **`docs/PEDIDOS.md`:** cada pedido del autor, su estado y dónde quedó. Hay 55 hechos, 2 que dependen de afuera y 3 pendientes con dueño.

10. **Llegó la entrega de Gemini** (`ENTREGA-GEMINI-MOTOR-CITY-2.5.md`, G‑M0…G‑M15) y quedó integrada:
    - el arte, extraído a `arte/gemini/`: 10 atlas WebP, manifiesto, 53 íconos, 30 hitos y paletas;
    - `MC.Pieles` lo instala como piel con respaldo procedural en cada gancho, a la medida del motor y con una copia nocturna;
    - en Mandados se usan los árboles del trópico, los props, las rocas, las fachadas y los muebles, con el selector 🎨 Arte en Vista;
    - el personaje, los vehículos y los animales siguen procedurales, porque los de Gemini no vienen a escala;
    - la revisión está en `arte/gemini/LEEME.md`.
11. **De la auditoría de Gemini** se corrigió:
    - la leyenda de las capas de datos (`ui.leyenda`);
    - las etiquetas de los cuartos, ahora en la esquina;
    - las ventanas de noche en las casas bajas;
    - la maqueta, sin el corte de tierra de la vista lateral;
    - las barras, con fondo.

    También apareció un `//` que desde la 2.2 anulaba `mision.hidden` y el `aria-live` del aviso.
12. **De la auditoría de Codex** (`docs/AUDITORIA-MOTOR-CITY-2026-11-19.md`): las pruebas usan el Chromium del sistema si Playwright no trae el suyo, o el que diga `MC_CHROMIUM`. Quedan anotados, con su dueño:
    - la maqueta, que midió 44,7 ms en su máquina y aquí 27–29 ms;
    - el test de WebRTC de EnCicla.

**Probado** (118 pruebas). La nueva, en un celular táctil emulado (412 × 860), comprueba:
- aparece el tutorial;
- todo es libre y gratis, con 34 vehículos;
- el joystick se ve;
- arrastrarlo mueve al personaje unos 4 m en 2 s;
- la cámara da 9 px por metro;
- el primer mandado está a menos de 900 m;
- el arte de Gemini carga (10 atlas, de día y de noche) sin sprites faltantes.

En computador, las flechas y WASD mueven y giran.

**Falta:** probarlo en un celular real.

## 19‑nov‑2026 · 2.5.0 · Entrar al agua (Claude Code)
**Pedido:** «Añade la capacidad de poder entrar en el agua».

**Lo que pasaba:** en la 2.4 solo se entraba a pie. Mandados empieza en bici, así que el juego frenaba en la orilla.

**Lo que se hizo:**
1. **Bajarse en la orilla:** con un vehículo, al empujar 0,6 s hacia el agua honda (o con «🏊 Al agua»), uno se baja, el vehículo queda **parqueado en la orilla** y se entra al agua. Al volver: «Subirse».
2. **Nadar y bucear:** «🤿 Bucear» (Z o Ctrl) baja hasta medio metro del fondo; «⬆️ Subir» (espacio) sube; quieto, se flota hacia arriba.
3. **El aire:** dura ~35 s bajo el agua y se recupera arriba. Sin aire, la persona sube sola y no vuelve a bajar hasta tomar algo de aire.
4. **Poses** de crol y de buceo, el agua tapando el cuerpo, burbujas y la pantalla azul con rayos de luz bajo el agua.
5. **Lancha:** se alquila en el garaje si hay agua honda a menos de 30 m. Con «⚓ A tierra» uno se baja a la tierra firme más cercana y la lancha queda amarrada.
6. **Ocurrencias:** ya no «arregla» al que bucea como si estuviera bajo el piso.

**Probado** (117 pruebas):
- la bici se queda en la orilla de Guatapé y se entra nadando;
- se bucea con aire limitado y, sin aire, se sube aunque se siga oprimiendo «bajar»;
- se sale del agua y se vuelve a la bici;
- la lancha navega, desembarca y queda amarrada;
- en Mandados, el botón «Al agua» aparece en la orilla y funciona.

## 19‑nov‑2026 · 2.4.0 · Montañas, rocas, agua y límites de paso (Claude Code)
**Pedido del autor:** un sistema de montañas, rocas y tipos de terreno; agua en lagos, ríos, playa y mar; y límites de movimiento que no rompan la verosimilitud («el personaje pasa por encima de cosas que no debería»).

**Lo que se encontró** (por qué se atravesaban cosas):
1. Sobre las casillas de calle no se revisaban los edificios.
2. Los edificios de los sitios y los emblemáticos no chocaban.
3. Los árboles de las losas solo eran dibujo.
4. Postes y bancas no chocaban.
5. El agua era «sí o no», sin profundidad.
6. La pendiente frenaba, pero nunca bloqueaba.

**Lo que se hizo:**
1. **`MC.Terreno`:**
   - análisis del agua: componentes, tipo (mar, lago, río, quebrada) y distancia a la orilla, con la profundidad que sale de ahí;
   - reglas de paso por clase con su motivo: a pie se vadea y luego se nada; bici, moto, carro y camión tienen un límite de agua; la lancha necesita calado;
   - pendiente máxima fuera de las vías (subir y bajar barrancos);
   - roca, monte, arena y nieve según el vehículo;
   - borde del mundo;
   - obstáculos: edificios también sobre la calle si uno se mete más de 1 m, sitios y emblemáticos, los mismos árboles que pintan las losas, mobiliario, naturaleza, y tráfico y gente si el juego los pasa.
2. **`MC.Naturaleza`:** rocas (las grandes chocan), palmas, frailejones en el páramo, arbustos y juncos.
3. **Generador:**
   - lagos por llenado de prioridad (Barnes, 2014), solo los grandes y hondos, de superficie plana y con desagüe;
   - el mar a nivel 0;
   - los pueblos no se construyen sobre los lagos;
   - los charquitos sueltos se limpian.
4. **Dibujo:**
   - el agua toma color por tipo y profundidad, con espuma en la orilla;
   - la roca asoma en las laderas de más de 65 %;
   - brillos que se mueven sobre el agua;
   - vadear y nadar se ven, en lateral y en cenital.
5. **Mandados:** el agua se mide al cargar; dice por qué no se pasa (🌊, ⛰️, 🌳, 🪨) y avisa al nadar; nadar cansa; el tráfico y la gente estorban.

**Probado** (115 pruebas):
- el embalse de Guatapé es lago, de 0,3 m en la orilla y 16,6 m adentro;
- Medellín tiene su río;
- caminando hacia el embalse se termina nadando;
- la bici no entra a lo hondo y la lancha no anda en lo pando;
- el carro no sube una ladera de 68 % fuera de la vía;
- no se atraviesan los emblemáticos, los postes ni los árboles;
- los lagos generados son planos, el mar está a 0 m y nada de naturaleza cae sobre las vías.

## 19‑nov‑2026 · 2.3.0 · La ciudad como SimCity, Los Sims, Cities: Skylines y Townscaper (Claude Code)
**Pedido del autor:**
- estudiar esos juegos y sus motores: cómo crean entornos, ambientes, sombras y detalles de una ciudad;
- añadirlo al motor, porque es crucial para cómo se crea;
- entregar **un solo documento** con todo (contexto, código a usar y plan de cada IA), el minijuego, el HTML y el link.

**Lo que se hizo:**
1. **Sombras del sol** por hora en las vistas 2D y en el raster: casco convexo en caché, recorte de techos en cenital y oclusión de contacto en las losas. Probado: a las 12 h la sombra mide 0,13 m por metro de altura; a las 16:30, 2,4 m y hacia el oriente; de noche, nada.
2. **Mobiliario urbano** por vía, con azar fijo: cerca del Coltejer, 269 postes, 206 árboles, 30 cebras, 45 bancas y 11 paraderos, ninguno dentro de un edificio. **Luces de noche** en charcos cálidos.
3. **Fachadas por reglas** (WFC) en ciudad 3D, maqueta y lateral: locales, vitrinas y puerta abajo, balcones alineados y muros ciegos.
4. **`MC.Urbe`:**
   - campos de 40 m (valor, ruido, contaminación, verde, servicios y transporte);
   - zonas de 8 m junto a las calles;
   - demanda RCI que responde a lo que se construye;
   - lotes que crecen mirando a la calle y suben de nivel;
   - energía y agua con capacidad (GlassBox);
   - predial y mantenimiento en el libro;
   - capas de datos encima de las vistas.

   Un parque sube el valor de 45 a 60.
5. **Los Sims:** objetos que anuncian necesidades, `MC.Habitante` (con hambre va a la nevera o a la estufa) y ambiente de la casa (decorar lo sube). Ninguna casa queda sin cocina ni cama.
6. **Townscaper:** WFC, autotile (4, 8 y esquinas) y rejilla irregular relajada.
7. **Paisaje sonoro:** tráfico, pájaros, grillos, lluvia, truenos, viento, agua y gente.
8. **Mandados:** 🏙️ modo alcalde (capas, zonas, parque, colegio, planta solar y resumen), casa con alguien que vive en ella y menú de sonido.
9. **Ganchos de arte** `prop`, `fachadaModulo` y `mueble`.
10. **Documentos:** `docs/DOCUMENTO-UNICO.md` y `node motor.mjs documento` (→ `dist/MOTOR-CITY-TODO.md`). `PLAN-IAS` y `PETICION-*` ahora apuntan ahí.

**Cifras** (CPU 4× más lenta, con sombras y mobiliario):

| Vista | ms |
|---|---|
| Cenital | 8–10 |
| Ciudad 3D | ~15 |
| Maqueta | ~27 |
| Lateral | 14–20 |

La calidad automática baja el detalle si hace falta. Bajar la maqueta a menos de 20 ms es el encargo C‑M13. 109 pruebas en verde.

## 19‑nov‑2026 · 2.2.0 · GPU virtual, mi casa, lugares, historias y vista lateral (Claude Code)
**Pedido del autor:**
- una solución a la tarjeta gráfica;
- mejor física en puentes y cámara;
- ver las vistas centrales de lado, estudiando FEZ, Little Nightmares y Monument Valley;
- sprites;
- interfaz con psicología, que no estorbe;
- estudiar los mejores motores;
- historia con diversión, reflexión y conciencia;
- ocurrencias;
- manual, optimización y tipos de controles;
- la casa del jugador por su dirección, con interiores únicos y diseñables;
- talleres, tiendas y más lugares;
- historias procedurales, No Man's Sky y tamaños proporcionales.

**Lo que se hizo** (todo con pruebas; 103 en verde, también en Chromium):
1. **GPU virtual** (`05-gpu`, `44-raster`):
   - perfil del aparato;
   - resolución dinámica PI y bucle de paso fijo;
   - **3D por software en Canvas 2D**: 15–25 ms, contra 70–90 ms del WebGL por software.
2. **Física de niveles por superficies:** se sube por la rampa y se pasa por debajo, probado en 5 puentes reales. Tiempo de coyote y memoria del salto.
3. **Cámara** con resortes críticamente amortiguados, brazo con choque (edificios, cerros y tableros), FOV por velocidad, trauma y giros animados.
4. **Vista lateral:** casa de muñecas, giro de a 90° (FEZ) y rayos X. La ciudad 3D también se inclina hasta quedar de lado.
5. **Manejo** (curvas, giro según la velocidad, asistencias y 7 esquemas), **sprites**, **escala real** (los 35 vehículos validados) e **interfaz** por zonas: columna arriba, atenuación, cola de avisos, foco y cine. `MC.UI.verificar` prueba que nada tape el centro.
6. **Interiores** con 8 estilos, cuartos opcionales, decoración, catálogo de 22 muebles y lugares nuevos (taller, tienda, centro comercial, biblioteca y restaurante).
7. **Mi casa** (`49-hogar`):
   - lee la nomenclatura colombiana y la ubica en las calles reales, sin internet;
   - acierta «Calle 50 # 52‑20» en La Candelaria y elige el municipio correcto si se dice;
   - el jugador diseña su casa y la compra cuadra en el libro.
8. **Lugares jugables y desgaste** (`82-lugares`): 195 lugares en Guatapé, con talleres que reparan y mejoran, tiendas con energía y bibliotecas con datos reales.
9. **Historias** (`85-historias`): storylets en tres pilares, director de ritmo, encargos procedurales y **ocurrencias** con corrección y reporte sin datos personales.
10. **Cosmos** (`13-cosmos`): estrellas con abundancias reales, planetas con Kepler, gravedad, temperatura y atmósfera, mundo jugable, criaturas verosímiles y relieve infinito.
11. **Mandados** con todo lo anterior.
12. **Documentos:** `docs/MANUAL.md`, `INVESTIGACION.md`, `OPTIMIZACION.md`, `PLAN-IAS.md` y las peticiones 2.2 a Gemini y ChatGPT.
13. **Web:** portada `index.html` + `.nojekyll` en `main`, porque Pages sirve `main`. La 2.0 se fusionó a `main` con el PR #1 del autor.

**Falta:** las entregas de Gemini y ChatGPT, medir en un celular real, la migración de cada juego a `motor-city/` (sus IAs) y la 2.3 (ver `docs/PLAN-IAS.md`).

## 19‑nov‑2026 · 2.1.0 · Motor City crece (Claude Code)
- Nombre: solo «Motor City»; los juegos lo reciben en `motor-city/`.
- Ciencia, economía, generador de mundos, territorios (`geo/territorio.py` con Guatapé), clima global, seres, taller, IA y población, interiores, música, interfaz y mecánicas.
- Minijuego Mandados; plantillas, `nuevo`, `reporte`, skills `motor-city-*` y `CONTRIBUIR.md`. 80 pruebas.

## 19‑nov‑2026 · 2.0.0 · nace Motor City (Claude Code)
**Pedido del autor:**
- Hacer un solo motor de mundo abierto según el *Plan del Mundo Abierto del Valle*, en el repo nuevo `motorcity`.
- Que quede listo para cualquier ciudad y para los juegos que vienen: *Motor City* (carreras) y *Extremo* (deportes extremos).

**Lo que se hizo:**
1. **Revisión:**
   - se clonaron y probaron los tres juegos en sus ramas más nuevas;
   - EnCicla v2.0.1: 97 ✓;
   - El Metro v2.0.0: 100 partidas, 0 errores;
   - Run Scooter v2.5.0: simulación de 100 partidas, bien;
   - se jugaron y capturaron sus vistas.

   **Hallazgos:**
   - Run Scooter es **WebGL propio**, no Canvas 2D como decía el plan.
   - El Metro ya integró su entrega (v2.0.0), pero su motor 1.2.0 sigue en la rama `motor-valle`.
2. **F1 · Mundo 2.0:**
   - `herramientas/fusionar.mjs` junta en `datos/medellin/mundo.mc4` (6 MB, 16 capas) los datos de EnCicla (10 m) y de El Metro (metros);
   - el cargador `js/10-mundo.js` trae todas las consultas.

   Cifras:
   - 639.457 huellas;
   - 2.193 pasos con nivel (el viaducto sale de los rieles reales);
   - 31 líneas;
   - 133 estaciones EnCicla;
   - 45 lugares y 30 hitos enlazados.
3. **Redes:** grafo de cruces sobre las vías reales (`js/11-red.js`): A\*, recorridos sin fin y la salida que continúa.
   - Ciclorrutas: 123 km.
   - Red conectada: 34.173 nodos.
4. **F5 · Reglas del mundo:**
   - reloj y festivos de Colombia;
   - cielo con el sol y la luna reales;
   - clima por temporadas, igual para todos;
   - transporte con horario real y determinista;
   - tráfico con semáforos reales;
   - huevos de pascua.
5. **F2 · Lo físico:**
   - personaje único con esqueleto de poses;
   - 35 vehículos (con los que vienen para Motor City y Extremo);
   - física con pendiente, choques, puentes por sus extremos, saltos, vuelo y agua;
   - controles de teclado, táctil y gamepad;
   - una cámara para todas las vistas.
6. **F3 · Vistas:**
   - cenital, ciudad 3D y maqueta 2:1 con una sola proyección y las losas en caché;
   - **panorámica de perfil**, que junta la de El Metro y la de EnCicla y suma la fila real de edificios, las siluetas de los emblemáticos, el viaducto con trenes reales, los cruces con nombre, el primer plano y el fondo suavizado;
   - WebGL (tercera y primera persona, dron y cine);
   - pixel en todas;
   - transición y calidad automática.
7. **F4 · Run en la ciclovía:**
   - se importa RunRunZero 5b2f85d casi idéntico, con 12 parches comprobados;
   - lomas y curvas reales;
   - esquinas en los cruces reales, que doblan el mundo;
   - cielo y lluvia del mundo;
   - se sale en el mismo punto.
8. **Banco de pruebas** `dist/motor-city.html` y **54 pruebas** (`node motor.mjs prueba --navegador`). Con la CPU 4× más lenta, la mediana del dibujo es:

   | Vista | Mediana |
   |---|---|
   | Cenital | 4,1 ms |
   | Ciudad 3D | 8,6 ms |
   | Maqueta 2:1 | 17,8 ms |
   | Panorámica | 7,3 ms |
9. **La tubería 1.x se mudó aquí:** `geo/`, `capas/`, `motor.mjs` y `js/valle.js` sin cambios. `build.py` y `fetch.py` ya leen la ventana de cualquier ciudad (`CIUDAD=ciudades/x.json`).
10. **Documentos:**
    - `MOTOR.md` (el contrato 2.0) y `CONTEXTO-IA.md`;
    - migración de EnCicla y de El Metro;
    - receta para otras ciudades y visión de los juegos que vienen;
    - peticiones de arte y auditoría para Gemini y ChatGPT.
11. **Juegos:**
    - se sincronizó el motor 2.0 en `motor-valle/` de EnCicla y de El Metro, sin cambiar su código ni sus datos;
    - en cada repo hay una nota `docs/CONTEXTO-MOTOR-CITY.md` y una entrada en su bitácora;
    - sus pruebas siguen en verde.

**Errores encontrados y corregidos en el camino:**
- La tabla de capas se pisaba con el `n` de los edificios.
- El inflador entraba en un bucle sin fin con datos truncados.
- Había una llave de más en `45-gl.js`.
- `[hidden]` no ocultaba la pantalla de carga.
- La conversión de grados a metros estaba mal.
- Faltaba un nulo en los cruces de la panorámica.
- Un color `rgba` daba negro.
- En el pixel, las etiquetas salían gigantes.

**Lo que sigue:** ver `CONTEXTO-IA.md` §5.

## C-M34 · 20-nov-2026 · Entrega candidata de ChatGPT (NO PUBLICADA EN MAIN)

Rama: ia/chatgpt/cm34-cache-20261120. Motor 4.0.3 base sin incremento de versión.
- MC.Sectores1km: precarga de sectores por cercanía al centro con presupuesto LRU estable, rechazo de coordenadas y configuración inválida.
- Test nuevo: pruebas/sectores-cm34.mjs (5/5 grupos Node locales); paso añadido a motor-city-qa.yml.
- Investigación aplicada a futuras versiones: Build, Quake/PVS, GTA III/LOD, Godot/HLOD; separación entre caché ED1 y streaming MC4 real.
- Informe técnico y evidencias: reportes/2026-11-20-chatgpt-cm34-sectores-y-motores.md.
- Pendiente: CI completa, mediciones GPU reales, streaming MC4 por chunks y revisión por Claude antes de integrar.

## C-M34 · Continuación · paquetes MC4 offline por capas (PR #9, candidato)

- API nueva compatible `MC.Mundo.desdePaquete` / `cargarPaquete`; decodificación de capas comprimidas a pedido.
- Builder opt-in `mundos_capas:true` particiona el contenedor MC4 existente por capas sin alterar el formato ni sus bytes, mantiene HTML único sin internet.
- Turno Cero usa el nuevo formato para Nueva York, Medellín y Guatapé; el cargador monolítico anterior sigue como respaldo.
- Nuevas pruebas Node de equivalencia byte a byte y Chromium de juego real (`pruebas/paquete-capas-*.mjs`), añadidas a CI.
- Guía `docs/MC4-CAPAS-OFFLINE.md`; informe `reportes/2026-11-20-chatgpt-cm34-sectores-y-motores.md`.
- **No se fusionó ni incrementó versión.** Mantener pendiente hasta CI, benchmark JS Heap/CPU y GPU física. Todavía NO son sectores geográficos de 1 km.
## C-M34 · ChatGPT · Motor City 4.1 · caché multicidad sin cargas duplicadas
Rama `ia/chatgpt/planeta-cache-410-20261121`, basada en `main` 4.1.0: single-flight asíncrono por ciudad, política LRU real, protección de mundo activo, `maxMundos` y métricas `diagnosticoCache()`. Turno Cero llama a `planeta.fijar(id)` al llegar. QA Node (7 casos) y Chromium offline integrado en GitHub Actions. Documentación: `docs/PLANETA-CACHE-CONCURRENCIA.md`, `reportes/2026-11-21-chatgpt-planeta-cache-410.md`. Estado: candidato para revisión, sin mezclar con PR #9 ni fusionar en main antes de pruebas.

## 21-nov-2026 · ChatGPT · C-M34 streaming territorial (PR #11, rama 4.2)

- El MC4 original se mantiene intacto, pero `suelo` y `nivel` se empaquetan por sectores de aproximadamente 1 km y se decodifican bajo demanda. `MC.RasterMC4` contiene LRU de 16 sectores por raster, bordes parciales, `u8/i8` y materialización compatible con `Mundo.capa`.
- `Mundo.desdePaquete/cargarPaquete` recibe proveedor opcional de sectores; el constructor y Turno Cero activan `mundos_rasters:true`; el HTML sigue offline y el resto de capas MC4 conserva sus bytes originales.
- Portada de la PR #10 a `main` 4.2: `Planeta` deduplica cargas, usa LRU, protege el mundo activo y `liberarExcepto` descarga mundo anterior e invalida rutas. Un contador de época impide resucitar cargas antiguas tras cambiar de ciudad.
- QA: `raster-sector-cm34.mjs`, `paquete-capas-cm34.mjs` (equivalencia byte a byte de Manhattan/Medellín/Guatapé), `planeta-cache-cm34.mjs` (9 casos), `getaway-contenido.mjs` actualizado a la nueva API, más Chromium offline. CI del último commit pendiente de confirmación; no mezclar runs anteriores.
- Guía: `docs/MC4-STREAMING-TERRITORIAL.md`; informe: `reportes/2026-11-21-chatgpt-cm34-streaming-territorial.md`; relevo en `coord/buzon/20261121-1015-chatgpt-cm34-spatial.md`.
- **Sin merge ni nueva versión.** ED1/vías/relieve no están fragmentados; falta medir memoria y FPS real.

**Sincronización:** los cambios de Motor City 4.3.0 de Claude/Gemini se incorporaron al historial de esta rama sin reemplazar su código. Validación del commit combinado pendiente de CI.

## 28-nov-2026 · Motor City 6, relevo de carga y física
- Se reconcilia la rama de carga/física con la de dependencias; conserva recorrido 3D, cancelación, validación y cinemática saturada. Se añaden telemetría, liberación, perfiles explícitos a pie y lector RCS1 optativo con respaldo JSON.
- Pruebas adicionales de módulo y navegador programadas en CI específica; resultado pendiente. No se toca motor 5.x ni main.

## 28-nov-2026 · Vida urbana (Eón)
- Reconciliación de #45 con main b59ae40 tras #46: se conservan generador, fachadas, calidad y bucle de Claude A; se añaden módulos de tráfico, señalización, mobiliario y adoquín y sus pruebas, sin alterar main. Firma documental Eón.


## 29-nov · A-P8 frontera territorial (Eón)
- Implementación optativa del marco norte correcto, cámara y controles, prueba Three real y banco comparativo. Falta adoptar en escenas de producción; CI pendiente.


## 28-nov-2026 · Presupuesto por perspectiva
- E-P1/E-P3: diagnóstico aditivo de llamadas, FPS, p95 y heap JS por ventana; pruebas sintéticas en calidad.mjs. RAM Android y escena real pendientes. Firma documental: Eón.
## 28-nov-2026 · Atajos en red ciclista y seguimiento CI
- E-P2: valida y conserva metadatos en grafo y bifurcaciones, sin modificar estado de recorrido ni pagos. E-P1/E-P3: CI específica v6 verde; dos CI de legado fallidas y diagnosticadas en PRESUPUESTO-PERSPECTIVAS.md, causalidad pendiente. Nueva CI en curso. Firma documental: Eón.
## 28-nov-2026 · Instrumentación del banco WebGL (Eón)
- Tres ventanas de 10 s en extremos de zoom del banco sintético y vista justa, CPU4×. Llamadas reales, FPS/p95 y heap opcional, JSON y sin afirmar RAM. Nueva CI pendiente, no es la escena de Orbe.
## Evidencia del banco y mejora optativa A-P14 (29-nov)
Firma documental: Eón. CI [46207149750](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46207149750) y [46207145745](https://github.com/juanfeliperico369-stack/motorcity/actions/runs/46207145745) verdes. Medición estática, software WebGL/CPU4x: rumbo cercano banco 7m, 40,0 fps, p95 45,3 ms, 43 llamadas; maqueta 120m, 44,69 fps, p95 39,2 ms, 52 llamadas; justa 36m, 49,29 fps, p95 35,7 ms, 49 llamadas. Ninguna cumple p95 <=33,33 ms; 2 exceden 45 llamadas. No son las perspectivas exactas de Run City ni un dispositivo real. QA R6b 46207149763 verde; compilación general 46207149777 roja. No bajar umbrales.
Se añade opción percentilLento=.95 y lentoMs=1000/30 al regulador existente, por defecto conserva su p75 y umbral histórico; subida también requiere costo bajo durante tres ventanas. Historial de cambios limitado a 128, descarta intervalos imposibles <0,1 ms para acotar muestras, método reiniciarVentana() para pausa/escena, conserva escalón. Prueba sintética con 10% de cuadros de 70ms detecta tirones que p75 no refleja. No se activa en juego ni cambia la física; Claude A puede evaluarlo con el nuevo renderer antes de adoptar. No afirmar mejora real de FPS hasta benchmark comparativo. CI nueva pendiente.
- Eón: reconciliación con main 693f5b9 tras #52 (correcciones de QA y arquitectura de Claude A); CI nueva pendiente.

## 29-nov-2026 · E-P10 ambiente original (Eón)
- Cinco capas procedurales bajo guardián, módulo optativo y pruebas. Integración con juego y escucha pendientes; rama separada de #51/#52/#53. Firma documental Eón.
- Eón: sincronización #54 con main 693f5b9; conserva prueba de aspecto y añade ambiente-sonido. CI pendiente.

## 29-nov · Motor candidato F2 único (Eón)
- Fusión explícita #57/#58 + #51 (presupuesto y atajos), #54 (ambiente sonoro) y #55 (materiales). Se resuelven banco y runner conservando ambas funciones y las pruebas. #55 tuvo fallo de retos de semáforo de legado; CI del conjunto pendiente, no se ignora. Módulos optativos hasta adopción en Run City. Firma documental Eón.
