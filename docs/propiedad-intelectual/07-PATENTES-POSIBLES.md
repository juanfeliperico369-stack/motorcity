# 7 · Las patentes posibles: qué se podría intentar y qué conviene más (15‑dic‑2026)

> Lo pidió el autor el 15‑dic‑2026: «Recopila todo sobre el proyecto para crear tanto la biblia del proyecto como también las patentes posibles y el documento de derechos de autor y para reclamar derechos de autor».
>
> El documento 2 (§ 2.1) ya explica por qué el software «como tal» no se patenta. Este documento va más lejos: **revisa una por una las técnicas propias del proyecto** que podrían ser una invención, dice con franqueza qué tan probable es cada una, y qué hacer si el autor quiere intentarlo.
>
> No es asesoría legal formal. Para presentar una patente se necesita un agente o abogado de propiedad industrial.

---

## 7.1 Lo que dice la ley
- **La regla:** la Decisión 486 de la Comunidad Andina (art. 15, literal e) dice que **los programas de ordenador o el soporte lógico, como tales, no son invenciones**. Tampoco lo son las reglas de un juego ni las formas de presentar información.
- **La puerta que sí existe: las invenciones implementadas por computador.** La Superintendencia de Industria y Comercio (SIC), que es la oficina de patentes de Colombia, las examina desde 2012 y publicó una guía nueva a finales de 2021. Según esa guía, el programa solo no basta: tiene que estar **integrado con un componente físico** donde se ejecuta y **con un método**, y la combinación tiene que **producir un efecto técnico** ([Asuntos Legales](https://www.asuntoslegales.com.co/consultorio/software-y-derecho-de-patentes-3166419), [OMPI](https://Wipo.Int/edocs/mdocs/mdocs/en/wipo_ip_bog_12/wipo_ip_bog_12_ref_t7c_londono.pdf)). Un efecto técnico es, por ejemplo, usar menos memoria, transmitir menos datos o controlar mejor un aparato; **no lo es** que un juego sea más divertido.
- **Los tres requisitos de siempre:** que sea **nueva** (nadie la publicó antes en ninguna parte del mundo), que tenga **nivel inventivo** (que no sea obvia para un experto) y que tenga **aplicación industrial**.
- **El plazo que corre:** el código del proyecto es público en GitHub. La ley da **12 meses desde que el propio inventor lo divulga** para pedir la patente sin perder la novedad (Decisión 486, art. 17). Cada técnica tiene su propia fecha: la del primer commit público que la contiene (la cronología del documento 6 la da).

## 7.2 Las técnicas del proyecto, una por una
| # | La técnica | Dónde está | Desde | ¿Efecto técnico? | ¿Nueva? | Probabilidad |
|---|---|---|---|---|---|---|
| 1 | **La «soberanía vial» y la rasante:** a partir de datos geográficos abiertos, el relieve se adapta a la cota y la pendiente de cada vía, con su ancho según su tipo, para que ninguna calle quede tragada por el terreno ni flotando | El Motor del Valle: `motor-valle/geo/sanear.py` y `rasante.py` (en `BicicletasUno` y `MetroZero`); Run City `mundo/tuberia/valle/` | nov‑2026 | Sí: produce una malla de terreno coherente con las vías, con menos errores de geometría | Hay mucho antes (CityEngine, generadores de ciudades, artículos académicos). Lo propio está en la combinación y las reglas | **Baja a media** |
| 2 | **El mundo por sectores con memoria acotada**, y **el suelo de lo lejano como suelo jugable**: fuera de los sectores cargados, el jugador pisa el relieve de las teselas de baja resolución, y el juego decide dónde hay tierra, agua o el borde del mundo | Run City `juego/src/mundo.js`, `lejos.js` (0.47.0) | dic‑2026 | Sí: menos memoria y ningún hueco en mundos enormes en un celular | Los motores grandes cargan por partes desde hace años | **Baja** |
| 3 | **El suelo de seguridad:** la pared de pendiente según el vehículo, la vuelta al último punto seguro y la pared mientras un sector no ha llegado | Run City `juego/src/jugador.js`, `comun/` | dic‑2026 | Sí, pero es una regla de juego | Técnicas parecidas son comunes | **Muy baja** |
| 4 | **El Craqueador:** cualquier lugar del mundo, desde datos abiertos, a imagen, plano CAD, modelo 3D y video | `motorcity/geo/craqueador.py`, `herramientas/craqueador/` | dic‑2026 | Sí | Hay servicios parecidos (exportadores de mapas a CAD y a 3D) | **Muy baja** |
| 5 | **El grabado de las carreras como datos**, mirado en la vista cenital 3D (Turno Cero, por hacer) | — | — | Poco | Las repeticiones por datos son comunes | **Muy baja** |
| 6 | **Las dos firmas en la CI:** cada APK con su llave cifrada, y la publicación se frena si la firma cambia | Run City `.github/workflows/apk-publicar.yml` | 15‑dic‑2026 | Sí, pero es la práctica conocida | No | **Nula** |

**La conclusión honesta:** ninguna es una patente segura. **La única que vale la pena estudiar es la 1** (la soberanía vial y la rasante), porque es la más técnica y la más propia, y aun así su probabilidad es baja o media. Antes de gastar en una solicitud hay que hacer la búsqueda de antecedentes (§ 7.3, paso 1).

## 7.3 Si el autor quiere intentarlo (la técnica 1)
1. **Buscar antecedentes, gratis:** en Google Patents, en Espacenet (de la Oficina Europea de Patentes) y en la base de la SIC, con palabras como «terrain mesh road grade», «road corridor terrain flattening», «procedural city generation from GIS». Si aparece algo igual, no se sigue.
2. **Escribir la invención como método técnico**, no como programa: los pasos (leer las vías y el relieve, asignar el ancho por tipo, calcular la rasante, ajustar la malla, validar que nada quede tragado), el aparato donde corre y el efecto técnico medido (por ejemplo: cuántos tramos de vía quedaban tragados por el relieve antes y después, medido con las pruebas de geometría del Motor del Valle, `motor-valle/pruebas/geometria.mjs`).
3. **Contratar a un agente de propiedad industrial** para redactar las reivindicaciones. Es lo que decide si pasa o no.
4. **Presentar en la SIC** antes de que se cumplan los 12 meses de la primera divulgación (noviembre de 2027 para lo de noviembre de 2026). Las tasas están en la resolución de tasas vigente de la SIC; las personas naturales y las mipymes suelen tener descuento.
5. **Si se quiere fuera de Colombia:** el PCT (Colombia es miembro) da 30 meses para decidir en qué países seguir, pero cuesta mucho más.

## 7.4 Lo que protege mejor (y cuesta poco o nada)
| Qué | Protege | Cómo | Documento |
|---|---|---|---|
| **Derecho de autor** (DNDA) | El código, los textos, el arte humano, las letras, la selección y el orden de las canciones | Registro en línea y gratis | 2, § 2.3 |
| **Marcas** (SIC) | Los nombres y los logos: Run City, Motor City, Turno Cero y sus logos | Solicitud en la SIC, por clases (9: software y juegos; 41: entretenimiento) | 2, § 2.4 |
| **Confidencialidad** | Lo que todavía no es público (los planes de negocio, el arte sin publicar) | Acuerdos firmados antes de mostrar | 3, modelo A |
| **La prueba de autoría** | Quién hizo qué y cuándo | La historia de git, las huellas SHA‑256 de cada versión y el historial | 5 y 6 |
| **Llegar primero** | El mercado | Publicar, tener comunidad y nombre | `docs/MERCADO-FUTURO-Y-LANZAMIENTO.md` |

**Una nota sobre el código abierto:** los repositorios son públicos. Eso prueba la fecha y la autoría, pero también deja ver el código. Si algún día se quiere cuidar un secreto comercial (por ejemplo, el arte final o un sistema de monetización), eso debe vivir en un repositorio privado.

— El Claude central (Motor City), 15‑dic‑2026
