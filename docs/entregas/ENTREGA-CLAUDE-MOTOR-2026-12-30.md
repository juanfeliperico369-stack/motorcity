# Entrega del Claude del motor · 30‑dic‑2026 · para que la IA central verifique y complete

El autor pidió parar, entregar lo hecho y estabilizar. **Nada de esto está unido a `main` ni publicado como release.** Todo quedó en la rama `ccr-4f6eeea5-yulqk1` de dos repositorios.

## 1. motorcity · rama `ccr-4f6eeea5-yulqk1` · Motor City 6.6.0 y 5.12.0
**Pedido:** aplicar los recursos de render (ruido procedural, mapas de normales y rugosidad, oclusión, HDRI, sombras suaves, reflejo planar, dispersión subsuperficial, partículas, luz volumétrica, desenfoque de movimiento, etalonaje, geometría procedural, PBR, dispersión atmosférica, nubes volumétricas, cáusticas, luz de borde, niebla volumétrica, resplandor emisivo y ACES) sin perder la propuesta de arte.

**Módulos nuevos en `motor-v6/src/render/`** (exportados en `src/index.js`; el detalle está en `motor-v6/CAMBIOS.md` § 6.6.0):

| Módulo | Qué trae |
|---|---|
| `ruido.js` | Ruido procedural GLSL y JS: valor, fbm y Worley |
| `pbr.js` | Texturas PBR sin imágenes: color, normal, rugosidad y oclusión. 12 superficies |
| `posproceso.js` | Bloom, rayos, niebla volumétrica con dispersión, SSAO, desenfoque de movimiento, ACES y etalonaje. Presets tarde, noche, lluvia y grabado |
| `cielo-atmosfera.js` | Rayleigh y Mie, nubes volumétricas, montañas del valle, estrellas y luna, horneado HDRI a `escena.environment` |
| `materiales-pro.js` | Borde fresnel, subsuperficie, cáusticas, resplandor y sombras suaves VSM o PCF |
| `reflejo-planar.js` | Reflejo planar con corte oblicuo |
| `particulas.js` | 7 recetas en la GPU |
| `geometria-procedural.js` | Rocas, 5 árboles del valle, montañas y nubes |

**Otros cambios:**
- `iluminacion.js` funciona sin `escena.fog`.
- La demo `juegos/turno-cero/juego/src/escena.js` ya usa el cielo nuevo y el posproceso, atados a la calidad automática (en baja no hay hoja final).
- Versiones: `motor-v6/VERSION.json` y `src/index.js` en 6.6.0; `VERSION.json` y `js/00-nucleo.js` en 5.12.0.
- `API.json` regenerado (81 módulos).
- CI: dos pasos nuevos en `motor-city-qa.yml`.

**Comprobado en este contenedor:**

| Prueba | Resultado |
|---|---|
| `render-pro.mjs` | 36 de 36 |
| `render-pro-navegador.mjs` (Chromium, swiftshader) | 13 de 13, 18 programas, sin errores de sombreador, unos 660 ms por cuadro en procesador |
| `acabados-navegador.mjs` | Verde |
| `demo-real-navegador.mjs` | Verde |
| `node motor.mjs construir` | Verde |
| `node motor.mjs prueba` | 146 bien |
| `node motor.mjs verificar` | Verde |

**Falta (para la IA central):**
1. Correr `node pruebas/comentarios-tragados.mjs`.
2. Medir en un celular real o con CPU×4 que la demo no se caiga de cuadro (el posproceso en media o alta cuesta).
3. Actualizar BITACORA, CONTEXTO-RELEVO, PLAN-FASES, ESTADO-Y-DISTRIBUCION y la nota del buzón.
4. Abrir el PR, esperar el CI, unir y despachar `apk-juegos.yml`.
5. Avisar a Run City y a Turno Cero de la 6.6.0. Ninguno la ha traído; no rompe nada, porque solo agrega.

## 2. Turno-Cero · rama `ccr-4f6eeea5-yulqk1` · arreglos de la auditoría del 26‑dic (a medias)
**Hecho:**
- **H‑001 (el juego se gana solo):**
  - la ayuda en curvas se apaga si el volante lleva 1,5 s sin tocarse y desaparece a los 3 s;
  - el muro cuesta más (umbral 4 m/s, ×0,66 y pérdida hasta 55 %);
  - en el aire, uno de cada tres obstáculos va al centro, a la altura de crucero;
  - los relojes de crono son más justos (1,34 / 1,22 / 1,12).

  Ayuda por defecto en «Media» (1); los guardados viejos conservan lo que eligieron. **Sin tocar nada, antes ganaba 60 de 100 noches; ahora gana 5** (32 y 69 huida, 61, 78 y 79).
- **H‑003 (globos prohibidos):** en el juego, los globos pasan a ser cometas, con un modelo nuevo en `vista.js` (`cometa`).

**Comprobado:**
- `node herramientas/revisar.mjs`: verde.
- `node herramientas/simular-campana.mjs`: **1 problema**. La noche 95 (`canon_aire esquivar`, `cada: 30`) ya no la gana el piloto automático, porque los obstáculos del centro son muy seguidos. Hay que bajar la densidad del centro en esa noche (p. ej. 1 de cada 4 cuando `cada < 40`) o enseñar al piloto a esquivarlos.

**No hecho (queda todo para la IA central):**
- **Lo de H‑001 y H‑003 que falta:**
  - las 5 noches que aún se ganan sin tocar;
  - la regla «sin tocar no se gana» dentro de `simular-campana.mjs`. La medición de prueba está en el anexo.
  - Los textos de la noche 73 «Globos de diciembre» siguen en `src/idiomas/es.js:131` y en las 9 lenguas: cambiarlos a cometas.
- **Lo grave y lo medio de la auditoría:** H‑002, H‑004 a H‑015, H‑017 a H‑023 y H‑038 a H‑040 (H‑002: el importado no debe dar `todo`, `comprado` ni `libre`; H‑004: APK release con llave en Secrets).
- **Lo menor:** H‑024 a H‑037.
- El render nuevo dentro de la carrera (`luz.js` y `comic.js`), conservando la tinta.
- Traer el motor 6.6.0 con `herramientas/traer-motor.mjs`.
- La versión, los documentos y el release.

## 3. Repositorios nuevos
- Se clonaron solo para leer: planet, space-no-limits, gods, formulax, a-long-journey, mazmorra, juegos y duo. No tienen código WebGL que traer.
- No se tocaron Run-City (solo lectura para la sección del motor) ni su rama `claude/keen-newton-e9ugfx`, que espera el permiso del autor.

## Anexo · medir «sin tocar»
Cada noche corre con controles vacíos `{}` y `ayuda: 1`, y se cuenta cuántas se ganan:

```js
for (const L of NIVELES) { const C = crearCorrida({ nivel: L, auto: vehiculo(L.presta), ayuda: 1 }); while (C.fase !== 'fin' && C.t < 400) { C.paso(1/60, {}); C.eventos.length = 0; } /* C.resultado.gano debe ser false */ }
```
