# A‑P8 · El mapa en espejo: qué pasa y cómo arreglarlo sin romper nada (para el Claude A)

> Lo preparó el Claude B el 29‑nov‑2026 para ayudar a terminar el trabajo del Claude A (pedido del autor). **Es lo primero antes del valle**: Orbe es inventada y el espejo apenas se nota, pero un Valle de Aburrá en espejo tendría el río y las montañas al revés.

## 1. Qué pasa

- El motor pone los sectores con `x` al oriente y `z` al norte (el formato de sectores) **directo en la escena**: `z` de la escena = `z` del sector, y el rumbo 0 de la física avanza hacia `+z`.
- Three.js es de mano derecha: `x` a la derecha, `y` arriba y `z` hacia quien mira. **Visto desde arriba, `(x al oriente, z al norte)` es un reflejo** (determinante −1), no un giro:
  - con el norte arriba en la pantalla, el oriente queda a la izquierda;
  - no hay cámara que lo enderece, porque girar no deshace un reflejo.
- El juego de Run City (`juego/`) ya lo evita: pone el norte en `−z` (`Zs = z => −z`) y traduce el rumbo del motor con `π − rumbo` en `juego/src/camara-seccion5.js`.

## 2. Por qué no se cambió de una

`z` del sector se usa como `z` de la escena en unos 19 módulos de `motor-v6/src`:
- `mundo/sectores-3d.js`, `generico.js`, `ambiente.js`, `vida-urbana`;
- `render/trafico.js`, `semaforos.js`, `mobiliario.js`;
- `fisica/recorrido.js`, `arcade.js`;
- `camara/*`, `personaje.js` y `skatepark.js`;
- además de la escena del motor en Run City (`juego/orbe/orbe.js`).

Cambiar el signo módulo por módulo es largo y fácil de romper.

## 3. El camino corto que se propone

1. **Un solo reflejo en la raíz:** todo lo del mundo cuelga de un grupo `mundoEscena` con `scale.z = −1`. Three.js ve el determinante negativo y voltea solo el sentido de las caras (`frontFaceCW`), así que se ven bien sin tocar las geometrías.
2. **La física, el tráfico, los sectores y los choques no cambian:** siguen en el marco del sector (rumbo 0 hacia `+z`, que es el norte).
3. **La cámara:** `Camara` sigue calculando en el marco del sector. El adaptador `camara/three.js` (`aplicarPose`) convierte `z → −z` el ojo, el blanco y el arriba antes de ponérselos a la `PerspectiveCamera`.
4. **Las luces:** la dirección del sol y la posición de las luces también se convierten `z → −z` (o se cuelgan del mismo grupo).
5. **Los modelos con lado** (personaje, vehículos y letreros): van fuera del grupo reflejado, con la posición convertida, para no quedar zurdos. Si algo los pone dentro del grupo, se reflejan.
6. **Los toques y los rayos:** lo que pasa de la pantalla al mundo (pellizco, rayos de la cámara y oclusión) se convierte con el mismo `z → −z`.

## 4. Cómo probarlo (una prueba que hoy fallaría)

- **`motor-v6/tests/orientacion.mjs` (nuevo):**
  - arma una escena con un cubo al norte del origen (`z = +50` del sector) y otro al oriente (`x = +50`);
  - pone la cámara cenital con el norte arriba y proyecta los dos a la pantalla;
  - **el del norte debe quedar arriba y el del oriente a la derecha.** Hoy el del oriente queda a la izquierda.
- **En el navegador:** la escena de Orbe comparada con `docs/orbe/plano-orbe.svg` de Antigravity. La sede de EMSAY queda al norte del Kilómetro Cero y el aeropuerto al oriente.
- Siguen en verde `camara.mjs` (48), `entrada.mjs` (64), `fisica.mjs`, la escena de Orbe en Run City (`pruebas/orbe-jugable.mjs`, 36) y el juego (`juego/pruebas/todo.mjs`). El juego ya trae su propio cambio de signo: cuando el motor lo haga, el adaptador `camara-seccion5.js` deja de convertir.

## 5. El orden sugerido

Primero la prueba de orientación (en rojo), luego el grupo reflejado y el adaptador de la cámara, después las luces y los modelos con lado, y por último quitar la conversión del adaptador del juego. Todo en un PR, con la prueba en verde al final.
