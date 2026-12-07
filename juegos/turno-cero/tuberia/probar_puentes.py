#!/usr/bin/env python3
"""La prueba de los tableros de los puentes altos (puentes.py) y de las tiras que los usan (craquear_manhattan.tiras_de_trozos),
sin Overture ni el relieve: un río de 600 m entre dos orillas, con un puente, su andén, la rampa que llega a la calle, una calle que
pasa por debajo y un malecón sobre el agua que no es del puente.
Uso: python3 juegos/turno-cero/tuberia/probar_puentes.py"""
import sys
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, box

sys.path.insert(0, str(Path(__file__).resolve().parent))
import puentes as P   # noqa: E402
import craquear_manhattan as CM   # noqa: E402

fallas = []
def ok(c, que):
    if not c: fallas.append(que)
    print(('✓ ' if c else '✗ ') + que)

# 1. las piezas sueltas
ok(P.cortes_cada([0.0, 90.0, 900.0]) == [0.0, 45.0, 90.0] + [90.0 + 810.0 * k / 14 for k in range(1, 14)] + [900.0],
   'los cortes cada 60 m como máximo, sin mover los de las rampas')
U = P.propagar({'a': 5.0}, [('a', 'b', 100.0), ('b', 'c', 200.0), ('a', 'c', 400.0)], 0.05)
ok(U == {'a': 5.0, 'b': 10.0, 'c': 20.0}, 'la cota de arriba crece 5 % por el camino más corto')
A = P.propagar({'a': 30.0, 'c': 12.0}, [('a', 'b', 100.0), ('b', 'c', 100.0)], 0.05, sube=False)
ok(A == {'a': 30.0, 'b': 25.0, 'c': 20.0}, 'la de abajo baja 5 % y se queda con la mayor')
d = np.array([0.0, 50.0, 100.0])
ok(np.allclose(P.en_trozo(d, 100.0, 5.0, None), [5.0, 7.5, 10.0]) and np.all(np.isinf(P.en_trozo(d, 100.0, None, None))),
   'a lo largo de un trozo, desde sus puntas')
ok(np.allclose(P.extra_en(np.array([0.0, 45.0, 90.0, 150.0]), 200.0, 9.5, 0.0, 9.5, 90.0, 0.0), [0.0, 4.75, 9.5, 9.5]), 'la rampa de siempre')
ok(P.rampas(200.0, 9.5, 0.0, 9.5) == (90.0, 0.0) and P.rampas(100.0, 9.5, 0.0, 0.0) == (45.0, 45.0), 'el largo de las rampas, como siempre')
niv = [{'value': 1, 'between': [0.04, 0.056]}, {'value': 3, 'between': [0.071, 0.086]}, {'value': 3, 'between': [0.141, 0.805]}]
ok(CM.nivel_del_hueco(niv, 0.056, 0.071) == 3 and CM.nivel_del_hueco(niv, 0.0, 0.04) == 0 and CM.nivel_del_hueco(niv, 0.805, 1.0) == 0,
   'los huecos de nivel en medio de un puente toman el mayor de sus vecinos; los de las puntas, no')

# 2. el río y el puente: el agua de x = 400 a x = 1000; la orilla del occidente a 5 m y la del oriente a 10
orillas = shapely.unary_union([box(-1000, -500, 400, 500), box(1000, -500, 2400, 500)])
suelo = lambda x, z: np.where(np.asarray(x) < 400, 5.0, np.where(np.asarray(x) > 1000, 10.0, -3.0))
def trozo(k, nombre, capa, *pts): return {'k': k, 'nombre': nombre, 'ancho': 10.0, 'capa': capa, 'linea': LineString(pts), 'sentido': 0, 'cerrada': False}
trozos = [trozo(30, 'Puente Prueba', 2, (200, 0), (1100, 0)),        # 0: el tablero
          trozo(39, '', 1, (250, 20), (1100, 20)),                     # 1: su andén, sin nombre y una capa más abajo
          trozo(31, 'Rampa', 2, (0, 0), (200, 0)),                     # 2: la rampa que llega a la calle
          trozo(34, 'Calle', 0, (-300, 0), (0, 0)),                    # 3: la calle
          trozo(34, 'Calle de abajo', 0, (300, -100), (300, 100)),     # 4: una calle que pasa por debajo
          trozo(39, 'Malecón', 1, (420, -400), (420, 400))]            # 5: un malecón sobre el agua, que cruza el puente
P.PUENTES_ALTOS[:] = [{'id': 'prueba', 'nombre': 'el puente de prueba', 'patron': r'^Puente Prueba',
                       'cerca': (CM.LATS, CM.LON0 + 700 / CM.KXM), 'galibo_m': 40.0, 'subida_m': 5.0}]   # (700, 0) en el marco
miembros, base = P.miembros_de_los_puentes(trozos, orillas, CM.de_latlon)
ok(miembros == {0: ('prueba', True), 1: ('prueba', False)} and base == {'prueba': 2},
   'el puente: su núcleo (por el nombre) y su andén pegado; el malecón que lo cruza no es del puente')

class Tira:   # la de Run-City/mundo/tuberia/valle/craquear.py, en lo que usa la prueba
    __slots__ = ('k', 'nombre', 'ancho', 'capa', 'linea', 'd', 'z')
    def __init__(self, k, nombre, ancho, capa, xs, zs, alturas):
        self.k, self.nombre, self.ancho, self.capa = k, nombre, ancho, capa
        self.linea = LineString(np.column_stack([xs, zs])); self.z = np.asarray(alturas, np.float64)
        self.d = np.concatenate([[0], np.cumsum(np.hypot(np.diff(xs), np.diff(zs)))])
    def altura(self, x, z): return float(np.interp(self.linea.project(shapely.Point(x, z)), self.d, self.z))
class V: Tira = Tira
tiras, informe = CM.tiras_de_trozos(V, trozos, suelo, orillas=orillas)
tb = informe['puentes']['prueba']
ok(tb['mitad_m'] == 300 and tb['tablero_centro_m'] == 43.0 and tb['tablero_orilla_m'] == 38.0,
   'el tablero: el gálibo más 3 m en el centro y 5 m menos en la orilla, con la mitad del río (300 m)')
def altura(nombre, x, z=0.0):
    t = min((t for t in tiras if t.nombre == nombre), key=lambda t: t.linea.distance(shapely.Point(x, z)))
    return t.altura(x, z)
# el centro: la calle está a 700 m por la red, y de 5 m sube 5 % a lo sumo: 40 m (el tablero pedía 43)
ok(abs(altura('Puente Prueba', 700) - 40.0) < 0.05, 'en el centro del río, a lo que deja subir la pendiente desde la calle (40 m)')
ok(abs(altura('Puente Prueba', 1100) - 34.0) < 0.05, 'en la otra orilla baja 4 % sobre la tierra (34 m a 100 m de la orilla)')
ok(altura('Puente Prueba', 300) >= 11.5 - 1e-6, 'sobre la calle de abajo deja 6,5 m libres')
ok(abs(altura('', 700, 20) - 43.0) < 0.05, 'el andén, una capa más abajo, va al nivel del tablero (y sin calle cerca, a la altura del tablero)')
ok(abs(altura('Malecón', 420, -300) - (0.6 + 6.5)) < 0.05, 'el malecón se queda como estaba')
cortes = sorted({round(t.linea.coords[0][0], 2) for t in tiras if t.nombre == 'Puente Prueba'})
ok(len(cortes) == 15 and max(np.diff(cortes + [1100.0])) <= 60.0 + 1e-6, 'el tablero, partido cada 60 m como máximo')
# lo que no sube queda idéntico: la rasante de siempre, punto por punto
calle = [t for t in tiras if t.nombre == 'Calle'][0]
q = np.asarray(shapely.segmentize(trozos[3]['linea'], 5.0).coords); piso = np.maximum(suelo(q[:, 0], q[:, 1]), CM.TIERRA_MIN)
w = 3; piso = np.convolve(np.pad(piso, w, mode='edge'), np.ones(2 * w + 1) / (2 * w + 1), mode='valid')
ok(np.array_equal(calle.z, piso + 0.0), 'una calle de la capa 0 sale idéntica a la de antes')
# la rampa llegaba al puente a 14,5 m (5 del suelo y 9,5 de su capa) y el tablero, que la pendiente desde la calle deja en 15 m ahí,
# la sube medio metro en la punta; lejos del puente queda como estaba
ok(informe['rampas_que_bajan_de_un_puente'] == 1 and abs(altura('Rampa', 200) - 15.0) < 0.05 and abs(altura('Rampa', 100) - 14.5) < 1e-6,
   'la rampa sube lo justo para encontrar el tablero en la punta, y lejos de él queda como estaba')
sin_orillas, nada = CM.tiras_de_trozos(V, trozos, suelo)
ok(nada is None and abs(min((t for t in sin_orillas if t.nombre == 'Puente Prueba'), key=lambda t: t.linea.distance(shapely.Point(700, 0))).altura(700, 0) - (0.6 + 9.5)) < 1e-9,
   'sin orillas, todo como antes: el puente sobre el agua, a la altura de su capa')

print(f'\n{"✗ " + str(len(fallas)) + " fallas" if fallas else "✓ los tableros de los puentes: todo bien"}')
sys.exit(1 if fallas else 0)
