# Las letras de Motor City

Van incrustadas en cada HTML (`herramientas/construir.mjs`), así que funcionan sin internet. Solo se incluye el alfabeto latino.

| Uso | Fuente | Pesos | Licencia |
|---|---|---|---|
| Títulos y botones (`--letra-titulo`) | Bricolage Grotesque | 700, 800 | SIL OFL 1.1 (`OFL-Bricolage-Grotesque.txt`) |
| Textos y cifras del HUD (`--letra`) | Atkinson Hyperlegible, del Braille Institute: se lee bien en pantallas pequeñas y para personas con baja visión | 400, 700 | SIL OFL 1.1 (`OFL-Atkinson-Hyperlegible.txt`) |

Los archivos vienen de los paquetes `@fontsource` 6.0.0 de npm. En un lienzo (canvas) se escribe el nombre de la fuente, por ejemplo `'700 13px Atkinson Hyperlegible,system-ui'`.
