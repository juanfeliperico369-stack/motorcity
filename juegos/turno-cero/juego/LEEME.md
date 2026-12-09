# Turno Cero 6 · la primera escena jugable (F6.1)

Se camina, se corre y se maneja por la tanda 1 de Manhattan: el Bajo Manhattan, Chelsea y Gansevoort. La escena corre sobre **Motor City 6** (`motor-v6/`), el mismo motor de Run City.

> **Estado (5‑dic‑2026, Claude B):** el código está escrito y revisado, pero **todavía no se ha probado en el navegador**. El autor pidió escribir el código primero y probar después.
>
> Lo revisado hasta ahora:
> - la sintaxis (`node --check`) y ESLint, sin nombres sin definir ni sin usar;
> - el enlace de todos los `import` cargando los módulos en Node, el motor incluido;
> - que las ids de la página y de los scripts coincidan;
> - una pasada de los datos reales por las calles, los árboles, los barrios, el estacionamiento y el GPS.

## La demo: la huida (9‑dic‑2026)
Pedido del autor: Turno Cero con la cámara de los GTA en 3D, *True Crime* o *Mafia*, y un manejo arcade frenético como el de *Reckless Getaway 2* o *Pako*. Se toma la técnica, nunca el arte. **Probada en Chromium** con las teclas reales (`?demo=huida`): empieza, salen las patrullas, embisten, suben las estrellas, el nitro llega a 115 km/h y, quieto junto a una patrulla, te agarran. Cero errores.

- **Enlace directo:** `juegos/turno-cero/juego/?demo=huida`. Empiezas en un sedán y a los 3,5 s llega la policía con dos estrellas.
- **En el juego normal:** súbete a un carro y toca 🚨 Huida (tecla H).
- **La cámara:**
  - en un vehículo, la de persecución del motor (`Camara.entrarCarrera`), detrás y un poco arriba;
  - a pie, cerca, casi en tercera persona.
- **Las estrellas (1 a 5):**
  - el calor sube con el tiempo, los choques y los golpes de las patrullas;
  - las patrullas nacen detrás, fuera de la vista, y siguen el rastro del carro: por donde él pasó, pasan ellas;
  - de cerca se le van encima y lo embisten.
- **Perderlas:** que ninguna te vea durante unos segundos (lejos o detrás de un edificio). Se cobra el botín, y el récord queda en el celular (`turno-cero.huida`).
- **Te agarran:** si te quedas casi quieto con una patrulla al lado durante 2,5 s.
- **🔥 Nitro (tecla N):** sube la velocidad máxima un 45 % durante 2,2 s. Se carga con el tiempo y derrapando.
- **El derrape:** frenar (✋ o Espacio) girando a más de 32 km/h desliza la cola, echa humo y gira más cerrado. No se pinta nada en el suelo.
- **Los golpes** sacuden la cámara, salvo con «menos movimiento».
- **El código:** `src/persecucion.js`. `escena.js` solo lo llama, y `TURNO_CERO.estado().huida` lo lee para las pruebas.
- **Falta (para las otras IA):**
  - el helicóptero a cinco estrellas;
  - las patrullas que cierran el paso adelante;
  - el tránsito de un solo sentido (Eón);
  - el arte de las patrullas y del carro (Gemini);
  - la sirena con muestras de verdad.

## Cómo abrirla
Se sirve desde la **raíz de motorcity**, porque los módulos del motor están en `/motor-v6/src` y Three.js en `/js/vendor`:

```bash
cd motorcity
npx http-server . -p 8080 -c-1     # o: python3 -m http.server 8080
# y se abre http://localhost:8080/juegos/turno-cero/juego/
```

- `?datos=<carpeta>` carga otra tanda, siempre del mismo sitio. Por defecto carga `../mundo/manhattan/`.
- La carpeta no tiene `juego.json`, así que `herramientas/construir.mjs` no la toca.

## Los controles
| Qué | Táctil | Teclado |
|---|---|---|
| Moverse | la palanca (o «avanza solo», en las opciones) | W A S D o las flechas |
| Correr (a pie) | 🏃, sostenido | Mayúsculas |
| Subirse a un carro estacionado o bajarse | 🚗 Subir / 🚶 Bajar | F |
| Frenar | ✋ | Espacio |
| La cámara | arrastrar, pellizcar y ◎ para centrar | Q y E para girar, Z y X para acercar o alejar, C para centrar |
| Elegir un destino del GPS | 🧭 | G |
| Pausa | ❚❚ | P o Esc |

## Los archivos (`src/`)
| Archivo | Qué hace |
|---|---|
| `arranque.js` | La entrada: primero el aviso 18+ y después la escena. Lee `?datos=`. |
| `aviso-18.js` | El aviso 18+ y el lenguaje fuerte o suave (decisión 8 del autor). Solo guarda que se aceptó, ningún dato personal. |
| `escena.js` | La escena: el mundo, el jugador, la cámara única, los choques, los carros estacionados, el GPS y la interfaz. Expone `window.TURNO_CERO.estado()` para las pruebas, que solo leen el estado. |
| `manhattan.js` | Lo propio de la ciudad: cómo se ve cada edificio según su uso y su altura, los árboles de los parques, los barrios, el agua y las zonas de respeto. |
| `calles.js` | Las vías cargadas en una rejilla: dónde se pisa (puentes incluidos, a la altura en que el motor las dibuja), la calle más cercana y dónde estacionar. |
| `gps.js` | La ruta por `red-gps.json` (A*), la flecha y la distancia en cuadras (80 m cada una). |
| `vehiculos.js` | A pie, sedán, taxi, moto y furgón de reparto, sin marcas, con su física del motor y sus medidas reales. |
| `modelos.js` | Los modelos de piezas simples, a escala, mirando hacia +z. |
| `partida.js` | El guardado versionado del motor (`turno-cero.manhattan`): dónde quedaste, en qué ibas y el destino. |

## Lo que pone el motor
- **El mundo por sectores:** `mundo/sectores-3d.js`.
- **El formato 2:** el trabajador lo decodifica y `mundo/sector-formato.js` normaliza el índice. Lo subió esta misma ronda (F6.0, «lo común sube al motor»).
- **El norte real:** `mundo/marco-territorial.js`. Así el Hudson queda al occidente y el East River al oriente, sin espejo.
- **La cámara única:** `camara/`.
- **La palanca y los gestos:** `entrada/`.
- **La física arcade:** `fisica/arcade.js`.
- **La luz:** `render/iluminacion.js`.
- **La transparencia de lo que tapa:** `render/oclusion.js`.
- **El guardado:** `nucleo/guardado.js`.
- **El sonido de rodar:** `sonido/`.

## Lo que falta, con su dueño
- **Las pruebas honestas en el navegador:** Claude B, lo siguiente. Esperan por estado, sin teletransportes, a 412 × 860 y a 860 × 412.
- **El tránsito de un solo sentido y la persecución:** Eón. Las vías ya traen `sentido` y `restringido`.
- **El arte y la interfaz 18+:** Gemini. Puede rehacer el aspecto de `#puerta18` y del HUD sin tocar la lógica.
- **La historia:** F6.3, con el guion nuevo que propone Gemini con Claude B y aprueba el autor.
- **La APK:** F6.0, con Claude A, con el tope de 60 MB; lo demás se descarga aparte.
- **Manhattan entero, por tandas:** F6.2, Claude B.

## Lo que se sabe y lo poco conocido (y cómo aparece en la escena)
- **Los taxis amarillos:** desde 1967 la ciudad exige ese color a los taxis con medallón. En el juego, el taxi es amarillo y sin letreros.
- **Los tanques de agua en las azoteas:** la presión del acueducto solo sube el agua unos seis pisos. Por eso los edificios más altos guardan la suya arriba, en tanques de madera. El techo «terraza» del motor pone un tanque o el cuarto de la escalera.
- **La piedra parda de las casas en hilera** (*brownstone*): es una arenisca del siglo XIX, sacada en buena parte de las canteras de Portland, en Connecticut. En la escena, la mitad de las casas va de piedra parda y la otra mitad de ladrillo.
- **El Memorial del 11 de Septiembre:** sus dos piscinas ocupan las huellas de las Torres Gemelas. En la escena es una zona de respeto: se entra a pie y no se corre.
- **Una cuadra de norte a sur mide unos 80 m:** veinte calles son una milla. El GPS cuenta las cuadras con esa medida.
