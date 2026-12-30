---
name: planets-at-war-desarrollo
description: Trabajar en Planets At War (repositorio Planet), el juego de estrategia, rol y acción espacial en un solo HTML. Cubre el mapa del código, las eras y misiones, la economía, la incursión y el vuelo, los textos en nueve lenguas, el guardado, las pruebas, Android y su relación con Duo Blaster. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Planets At War: cómo se trabaja
JavaScript plano que `tools/construir.mjs` une en un solo HTML, en el orden de `guiones` en `juego/juego.json`. Sin librerías ni `import`: todo comparte un mismo ámbito.

## Reglas del código
- Un nombre de primer nivel no se repite en ningún archivo. Si se repite, el juego no arranca.
- El azar que debe repetirse usa `Azar(semilla)`; nunca `Math.random` en un nivel.
- Todo texto visible sale de `T('clave')`. La clave va en `claves.txt` y su texto en las nueve lenguas, en la misma posición y con los mismos `{0}`. No uses `|` dentro de un texto.
- No supongas el género de quien juega.
- El texto ajeno entra con `append` o `textContent`; `html:` es solo para íconos propios.
- `juego/comun/` es igual en Duo Blaster. Cambia los dos.

## Dónde se cambia cada cosa
| Quiero | Archivo |
|---|---|
| Una era, arma, edificio, avance o cosmético | `juego/src/datos.js` |
| Precios, producción, potencias y premios | `juego/src/estado.js` |
| Incursión, cenital o en primera persona | `juego/src/suelo.js` |
| Naves | `juego/src/vuelo.js` |
| Viñetas y planetas | `juego/src/dibujo.js` |
| Menús | `juego/src/pantallas.js` |

## La luz
`juego/comun/luz.js` es el motor (igual en los dos juegos) y `juego/src/luz3d.js` lo usa. `Luz.lista()` dice si se puede; si no, se ve el dibujo clásico, que nunca se borra. Si cambias un dibujo que informa, cámbialo en los dos. Comprueba con `npm run luz [carpeta]`, que también guarda capturas.

## Guardado
Llave `planetsatwar.v4`. Se agregan campos con valor por defecto; nunca se borran ni cambian de sentido. Una partida importada se limpia antes de usarse.

## Comprobar
`npm run construir && npm run prueba`. `npm run humo` antes de publicar.

## Lo que no se negocia
Sin internet, nada que se pague da ventaja, ninguna ciencia inventada presentada como real, y sin material ajeno.
