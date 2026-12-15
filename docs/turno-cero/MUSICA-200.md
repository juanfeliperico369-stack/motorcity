# Turno Cero · las 200 canciones: el plan de producción (15‑dic‑2026)

> **El pedido del autor:** 200 canciones; 50 de electrónica para la banda sonora de la historia y de los conciertos del festival, y 150 de radio, 10 por género; las letras en spanglish, con frases de otros idiomas; la electrónica es la música central y el reguetón no. «Y pues obviamente eso lo haría con bastante ayuda de la IA, con la música en Suno, o alguna mejor recomendada para tener fiel dirección en los sonoros.»
>
> Este documento dice **con qué** hacerlas, **cómo** mantener la dirección del autor en las 200, **cómo** quedan protegidas y **cómo** entran al juego. La lista de las 200, con su estado, está en `canciones.json` (la genera `node motor.mjs canciones`).
>
> **Ojo:** las condiciones de las herramientas de música con IA cambian cada pocos meses. Lo de abajo es lo que se sabía el 15‑dic‑2026, con sus fuentes. **Antes de pagar un plan o de publicar una canción, lee las condiciones vigentes** de la herramienta.

---

## 1. El reparto: 5 emisoras y 20 álbumes

| Emisora | Géneros (10 canciones cada uno) | Canciones | En el juego |
|---|---|---|---|
| **Electrónica** (la banda sonora) | EDM · House · Techno · Trance · Ambient | 50 | La historia, las carreras y los 5 escenarios del festival |
| **Latino** | Samba · Salsa · Bachata · Reguetón | 40 | Radio |
| **Pop** | Dance · Rock · R&B · Hip Hop | 40 | Radio |
| **Alternativo** | Rap · Metal · Synth · Reggae | 40 | Radio |
| **Instrumental y Orquestal** | Jazz · Soul · Psicodélico | 30 | Radio, el taller y los menús |
| **Total** | 20 géneros | **200** | 5 emisoras, 20 álbumes |

Cada álbum tiene una **idea** (por ejemplo, House: «manejar por Medellín de madrugada con las ventanas abajo») y cuatro **subgéneros** sugeridos para que las 10 canciones no suenen iguales. Están en `herramientas/turno-cero-canciones.mjs` y en cada ficha de `canciones.json`; el autor los cambia cuando quiera.

**El escenario de cada género en el festival:** EDM es el principal; House, la carpa; Techno, el búnker; Trance, la colina; Ambient, el amanecer después de la última carrera.

---

## 2. Las herramientas: qué usar para qué (15‑dic‑2026)

| Herramienta | Para qué sirve aquí | Lo que hay que saber |
|---|---|---|
| **Suno** (plan pago: Pro o Premier) | **Las canciones con voz**: el spanglish, los coros, todos los géneros de radio | Se arregló con Warner Music en noviembre de 2025: lanzó modelos con licencia que reemplazan a los viejos, y **solo las cuentas pagas descargan**, con un tope de descargas al mes. Sigue en pleito con Universal y Sony. Con el plan gratis no se puede usar en un juego que se vende ([Music Week](https://www.musicweek.com/labels/read/warner-music-group-settles-lawsuit-and-signs-ai-licensing-deal-with-suno/093129), [Forbes](https://www.forbes.com/sites/conormurray/2025/11/25/warner-music-settles-lawsuit-with-suno-and-will-partner-with-ai-music-generator/)) |
| **Eleven Music** (ElevenLabs) | Canciones con voz y temas instrumentales, entrenada con licencias (Merlin y Kobalt) | Nació «para uso comercial», pero varias guías dicen que **los planes de autoservicio excluyen el cine, la televisión y los «juegos de estudio»**, que necesitarían el plan Enterprise. **Hay que confirmarlo en su tabla oficial de derechos comerciales** antes de usarla en Turno Cero ([MBW](https://musicbusinessworldwide.com/eleven-music-new-ai-rival-to-suno-launches-with-merlin-kobalt-licensing-deals-in-the-bag), [condiciones](https://elevenlabs.io/de/eleven-music-model-specific-terms)) |
| **AIVA** (plan Pro) | **Lo orquestal y lo instrumental**: el álbum de Soul orquestal, el Jazz, los temas de los menús | En su plan Pro la composición queda a nombre de quien paga. Exporta MIDI, así que se puede editar nota por nota |
| **Stable Audio** (Stability AI) | Ambient, texturas, los sonidos del mundo (motores lejanos, la lluvia, el festival a lo lejos) y los cortes de las emisoras | Entrenada con un catálogo con licencia; su licencia comunitaria es gratis por debajo de un millón de dólares de ingresos al año |
| **Udio** | **No sirve para el juego** | Desde su arreglo con Universal (octubre de 2025) se reportó como un «jardín cerrado» del que no salen las canciones |
| **Una estación de trabajo de audio** (BandLab, que es gratis, o Reaper) | **Donde el autor pone su mano:** cortar, ordenar, mezclar, cambiar el final, agregar instrumentos y masterizar | Es lo que hace que la canción sea del autor (§ 5) |
| **Separar en pistas** (Demucs, de código abierto) | Sacar la batería, el bajo, la voz y el resto de cada canción | Para la música que cambia con la carrera (§ 7) |

**La recomendación:**
1. **Suno con plan pago** para las 150 de radio y las de electrónica con voz, porque es la que mejor canta en español y en spanglish.
2. **AIVA** para el álbum Instrumental y Orquestal.
3. **Stable Audio** para el Ambient y los sonidos.
4. **Eleven Music** como respaldo de Suno, **solo si** su tabla de derechos comerciales cubre un juego como Turno Cero.
5. **Todo pasa por la estación de audio** antes de entrar al juego.

---

## 3. «Fiel dirección»: cómo las 200 suenan a un solo juego
La herramienta pone el sonido; **la dirección la pone el autor**, con tres cosas:

**a) La biblia sonora** (una página, antes de la primera canción):
- las palabras que describen el juego (por ejemplo: «noche, carretera, calor, ladera, fiesta, cariño»);
- lo que nunca suena (por ejemplo: «nada de lamentos de despecho en la electrónica, nada de letras de armas ni drogas»);
- la paleta de cada emisora: los instrumentos de siempre, la época, la energía;
- las voces: por emisora, una o dos voces que se repiten (la función de «personas» o de voces guardadas de la herramienta), para que el oído las reconozca.

**b) La ficha de cada canción** (en `canciones.json`): el género y el subgénero, el tempo, la idea, los idiomas, la voz, y para qué parte del juego es.

**c) La plantilla del pedido** (se llena por canción; en inglés las herramientas suelen entender mejor el estilo, y la letra va en su campo aparte):
```
Estilo: <subgénero>, <tempo> BPM, <tonalidad si se quiere>, <3 instrumentos>, <energía 1-5>, <voz: femenina/masculina/dúo>
Para: <la escena del juego: «pique de madrugada en Las Palmas»>
Estructura: intro corta · verso · coro · verso · coro · puente · coro final · salida limpia de 4 compases
Letra: <la del autor, en spanglish, con las secciones marcadas [Verso], [Coro]…>
Evitar: <lo de la biblia sonora>
```
**Reglas del pedido:**
- **Nunca el nombre de un artista ni de una canción** en el pedido: se describe la época, el instrumento y la energía. Además de ser una regla del proyecto, varias herramientas lo bloquean, y protege de que salga algo demasiado parecido a una canción ajena.
- **Nunca se sube audio de otro** como referencia.
- Se generan varias versiones, el autor escoge **una** y la edita.

---

## 4. El spanglish
- **El coro manda:** una frase corta y fuerte que funcione en los dos idiomas («turno cero, no sleep, no freno»).
- **El español es de aquí:** «parce», «de una», «qué chimba» (con cariño, sin vulgaridad), los barrios y las vías por su nombre.
- **El inglés, donde suena mejor:** los ganchos, las palabras de carro y de fiesta.
- **Un toque de otro idioma por álbum:** portugués en la samba, francés en el house, japonés en el synth, italiano en el soul.
- **Todo público:** sin insultos fuertes, sin armas ni drogas, sin desprecio por nadie.

---

## 5. Los derechos: qué queda protegido y cómo se prueba
**Lo que dice hoy la ley y la DNDA** (con más detalle en `docs/propiedad-intelectual/05-HISTORIAL-DE-LA-OBRA.md` y en el `08-RECLAMAR-DERECHOS.md`):
- La Dirección Nacional de Derecho de Autor **no registra lo que hizo solo una IA** y considera que **escribir instrucciones no basta** para ser autor. **Sí registra el aporte humano**: en un caso registró el texto humano de un cómic y la selección y el orden de sus partes, pero no las imágenes hechas con IA ([Instituto Autor](https://www.institutoautor.com/colombia-la-dnda-deniega-el-registro-de-creaciones-desarrolladas-con-inteligencia-artificial/), [Universidad Externado](https://empresa-mercados-blog.uexternado.edu.co/2026/11/11/puede-una-obra-generada-con-inteligencia-artificial-generativa-ser-protegida-a-traves-de-derechos-de-autor/)). Los formularios piden declarar qué aportó la IA.
- En Estados Unidos, la Oficina de Derecho de Autor dice lo mismo: protege lo que la persona creó (la letra, los cambios, la selección y el arreglo), no lo que generó la máquina.

**Por eso, en cada canción:**
1. **La letra la escribe el autor**, o la reescribe a fondo: es lo más fácil de proteger y de registrar.
2. **La idea musical** (el gancho, la melodía del coro) sale del autor cuando se pueda: tararearla y grabarla con el celular, o escribirla en MIDI, y usarla como punto de partida.
3. **La edición en la estación de audio** (cortar, reordenar, agregar, mezclar) es aporte humano: se guarda el proyecto de cada canción.
4. **La selección y el orden de los 20 álbumes** son del autor, y eso también se protege.
5. **El registro de cada canción** en `canciones.json`: quién hizo la letra, la idea y la edición; la herramienta, el plan, la versión del modelo y la fecha; y la prueba de la licencia (la factura del plan del mes en que se generó).
6. **Se registran en la DNDA** la letra de cada canción y cada álbum como obra compuesta (la selección y el orden), declarando qué hizo la IA.
7. Antes de publicar una canción, se pasa por un identificador de canciones (por ejemplo, el de YouTube en modo privado) para descartar que se parezca demasiado a otra.

**Al publicar los álbumes en las plataformas de música:** cada distribuidora tiene su política sobre la música hecha con IA. Hay que leerla y declarar lo que pida.

---

## 6. El calendario
- **Al ritmo de 4 canciones por semana, las 200 están en un año.** Cada canción: la letra (1 h), generar y escoger (1 h), editar y mezclar (1 a 2 h).
- **El orden lo pone el juego:**
  1. **Para la rebanada vertical (T1):** el álbum de **House** (la ciudad de noche) y **3 de EDM** (el festival).
  2. **Para el valle (T2):** el resto de EDM, el de **Techno** (las persecuciones) y una emisora de radio completa (**Latino**).
  3. **Para las regiones y el festival (T3):** Trance, Ambient y las otras tres emisoras.
- **La banda sonora antes del juego:** el álbum de House puede salir en las plataformas de música meses antes del juego. Es la mejor publicidad (`docs/MERCADO-FUTURO-Y-LANZAMIENTO.md`).

---

## 7. Cómo entran al juego
- **El máster** (WAV, 48 kHz, 24 bits) **no va al repositorio**: se guarda en el disco del autor y en una copia aparte. Al repositorio va solo la versión del juego.
- **En el juego:** Opus de 64 a 80 kbps (unos 1,7 MB por canción, de 340 a 400 MB las 200). La APK lleva una emisora; las demás se bajan desde el juego como paquetes y quedan guardadas.
- **El volumen parejo:** −16 LUFS integrados y −1 dBTP de pico en el juego, para que ninguna canción suene más duro que otra; −14 LUFS para las plataformas de música.
- **La música que cambia con la carrera:** de las canciones del festival y de las carreras se sacan 4 pistas (batería, bajo, música y voz). El juego sube o baja cada una según la posición, la velocidad o el nitro.
- **Los locutores y las cuñas** de cada emisora (inventadas, nunca de marcas reales) se hacen con voces sintéticas de licencia comercial, o con voces de personas con su permiso por escrito.
- **Los créditos del juego** dicen, por canción, quién escribió la letra, quién la produjo y con qué herramienta.

— El Claude central (Motor City), 15‑dic‑2026
