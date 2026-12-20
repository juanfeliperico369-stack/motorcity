# Entrega y peticiones vigentes · Motor City y Turno Cero

Corte del 17 de diciembre de 2026. Rama de producto `main`, commit `4492b76826e60c3027264dd0a7789c5031f4e934`.

Infraestructura reutilizable para mundos abiertos. La línea 5 conserva demos integradas y la línea 6 provee módulos para las escenas 3D del valle y Orbe. Motor 5.10.0 según VERSION.json, Motor City 6, Mandados, Getaway, prueba de acción 3D y escena Manhattan. El nuevo Turno Cero de carreras sigue su propia biblia.

## Peticiones y criterios de cierre

- **Distribución inventariada.** 6 HTML entregados para uso local y 2 APK identificadas por paquete, versión, certificado y SHA-256. La comparación de firmas sirve para planear actualizaciones.
- **Pendiente de la sección.** Congelar contrato y ejemplo de integración. Medir un mismo trayecto en gama media. Separar la demo histórica de la producción de carreras en Medellín. Tratar las 200 canciones como plan y acreditar obra y grabación individualmente.
- **Prueba con el titular.** Una integración externa reproducida y un piloto pagado antes de ampliar la API comercial.
- **Derechos antes de comercializar.** Distinguir código propio, Three.js, datos geográficos y dependencias. Documentar la primera divulgación pública antes de gastar en patentes.

## Cómo continuar

Asume la sección de Motor City y Turno Cero en https://github.com/juanfeliperico369-stack/motorcity. Trabaja desde la rama main; el corte de entrega es 4492b76826e60c3027264dd0a7789c5031f4e934. Comprueba primero si cambió HEAD y revisa las PR y peticiones nuevas. Lee docs/BIBLIA-MOTOR-CITY.md, MOTOR.md, docs/turno-cero/BIBLIA-TURNO-CERO.md, docs/turno-cero/PROMPT-SECCION-TURNO-CERO.md. Motor 5.10.0 según VERSION.json, Motor City 6, Mandados, Getaway, prueba de acción 3D y escena Manhattan. El nuevo Turno Cero de carreras sigue su propia biblia.

El objetivo jugable o de uso es el siguiente. Importar mundo y motor, cargar sectores, simular y renderizar. La demo permite medir qué cambia en el mismo trayecto al sustituir un módulo. La implementación está organizada así. motor.mjs coordina ensamblaje y pruebas. motor-v6/src contiene mundo, render y física. js/vendor fija Three.js. Los consumidores reciben copias identificables por huella.

Tu primer encargo es reproducir la distribución entregada y resolver la primera tarea comprobable de esta lista. Congelar contrato y ejemplo de integración. Medir un mismo trayecto en gama media. Separar la demo histórica de la producción de carreras en Medellín. Tratar las 200 canciones como plan y acreditar obra y grabación individualmente. Usa estos puntos de entrada según la rama: node motor.mjs construir; node motor-v6/tests/carrera.mjs; node motor.mjs documento. Registra dispositivo, versión, pasos y resultado observado. Conserva las partidas y la compatibilidad de la edición original. Distinguir código propio, Three.js, datos geográficos y dependencias. Documentar la primera divulgación pública antes de gastar en patentes.

Abre una rama pequeña y entrega por PR si modificas código. Concluye con el commit de base y el nuevo, diferencias de edición, prueba ejecutada, hallazgos y siguiente decisión del titular. Vincula los archivos o enlaces verificables. Una prueba en un navegador de escritorio no acredita una instalación en teléfono ni una publicación en tienda.

## Fuentes y distribución

- [docs/BIBLIA-MOTOR-CITY.md](https://github.com/juanfeliperico369-stack/motorcity/blob/4492b76826e60c3027264dd0a7789c5031f4e934/docs/BIBLIA-MOTOR-CITY.md)
- [MOTOR.md](https://github.com/juanfeliperico369-stack/motorcity/blob/4492b76826e60c3027264dd0a7789c5031f4e934/MOTOR.md)
- [docs/turno-cero/BIBLIA-TURNO-CERO.md](https://github.com/juanfeliperico369-stack/motorcity/blob/4492b76826e60c3027264dd0a7789c5031f4e934/docs/turno-cero/BIBLIA-TURNO-CERO.md)
- [docs/turno-cero/PROMPT-SECCION-TURNO-CERO.md](https://github.com/juanfeliperico369-stack/motorcity/blob/4492b76826e60c3027264dd0a7789c5031f4e934/docs/turno-cero/PROMPT-SECCION-TURNO-CERO.md)

- [Motor City · Mundos que se recorren](https://juanfeliperico369-stack.github.io/motorcity/)
- [Motor City · Mundo abierto del Valle](https://juanfeliperico369-stack.github.io/motorcity/dist/motor-city.html)
- [Mandados · Guatapé · Motor City](https://juanfeliperico369-stack.github.io/motorcity/dist/juegos/mandados.html)
- [Turno Cero · Motor City](https://juanfeliperico369-stack.github.io/motorcity/dist/juegos/getaway.html)
- [TURNO CERO · MANHATTAN / PROTOTIPO 3D](https://juanfeliperico369-stack.github.io/motorcity/dist/juegos/turno-cero-accion-3d.html)
- [Motor 3D v6 · Efecto GTA Medellín (Puente 4 Sur + Skatepark + Escala SI)](https://juanfeliperico369-stack.github.io/motorcity/motor-v6/demo.html)
- [Turno Cero · Manhattan](https://juanfeliperico369-stack.github.io/motorcity/juegos/turno-cero/juego/)
