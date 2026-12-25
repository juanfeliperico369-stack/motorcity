# Motor City · estado, versiones y distribución (19‑dic‑2026)

> **Para qué sirve:** es la respuesta del motor al encargo de cierre del repositorio `Todo` (`Todo/docs/CIERRE-POR-SESION.md`, 17‑dic). Junta en un solo lugar:
> - la versión vigente;
> - qué se entrega y cómo se comprueba;
> - qué juego usa qué motor;
> - en qué quedaron los pendientes.
>
> **Lo escribió** el Claude central, que lleva el motor y Turno Cero. Si algo de aquí choca con `docs/BIBLIA-MOTOR-CITY.md`, manda la biblia. Avisa por el buzón (`coord/buzon/`).

## 1. La versión vigente
> **25‑dic‑2026:** Motor City 6 va en la **6.5.0** (`motor-v6/VERSION.json`; lo nuevo en `motor-v6/CAMBIOS.md`). Motor City 5 va en la **5.11.0** (diseño propio y letras nuevas; release `v5.11.0` con la APK y el HTML de Turno Cero). La 6.5.0 es una biblioteca del motor, sin APK propia: cada juego la trae y la publica.

| Qué | Versión | Dónde se lee |
|---|---|---|
| Motor City 5 (el motor en un solo HTML, `js/`) | **5.10.0** (13‑dic‑2026) | `VERSION.json` y `js/00-nucleo.js` (las dos deben coincidir; lo comprueba `node motor.mjs prueba`) |
| Motor City 6 (el 3D modular, `motor-v6/`) | el commit de `main` | Run City lo trae a un commit fijo con su `motor/VERSION.json` (hoy, **81c0241** = 5.10.0, 64 archivos con su huella SHA‑256) |
| La demo Turno Cero (`juegos/getaway/`) | va con el motor 5.10.0 | `dist/juegos/getaway.html` |

**Lo que había que reconciliar** (el `Todo` vio «README v4.0.0» y «release v5.5.2»):
- el README decía 4.0.0 porque nadie lo actualizó desde noviembre; ya dice 5.10.0 y apunta aquí;
- la última release con APK era la v5.5.2 (27‑nov). De la 5.6 a la 5.10, el trabajo fue para Motor City 6 y Run City, y no se publicó APK de la demo;
- desde el 19‑dic, `apk-juegos.yml` publica la release `v<VERSION.json>` con cuatro archivos (§ 2);
- el texto «estado» de `VERSION.json` se quedó en la 5.4.1, y ya está al día.

## 2. Qué se entrega en cada release (y cómo se comprueba)
| Archivo de la release | Qué es | Notas |
|---|---|---|
| `MotorCity-getaway.apk` | La demo Turno Cero para Android | **APK de depuración.** No está firmada para tienda ni se debe llamar «comercial». Cada corrida de la CI firma con una llave de depuración nueva, así que para instalar una versión nueva hay que desinstalar la anterior. Run City ya resolvió esto guardando su llave (`Run-City/SECURITY.md`). Aquí queda pendiente: § 5 |
| `MotorCity-getaway-web.html` | El mismo juego, en un solo HTML | Se abre sin internet, en el celular o en el computador |
| `MotorCity-codigo.html` | El código fuente propio, para leer | El motor 5 (`js/`), Motor City 6 (`motor-v6/src/`), la demo (`juegos/getaway/*.js`) y las herramientas. No incluye three.js (de terceros, MIT), ni los mapas, ni el arte. Se arma con `node motor.mjs codigo` |
| `SHA256SUMS.txt` | Las huellas de los tres | Se comprueba con `sha256sum -c SHA256SUMS.txt` |

Los dos HTML que pide el `Todo` por proyecto:
- el **jugable**: `dist/juegos/getaway.html`, en la web: <https://juanfeliperico369-stack.github.io/motorcity/dist/juegos/getaway.html>;
- el **del código**: `dist/MOTOR-CITY-CODIGO.html`.

Los dos se generan desde las fuentes: `node motor.mjs construir` y `node motor.mjs codigo`.

**Pruebas:**
- `node motor.mjs prueba` (Node) y `node motor.mjs prueba --navegador` (Chromium);
- las de `motor-v6/tests/`;
- en GitHub, `motor-city-qa.yml` y `motor-v6-sectores.yml`.

## 3. Qué juego usa qué motor (la compatibilidad de cada consumidor)
| Juego (repositorio) | Cómo usa el motor | Versión que tiene | ¿Se rompe si el motor cambia? |
|---|---|---|---|
| **Run City** (`Run-City`) | Trae **Motor City 6** (`motor-v6/src`) a `motor/`, a un commit fijo, con `node herramientas/traer-motor.mjs`. `--comprobar` revisa las huellas | 81c0241 (5.10.0) | No, hasta que Run City vuelva a traerlo. Un cambio al motor se propone aquí por PR, y Run City decide cuándo traerlo |
| **Juega EnCicla** (`BicicletasUno`) | Su juego va con su propio Motor del Valle (decisión del autor, 4.6). Su EnCicla 3D toma el mundo del valle de Run City. `motor-city/` es **solo una copia de referencia** | copia 5.5.1 | No: el juego no carga `motor-city/` |
| **El Metro** (`MetroZero`) | Igual que EnCicla: su motor propio, El Metro 3D sobre el mundo de Run City y `motor-city/` como referencia | copia 5.5.1 | No |
| **Run Scooter** (`RunRunZero`) | Juego propio. El motor 5 lo importa como «Run en la ciclovía» (`node motor.mjs run`). `motor-city/` es referencia | copia 5.5.1 | No; si cambia Run Scooter, se vuelve a importar aquí |
| **Turno Cero** (aquí) | La demo, sobre el motor 5. El juego de carreras de verdad irá sobre **Motor City 6** (`docs/turno-cero/BIBLIA-TURNO-CERO.md`) | 5.10.0 | Lo cubren las pruebas de aquí |

**Regla para quien cambie el motor:** un cambio en `motor-v6/` no llega solo a nadie. Cada juego lo trae a un commit fijo y lo comprueba con sus pruebas. Si se rompe una interfaz que usa Run City, se avisa por el buzón y en el PR.

## 4. Los pendientes del `Todo` y de los issues
| Pendiente | En qué quedó |
|---|---|
| **Issue #6** «convertir Motor City en dependencia real de EnCicla, El Metro y Run Scooter» | **Lo cambió el autor y no aplica tal cual.** En la 4.6 decidió que los juegos hermanos siguen con su motor propio. El 15‑dic decidió que cada juego tiene su sección. Hoy la dependencia real es Run City → Motor City 6, a un commit fijo y con huellas (§ 3), y EnCicla 3D y El Metro 3D toman el mundo de Run City. Se deja abierto hasta que el autor lo confirme: no se cierra un issue sin su visto bueno |
| **Issue #14** «V4, 18 paisajes de paralaje para Arcade» | **Hecho** en la 5.1.0 (`BITACORA.md`, «V4, paralaje por biomas»: 6 biomas × 3 capas, incrustados al construir desde su manifiesto `MC_BIOMAS_V4`). Lo prueba `pruebas/paralaje-biomas.mjs` en la QA. Se puede cerrar |
| **PR #84** (la nota del 17‑dic) | Este documento la reemplaza con la versión al día y la compatibilidad comprobada |
| Dos HTML por proyecto | Hecho (§ 2) |
| Distribución reproducible (versión, release, huellas) | Hecho: la release lleva `SHA256SUMS.txt`, y la etiqueta apunta al commit de donde salió |
| Expediente de derechos | `docs/propiedad-intelectual/` (01 a 08), `AVISO-LEGAL.md` y las huellas de cada fecha. **No hay ningún registro ni patente presentada**: eso lo hace el autor ante la DNDA o la SIC, y los pasos están en `02-GUIA-DNDA-Y-PROTECCION.md` y `08-RECLAMAR-DERECHOS.md` |
| Lanzamiento y economía | `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md`. Sus cifras son **simulaciones con supuestos declarados**, no métricas reales: todavía no hay usuarios medidos |

## 5. Lo que falta (en orden) y quién lo hace
1. **El autor:**
   - contestar las preguntas T‑1 a T‑7 de Turno Cero (`docs/turno-cero/BIBLIA-TURNO-CERO.md` § 13);
   - abrir la sección de Turno Cero con su prompt (`docs/turno-cero/PROMPT-SECCION-TURNO-CERO.md`);
   - el registro en la DNDA;
   - los pasos de `SECURITY.md` que solo puede dar él (la verificación en dos pasos, la protección de `main` y los secretos de firma).
2. **El Claude central (el motor):**
   - una llave estable para la APK de la demo, guardada cifrada en la CI como Run City, para que se instale encima de la anterior. Necesita un secreto que solo crea el autor;
   - los ganchos que pida Turno Cero en `motor-v6/` (las cuatro vistas, el grabado cenital, el derrape y el rebufo ya están en `manejo-carrera.js`, las motos, el vuelo y la música por emisoras), cada uno con su prueba.
3. **La sección de Turno Cero:** la T1, la rebanada vertical (El Poblado y Las Palmas), sobre Motor City 6.
