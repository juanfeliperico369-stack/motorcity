---
name: duo-blaster-desarrollo
description: Trabajar en Duo Blaster (repositorio Duo), el juego de duelos de luz en un solo HTML, para una persona, dos en la misma mesa o red local. Cubre el mapa del código, las reglas del duelo, los medios, los niveles procedurales, la red sin servidor, los textos en nueve lenguas, las pruebas de equilibrio, Android y su relación con Planets At War. Úsala antes de cambiar cualquier archivo de ese repositorio.
---
# Duo Blaster: cómo se trabaja
JavaScript plano que `tools/construir.mjs` une en un solo HTML, en el orden de `guiones` en `juego/juego.json`. Sin librerías ni `import`: todo comparte un mismo ámbito.

## Reglas del código
- **Las reglas viven en `lucha.js` y no dibujan. El dibujo vive en `cielo.js` y no decide.** Por eso se pueden jugar cien niveles en segundos y sincronizar la red.
- Un nombre de primer nivel no se repite en ningún archivo.
- El campo mide 100 × 178 unidades en cualquier pantalla. No uses píxeles en las reglas.
- Todo texto visible sale de `T('clave')`: `claves.txt` y las nueve lenguas, en la misma posición y con los mismos `{0}`.
- `juego/comun/` es igual en Planets At War. Cambia los dos.

## Dónde se cambia cada cosa
| Quiero | Archivo |
|---|---|
| Un blaster, don, mundo, nivel o la dificultad | `juego/src/datos.js` |
| Aire, eco, choques, medios, rivales y noche | `juego/src/lucha.js` |
| Cómo se ve | `juego/src/cielo.js` |
| Mensajes y marcador durante el juego | `juego/src/escenas.js` |
| La conexión | `juego/src/red.js` |

## Equilibrio
`npm run prueba` juega los cien niveles con un piloto mediano y muestra las victorias por tipo. Duelo debe quedar entre 60 y 85 %. Si cambias un blaster, mira esa tabla antes y después.

## Red
Quien invita manda y envía fotos del estado; la otra persona envía solo su dedo. Todo mensaje recibido se valida y se limita: puede venir manipulado.

## La luz
`juego/comun/luz.js` es el motor (igual en los dos juegos) y `juego/src/relieve.js` lo usa. `Luz.lista()` dice si se puede; si no, se ve el dibujo clásico, que nunca se borra. Si cambias un dibujo que informa, cámbialo en los dos. Comprueba con `npm run luz [carpeta]`, que también guarda capturas.

## Guardado
Llave `duoblaster.v1`. Se agregan campos con valor por defecto; nunca se borran.

## Lo que no se negocia
Un dedo basta, quien pierde se duerme, sin internet, nada que se pague da ventaja y sin material ajeno.
