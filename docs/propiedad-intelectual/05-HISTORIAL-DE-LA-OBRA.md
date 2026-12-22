# 5 · El historial de la obra: lo que se ha hecho, cuándo y quién lo decidió (6‑dic‑2026, al día el 13‑dic)

> **Lo pidió el autor (6‑dic‑2026):** «ve documentando también todos los trabajos desde las anteriores versiones de EnCicla y El Metro, hasta los nuevos videojuegos y el motor, en un historial de lo que se ha hecho, para así determinar mis derechos y lo que se puede dar a los derechos de autor de Colombia para patentar».
>
> **Para qué sirve:**
> - es la **línea de tiempo con fecha cierta** de todo lo creado, del 4‑nov al 13‑dic‑2026;
> - dice **qué es tuyo**, qué parte se hizo con herramientas de IA bajo tu dirección y qué es de terceros;
> - dice **qué se lleva a la Dirección Nacional de Derecho de Autor (DNDA)**, obra por obra, con las fechas que pide el formulario.
>
> **Cómo se arma:**
> - los datos (versiones, fechas, commits y huellas de cada APK) salen solos de git y de GitHub, en el [anexo 6](06-ANEXO-CRONOLOGIA.md). Se rehacen con `node motor.mjs historial`, desde `motorcity/`;
> - lo que significan se explica aquí, a mano.
>
> **Datos personales:** donde dice `[TU NOMBRE COMPLETO]`, `[CÉDULA]` o `[CORREO DE CONTACTO]`, los pones a mano el día del trámite. El repositorio es público.
>
> **No es asesoría legal formal.** Para un contrato grande, un pleito o si la DNDA objeta un registro, consulta a un abogado de propiedad intelectual.

## 5.1 Lo primero: patentar no, registrar sí

- **En Colombia no se patenta el software ni un juego «como tales».** La Decisión Andina 486 de 2000, art. 15, dice que no son invenciones los programas de ordenador, las reglas de juegos ni las formas de presentar información (el detalle está en el [documento 2, § 2.1](02-GUIA-DNDA-Y-PROTECCION.md)).
- **Lo que se hace en su lugar:**

  | Qué | Dónde | Qué protege |
  |---|---|---|
  | El **registro** de cada obra | En la **DNDA**, en línea y gratis | El código, los textos, el arte y la forma concreta de cada juego. Te da fecha cierta y prueba |
  | La **marca** propia | En la **SIC** | Los nombres: Run City, Motor City, Turno Cero, Run Scooter, EMSAY si es tuya… |
  | El **secreto** de lo que no publicas | Tus contratos de confidencialidad | Lo que todavía no está en GitHub |

- **Tus derechos ya existen** desde que creaste cada obra. El registro no los crea, pero los prueba (Decisión 351 de 1993, arts. 52 y 53).

## 5.2 El resumen: once obras en cinco repositorios

| Obra | Repositorio | Nace (primer commit) | Publicada desde | Versión de hoy | Prueba de la publicación |
|---|---|---|---|---|---|
| **Juega EnCicla** | `BicicletasUno` | 4‑nov‑2026, 01:13 | 4‑nov‑2026 (la v0.1.0, en GitHub Pages) | 3.12.0 (13‑dic), con EnCicla 3D en `src/3d/` | 51 despliegues en GitHub Pages y 15 releases con APK (desde la 3.11.1, también la de EnCicla 3D) |
| **Run Scooter** | `RunRunZero` | 4‑nov‑2026, 01:38 | a más tardar el 11‑nov‑2026 (el primer despliegue que guarda GitHub) | 2.5.1 (27‑nov) | 8 despliegues; la APK, en la página |
| **El Metro** | `MetroZero` | 15‑nov‑2026 | 16‑nov‑2026 (la v0.1.0, web y APK) | 3.13.0 (1‑dic) | 48 despliegues y 10 releases con APK |
| **Motor del Valle** | `BicicletasUno/motor-valle/` | 19‑nov‑2026 (la 1.0.0); el mapa real, desde la v0.7.0 de EnCicla, el 12‑nov | dentro de EnCicla y El Metro | 1.3.1 | los mapas de los dos juegos |
| **Motor City** | `motorcity` | 19‑nov‑2026 | 19‑nov‑2026 (la portada web) | 5.9.1 (9‑dic) | 87 despliegues y 13 releases con APK |
| **Turno Cero** | `motorcity/juegos/getaway/` | 20‑nov‑2026 | 21‑nov‑2026 (la APK de la release v4.5.0 del motor) | 5.5.2 (27‑nov); la nueva, en obra (F6), con su demo desde el motor 5.9.1 (9‑dic) | las APK de las releases del motor |
| **Motor City 6** | `motorcity/motor-v6/` | 27‑nov‑2026 | 28‑nov‑2026, dentro de Run City | la de Run City 0.38.0 | la copia en `Run-City/motor/` y su huella |
| **Run City** | `Run-City` | 27‑nov‑2026 | 28‑nov‑2026 (Orbe, en GitHub Pages); la primera APK, el 29‑nov (0.3.0) | 0.38.0 (13‑dic) | 57 despliegues en GitHub Pages y 58 releases con APK |
| **Documentos de diseño, visión y misión** | los cinco | 4‑nov‑2026 | con cada repositorio | — | tus pedidos, palabra por palabra (§ 5.4) |
| **Historias y personajes propios** | los cinco | 4‑nov‑2026 (EMSAY y Orbe en Run Scooter) | con cada juego | — | Rosalba, Orbe, EMSAY, Turno Cero |
| **Run City: historia, personajes y mundo** | `Run-City/contenido/run-city/` | 28‑nov‑2026 | 28‑nov‑2026 | con la 0.38.0 | el guion, las páginas y los mentores |

**En cifras**, sacadas de git el 13‑dic:
- **1496 commits** en las ramas principales: 181 de EnCicla, 153 de El Metro, 63 de Run Scooter, 339 de Motor City y 760 de Run City;
- **188 versiones** con nombre;
- **96 releases** con APK y su huella SHA‑256.

El detalle, versión por versión, está en el [anexo 6](06-ANEXO-CRONOLOGIA.md).

## 5.3 La historia, por épocas

### Antes de GitHub: las raíces

- **La revista EMSAY** («Evolución musical», en PDF) y **el juego Doc Element** (en HTML) son las referencias de las que nace el estilo «revista pixel» de EnCicla y la estética de Run Scooter. Lo dicen la guía de EnCicla (`BicicletasUno/docs/GUIA.md`, § 1) y el README de Run Scooter.
- **Si son obras tuyas, son lo más antiguo de toda la historia.**
  - Guárdalas con la fecha de cada archivo y, si las publicaste, con el enlace.
  - Si alguna no es tuya, dímelo y se corrige el inventario. La pregunta quedó anotada en `Run-City/docs/PREGUNTAS-PENDIENTES.md`.
- **Lo mismo con los chats:** todo lo que hablaste con Claude, ChatGPT y Gemini antes y durante el proyecto es la prueba más directa de tus ideas, con tus palabras y con fecha. Exporta esas conversaciones y guárdalas (§ 5.7).

### Época 1 · Los primeros juegos (4 al 18‑nov‑2026)

- **4‑nov: nacen dos juegos el mismo día.**
  - A la 01:13 creas el repositorio de **Juega EnCicla** y a la 01:38 el de **Run Scooter**.
  - Ese día salen las versiones 0.1.0 a 0.4.1 de EnCicla:
    - los 9 oficios;
    - el mapa del Valle de Aburrá;
    - la APK;
    - la carrera multijugador;
    - el tranvía y el metrocable;
    - el mapa de Caldas a Barbosa con 106 estaciones.
  - El objetivo lo dejaste escrito en la guía: una demo propuesta a EnCicla, para todas las edades, que genere conciencia y diversión y atraiga donaciones al sistema.
- **5‑nov: Run Scooter 1.0.** Es el corredor sin fin en 3D con la estética de EMSAY.
- **10 y 11‑nov:**
  - Run Scooter llega a la 2.0 «la revolución»: **EMSAY reparte las nuevas nuevas por Orbe**, «la ciudad donde caben todas las ciudades»;
  - EnCicla suma la tienda, el clima y **una historia de 27 capítulos**.
- **12 y 13‑nov: EnCicla real.**
  - El mapa del valle se arma con datos abiertos, con su relieve y sus pendientes.
  - Llegan los oficios con turnos reales y el creador de personaje.
  - El 13‑nov sale la **1.0.0, la versión piloto**.
- **15 y 16‑nov: nace El Metro.**
  - Es un juego sin internet sobre Medellín y su transporte, con web y APK desde el primer día.
  - El mismo 16‑nov llegan la **Ciudad Libre** sobre el mapa real, el 3D y el mundo con reloj, clima y fechas.
- **17‑nov: la historia de Rosalba se juega dentro de la ciudad** (El Metro 0.5.0).
  - Empieza la carpeta de arte con la guía única para las IA.
  - Entra al juego el primer arte hecho por Gemini y ChatGPT según tus encargos (El Metro 0.6.0).
  - Medellín se vuelve reconocible con datos oficiales abiertos (0.7.0).
  - Llega la maqueta 2:1 del valle (0.9.0).
- **18‑nov: los dos juegos se juntan.**
  - Sale EnCicla 2.0.0, «el Metro y la bici, juntos».
  - El mapa baja a casillas de 10 m con datos oficiales, y aparecen los edificios emblemáticos tal cual.

### Época 2 · El motor común y las rondas entre IAs (19 al 24‑nov)

- **19‑nov:**
  - nace **Motor City** (la 2.0.0: «el motor de mundo abierto único del Valle»);
  - nace **Motor del Valle** (la 1.0.0: un solo mapa para EnCicla y El Metro);
  - El Metro llega a la 2.0.0 «La revolución»;
  - llegan al motor la primera entrega de Gemini (arte) y la primera auditoría de Codex.
- **19 y 20‑nov:**
  - el motor pasa de la 2.0 a la 4.0: la ciencia, la economía, el generador de mundos, la simulación de la ciudad, los estilos gráficos y, en la 3.0.0, «un solo mundo 3D y varias cámaras»;
  - nace **Turno Cero** en `juegos/getaway/`, el juego para adultos;
  - quedan fijos los papeles de cada IA: **Gemini/Antigravity**, lo fácil y mediano (arte, interfaz y auditorías), y **ChatGPT/Codex**, lo fuerte (datos, render, física y auditorías).
- **21 al 23‑nov:**
  - EnCicla pasa de la 2.1 a la 3.7 y El Metro, de la 3.0 a la 3.8;
  - el motor pasa de la 4.5 a la 5.3: el 3D realista (4.9 «Realismo»), el manejo real del carro (5.0 «Que se sienta») y la ciudad viva (5.2);
  - las entregas de cada IA se unen en una sola versión, que tú apruebas.
- **24‑nov:**
  - llega la **compuerta de rendimiento**: los juegos se miden con la CPU 4 veces más lenta, como un celular modesto;
  - tú decides el **«renacimiento cenital»**.

### Época 3 · Tu pedido de la cámara única (25 al 27‑nov)

- **25‑nov:**
  - después de jugar EnCicla 3.9.0, El Metro 3.10.0 y Turno Cero 5.4.1, pides **un mundo 3D cenital con una sola cámara**, que se acerque hasta casi tercera persona, y **nada pintado en el suelo**;
  - quedó palabra por palabra en `docs/PEDIDO-DEL-AUTOR-2026-11-25.md`;
  - ese mismo día los tres juegos estrenan la cámara única: EnCicla 3.10.0, El Metro 3.11.0 y Motor City 5.5.0.
- **26‑nov:**
  - pides los **documentos de derechos de autor** (los documentos 1 a 4 de esta carpeta) y el **modo turismo**, que llega a EnCicla 3.11.0 y a El Metro 3.12.0;
  - quedan las primeras huellas SHA‑256 para la DNDA.
- **27‑nov:**
  - llegan los últimos pulidos de EnCicla (3.11.1), El Metro (3.12.1), Run Scooter (2.5.1) y Turno Cero (5.5.2);
  - nace **Motor City 6** en `motor-v6/`, rehecho desde cero sobre Three.js;
  - creas el repositorio de **Run City**.

### Época 4 · Run City (27‑nov al 6‑dic)

- **27 y 28‑nov:** defines Run City con tus palabras (las citas, en § 5.4):
  - el juego central **sin marcas**, que es el nuevo Run Scooter;
  - **Orbe primero**;
  - **el Señor Lugares**;
  - **«Las Bicis»** y **«El Transporte Público»**;
  - **las tres monedas**;
  - **Rionegro, Las Palmas y Guatapé**;
  - **Turno Cero al final**, con Manhattan como su centro.

  Ese mismo 28‑nov:
  - el plan queda escrito en `Run-City/docs/PLAN-RUN-CITY.md`;
  - nace la historia de Run City;
  - Orbe se publica en GitHub Pages.
- **29‑nov: la primera APK de Run City** (0.3.0 «La llegada»). Desde entonces, cada versión publicada tiene su APK y su huella.
- **30‑nov:**
  - salen las versiones 0.5.0 «La libertad», 0.6.0 «El viaje», 0.7.0 «Agua y cielo» y 0.8.0 «La lancha»;
  - se reparte el trabajo entre dos Claude (A, el central, y B), Codex, Antigravity y Gemini.
- **1‑dic:**
  - salen la 0.9 «La ciudad con cuerpo» y la 0.9.1 «La ciudad que se hace sola», con las 20 tipologías de Medellín y las 20 personalidades;
  - decides que la ciudad semi‑3D es el mundo definitivo de EnCicla y El Metro hasta que el 3D de Run City esté terminado (El Metro 3.13.0).
- **2‑dic: el valle se craquea tanda por tanda.** Salen 12 versiones, de la 0.10 a la 0.21:
  - el aeropuerto de Rionegro;
  - el río y el Olaya Herrera;
  - el norte del río;
  - Bello y Niquía;
  - el nororiente;
  - el occidente;
  - Belén y la Aguacatala;
  - Itagüí, Envigado y Sabaneta;
  - el valle liviano (los sectores en un formato más pequeño);
  - Copacabana, La Estrella y los cables;
  - el paseo en cable y el paseo en Metro.
- **3 y 4‑dic:**
  - la 0.22 trae el cielo, la sensación y la vida;
  - la 0.23 trae **Guatapé, la Piedra y los actos 2 y 3**.
- **5‑dic:**
  - le das el **mando** al Claude central: «toma el mando absoluto, mira todo lo nuevo, pruébalo, corrígelo y mejóralo»;
  - sale la 0.24 «Todo en orden»;
  - sale la 0.25 «**El valle entero**»;
  - respondes las 8 preguntas de Turno Cero (`Run-City/docs/F6-TURNO-CERO.md`), y Claude B empieza su Manhattan.
- **6‑dic:**
  - sale la 0.26 «Puertas abiertas», la primera con **un solo APK por versión**;
  - sale la 0.27 «A tu ritmo», con «Sin prisa» y «Leer en voz alta»;
  - sale la 0.28 «Conos al aire»;
  - sale la 0.29 «Al toque», con el GPS común del motor 5.7.0, unas 30 veces más rápido;
  - pides seguir con **licencias creativas** y guardar tus preguntas pendientes;
  - pides **este historial**.

### Época 5 · El valle como es y los juegos 3D (7 al 13‑dic)

- **7‑dic:**
  - salen la 0.30 «Desde el cerro», con los miradores, los skateparks, los campus y los estadios por la tubería, y la 0.31 «De refilón», con el choque que desliza;
  - pides que **el Claude central entregue los videojuegos definitivos**: primero Run City de verdad y, al final, EnCicla 3D y El Metro 3D, que toman los juegos ya establecidos y solo cambian su mundo 2D por el 3D.
- **8‑dic:** sale la 0.32 «Puertas adentro», con los interiores y las vías con su cota, el corte y el relleno.
- **9‑dic:**
  - pides **el valle como es**: lo genérico contra los datos abiertos, el verde, lo que es cada edificio, las canchas y las vías empinadas;
  - salen la 0.33 «Como es», la 0.34 «De barrio» y la 0.35 «La versión central», con los emblemáticos del centro y de las laderas;
  - en la noche sale la 0.35.1 «El valle que vio el autor», con las ciclorrutas que ya no se ven cortadas y los cerramientos de los colegios;
  - esa misma noche, **EnCicla 3D** queda en su propio repositorio (BicicletasUno, `src/3d/`): el juego original entero, con el mapa jugable en el valle 3D.
- **12‑dic:**
  - le das el mando a **Claude A** y dices que desde ahora **solo trabajan Claude A y Claude B**;
  - respondes las preguntas D‑12, M‑21, M‑22 y la de la web;
  - pides las calles aplanadas, las ciclorrutas enteras y verdes, el mapa nuevo, la ciudad desde los cerros, los lugares fieles, la vida con sentido y Orbe rediseñada;
  - salen la 0.36 «De esquina a esquina», con los cruces de verdad y la red de ciclorrutas entera (de 42,7 a 120 km), y la 0.37 «Mapa en mano», con el mapa nuevo;
  - EnCicla 3D recibe la física del valle (Claude B): ya no se queda atrapada en las calles angostas.
- **13‑dic:**
  - sale la 0.38 «Calles a ras»: el relieve del valle se corta bajo cada vía, ciclorruta y cruce, en la tubería y no a mano, y las calles quedan planas de lado a lado;
  - la carrera de la ciclovía pasa a ser el sin fin de Run Scooter, con la lógica del original entera, sobre la ciclorruta de verdad (Claude B);
  - sale EnCicla 3.12.0, con las calles a ras de la 0.38 y la Carrera 3D sin fin, en la web y en sus dos APK.

## 5.4 Tus pedidos y decisiones, con fecha (la prueba de tu dirección creativa)

Esta es la parte más importante para tus derechos: muestra que **tú** concebiste y dirigiste cada obra. Cada pedido está escrito con tus palabras, con fecha, en un archivo que nunca se reescribe.

| Fecha | Lo que decidiste | Dónde está, palabra por palabra |
|---|---|---|
| 4‑nov | Juega EnCicla: la demo para EnCicla, para todas las edades, con el estilo «revista pixel» de EMSAY y Doc Element | `BicicletasUno/docs/GUIA.md`, § 1 |
| 4 al 11‑nov | Run Scooter: EMSAY, Orbe, los 9 vehículos y las 112 páginas perdidas | `RunRunZero/README.md` |
| 15 al 17‑nov | El Metro: tu misión y tu visión, y Rosalba | `MetroZero/arte/06-guia-unica-ia.md`, Bloque 1 |
| 19 al 24‑nov | Motor City: un solo motor para todos tus juegos, y el renacimiento cenital | `motorcity/docs/VISION-Y-MISION.md` y `docs/historia/PLAN-5.0.md` |
| 25‑nov | El mundo 3D cenital con **una sola cámara**; nada pintado en el suelo; el escalafón en la portada de EnCicla | `motorcity/docs/PEDIDO-DEL-AUTOR-2026-11-25.md` |
| 26‑nov | Los documentos de derechos de autor y el modo turismo | `motorcity/docs/propiedad-intelectual/README.md` y el mismo pedido del 25‑nov |
| 27‑nov | **Run City**, el juego central sin marcas, sobre el mismo motor; los nombres «Señor Lugares», «Las Bicis» y «El Transporte Público»; las tres monedas | `Run-City/docs/PLAN-RUN-CITY.md`, § 1 y § 2 (R1 a R14) |
| 28‑nov | Orbe primero, como isla de EMSAY; los guías; Rionegro, Las Palmas y Guatapé; nada se siente lento | el mismo plan, § 1 |
| 1‑dic | La ciudad semi‑3D, definitiva para EnCicla y El Metro hasta que esté el 3D | `BicicletasUno/docs/ACTUALIZACION-2DIC.md` |
| 5‑dic | El mando al Claude central; las 8 respuestas de Turno Cero (Manhattan en la APK, el tope de 60 MB, «sube al motor») | `Run-City/docs/RELEVO-5DIC.md` y `Run-City/docs/F6-TURNO-CERO.md` |
| 6‑dic | Seguir con licencias creativas, guardar las preguntas y este historial | `Run-City/docs/PREGUNTAS-PENDIENTES.md` y este documento |
| 7‑dic | El Claude central entrega los videojuegos definitivos; primero se termina Run City y, al final, EnCicla 3D y El Metro 3D toman los juegos ya establecidos y solo cambian su mundo 2D por el 3D («Rehacer no») | `Run-City/docs/PEDIDO-DEL-AUTOR-7DIC.md`, § 1 |
| 12‑dic | El mando a Claude A, y solo trabajan Claude A y Claude B; las calles aplanadas, las ciclorrutas enteras y verdes, el mapa nuevo, la ciudad desde los cerros, los lugares fieles, la vida con sentido y Orbe rediseñada; «que se quede lo mejor siempre» | `Run-City/docs/PEDIDO-DEL-AUTOR-12DIC.md`, § 0 |

**Además de esos pedidos, tu dirección se ve en la historia de git:**
- **los repositorios los creaste tú** (los cinco «Initial commit» son de tu cuenta);
- **las uniones a la rama principal las hace tu cuenta**, con tu autorización:
  - en Run City, las 85;
  - en los cuatro repositorios anteriores, 80 de 117; las demás las subió Claude en las primeras rondas, antes de que todo entrara por PR;
  - el anexo 6 las cuenta por repositorio;
- **tú jugaste las versiones** en tu celular y pediste los arreglos («Ya lo jugué, y…», 25‑nov);
- **tú escogiste** entre las entregas de las distintas IA y **descartaste** lo que no servía (por ejemplo, el 25‑nov quitaste todas las cámaras menos una).

## 5.5 Quién hizo qué, y lo que eso significa para tus derechos

### Lo que hiciste tú

- **Concebiste** cada juego, su público, su misión, su historia y sus reglas.
- **Inventaste o escogiste los nombres y los personajes:**
  - EMSAY, Orbe, el Señor Lugares y Rosalba;
  - «Las Bicis» y «El Transporte Público»;
  - las tres monedas;
  - Turno Cero.
- **Diste las especificaciones** de diseño con tus palabras: la cámara, la sensación arcade, Orbe primero, la ruta Rionegro–Las Palmas y Guatapé.
- **Seleccionaste, ordenaste, probaste y aprobaste** cada versión, y **rechazaste** lo que no servía.
- **Publicaste** cada obra con tu cuenta y **decidiste** cuándo.

### Lo que hicieron las herramientas de IA, siguiendo tus pedidos

| Herramienta | Lo que hizo |
|---|---|
| **Claude** (Claude Code) | Escribió la mayor parte del código, las pruebas y los documentos |
| **ChatGPT y Codex** | Auditorías, código pesado (datos, render y física) e imágenes |
| **Gemini y Antigravity** | Imágenes, auditorías de interfaz y tareas medianas |

Ninguna herramienta reclama la propiedad de lo que generó para ti. Sus términos le asignan al usuario lo que producen, en la medida en que haya derechos. Guarda una copia en PDF, con la fecha, de los términos vigentes de cada una.

### Lo que no es tuyo

Va por fuera del registro:
- las marcas EnCicla, Metro de Medellín y sus signos;
- los datos de OpenStreetMap (ODbL) y el relieve SRTM;
- Three.js (MIT);
- las skills de terceros;
- la lámina «Un día en EnCicla».

La tabla completa está en el [documento 1, § 1.4](01-INVENTARIO-DE-OBRAS.md).

### El punto delicado, al día: lo que dice hoy la DNDA del trabajo con IA

- **La regla de fondo.** El autor es la **persona física** que crea (Decisión 351, art. 3). Una IA no puede ser autora.
- **La postura de la DNDA, según la prensa:**
  - lo que genera una IA **solo con instrucciones** («prompts») no es una obra protegida;
  - lo que se hace con la IA **como herramienta dentro de un proceso creativo humano** sí se puede proteger, en la parte que pone la persona.
  - Ejemplos:
    - en 2023 la DNDA negó registros de imágenes hechas con IA. *El Tiempo* (28‑mar‑2025) cita las resoluciones n.º 137 y n.º 147 de 2023;
    - en el concepto n.º 2‑2024‑62784 la DNDA repitió que lo creado por una IA no es obra según la Decisión 351 (lo comenta *Asuntos Legales*, 28‑ago‑2024);
    - a mediados de 2025 la DNDA negó otra solicitud de ilustraciones hechas con IA (blog de Bancolombia, 30‑jun‑2026).
  - Colombia todavía **no tiene una ley** específica sobre IA y derecho de autor.
  - Antes de radicar, verifica en www.derechodeautor.gov.co que esa postura siga igual.
- **Lo que esto significa para ti, sin rodeos:**
  1. **Está protegido con toda claridad:**
     - **tus textos**: los pedidos, la misión, la visión y las reglas;
     - **tus ideas convertidas en forma concreta por decisión tuya**: los personajes con sus nombres, el mundo de Orbe y EMSAY, la estructura de cada juego;
     - **la selección y el orden** de todo, que es la obra en conjunto.
  2. **El código y las imágenes se hicieron con IA** bajo tu dirección detallada, con pruebas, rechazos y correcciones tuyas durante un mes. **Ese proceso es mucho más que «dar instrucciones»**, y este historial lo demuestra con fechas. Aun así, la DNDA podría objetar el registro de una parte, sobre todo de las imágenes.
  3. **Sé veraz en el formulario.** Si te preguntan por el uso de IA, decláralo como herramienta y describe tu aporte con este historial. Esconderlo podría anular el registro.
  4. **Para ganar fuerza desde ya:**
     - escribe tú, con tus palabras, los textos que verá el jugador: diálogos, nombres y descripciones. Puedes corregir los que hay;
     - haz a mano bocetos de personajes, mapas o portadas y guárdalos con fecha;
     - exporta tus chats con las IA (§ 5.7).
  5. **Lo que te protege pase lo que pase con el registro:**
     - los **contratos** de confidencialidad ([documento 3](03-MODELOS-CONFIDENCIALIDAD-Y-ACTAS.md));
     - la **competencia desleal** (Ley 256 de 1996);
     - las **marcas** en la SIC, que no dependen de quién escribió el código;
     - la **historia de git**, que prueba quién lo hizo primero.

## 5.6 Qué llevar a la DNDA, obra por obra

El paso a paso del trámite está en el [documento 2, § 2.3](02-GUIA-DNDA-Y-PROTECCION.md). Aquí van los datos de cada obra listos, con la versión a registrar y el archivo.

| Orden | Obra (título exacto) | Tipo | Creada | Publicada | Versión a registrar | Archivo a adjuntar | ¿Derivada? |
|---|---|---|---|---|---|---|---|
| 1 | **Motor City** | Software | 2026 (19‑nov) | 19‑nov‑2026 | 5.9.1 | `Motor City.zip` (documento 2, § 2.2) | No: obra originaria |
| 2 | **Juega EnCicla** | Software | 2026 (4‑nov) | 4‑nov‑2026 | 3.12.0 | `Juega EnCicla.zip` o las dos APK de la release v3.12.0 | No |
| 3 | **El Metro** | Software | 2026 (15‑nov) | 16‑nov‑2026 | 3.13.0 | `El Metro.zip` o la APK de la release v3.13.0 | No |
| 4 | **Run City** | Software | 2026 (27‑nov) | 28‑nov‑2026 | 0.38.0 | `Run City.zip` o `RunCity.apk` de la release v0.38.0-c8250c9 | Sí, de **Run Scooter**, que también es tuya: el mismo mundo y la misma trama |
| 5 | **Motor City 6** | Software | 2026 (27‑nov) | 28‑nov‑2026 | la de Run City 0.38.0 | `Motor City 6.zip` | Sí, de **Motor City** (tuya): se rehízo con sus planos |
| 6 | **Motor del Valle** | Software | 2026 (19‑nov) | dentro de los juegos | 1.3.1 | `Motor del Valle.zip` | No |
| 7 | **Turno Cero** | Software | 2026 (20‑nov) | 21‑nov‑2026 | 5.5.2 | `Turno Cero.zip` | No |
| 8 | **Run Scooter** | Software | 2026 (4‑nov) | 11‑nov‑2026 | 2.5.1 | `Run Scooter.zip` | No |
| 9 | **Documentos de diseño, visión y misión de Motor City y sus juegos** | Obra literaria | 2026 | con los repositorios | — | el PDF del documento 1, § 1.3, **con este historial al final** | No |
| 10 | **Historias y personajes propios** | Obra literaria | 2026 | con los juegos | — | el PDF de las historias | No |
| 11 | **Run City: historia, personajes y mundo** | Obra literaria | 2026 (28‑nov) | 28‑nov‑2026 | — | el PDF del guion, las páginas y los mentores | Sí, de las historias de Run Scooter (tuyas) |

**Notas:**
- **Las fechas de creación y de publicación** salen del anexo 6. Si el formulario solo pide el año, es 2026 para todas.
- **«Publicada»** quiere decir puesta a disposición del público en internet (GitHub Pages), en Colombia.
- **El archivo de cada versión** tiene su huella SHA‑256 en el anexo 6. Guárdala con el certificado.
- **Para el software,** el Decreto 1360 de 1989 reconoce tres partes del soporte lógico: el programa, su descripción y el material auxiliar. Si el formulario deja agregar una descripción o un manual, súmale el README del juego y este historial.
- **Cada versión grande** se puede registrar después como una versión nueva de la misma obra. Por ejemplo, Run City 1.0, cuando salga a la tienda.

## 5.7 Lo que te toca a ti (en este orden)

1. **Exporta tus conversaciones** con Claude, ChatGPT y Gemini (cada una tiene «exportar datos» en su configuración). Guárdalas en una carpeta con la fecha. Son tus palabras, con fecha y hora.
2. **Reúne las obras anteriores:** la revista EMSAY, Doc Element y cualquier boceto o versión que tengas fuera de GitHub, con su fecha.
3. **Contesta la pregunta pendiente sobre EMSAY y Doc Element** (`Run-City/docs/PREGUNTAS-PENDIENTES.md`): ¿son tuyas, y de qué año?
4. **Registra en la DNDA** en el orden de § 5.6. Lo urgente, antes de cualquier reunión, son Motor City, Juega EnCicla y El Metro (el [README](README.md) de esta carpeta).
5. **Firma tu declaración de creación independiente** (documento 3, modelo D) y guárdala.
6. **Busca y pide tus marcas en la SIC** (documento 2, § 2.4).
7. **Guarda los términos de uso** de Claude, ChatGPT y Gemini en PDF, con la fecha.

## 5.8 Cómo se mantiene al día

- **Cada vez que se publique una versión:**
  1. corre `node motor.mjs historial` desde `motorcity/` (con los cinco repositorios uno al lado del otro);
  2. sube el anexo 6;
  3. agrega una línea a la época que corresponda de § 5.3, si la versión es grande.
- **Las huellas del día** (`huellas-AAAA-MM-DD.txt`) siguen como antes, con el commit de main y la APK de la versión final del día.
- **La regla que no se negocia:** **nunca se reescribe la historia de git ni se fuerza un push.** La historia es tu prueba.
