# Diagnóstico de selección visible

Firma documental: Eón. `MundoSectores.estado().seleccionVisible` informa la última selección aceptada por el cargador. En modo `radio`, `candidatos` cuenta las celdas dentro del radio; `seleccionados` cuenta las elegidas con sus dependencias dentro del tope; `recortados` cuenta las candidatas omitidas y `completa` indica exclusivamente si se eligieron todas las candidatas. Un recorte positivo informa cobertura de selección incompleta, sin cambiar el tope ni fingir que se dibujaron los sectores omitidos.

En modo `explicita`, el llamador provee los identificadores y no se calcula el universo de candidatos: `candidatos`, `recortados` y `completa` son `null`. Antes de seleccionar, el modo es `sin-seleccion` con esos campos también desconocidos. El atributo anterior `recortados` se reinicia a `null` para selección explícita para no conservar una medición anterior.

Este diagnóstico sólo describe selección. Incluso con `completa: true`, datos, lotes, render y navegación pueden estar pendientes o fallar. `listo` conserva su significado anterior para no cambiar contratos existentes; el consumidor que requiere cobertura debe comprobar también `seleccionVisible`. No se certifica B-R1 ni Android físico.
