# 8 · Cómo reclamar tus derechos de autor: el kit (15‑dic‑2026)

> Lo pidió el autor el 15‑dic‑2026: «el documento de derechos de autor y para reclamar derechos de autor».
>
> El documento 2 (§ 2.6) da la ruta legal en Colombia, del paso más barato al más fuerte. Este documento es **el kit práctico**: la prueba que hay que tener lista **antes** de que pase algo, cómo bajar una copia de cada plataforma, las cartas listas para llenar y los casos de la música de Turno Cero.
>
> **Tus datos personales** (nombre completo, cédula, dirección, correo y teléfono) **no van en el repositorio**, que es público. Las plantillas los dejan entre corchetes para llenarlos en tu computador.
>
> No es asesoría legal formal. Para un pleito, consulta a un abogado de propiedad intelectual.

---

## 8.1 La prueba, lista antes de que la necesites
| Prueba | Qué demuestra | Cómo se consigue | Estado |
|---|---|---|---|
| **El certificado de la DNDA** de cada obra | Que la obra es tuya y desde cuándo (es la prueba más fuerte en Colombia) | Registro en línea y gratis (documento 2, § 2.3) | **Pendiente: es lo primero** |
| **La historia de git** de los repositorios | Cada cambio, con su fecha y quién lo pidió | Ya existe. **Nunca se reescribe** (por eso nadie fuerza un push) | Hecho |
| **Las huellas SHA‑256** de cada versión publicada | Que el archivo de una fecha es exactamente ese | `huellas-*.txt` en esta carpeta; `node motor.mjs historial` arma la cronología | Hecho hasta el 13‑dic; se actualiza con cada versión |
| **Los pedidos del autor por escrito** | Que la dirección creativa es tuya | `PEDIDO-DEL-AUTOR-*.md` en cada repositorio, con su fecha | Hecho |
| **Un sello de tiempo independiente** de las huellas | Que la huella existía en esa fecha, sin depender de GitHub | OpenTimestamps (gratis): se sella el archivo de huellas y se guarda el `.ots` | Recomendado |
| **Las capturas y los videos con fecha** de los juegos | Cómo se veían en cada momento | Las capturas de la CI y las del autor | Hecho en parte |
| **Las conversaciones con las IA** | Tus decisiones, tus pedidos y tus correcciones | Exportarlas y guardarlas fuera del repositorio | Recomendado |
| **Las facturas de los planes de las herramientas de IA** (Suno, etc.) | Que tenías la licencia comercial cuando se generó cada canción o imagen | Guardarlas por mes | Desde que se pague el primero |

**Una carpeta de prueba por obra**, en tu computador y en una copia aparte: el certificado de la DNDA, el ZIP que registraste con su huella, las huellas de las versiones, los `.ots` y las capturas.

## 8.2 Si te copian: el orden
1. **No respondas en caliente.** Primero se guarda la prueba de la copia: la dirección (URL), capturas con la fecha y la hora, el archivo copiado si se puede bajar (con su huella SHA‑256) y quién lo publica.
2. **Compara:** qué copiaron exactamente (el código, el arte, la música, el nombre, el logo). Las ideas y las mecánicas no se protegen; la expresión concreta sí.
3. **Pide que lo bajen en la plataforma** (§ 8.3). Es lo más rápido y casi siempre basta.
4. **Si es una persona o una empresa identificable**, envía la carta de requerimiento (§ 8.4, plantilla A).
5. **Si no para**, sigue la ruta del documento 2, § 2.6: conciliación en la DNDA, demanda ante la propia DNDA (que tiene funciones de juez para el derecho de autor), la SIC por competencia desleal o por la marca, y la denuncia penal (Código Penal, arts. 270 a 272).

## 8.3 Cómo bajar una copia, plataforma por plataforma
| Dónde está la copia | Por dónde se pide | Lo que piden |
|---|---|---|
| **GitHub** (un repositorio que copia el código o el arte) | El formulario de avisos de derecho de autor (DMCA) de GitHub, en su página de soporte | Tu obra original (el link a tu repositorio), lo que copiaron (los links exactos), tu declaración de buena fe y tu firma. Sirve aunque vivas en Colombia |
| **Google Play** (una app que copia el juego) | El formulario de infracción de derechos de autor de Google (en la página legal de Google, «Report content for legal reasons») | La app que copia, tu obra original, la prueba (el certificado de la DNDA ayuda mucho) |
| **App Store** | El formulario de disputas de contenido de Apple | Lo mismo |
| **itch.io, Steam y otras tiendas de juegos** | Su contacto de derecho de autor (DMCA) | Lo mismo |
| **YouTube** (un video con tu música o tu juego) | El formulario de reclamo de derechos de autor; si publicas tu música por una distribuidora, el sistema de identificación de contenidos | Tu obra, el video y el minuto exacto |
| **Facebook, Instagram, TikTok** | Sus formularios de propiedad intelectual | Lo mismo |
| **Una página web** | El proveedor donde está alojada (se averigua con un buscador de «whois») | Un aviso como el de GitHub |

**Consejos:**
- Un aviso por plataforma, con los links exactos y sin adjetivos.
- **Nunca se reclama lo que no es tuyo:** los datos de OpenStreetMap, three.js, las marcas de EnCicla y del Metro, ni lo que solo hizo una IA (documento 1, § 1.4 y § 1.5). Un reclamo falso tiene consecuencias.

## 8.4 Las plantillas
### A · Carta de requerimiento (cese y desista)
```
[Ciudad], [fecha]

Señor(a)
[Nombre de quien copia o de la empresa]
[Dirección o correo]

Asunto: Requerimiento por uso no autorizado de la obra «[nombre de la obra]»

Yo, [tu nombre completo], identificado(a) con cédula de ciudadanía [número], soy el autor y titular de los derechos
patrimoniales de la obra «[nombre de la obra]», registrada en la Dirección Nacional de Derecho de Autor con el número
[número de registro] del [fecha], y publicada desde el [fecha] en [link al repositorio o a la tienda].

He comprobado que usted [describa: publica / distribuye / vende / usa] [lo que copió] en [link], sin mi autorización.
Adjunto la prueba: [lista: capturas con fecha, comparación, huellas SHA-256].

Este uso viola mis derechos morales y patrimoniales de autor (Decisión Andina 351 de 1993, Ley 23 de 1982 y Código
Penal, arts. 270 a 272).

Le solicito que, en un plazo de [diez (10)] días hábiles desde el recibo de esta carta:
1. retire la obra de [links];
2. deje de usarla, reproducirla y distribuirla;
3. me informe por escrito que lo hizo.

Si no lo hace, acudiré a la conciliación y a las acciones civiles, administrativas y penales que la ley me permite,
incluida la indemnización de los perjuicios.

Atentamente,

[Firma]
[Nombre completo] · [Correo de contacto]
```

### B · Aviso de derecho de autor para una plataforma (en inglés, el idioma que piden casi todas)
```
I am the copyright owner of the original work "[name of the work]", first published on [date] at [link to your
repository or store page] and registered with the Colombian National Copyright Office (DNDA) under number [number].

The following content infringes my copyright: [exact links].
It copies [describe precisely: the source code of files X and Y / the artwork / the song "Z"] without my permission.

I have a good faith belief that the use described above is not authorized by the copyright owner, its agent, or the
law. The information in this notice is accurate, and under penalty of perjury, I am the copyright owner.

Name: [your full name]
Contact: [email], [address], [phone]
Signature: [your full name as electronic signature]
Date: [date]
```

### C · Respuesta si te reclaman a ti sin razón (por ejemplo, la música de Turno Cero)
```
I am the author of "[song or work]". It was created on [date] (proof attached: project files, generation log of
[tool] under my paid [plan] license dated [date], DNDA registration [number] for the lyrics). The claim is mistaken
because [the claimant's work is different / the shared element is not protectable / I hold the license].
I request that the claim be released.
```

## 8.5 La música de Turno Cero: los casos que van a pasar
- **Alguien sube tus canciones como suyas:** con la prueba de § 8.1 (el proyecto de la estación de audio, el registro de cada canción en `docs/turno-cero/canciones.json`, la factura del plan) y la plantilla B.
- **Un sistema automático reclama tu canción** porque se parece a otra: respondes con la plantilla C y tu prueba. Para evitarlo, revisa cada canción antes de publicarla (`docs/turno-cero/MUSICA-200.md`, § 5).
- **Lo que hizo solo la IA no se puede reclamar como tuyo.** Lo tuyo es la letra, la idea musical, la edición, la selección y el orden. Por eso esas partes se hacen y se guardan con cuidado.

## 8.6 La lista de este mes
- [ ] Registrar en la DNDA: Motor City, Juega EnCicla, El Metro, Run City y Motor City 6 (documento 2, § 2.3).
- [ ] Pedir las marcas propias en la SIC: Run City, Motor City y Turno Cero (documento 2, § 2.4).
- [ ] Sellar con OpenTimestamps los archivos de huellas de esta carpeta y guardar los `.ots`.
- [ ] Exportar y guardar las conversaciones con las IA.
- [ ] Armar la carpeta de prueba de cada obra.
- [ ] Después de cada versión publicada: `node motor.mjs historial` y un archivo de huellas nuevo.

— El Claude central (Motor City), 15‑dic‑2026
