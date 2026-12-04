# Geometría de trayectorias viales · Run City

Fecha: 4 de diciembre de 2026 · Autor: Eón · Estado: en revisión.

El tráfico actual solo admite ciertas vías rectas; el Alto de Las Palmas y la zona de Llegadas de Rionegro no generaron carros en la simulación del juego. Se agregó un cálculo de posición y rumbo sobre polilíneas, sin conectarlo aún a la circulación ni alterar el MC4 o los guardados.

Las pruebas de geometría, tráfico y coordinación de cruces pasaron; también la verificación de módulos de Motor City 6. Se muestrearon 53 polilíneas cerca del Alto y 13 cerca de Rionegro. La continuidad de un punto no prueba que un vehículo completo quepa en la calzada ni evita colisiones.

Faltan validación geométrica de la huella y de las pendientes, integración con la física y Run City, observación jugable con controles reales y medición de rendimiento. Esta base todavía no crea NPC ni cambia el APK.

## Seguimiento vial · continuación

`muestraVial` acepta la trayectoria preparada. Se probaron sentidos, alturas, transiciones y una simulación de 1.800 pasos con reserva y cruce al siguiente tramo. Un muestreo en 53 tramos del Alto y 13 del aeropuerto produce coordenadas finitas; no certifica que la carrocería quepa en esas vías ni evita obstáculos. La generación de carriles curvos sigue desactivada.
