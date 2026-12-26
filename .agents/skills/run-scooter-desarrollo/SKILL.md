---
name: run-scooter-desarrollo
description: Trabajar en Run Scooter (repositorio RunRunZero), el corredor sin fin en 3D, un solo juego en un solo HTML sin librerías. Úsala al cambiar src/, construir, publicar web y APK, tocar el guardado, el fantasma, el código de reto o la firma, o al retomar el proyecto en un relevo.
---

# Run Scooter · cómo trabajar

## Primero
- Lee `docs/PLAN-VIVO.md` (lo pedido y su estado) y el relevo más reciente (`docs/RELEVO-2026-12-25.md` o posterior).
- La biblia es `docs/proyecto/BIBLIA.md` y la seguridad, `SECURITY.md`.

## Reglas del autor
- **Tres propósitos:**
  - cada versión es profesional y completa;
  - el diseño es original: se inspira en otros sin copiar nada ajeno;
  - el juego es divertido, atractivo, intuitivo y profundo.
- **Se verifica leyendo:** sintaxis (`node tools/build.mjs` corre `node --check`) y la conexión entre archivos (nombres que un archivo llama de otro). Las pruebas largas solo se corren cuando el autor las pide o antes de la entrega final.
- **Poco chat y sin capturas:** al final, un informe corto y el plan vivo con el estado de cada pedido.
- Español de Colombia, para todo público. Ninguna llave en el repositorio. Nada de librerías ni de internet en el juego.

## Mapa del código (`src/`, en el orden de `tools/build.mjs`)

| Archivo | Qué tiene |
|---|---|
| `engine.js` | WebGL y MB: `box`, `cyl` (base en y) e `ico` |
| `data.js`, `story.js` | Datos e historia (112 páginas) |
| `game.js` | Reglas: `newGame`, `step`, `aiThink`. La hitbox `HBW` va con `{ hb: 1 }` |
| `models.js`, `models2.js` | Modelos procedurales; la paleta va por `PC(i, sombra)` |
| `render.js` | Escena, fantasma y paisaje |
| `audio.js` | Audio sintetizado |
| `ui.js` | Pantallas y guardado `SV`. `def()` define los campos: un campo nuevo va ahí, o `merge` lo descarta |
| `campana.js` | (3.0) Temporadas, niveles, premios, tintas, cámaras y `CANAL` (`web`, `movil`, `pago`) |
| `esculpe.js` | (3.0) Modelos esculpidos; el anterior queda en `.lo` para verse de lejos y `LK` fija la distancia |
| `atavio.js`, `trazo.js` | (3.0) Cosméticos y tinta · retratos, íconos, pixel, miniaturas y letreros |
| `comic.js`, `tablero.js`, `tienda.js` | (3.0) Viñetas, Tablero y Quiosco |
| `musica.js`, `i18n.js`, `idiomas/` | (3.0) Doce temas · diez idiomas: una frase nueva va en el mismo renglón de los diez archivos |
| `pantalla.js` | (3.2) `PANT` (Atrás, pantalla completa, márgenes, nada se arrastra) y `CAL` (calidad automática) |
| `main.js` | Arranque, bucle, `act()` (los botones `data-act`), fantasma, código de reto, postal y compartir |

## Dirección de arte (3.1): cartel de imprenta popular
- **Color (regla del autor, 25‑dic): no te salgas de la revista.** Petróleo `#0e6378`, marino `#1b4459`, crema `#e8e4c4`, papel `#f3efe0`, mostaza `#d9a52f`, rojo `#c0191c`, naranja quemado `#cf5a2e` y tinta. Nada de morado, cian, rosado ni verde vivo en la interfaz.
- Títulos con **Gubia**, letra propia (`tools/letra/gubia.py`), y textos con Alegreya Sans (OFL). `src/fonts.css` lo arma `tools/letra/fuentes.py`.
- Toda caja nueva usa los filetes `--fil`/`--fil2`, la segunda tinta `--f` y las marcas `--gub`. Sin esquinas redondeadas, sombras difusas, degradados ni puntos de semitono.
- En los dibujos, la línea pesa del lado de la sombra y nada es simétrico del todo.

## Lo delicado
- **Pantallas:** todo contenido largo va dentro de `.page` o `.pin`; el resto no se desliza. Botones de 44 px o más. Una ventana nueva se cierra con `PANT.atras()`.
- **Modelos:** `mesh()` es perezoso; `m.data` no existe, usa `m.p`.
- **Recorte de cámara:** `R.fuera()` decide qué no se dibuja. Si cambias la curva o los cerros del sombreador, cambia también `bx` y `hm`.
- **Motor City importa** `engine`, `data`, `story`, `game`, `models`, `models2`, `render` y `audio` con 12 parches de texto (`motorcity/herramientas/importar-run.mjs`). No cambies esas líneas ancla de `game.js` y `render.js`.
- **El guardado** `runscooter.v1` no se rompe. **Un solo juego** (regla del autor, 26‑dic): nunca más dos ediciones. `juntaPartidas` une el guardado viejo de Orbe. Todo lo que se lea de un guardado o de la URL se valida, como `ghostLoad` y `retoRead`.
- **Nada es exclusivo de compra:** si agregas un vehículo o estilo, ponlo también como premio de un nivel.
- **La CSP** lleva la huella del único script: la calcula `build.mjs`. No agregues scripts en línea a mano.
- **La APK** se compila en CI con Capacitor 8.7.2, con `targetSdkVersion` 36 y `tools/android/MainActivity.java`. La firma estable necesita el Secret `FIRMA_ORIGINAL`; sin él, la APK nueva queda en `/prueba/`.
- **El versionCode** sale de `VERSION` en `ui.js`. Al subir la versión, corre `tools/assets.mjs` (pone la caché) y archiva en `versiones/X.Y.Z/` con `SHA256SUMS.txt`.

## Comandos
```bash
node tools/build.mjs                 # web/index.html + node --check
node tools/comentarios-tragados.mjs
node tools/campana.mjs                # nada exclusivo de compra: 0 errores
node tools/idiomas.mjs                # que no falte ninguna línea
node tools/pagina.mjs                 # página oficial
node tools/laminas.mjs                # láminas de la página oficial (1 min)
node tools/historia.mjs               # docs/HISTORIA.md desde el juego
node tools/sim.mjs 100 240           # rápido (unos 25 s): 0 errores
node tools/huellas.mjs               # docs/legal/HUELLAS.txt
node tools/bot.mjs 40 15             # largo, con navegador: solo si el autor lo pide
```

## Cerrar un trabajo
1. Pon el estado en `docs/PLAN-VIVO.md` (Completado, En proceso o No completado).
2. Escribe el relevo con fecha y su prompt.
3. Agrega una línea a la biblia (§ 8) y al README.
4. Trabaja en una rama con PR; solo `main` publica.
