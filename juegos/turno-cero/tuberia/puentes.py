"""Turno Cero · los tableros de los puentes altos (6‑dic, T‑3 c de las preguntas del autor: «los puentes con su altura real»).

Antes, la rasante de lo elevado era el suelo de abajo más la altura de su capa (6,5 m la capa 1, 9,5 la 2, 12,5 la 3), y sobre el
agua el suelo es el del río: el puente George Washington bajaba de 56 m en Washington Heights a 7 m sobre el Hudson, los del río
Harlem se hundían hacia el agua entre sus riscos y las puertas de los puentes quedaban a 7–13 m. Ahora los puentes altos van a su
altura de verdad:
  - sobre el agua, el tablero va ESTRUCTURA_M por encima del gálibo de navegación (lo libre bajo el puente, en marea alta media, en
    el centro del vano) y baja `subida_m` hasta la orilla en una curva suave, con la pendiente de la orilla en PENDIENTE a lo sumo;
  - sobre la tierra baja CAIDA_TIERRA desde la orilla, pero nunca queda a menos de SOBRE_SUELO del suelo, y sobre una vía de abajo
    deja LIBRE_SOBRE_VIA libres (con rampas de PENDIENTE hacia esa vía);
  - nunca sube más de PENDIENTE desde donde lo elevado llega a una calle (la cota de arriba U, por la red de lo elevado);
  - lo elevado que llega a un puente (las rampas, las autopistas elevadas) baja desde el puente con PENDIENTE (la cota de abajo A)
    hasta su altura de siempre, que es también su piso;
  - lo que sube se parte cada TRAMO_M como máximo, porque el motor dibuja recto entre dos nodos.
Un puente es lo de su nombre en Overture que cruza el agua cerca de su vano (el núcleo) y lo que va pegado a ese núcleo sobre el
agua aunque se llame distinto: los andenes sin nombre, la ciclorruta, la otra calzada. Las calzadas del puente de Manhattan, por
ejemplo, se llaman Canal Street y Chrystie Street. Un puente de varios pisos guarda su orden: la capa más baja del núcleo va al
gálibo y cada capa de más, 3 m más arriba (como alto_de_capa); lo que el mapa pone una capa más abajo que el núcleo (un andén al
lado de la calzada) va al nivel del tablero.
Lo que no es un puente alto queda como estaba. Este módulo no sabe de Overture ni de los sectores: recibe los trozos ya cortados
(craquear_manhattan.trozos_de_vias) y devuelve, de cada trozo que sube, su rasante. Su prueba: probar_puentes.py."""
import heapq, math, re
from collections import defaultdict

import numpy as np
import shapely
from shapely.geometry import Point, box

ESTRUCTURA_M = 3.0      # del gálibo a la calzada: el tablero y sus vigas
PENDIENTE = 0.05        # la pendiente más fuerte de un puente o de su rampa: 5 %
CAIDA_TIERRA = 0.04     # sobre la tierra, el tablero baja 4 % desde la orilla
SOBRE_SUELO = 0.3       # sobre la tierra, el tablero nunca queda a menos de 30 cm del suelo
LIBRE_SOBRE_VIA = 6.5   # lo libre sobre una vía que pasa por debajo (lo mismo que deja la capa 1)
LEJOS_DE_LA_CALLE = 40.0   # una vía que cruza por debajo a menos de esto de donde el puente llega a la calle no cuenta: es la suya
TRAMO_M = 60.0          # lo que sube se parte en tramos de 60 m como máximo
CORREDOR_M = 45.0       # lo que va sobre el agua a menos de esto del núcleo de un puente es del puente (el de Manhattan mide 37 m de ancho)
PEGADO = 0.7            # … si al menos el 70 % de lo suyo sobre el agua va por ese corredor
SOBRE_AGUA_M = 20.0     # un trozo cruza el agua si al menos 20 m suyos quedan fuera de la tierra firme
RADIO_M = 600.0         # el núcleo de un puente está sobre el agua a menos de esto de su punto

# los puentes altos de la isla: (lat, lon) es un punto sobre el agua cerca del centro del vano (solo sirve para elegir el puente);
# el gálibo, en metros, es el de las cartas de navegación. El del RFK es el de su vano levadizo cerrado, sobre el río Harlem: 24 pies
# (7,3 m), y abierto, 136. Los demás: George Washington 212 pies, Henry Hudson 143, Manhattan y Washington 134, Williamsburg 133,
# Queensboro 130, Brooklyn 127, High Bridge 114 y Alexander Hamilton 103
PUENTES_ALTOS = [
    {'id': 'puente_george_washington', 'nombre': 'el puente George Washington', 'patron': r'^George Washington Bridge',
     'cerca': (40.8515, -73.9515), 'galibo_m': 64.6, 'subida_m': 5.0},
    {'id': 'puente_brooklyn', 'nombre': 'el puente de Brooklyn', 'patron': r'^Brooklyn Bridge(?! (Boulevard|Park))',
     'cerca': (40.7066, -73.9977), 'galibo_m': 38.7, 'subida_m': 5.0},
    {'id': 'puente_manhattan', 'nombre': 'el puente de Manhattan', 'patron': r'^Manhattan Bridge|^Canal Street|^Chrystie Street',
     'cerca': (40.7096, -73.9918), 'galibo_m': 40.8, 'subida_m': 5.0},
    {'id': 'puente_williamsburg', 'nombre': 'el puente de Williamsburg', 'patron': r'^Williamsburg Bridge',
     'cerca': (40.7141, -73.9737), 'galibo_m': 40.5, 'subida_m': 5.0},
    {'id': 'puente_queensboro', 'nombre': 'el puente de Queensboro', 'patron': r'Queensboro Bridge',
     'cerca': (40.7576, -73.9564), 'galibo_m': 39.6, 'subida_m': 5.0},
    {'id': 'puente_rfk', 'nombre': 'el puente Robert F. Kennedy', 'patron': r'Robert F\. Kennedy Bridge|Triborough',
     'cerca': (40.7996, -73.9262), 'galibo_m': 7.3, 'subida_m': 0.0},
    {'id': 'puente_henry_hudson', 'nombre': 'el puente Henry Hudson', 'patron': r'^Henry Hudson Parkway',
     'cerca': (40.8771, -73.9232), 'galibo_m': 43.6, 'subida_m': 5.0},
    {'id': 'puente_washington', 'nombre': 'el puente Washington', 'patron': r'^Washington Bridge',
     'cerca': (40.8470, -73.9284), 'galibo_m': 40.8, 'subida_m': 5.0},
    {'id': 'puente_alexander_hamilton', 'nombre': 'el puente Alexander Hamilton', 'patron': r'^Cross Bronx Expressway|Alexander Hamilton Bridge',
     'cerca': (40.8456, -73.9286), 'galibo_m': 31.4, 'subida_m': 5.0},
    {'id': 'puente_high_bridge', 'nombre': 'el High Bridge', 'patron': r'^High Bridge',
     'cerca': (40.8424, -73.9306), 'galibo_m': 34.7, 'subida_m': 5.0},
]


# ---------------- la rasante de siempre: el piso suavizado y la altura de la capa, con sus rampas ----------------
def muestras(linea, paso=5.0):
    """los puntos de la línea cada `paso` m como máximo (con sus vértices) y la distancia de cada uno desde el comienzo"""
    q = np.asarray(shapely.segmentize(linea, paso).coords)
    return q, np.concatenate([[0], np.cumsum(np.hypot(np.diff(q[:, 0]), np.diff(q[:, 1])))])


def suavizar(piso):
    """el piso suavizado en unos 30 m (siete puntos cada 5 m): el 3DEP tiene ruido de un metro entre cuadras"""
    if len(piso) > 2:
        w = 3; piso = np.convolve(np.pad(piso, w, mode='edge'), np.ones(2 * w + 1) / (2 * w + 1), mode='valid')
    return piso


def rampas(L, H, h0, h1):
    """el largo de la rampa de cada punta (0: sin rampa), como siempre: hasta 90 m, y casi todo el trozo si es corto"""
    R0 = 0.0 if h0 == H else min(90.0, L * (0.45 if h1 != H else 0.9))
    R1 = 0.0 if h1 == H else min(90.0, L * (0.45 if h0 != H else 0.9))
    return R0, R1


def extra_en(d, L, H, h0, h1, R0, R1):
    """la altura de la capa sobre el piso a lo largo del trozo, con sus rampas"""
    extra = np.full(len(d), H)
    if R0 > 0: extra = np.where(d < R0, h0 + (H - h0) * d / R0, extra)
    if R1 > 0: extra = np.where(d > L - R1, h1 + (H - h1) * (L - d) / R1, extra)
    return extra


def cortes_cada(cortes, largo=TRAMO_M):
    """los cortes, con más en medio para que ningún pedazo pase de `largo`"""
    cortes = sorted(cortes); salida = set(cortes)
    for a, b in zip(cortes, cortes[1:]):
        n = math.ceil((b - a) / largo - 1e-9)
        salida |= {a + (b - a) * k / n for k in range(1, n)}
    return sorted(salida)


# ---------------- las cotas por la red de lo elevado ----------------
def propagar(fuentes, aristas, pendiente, sube=True):
    """La cota que crece desde las fuentes por la red (sube: la de arriba, min(h + pendiente·distancia)) o la que baja (no sube: la
    de abajo, max(h − pendiente·distancia)). fuentes: {nodo: h}; aristas: [(a, b, largo)]. Devuelve {nodo: cota}: Dijkstra."""
    vecinos = defaultdict(list)
    for a, b, L in aristas: vecinos[a].append((b, L)); vecinos[b].append((a, L))
    s = 1.0 if sube else -1.0
    mejor = {n: s * h for n, h in fuentes.items()}   # en los dos casos gana el menor de s·h
    cola = sorted((v, n) for n, v in mejor.items()); heapq.heapify(cola)
    while cola:
        v, n = heapq.heappop(cola)
        if v > mejor[n]: continue
        for m, L in vecinos[n]:
            w = v + pendiente * L
            if w < mejor.get(m, math.inf): mejor[m] = w; heapq.heappush(cola, (w, m))
    return {n: s * v for n, v in mejor.items()}


def en_trozo(d, L, ca, cb, sube=True):
    """la cota de la red a lo largo de un trozo de largo L, desde las de sus puntas (None: sin cota por ese lado)"""
    s, nada = (1.0, math.inf) if sube else (-1.0, -math.inf)
    a = np.full(len(d), nada) if ca is None else ca + s * PENDIENTE * d
    b = np.full(len(d), nada) if cb is None else cb + s * PENDIENTE * (L - d)
    return np.minimum(a, b) if sube else np.maximum(a, b)


# ---------------- el tablero de un puente: su perfil sobre el agua y sobre la tierra ----------------
class Tablero:
    """La altura del tablero de un puente en cualquier punto. Sobre el agua (fuera de las `orillas`: Manhattan y los otros
    condados), con w la distancia a la orilla y `mitad` la mayor que alcanza el puente: orilla + subida·(1 − (1 − w/mitad)²), una
    curva que en la orilla sube con pendiente 2·subida/mitad y en el centro queda plana. Sobre la tierra baja CAIDA_TIERRA desde la
    orilla. Las islas del condado (Roosevelt, Randalls) cuentan como agua: el puente de Queensboro pasa alto sobre la Roosevelt."""
    def __init__(self, p, lineas, orillas):
        x0, z0, x1, z1 = shapely.unary_union(lineas).bounds
        caja = box(x0 - 2000, z0 - 2000, x1 + 2000, z1 + 2000)   # lo de cerca, para medir rápido
        self.firme = orillas.intersection(caja); self.agua = caja.difference(self.firme)
        shapely.prepare(self.firme); shapely.prepare(self.agua)
        w = 1.0
        for l in lineas:
            q, _ = muestras(l); fuera = ~shapely.contains_xy(self.firme, q[:, 0], q[:, 1])
            if fuera.any(): w = max(w, float(shapely.distance(self.firme, shapely.points(q[fuera])).max()))
        self.p, self.mitad = p, w
        self.centro = p['galibo_m'] + ESTRUCTURA_M
        self.subida = min(p['subida_m'], PENDIENTE * w / 2)   # la pendiente en la orilla, 2·subida/mitad, no pasa de PENDIENTE
        self.orilla = self.centro - self.subida

    def __call__(self, x, z):
        x = np.atleast_1d(np.asarray(x, np.float64)); z = np.atleast_1d(np.asarray(z, np.float64))
        en_tierra = shapely.contains_xy(self.firme, x, z); h = np.empty(len(x))
        if en_tierra.any():
            h[en_tierra] = self.orilla - CAIDA_TIERRA * shapely.distance(self.agua, shapely.points(x[en_tierra], z[en_tierra]))
        if (~en_tierra).any():
            t = np.minimum(1.0, shapely.distance(self.firme, shapely.points(x[~en_tierra], z[~en_tierra])) / self.mitad)
            h[~en_tierra] = self.orilla + self.subida * (1 - (1 - t) ** 2)
        return h


def miembros_de_los_puentes(trozos, orillas, a_xy):
    """{índice del trozo: (puente, núcleo?)} y {puente: capa base}: el núcleo de cada puente (lo de su nombre que cruza el agua cerca
    de su vano) y lo pegado a él sobre el agua. Un trozo es de un solo puente: del que más lo cubre"""
    sobre_agua = {}
    for i, t in enumerate(trozos):
        if t['capa'] < 1 or orillas.contains(t['linea']): continue
        a = t['linea'].difference(orillas)
        if a.length >= SOBRE_AGUA_M: sobre_agua[i] = a
    nucleos, corredores, base = {}, {}, {}
    for p in PUENTES_ALTOS:
        P = Point(a_xy(*p['cerca']))
        nucleo = [i for i, a in sobre_agua.items() if re.search(p['patron'], trozos[i]['nombre']) and a.distance(P) <= RADIO_M]
        if not nucleo: continue
        nucleos[p['id']] = nucleo; base[p['id']] = min(trozos[i]['capa'] for i in nucleo)
        corredores[p['id']] = shapely.unary_union([sobre_agua[i] for i in nucleo]).buffer(CORREDOR_M)
    miembros = {i: (pid, True) for pid, nn in nucleos.items() for i in nn}
    for i, a in sorted(sobre_agua.items()):
        if i in miembros: continue
        cubre = sorted(((a.intersection(c).length / a.length, pid) for pid, c in corredores.items() if c.intersects(a)), reverse=True)
        if cubre and cubre[0][0] >= PEGADO: miembros[i] = (cubre[0][1], False)
    return miembros, base


# ---------------- lo que sube: la rasante nueva de cada trozo elevado que cambia ----------------
class Alzado:
    """La rasante nueva de un trozo elevado, en cualquier punto suyo (d: metros desde su comienzo; x, z: el punto). Un trozo de un
    puente: max(piso + SOBRE_SUELO y lo libre sobre las vías de abajo, min(tablero, U)). Lo que llega a un puente: max(la rasante de
    siempre, min(A, U))."""
    def __init__(self, t, dg, pg, ramp, u, tablero=None, Hbase=None, cruces=(), a=(None, None)):
        self.L = t['linea'].length; self.H = ramp[1]; self.dg, self.pg, self.ramp = dg, pg, ramp
        self.u, self.a, self.tablero, self.Hbase, self.cruces = u, a, tablero, Hbase, list(cruces)

    def normal(self, d):
        return np.interp(d, self.dg, self.pg) + extra_en(d, *self.ramp)

    def rasante(self, d, x, z):
        d = np.asarray(d, np.float64); piso = np.interp(d, self.dg, self.pg); extra = extra_en(d, *self.ramp)
        U = en_trozo(d, self.L, *self.u, sube=True)
        if self.tablero is None:
            return np.maximum(piso + extra, np.minimum(en_trozo(d, self.L, *self.a, sube=False), U))
        T = self.tablero(x, z) + np.maximum(extra - self.Hbase, extra - self.H)
        piso_min = piso + SOBRE_SUELO
        for dc, F in self.cruces: piso_min = np.maximum(piso_min, F - PENDIENTE * np.abs(d - dc))
        return np.maximum(piso_min, np.minimum(T, U))


def alzar(trozos, puntas, suelo, orillas, a_xy, alto_de_capa, tierra_min, clave):
    """Los trozos elevados que suben con los puentes altos. trozos: los de trozos_de_vias; puntas: de cada trozo, (H, h0, h1) (la
    altura de su capa y la de cada punta, como siempre); suelo: el suelo con el agua; orillas: Manhattan y los otros condados (la
    tierra firme de las dos orillas); a_xy(lat, lon) → (x, z); clave(p): la llave de una punta (al centímetro).
    Devuelve ({índice: Alzado}, informe): el informe dice, de cada puente, sus trozos, su capa base, la altura de su tablero en el
    centro y en la orilla, y los cruces de la misma capa en medio de un tablero (el motor los noda: su altura sería el promedio)."""
    shapely.prepare(orillas)
    elevados = [i for i, t in enumerate(trozos) if t['capa'] >= 1]
    llaves = {i: (clave(trozos[i]['linea'].coords[0]), clave(trozos[i]['linea'].coords[-1])) for i in elevados}
    en_punta = defaultdict(list)
    for i, t in enumerate(trozos):
        c = t['linea'].coords
        for p in (c[0], c[-1]): en_punta[clave(p)].append(i)
    # la rasante de siempre de cada trozo elevado: el piso cada 5 m, suavizado, y sus rampas
    rejilla = {}
    for i in elevados:
        t = trozos[i]; q, d = muestras(t['linea']); L = t['linea'].length; H, h0, h1 = puntas[i]
        pg = suavizar(np.maximum(suelo(q[:, 0], q[:, 1]), tierra_min))
        rejilla[i] = (q, d, pg, (L, H, h0, h1, *rampas(L, H, h0, h1)))
    # U: desde cada punta donde lo elevado llega a una calle de la capa 0, con su piso
    fuentes = {}
    for i in elevados:
        for k, j in zip(llaves[i], (0, -1)):
            if any(trozos[o]['capa'] == 0 for o in en_punta[k]):
                h = float(rejilla[i][2][j]); fuentes[k] = min(h, fuentes.get(k, math.inf))
    U = propagar(fuentes, [(*llaves[i], trozos[i]['linea'].length) for i in elevados], PENDIENTE, sube=True)
    u_de = lambda i: (U.get(llaves[i][0]), U.get(llaves[i][1]))
    # los puentes: sus trozos y su tablero
    miembros, base = miembros_de_los_puentes(trozos, orillas, a_xy)
    tableros = {}
    for p in PUENTES_ALTOS:
        ii = [i for i, (pid, _) in miembros.items() if pid == p['id']]
        if ii: tableros[p['id']] = Tablero(p, [trozos[i]['linea'] for i in ii], orillas)
    # las vías que pasan por debajo de un tablero (de una capa más baja, que no son de un puente), lejos de donde llega a la calle
    lineas = [t['linea'] for t in trozos]; arbol = shapely.STRtree(lineas)
    alzados, informe = {}, {'puentes': {}, 'cruces_en_el_tablero': []}
    for i, (pid, nucleo) in sorted(miembros.items()):
        t = trozos[i]; q, d, pg, ramp = rejilla[i]; L = ramp[0]; cruces = []
        for j in arbol.query(t['linea'], predicate='intersects'):
            o = trozos[j]
            if j == i or j in miembros: continue
            x = t['linea'].intersection(o['linea'])
            for pt in getattr(x, 'geoms', [x]):
                if pt.geom_type != 'Point': continue
                dc = t['linea'].project(pt)
                interior = min(dc, L - dc) > 1.0 and min(o['linea'].project(pt), o['linea'].length - o['linea'].project(pt)) > 1.0
                if not interior: continue
                if o['capa'] == t['capa']:
                    informe['cruces_en_el_tablero'].append((pid, t['nombre'], o['nombre'] or '(sin nombre)', round(dc))); continue
                if o['capa'] > t['capa']: continue
                junto = [s for s, k in ((dc, llaves[i][0]), (L - dc, llaves[i][1])) if k in fuentes]
                if junto and min(junto) < LEJOS_DE_LA_CALLE: continue
                cruces.append((dc, float(np.interp(dc, d, pg)) + alto_de_capa(o['capa']) + LIBRE_SOBRE_VIA))
        alzados[i] = Alzado(t, d, pg, ramp, u_de(i), tableros[pid], alto_de_capa(base[pid]), cruces)
    # A: desde donde un tablero toca algo elevado que no es de un puente, con la altura del tablero ahí
    fuentes_a = {}
    for i, z in alzados.items():
        q = rejilla[i][0]; r = z.rasante(np.array([0.0, z.L]), q[[0, -1], 0], q[[0, -1], 1])
        for k, h in zip(llaves[i], r):
            if any(o not in miembros and trozos[o]['capa'] >= 1 for o in en_punta[k]): fuentes_a[k] = max(float(h), fuentes_a.get(k, -math.inf))
    resto = [i for i in elevados if i not in miembros]
    A = propagar(fuentes_a, [(*llaves[i], trozos[i]['linea'].length) for i in resto], PENDIENTE, sube=False)
    for i in resto:
        a = (A.get(llaves[i][0]), A.get(llaves[i][1]))
        if a == (None, None): continue
        q, d, pg, ramp = rejilla[i]; z = Alzado(trozos[i], d, pg, ramp, u_de(i), a=a)
        if float(np.max(z.rasante(d, q[:, 0], q[:, 1]) - z.normal(d))) > 0.05: alzados[i] = z
    for pid, tb in tableros.items():
        ii = [i for i, (p_, _) in miembros.items() if p_ == pid]
        informe['puentes'][pid] = {'trozos': len(ii), 'nucleo': sum(1 for i in ii if miembros[i][1]), 'capa_base': base[pid],
                                   'tablero_centro_m': round(tb.centro, 1), 'tablero_orilla_m': round(tb.orilla, 1),
                                   'mitad_m': round(tb.mitad), 'galibo_m': tb.p['galibo_m']}
    informe['rampas_que_bajan_de_un_puente'] = sum(1 for i in alzados if i not in miembros)
    return alzados, informe
