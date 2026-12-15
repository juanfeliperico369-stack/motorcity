# La biblia de Motor City y Turno Cero

> **15‑dic‑2026 · Motor City 5.10.0 · Motor City 6 (`motor-v6/`).** El Claude central la escribió cuando el autor reorganizó el proyecto. Run City pasó a su propia sección; EnCicla 3D y El Metro 3D siguen con las suyas. **El proyecto principal del Claude central es el motor, y después Turno Cero.**
> **Todo junto, con los anexos:** `node motor.mjs documento` arma `dist/MOTOR-CITY-TODO.md` y `dist/MOTOR-CITY-TODO.html`.
> Si algo de aquí choca con un pedido del autor, manda el pedido (`CLAUDE.md`, «Lo vigente»).

---

## 0. En una página

**Motor City** es el motor común de los juegos del autor. Es un solo motor para varios juegos, hecho para celulares modestos y la web, sin librerías de pago ni internet en el juego. Hay dos generaciones:

| | Motor City 5 | Motor City 6 |
|---|---|---|
| **Qué es** | El motor clásico: `js/` en fragmentos numerados (`00-nucleo.js` … `47-clasicos.js`), que se arman en `dist/motor.js` y se usan como `MC` | El motor 3D modular («Efecto GTA · Medellín 1:1»): módulos ES sobre three.js en `motor-v6/src/` |
| **Lo que trae** | El mundo MC4 por sectores, el generador, el tráfico, el transporte, la física, la economía, la ciencia, las vistas 2D, pixel y pseudo‑3D, el planeta y el Craqueador | La cámara cenital única, la física de los choques que deslizan, el GPS común, el tráfico cercano, la utilería, la escala SI, el terreno y el parkour |
| **Quién lo usa** | EnCicla y El Metro originales (copiado con `node motor.mjs sincronizar`), Run Scooter y la demo de Turno Cero | Run City (la copia está en `Run-City/motor/`, que se trae con `herramientas/traer-motor.mjs`) y, por Run City, EnCicla 3D y El Metro 3D |

**La demo:**
- web: https://juanfeliperico369-stack.github.io/motorcity/
- APK: `MotorCity-getaway.apk`, en las entregas del repositorio.

Es la demo de Turno Cero: la cámara de persecución, el manejo arcade frenético, las carreras retro en pseudo‑3D (`MC.Pista`) y las misiones. Está hecha en `juegos/getaway/`.

**Turno Cero** es el juego que sigue: carreras callejeras en Medellín, con mundo abierto, música electrónica y arte de verdad (§ 3).

---

## 1. Las reglas del motor

1. **Un solo motor para todos.** Lo común sube al motor (el GPS, la cámara, los choques); lo propio de cada juego se queda en su juego.
2. **Celulares modestos:** Android 7 (WebView 119 o más) e iPhone 8/X (iOS 16). Se usa la plataforma web Baseline, y lo más nuevo solo con detección y un respaldo corto.
3. **Sin librerías ni internet en el juego.** El arte nuevo siempre lleva un respaldo procedural.
4. **Números reales** (la skill `motor-city-ciencia`): unidades SI, fórmulas con su fuente y pruebas con valores conocidos. Una unidad es un metro.
5. **Una sola cámara y nada pintado en el suelo** en el mundo 3D (el pedido del autor del 25‑nov). Turno Cero es la excepción: el autor le pidió cuatro vistas.
6. **No se rompen los guardados** de ningún juego.
7. **Las pruebas en verde** (`node motor.mjs prueba --navegador`) antes de unir. Nadie sube directo a `main` y nunca se fuerza un push.
8. **Si se cambia el motor desde otro juego**, se abre un reporte: `node motor.mjs reporte "título" --juego X`.
9. **Español de Colombia, para todo público.** No se recogen datos personales y no se suben llaves (`SECURITY.md`).
10. **De los juegos de referencia solo se toman mecánicas:** ningún nombre, arte, música ni nivel.

---

## 2. Lo que hay en el repositorio

| Carpeta | Qué es |
|---|---|
| `js/` | Motor City 5, en fragmentos numerados (`MOTOR.md` es el contrato) |
| `motor-v6/` | Motor City 6 (`motor-v6/README.md` y `docs/PLAN-RECONSTRUCCION-3D-V6.md`) |
| `juegos/getaway/` | La demo de Turno Cero: el contenido, la historia, el mundo abierto, el cine, el sigilo, los modos, los minijuegos y lo retro |
| `juegos/mandados/` | Mandados, el juego de prueba del motor, el que juega el público simulado |
| `juegos/turno-cero/` | La cápsula de Turno Cero en el motor |
| `geo/` | El craqueo de territorios: `territorio.py` lleva cualquier lugar a MC4, y además sirve para sanear y para la rasante |
| `datos/`, `ciudades/` y `capas/` | Los mundos craqueados y las reglas de estilo de cada ciudad |
| `herramientas/` | El documento único, la sincronización, el historial, los capturas, el Craqueador, la simulación del mercado y las canciones de Turno Cero |
| `pruebas/` | Las pruebas del motor |
| `docs/` | Los planes, las investigaciones, los pedidos, la propiedad intelectual y Turno Cero |
| `.claude/skills/` y `.agents/skills/` | Las skills del proyecto, que cargan las IA (ver `CLAUDE.md`) |

**Los comandos** (`node motor.mjs …`):

| Comando | Qué hace |
|---|---|
| `construir` | Arma `dist/motor.js`, los mundos y el banco de pruebas |
| `prueba --navegador` | Corre las pruebas |
| `sincronizar RUTA` | Copia el motor a un juego (o solo compara, con `--verificar`) |
| `documento` | Arma el documento único con todo, en MD y en HTML |
| `craquear --id ID …` | Lleva cualquier lugar a un mundo y a PNG, SVG, DXF, GLB, OBJ, STL o video |
| `exportar ID` | Saca el mundo en glTF, alturas RAW 16 y escena JSON, para Godot, Unity o Unreal |
| `publico` | Pone al público simulado a jugar Mandados (es una hipótesis, no un dato) |
| `historial` | Saca la cronología de cada obra desde git, el anexo 6 de la propiedad intelectual |
| `canciones --resumen` | Lleva el registro de las 200 canciones de Turno Cero |
| `skills --integrar --agente X` | Deja listas las skills propias y externas para cada IA |

---

## 3. Turno Cero

**Lo que pidió el autor (15‑dic‑2026):**
- un juego de carreras en 3D, con estilo 2D y pixel;
- cuatro vistas: panorámica, cenital, general y tercera persona;
- autos de lujo y de colección, competencias como las de óvalo y las de monoplazas, carreras callejeras, mundo abierto y personaje jugable;
- motos y aviones;
- una trama ruda pero simpática, con el estilo de EnCicla, minimapas y el grabado en vista cenital 3D;
- carreras callejeras en Medellín con alma de festival: carreras en el desierto que terminan en conciertos de música electrónica, adaptadas a nuestro contexto;
- 200 canciones.

El juego viejo que llevaba ese nombre (un thriller de espionaje para mayores de 18, `docs/TURNO-CERO.md`) queda como historia: el nombre preliminar pasa al juego nuevo.

| Documento | Qué trae |
|---|---|
| `docs/turno-cero/BIBLIA-TURNO-CERO.md` | La idea, los pilares, las cuatro vistas y la repetición grabada, el aspecto, el mundo (el valle, el Oriente, el Occidente y el «desierto»), la historia en siete capítulos, la jugabilidad (los tipos de carrera, la Liga Óvalo, la Fórmula Andina, las motos, los aviones, las maquinitas pixel, el taller, la colección y los festivales), la técnica, las fases T0 a T4 y las preguntas para el autor |
| `docs/turno-cero/MUSICA-200.md` | Las 200 canciones: las 50 de la historia y los festivales en EDM, house, techno, trance y ambient, y las 150 de las radios (15 géneros de 10 canciones); con qué herramienta hacerlas, cómo dirigirlas, el spanglish, los derechos y el calendario |
| `docs/turno-cero/canciones.json` | Las 200 fichas, una por canción, con su código, su género, su tempo y su estado (`node motor.mjs canciones`) |
| `docs/turno-cero/PROMPT-SECCION-TURNO-CERO.md` | El prompt para la sección que tomará Turno Cero cuando el Claude central deje las bases |

**El orden:** primero se terminan el motor y las bases (T0). Después la sección de Turno Cero hace la T1, el primer capítulo jugable en el valle, sobre Motor City 6. Los cambios al motor vuelven por PR a `motorcity`.

---

## 4. El negocio y los derechos

- **El mercado, el futuro y el lanzamiento** (`docs/MERCADO-FUTURO-Y-LANZAMIENTO.md`): el mercado con sus fuentes, la competencia, tres futuros, una simulación de Monte Carlo (`node herramientas/simular-mercado.mjs`), el plan de 2027 (gamescom latam, Steam Next Fest y SOFA), la monetización sin publicidad ni datos y los riesgos.
- **La propiedad intelectual** (`docs/propiedad-intelectual/`):
  - el inventario de obras;
  - el registro en la DNDA;
  - las huellas;
  - el historial;
  - **las patentes posibles (07)**: en Colombia el software como tal no se patenta, y solo una técnica merece una búsqueda del estado de la técnica;
  - **cómo reclamar los derechos (08)**: el kit de pruebas, la carta de cese y desista, el aviso a las plataformas y la contranotificación.
- **El aviso legal:** `AVISO-LEGAL.md`. **La misión y la visión:** `docs/VISION-Y-MISION.md`.

---

## 5. Las secciones desde el 15‑dic

| Sección | Repositorio | Lleva |
|---|---|---|
| **El Claude central** | `motorcity` | El motor (Motor City 5 y 6), la demo, las bases de Turno Cero, la propiedad intelectual y el negocio |
| **Run City** | `Run-City` | El juego central (`Run-City/docs/RELEVO-SECCION-RUN-CITY.md`) |
| **EnCicla** | `BicicletasUno` | Juega EnCicla y EnCicla 3D |
| **El Metro** | `MetroZero` | El Metro y El Metro 3D |
| **Turno Cero** (cuando se abra) | `motorcity`, o su propio repositorio si el autor lo decide | El juego de carreras |

Las secciones se avisan por `coord/buzon/` de cada repositorio. El motor no se cambia desde un juego sin un reporte y un PR aquí.

---

## 6. El mapa de los documentos

| Para | Lee |
|---|---|
| El relevo entre IAs | `CONTEXTO-RELEVO.md` |
| Todo el contexto del motor | `docs/DOCUMENTO-UNICO.md` |
| El contrato técnico | `MOTOR.md` |
| Cómo contribuir | `CONTRIBUIR.md` |
| Los pedidos del autor | `docs/PEDIDOS.md` y `docs/PEDIDO-DEL-AUTOR-2026-11-25.md` |
| Motor City 6 | `motor-v6/README.md` y `docs/PLAN-RECONSTRUCCION-3D-V6.md` |
| Turno Cero | `docs/turno-cero/` |
| La seguridad | `SECURITY.md` |
| La bitácora | `BITACORA.md` |
