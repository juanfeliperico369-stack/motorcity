# M6 · Motores y juegos parecidos: qué tomar para Motor City 6 (22‑dic‑2026)

> Inspiración, no copia: de cada uno se toma la **idea** y se escribe desde cero. Nada de su código, arte, música ni nombres entra al proyecto.

| De dónde | La idea | Para qué en Motor City 6 | Prioridad |
|---|---|---|---|
| **Trackmania** (repeticiones y fantasmas) | Grabar las **entradas** del jugador además del estado, para repetir exacto con la misma simulación de paso fijo | El grabado ya guarda el estado (6.1.0). Sumar las entradas da fantasmas exactos y repeticiones de 10× menos peso. Requiere que `nucleo/bucle.js` sea determinista (ya es de paso fijo) | Alta |
| **Rocket League / juegos de carreras** | Repetición con cámaras automáticas que eligen el mejor ángulo por evento (adelantamiento, salto, meta) | Un «director» sobre `Repeticion.eventos` que cambie de vista sola en la repetición de Turno Cero | Media |
| **GTA (nodos de ruta)** | Tráfico que solo existe cerca del jugador y se genera en el borde de la vista, sobre un grafo de carriles precalculado | Lo hizo Run City (0.60, red por partes). Llevar al motor un **pool** de vehículos fijo y el grafo por sector ya listo en los datos | Media |
| **Burnout Paradise** | Cualquier cruce es la salida de una carrera; el mapa es el menú | Un gancho `carrera.desdeCruce(nodo)` en `fisica/carrera.js` para Turno Cero y Run City | Media |
| **PlayCanvas / Babylon.js** (motores web) | Instancias por material, texturas comprimidas (KTX2/Basis), *frustum culling* por sector y un medidor de cuadro integrado | El medidor integrado y el LOD por distancia (lo que quedaba de M4) | Alta |
| **three.js** (el que ya usamos) | `InstancedMesh` + `BatchedMesh` para mobiliario y edificios genéricos; `LOD` nativo | Menos llamadas de dibujo en gama media | Alta |
| **Forza Horizon** | El festival como centro: las carreras salen y llegan a él | Ya está en la biblia de Turno Cero; el motor solo da el reloj común de la radio (`sonido/emisoras.js`) | Hecho |
| **Mini Motorways / juegos de ciudad** | Lectura limpia del mapa desde arriba: pocos colores, jerarquía de vías | Regla de arte del cenital (para la skill `motor-city-arte`) | Baja |

**Siguiente paso propuesto (motor):** 6.2.0 con (1) grabar entradas para fantasmas exactos, (2) el medidor de cuadro integrado y (3) el LOD por distancia con `InstancedMesh`. Cada uno con su prueba y sin romper el contrato.
