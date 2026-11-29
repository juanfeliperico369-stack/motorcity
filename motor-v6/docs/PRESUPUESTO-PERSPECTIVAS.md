# Presupuesto por perspectiva · E-P1/E-P3

**Firma documental: Eón.** Base 5b855ec65fea5ddbc5aeb395aaa25f21c564509b. Módulo de diagnóstico aditivo, no altera calidad, física, cámara ni escena. Memoria acotada por ventana (7.200 muestras × 8 bytes = 57.600 bytes por instancia con configuración base), sin ordenar ni asignar por cuadro; informe ordena una copia al cerrar. Ventana mínima propuesta 10 s; umbral de fluidez provisional: promedio ≥30 fps y p95 ≤33,33 ms. Se incluyen cuadros largos, no se promedian tasas instantáneas. Llamadas: máximo observado ≤45 por ventana. Heap JS opcional, RAM siempre desconocida desde este módulo.

Integración solicitada al responsable de escena:
- Llamar iniciar('maqueta'|'justa'|'rumbo-cercano') después de transición y carga inicial; medir también transiciones en una ventana separada, nunca eliminar tirones dentro de una ventana activa.
- Registrar una vez por cuadro tras renderizar todas las pasadas, con delta real de requestAnimationFrame, renderer.info.render.calls acumulado para ese cuadro (si hay multipasada configurar autoReset=false y reset una vez), y performance.memory.usedJSHeapSize sólo donde exista. No registrar delta de física fija ni llamar informe en el bucle.
- Cerrar al pausar, ocultar pestaña o cambiar perspectiva; conservar informe, iniciar nueva ventana. Evitar muestras iniciales con dt de pausa. Medir recorrido reproducible, Racha y tráfico; informar cada perspectiva por separado, también pérdidas de contexto y tiempo de carga. Comparar CPU4× y Android físico.
- RAM: medir memoria total en Android mediante método documentado (p. ej. adb dumpsys meminfo del proceso y procesos WebView relacionados, evitando doble conteo). Prueba de duración 15 min para estabilidad térmica, anotando dispositivo y SO. Chromium emulado, heap JS y draw calls no certifican 150 MB ni 30 fps en Android 7.
- Si supera 45 llamadas, perfilar por material/lote antes de fusionar; conservar huellas, transparencia, LOD y colisiones. No ocultar entidades físicas ni reducir simulación para obtener cifras verdes.

Prueba de componentes añadida a calidad.mjs, ejecutada por CI existente. CI pendiente al publicar. No se afirma mejora de FPS real hasta medición e integración. No se edita main ni copia motor/ de Run City.
