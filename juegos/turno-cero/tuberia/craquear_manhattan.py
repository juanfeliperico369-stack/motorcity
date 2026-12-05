#!/usr/bin/env python3
"""Turno Cero · F6.1: Manhattan craqueado en sectores de 250 m del formato 2 (los mismos de Run City), por tandas.

Fuentes abiertas, las mismas del valle de Run City:
  - Overture Maps (por defecto la versión 2026-11-18.0): las vías (OpenStreetMap), los edificios y sus partes (OpenStreetMap y
    Microsoft), los muelles, los parques, los barrios y la tierra de Manhattan;
  - el relieve: AWS Terrain Tiles (terrarium z14, unos 7 m por píxel). En Estados Unidos sale del 3DEP del USGS, que es suelo
    pelado: no trae los techos, salvo alguna estructura que quedó sin limpiar y que `sin_picos` quita.
Las reglas son las del craqueo del valle (Run-City/mundo/tuberia/valle/craquear.py), que se importa y no se copia:
  - la red se noda por nivel, se parte en los bordes de los sectores y queda la red conectada más grande de cada tipo;
  - los ids salen de la posición al centímetro, así que no cambian de una tanda a la otra;
  - la soberanía vial: ningún edificio pisa la calzada, y el andén llega hasta la fachada;
  - el relieve de cada sector se iguala a la rasante bajo las vías de la capa 0, y la base de cada edificio es el punto más bajo
    de ese relieve bajo su huella.
Lo propio de Manhattan:
  - el agua está en el relieve: el río queda bajo −0,15 m, como en Guatapé (el índice lo dice en `agua_por_relieve`), y la costa
    del índice es la orilla real, con los muelles. La tierra es el condado de Nueva York menos el mar de Overture (la costa de
    OpenStreetMap): el condado llega hasta la orilla de Brooklyn y de Queens, porque el East River es de Manhattan, y sin
    quitarle el mar el río y la bahía salían como tierra;
  - lo de la otra orilla (Brooklyn, Queens, el Bronx y Nueva Jersey) y lo de las otras islas del condado no entra: ni sus
    edificios, ni sus calles, ni sus parques. Los puentes llegan hasta la otra orilla;
  - los edificios con partes (los rascacielos escalonados) salen por partes, cada una con la altura a la que arranca;
  - el sentido de cada calle (`sentido`: el tramo va de `desde` a `hasta`, o al revés) y las vías cerradas a los carros
    (`restringido`), para el tráfico;
  - los puentes y los viaductos suben con su rampa; los túneles, los pasos bajo tierra y lo que está en construcción no entran;
  - los edificios con marca registrada llevan un nombre inventado (lo decidió el autor el 5‑dic). Las calles, los barrios, los
    puentes y los parques son reales. Un lugar de memoria lleva `respeto: true`: allí no van misiones ni persecuciones.
Uso: python3 juegos/turno-cero/tuberia/craquear_manhattan.py [--run-city ../Run-City] [--tanda 1] [--salida juegos/turno-cero/mundo/manhattan]
     python3 juegos/turno-cero/tuberia/craquear_manhattan.py --revisar   (solo el contrato de las dependencias de lo que ya está en --salida)
Las dependencias del índice siguen el contrato del motor (ver «el contrato de las dependencias», abajo): si queda un caso, falla.
Necesita: pip install duckdb shapely pillow numpy pyarrow. Los datos se bajan una vez a geo/cache/manhattan (no se suben).
"""
import argparse, json, math, re, sys, time, unicodedata, urllib.request, zlib
from collections import defaultdict
from pathlib import Path

import numpy as np
import shapely
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring
from shapely.strtree import STRtree
from PIL import Image

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parents[2]   # motorcity/
RELEASE = '2026-11-18.0'
# el marco de Manhattan: x al oriente y z al norte, en metros, desde la esquina suroccidental de la caja de la isla. La escala es
# la del elipsoide WGS84 a la latitud media de la isla (40,78°): sobre los 21 km de la isla, el error es de pocos metros
LON0, LATS, LATR = -74.03, 40.68, 40.78
_F = math.radians(LATR)
KYM = round(111132.954 - 559.822 * math.cos(2 * _F) + 1.175 * math.cos(4 * _F), 3)
KXM = round(111412.84 * math.cos(_F) - 93.5 * math.cos(3 * _F) + 0.118 * math.cos(5 * _F), 3)
CAJA_ISLA = (-74.03, 40.68, -73.90, 40.885)   # lon0, lat0, lon1, lat1: la isla entera, con agua alrededor
# las tandas (F6 · Turno Cero, § 4.2): cada una suma a las anteriores, como en el valle. La 1 es el occidente y el sur de la isla
# hasta la calle 34; su borde oriental sigue el Puente de Brooklyn, la plaza Chatham, el Bowery y la Tercera Avenida. Lo que
# queda al oriente (el Lower East Side, el East Village y el East River) es la tanda 2
TANDAS = {1: {'nombre': 'el Bajo Manhattan, Chelsea y Gansevoort', 'poligono': [
    (40.7623, -74.0200), (40.7566, -74.0050), (40.7465, -73.9781), (40.7393, -73.9833), (40.7334, -73.9876), (40.7287, -73.9908),
    (40.7246, -73.9922), (40.7138, -73.9979), (40.7069, -73.9965), (40.6990, -74.0000), (40.6950, -74.0200), (40.7100, -74.0250)]}}
# el agua en el relieve: la tierra nunca queda bajo TIERRA_MIN, los muelles quedan a MUELLE_M (la cubierta) y el agua entre
# AGUA_FONDO y AGUA_MAX. El fondo tiene tope porque el mosaico del relieve trae en la bahía y en el East River píxeles sin datos
# de hasta −974 m; bajo el plano del agua no se ve, y un fondo parejo pesa menos
TIERRA_MIN, MUELLE_M, AGUA_MAX, AGUA_FONDO = 0.6, 2.0, -2.5, -10.0
# los tipos de vía de Manhattan (códigos propios, que se suman a los del valle): red, tipo del juego, andén nominal (m). El andén
# real llega hasta la fachada (la soberanía vial); en Manhattan los andenes son anchos: de 3 a 5 m
TIPOS_NY = {30: ('vial', 'carretera', 0.5),    # las autopistas (FDR Drive, West Street), cada sentido por aparte
            31: ('vial', 'carretera', 0.5),    # sus rampas
            32: ('vial', 'avenida', 4.5),      # las primarias: las avenidas
            33: ('vial', 'avenida', 4.0),      # las secundarias
            34: ('vial', 'local', 3.5),        # las terciarias
            35: ('vial', 'local', 3.0),        # las residenciales y los enlaces
            36: ('vial', 'local', 0.5),        # los callejones
            37: ('vial', 'peatonal', 0.3),     # las peatonales
            39: ('ciclovia', 'troncal', 0.3)}  # las ciclorrutas
PRIORIDAD_NY = {30: 19, 31: 15, 32: 18, 33: 17, 34: 16, 35: 14, 36: 12, 37: 11, 39: 10}
CALZADA = {30: 10.5, 31: 5.0, 32: 15.0, 33: 12.0, 34: 10.0, 35: 8.5, 36: 4.0, 37: 6.0, 39: 3.0}   # m, de bordillo a bordillo
FUENTE = ('Overture Maps Foundation (versión {r}): © colaboradores de OpenStreetMap (ODbL) y edificios de Microsoft; '
          'relieve: AWS Terrain Tiles (3DEP del USGS)')
# los nombres de los barrios: el real, y en español los que tienen uno de uso común
NOMBRES_ES = {'Chinatown': 'Barrio Chino', 'Little Italy': 'Pequeña Italia', 'Financial District': 'Distrito Financiero',
              'Garment District': 'Distrito de la Confección', 'Flower District': 'Distrito de las Flores'}
BARRIOS_FUERA = re.compile(r'Community Board|^Chelsea District$|^University Village$|^Washington Square Village$|^Midtown South$')
# los hitos de la tanda 1: (id, el nombre en Overture, el nombre en el juego, el dato). Los edificios públicos e históricos van con
# su nombre real; los que tienen el nombre o la silueta registrados como marca, con uno inventado (lo decidió el autor el 5‑dic)
HITOS = [
    ('torre_centinela', r'^One World Trade Center$', 'Torre Centinela',
     'Mide 541 m con la aguja. El techo, a 417 m, quedó a la misma altura que el de la torre norte original.'),
    ('edificio_atalaya', r'^Empire State Building$', 'Edificio Atalaya',
     'Se levantó en 410 días, entre 1930 y 1931. Su mástil se pensó como muelle para amarrar dirigibles.'),
    ('edificio_proa', r'^Flatiron Building$', 'Edificio Proa',
     'Por su forma de triángulo, en la punta mide unos 2 m de ancho. Se terminó en 1902.'),
    ('edificio_catedral', r'^Woolworth Building$', 'Edificio Catedral',
     'Fue el más alto del mundo de 1913 a 1930. Su dueño lo pagó de contado: 13,5 millones de dólares de entonces.'),
    ('edificio_bolsa', r'^New York Stock Exchange$', 'Edificio de la Bolsa',
     'Poco se sabe: hasta su fachada está registrada como marca.'),
    ('estacion_ala', r'Oculus', 'Estación del Ala',
     'Su arquitecto la pensó como una paloma que un niño suelta de las manos.'),
    ('arena_33', r'^Madison Square Garden$', 'Arena de la Calle 33',
     'Está montada encima de la estación de trenes con más pasajeros del hemisferio occidental.'),
    ('mercado_galletera', r'^Chelsea Market$', 'Mercado de la Galletera',
     'Era una fábrica de galletas: allí nació en 1912 una de las galletas más vendidas del mundo.'),
    ('museo_ribera', r'^Whitney Museum', 'Museo de la Ribera', None),
    ('ayuntamiento', r'^New York City Hall$', 'Ayuntamiento de Nueva York',
     'Es de 1812: el ayuntamiento más antiguo de Estados Unidos que todavía funciona como tal.'),
    ('iglesia_trinidad', r'^Trinity Church$', 'Iglesia de la Trinidad',
     'Con su aguja de 86 m, fue lo más alto de la ciudad hasta 1890.'),
]
# los hitos que Overture no nombra: el edificio que contiene el punto (lat, lon)
PUNTO_HITO = {'mercado_galletera': (40.74245, -74.00605)}   # el número 75 de la Novena Avenida: la manzana entera
# los lugares de memoria: se ven y se nombran, pero el juego no pone ahí misiones, persecuciones ni peleas
RESPETO = [('memorial_11s', r'9/11 Memorial|National September 11 Memorial', 'Memorial del 11 de Septiembre')]
# las puertas: por donde se llega a la isla en el viaje rápido (F6, § 4.2). La historia se reescribe: el inicio es provisional
PUERTAS = [{'id': 'terminal_whitehall', 'nombre': 'La Terminal Whitehall · el ferri', 'lat': 40.70135, 'lon': -74.01310,
            'nota': 'en la punta sur de la isla: aquí llega el viaje rápido en barco'},
           {'id': 'helipuerto_sur', 'nombre': 'El helipuerto del sur · el muelle 6', 'lat': 40.70115, 'lon': -74.00900,
            'nota': 'sobre el East River, al pie de Wall Street: aquí llega el viaje rápido en helicóptero'}]
INICIO = 'terminal_whitehall'


def de_latlon(lat, lon): return (lon - LON0) * KXM, (lat - LATS) * KYM
def a_metros(g): return shapely.transform(g, lambda c: np.column_stack([(c[:, 0] - LON0) * KXM, (c[:, 1] - LATS) * KYM]))
def slug(s): return re.sub(r'[^a-z0-9]+', '_', unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode().lower()).strip('_')
def avisar(*a): print(*a, file=sys.stderr, flush=True)


# ---------------- el contrato de las dependencias con el motor ----------------
# motor-v6/src/mundo/sectores-3d.js, `_planificar`: de cada celda visible V se arman también los tramos de los sectores cargados
# (V y sus dependencias, de todas las celdas visibles) cuya caja con medio ancho toca la celda, y los dos extremos de cada uno
# tienen que estar cargados; si falta uno, queda una omisión y la escena nunca está lista. El cargador solo garantiza
# {V} ∪ dependencias(V): las dependencias de las dependencias no se cargan. La regla que lo cumple (Claude A, en la revisión del
# #69 de motorcity): las dependencias de V incluyen a los dueños de los extremos de todo tramo, de cualquier sector, cuya caja
# toque la celda de V. Una celda con sus dependencias tiene que caber en la caché de sectores de la escena.
TOPE_CACHE = 44   # juegos/turno-cero/juego/src/escena.js: opcionesCarga.tope


def caja_tramo(t):
    """la caja del tramo con medio ancho, como caja(puntos, ancho_m / 2) del motor"""
    r = t['ancho_m'] / 2; xs = [p[0] for p in t['puntos']]; zs = [p[1] for p in t['puntos']]
    return min(xs) - r, min(zs) - r, max(xs) + r, max(zs) + r


def celdas_que_toca(b, tam, ids):
    """las celdas del índice (ids) que tocan la caja b, con los bordes incluidos, como toca() y celda() del motor"""
    x0, z0, x1, z1 = b
    for i in range(math.floor(x0 / tam) - 1, math.floor(x1 / tam) + 2):
        for j in range(math.floor(z0 / tam) - 1, math.floor(z1 / tam) + 2):
            k = f'V{i}_{j}'
            if k in ids and x0 <= (i + 1) * tam and x1 >= i * tam and z0 <= (j + 1) * tam and z1 >= j * tam: yield k


def ligero(s):
    """de un sector ya decodificado (el formato 1, el que lee el motor): los ids de sus nodos y, de cada tramo, su id, sus
    extremos y su caja"""
    return [n['id'] for n in s['nodos']], [(t['id'], t['desde'], t['hasta'], caja_tramo(t)) for t in s['tramos']]


def dependencias_del_contrato(sectores, tam):
    """las dependencias de cada celda con la regla del contrato. sectores: {id: ligero(sector)}, todos los del índice"""
    dueno = {n: k for k, (nn, _) in sectores.items() for n in nn}
    deps = {k: set() for k in sectores}
    for _, tt in sectores.values():
        for _, a, b, caja in tt:
            duenos = {dueno[a], dueno[b]}
            for V in celdas_que_toca(caja, tam, deps): deps[V] |= duenos - {V}
    return {k: sorted(v) for k, v in deps.items()}


def revisar_contrato(sectores, dependencias, tam):
    """Los casos que rompen el contrato, para cualquier conjunto de celdas visibles:
      - un tramo del sector S que toca la celda V con un extremo fuera de {S, V} ∪ dependencias(V). Si el tramo se arma, S ya
        está cargado (es V, una dependencia de V o la de otra celda visible), y de lo demás solo se garantiza {V} ∪ dependencias(V);
      - un nodo en dos sectores o un tramo con un extremo que no está en ningún sector;
      - una dependencia que no está en el índice, o la celda misma;
      - una celda que no cabe en la caché de la escena con sus dependencias (no se vería nunca).
    sectores: {id: ligero(sector)}; dependencias: {id: [ids]}. Devuelve la lista de casos; vacía, se cumple."""
    casos, dueno = [], {}
    for k, (nn, _) in sectores.items():
        for n in nn:
            if n in dueno: casos.append(('nodo en dos sectores', n, dueno[n], k))
            dueno[n] = k
    for V, d in dependencias.items():
        fuera = [x for x in d if x not in sectores or x == V]
        if fuera: casos.append(('dependencia fuera del índice', V, fuera))
        if 1 + len(d) > TOPE_CACHE: casos.append(('no cabe en la caché de la escena', V, 1 + len(d)))
    for k, (_, tt) in sectores.items():
        for tid, a, b, caja in tt:
            if a not in dueno or b not in dueno: casos.append(('extremo sin sector', k, tid)); continue
            for V in celdas_que_toca(caja, tam, dependencias):
                falta = sorted({dueno[a], dueno[b]} - {k, V, *dependencias[V]})
                if falta: casos.append(('extremo fuera de las dependencias', V, k, tid, falta))
    return casos


def revisar_carpeta(carpeta, decodificar):
    """la revisión de lo escrito, como lo lee el motor: el índice y cada sector, decodificado. Devuelve (casos, dependencias)"""
    carpeta = Path(carpeta); ind = json.loads((carpeta / 'indice.json').read_text(encoding='utf-8')); tam = ind.get('tamano_m', 250)
    deps, urls = {}, {}
    for e in ind['sectores']:
        e = {'id': e} if isinstance(e, str) else e
        deps[e['id']] = list(e.get('dependencias', [])); urls[e['id']] = e.get('url', e['id'] + '.json')
    sectores = {k: ligero(decodificar(json.loads((carpeta / u).read_text(encoding='utf-8')))) for k, u in urls.items()}
    return revisar_contrato(sectores, deps, tam), deps


def fallar_contrato(casos):
    for c in casos[:12]: avisar('  ', c)
    raise SystemExit(f'✗ {len(casos)} casos rompen el contrato de las dependencias del motor (motor-v6/src/mundo/sectores-3d.js, '
                     '_planificar): con uno solo, la escena se queda cargando')


# ---------------- los datos: Overture y el relieve, bajados una vez a la caché ----------------
def bajar(cache, release):
    cache.mkdir(parents=True, exist_ok=True)
    consultas = {
        'vias': "SELECT id, subtype, class, subclass, names.primary AS nombre, to_json(road_flags) AS flags, to_json(level_rules) AS niveles, "
                "to_json(access_restrictions) AS acceso, ST_AsWKB(geometry) AS g FROM {s} WHERE {d} AND subtype = 'road'",
        'edificios': "SELECT id, class, height, num_floors, has_parts, is_underground, names.primary AS nombre, sources[1].dataset AS src, "
                     "ST_AsWKB(geometry) AS g FROM {s} WHERE {d}",
        'partes': "SELECT id, building_id, height, min_height, num_floors, min_floor, ST_AsWKB(geometry) AS g FROM {s} WHERE {d}",
        'uso': "SELECT id, subtype, class, names.primary AS nombre, ST_AsWKB(geometry) AS g FROM {s} WHERE {d}",
        'infra': "SELECT id, subtype, class, names.primary AS nombre, ST_AsWKB(geometry) AS g FROM {s} WHERE {d} AND class = 'pier'",
        'divisiones': "SELECT id, subtype, class, names.primary AS nombre, ST_AsWKB(geometry) AS g FROM {s} WHERE {d} AND country = 'US' "
                      "AND subtype IN ('locality', 'county')",
        'barrios': "SELECT id, subtype, names.primary AS nombre, ST_X(geometry) AS lon, ST_Y(geometry) AS lat FROM {s} WHERE {d} "
                   "AND country = 'US' AND subtype = 'neighborhood'",
        'agua': "SELECT id, subtype, class, names.primary AS nombre, is_salt, ST_AsWKB(geometry) AS g FROM {s} WHERE {d}"}
    temas = {'vias': ('transportation', 'segment'), 'edificios': ('buildings', 'building'), 'partes': ('buildings', 'building_part'),
             'uso': ('base', 'land_use'), 'infra': ('base', 'infrastructure'), 'divisiones': ('divisions', 'division_area'),
             'barrios': ('divisions', 'division'), 'agua': ('base', 'water')}
    faltan = [k for k in consultas if not (cache / f'{k}.parquet').exists()]
    if faltan:
        import duckdb
        c = duckdb.connect()
        c.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET s3_region='us-west-2'; "
                  "CREATE SECRET anon (TYPE s3, KEY_ID '', SECRET '', REGION 'us-west-2'); SET http_timeout=120000;")
        lon0, lat0, lon1, lat1 = CAJA_ISLA
        d = f'bbox.xmax > {lon0} AND bbox.xmin < {lon1} AND bbox.ymax > {lat0} AND bbox.ymin < {lat1}'
        for k in faltan:
            tema, tipo = temas[k]; t = time.time()
            s = f"read_parquet('s3://overturemaps-us-west-2/release/{release}/theme={tema}/type={tipo}/*', hive_partitioning=1)"
            c.execute(f"COPY ({consultas[k].format(s=s, d=d)}) TO '{cache / (k + '.parquet')}' (FORMAT PARQUET)")
            avisar(f'  Overture · {k}: {round(time.time() - t)} s')
    import pyarrow.parquet as pq
    return {k: pq.read_table(cache / f'{k}.parquet').to_pylist() for k in consultas}


def bajar_relieve(cache, caja, Z=14):
    carpeta = cache / 'dem'; carpeta.mkdir(parents=True, exist_ok=True); n = 2 ** Z
    tx = lambda lon: int((lon + 180) / 360 * n)
    ty = lambda lat: int((1 - math.log(math.tan(math.radians(lat)) + 1 / math.cos(math.radians(lat))) / math.pi) / 2 * n)
    lon0, lat0, lon1, lat1 = caja
    for x in range(tx(lon0), tx(lon1) + 1):
        for y in range(ty(lat1), ty(lat0) + 1):
            f = carpeta / f'{Z}_{x}_{y}.png'
            if f.exists(): continue
            for intento in range(4):
                try:
                    with urllib.request.urlopen(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{x}/{y}.png', timeout=60) as r:
                        f.write_bytes(r.read())
                    break
                except OSError:
                    if intento == 3: raise
                    time.sleep(2 ** intento)
    return carpeta


def sin_picos(M, r=8, tolerancia=8.0, filas=16):
    """el 3DEP trae, aquí y allá, algo que no es suelo y quedó sin limpiar. En la tanda 1: un píxel de 76 m entre Broadway y
    Foley Square, sobre un suelo de 9 m; una mancha de 44 m y 60 m de ancho en la orilla del East River, a 75 m del puente de
    Brooklyn; y dos de 33 m, en la Battery y en Foley Square. Donde el relieve sube más de `tolerancia` sobre la mediana de su
    vecindad de (2r + 1)² píxeles (unos 120 m), queda esa mediana. Con r = 4 (65 m) quedaban las tres manchas. Una loma suave,
    como las del sur de la isla, no cambia; en las tandas del norte, con los riscos de Washington Heights y de Inwood, hay
    que revisar el radio antes de craquear."""
    P = np.pad(M, r, mode='edge'); S = np.empty_like(M)
    for a in range(0, M.shape[0], filas):
        b = min(a + filas, M.shape[0])
        W = np.lib.stride_tricks.sliding_window_view(P[a:b + 2 * r], (2 * r + 1, 2 * r + 1))
        S[a:b] = np.median(W.reshape(b - a, M.shape[1], -1), axis=2)
    alto = M > S + tolerancia
    return np.where(alto, S, M), int(alto.sum())


class Relieve:
    """el relieve del 3DEP (terrarium), bilineal sobre el mosaico (sin picos), en el marco de Manhattan"""
    def __init__(self, carpeta, Z=14):
        tiles = {}
        for f in carpeta.glob(f'{Z}_*.png'):
            _, x, y = map(int, f.stem.split('_')); a = np.asarray(Image.open(f).convert('RGB')).astype(np.float64)
            tiles[(x, y)] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
        xs, ys = [k[0] for k in tiles], [k[1] for k in tiles]; self.X0, self.Y0, self.Z = min(xs), min(ys), Z
        self.mos = np.zeros(((max(ys) - self.Y0 + 1) * 256, (max(xs) - self.X0 + 1) * 256))
        for (x, y), a in tiles.items(): self.mos[(y - self.Y0) * 256:(y - self.Y0 + 1) * 256, (x - self.X0) * 256:(x - self.X0 + 1) * 256] = a
        self.mos, self.picos = sin_picos(self.mos)

    def __call__(self, x, z):
        x = np.asarray(x, dtype=np.float64); z = np.asarray(z, dtype=np.float64)
        lon = LON0 + x / KXM; lat = LATS + z / KYM; n = 2 ** self.Z * 256
        px = (lon + 180) / 360 * n - self.X0 * 256; r = np.radians(lat); py = (1 - np.log(np.tan(r) + 1 / np.cos(r)) / math.pi) / 2 * n - self.Y0 * 256
        M = self.mos; i = np.clip(np.floor(px).astype(int), 0, M.shape[1] - 2); j = np.clip(np.floor(py).astype(int), 0, M.shape[0] - 2); fx = px - i; fy = py - j
        return M[j, i] * (1 - fx) * (1 - fy) + M[j, i + 1] * fx * (1 - fy) + M[j + 1, i] * (1 - fx) * fy + M[j + 1, i + 1] * fx * fy


class Suelo:
    """el suelo con el agua: en la tierra, el 3DEP (nunca bajo TIERRA_MIN); en los muelles, su cubierta; en el río, entre
    AGUA_FONDO y AGUA_MAX"""
    def __init__(self, relieve, tierra, muelles):
        self.relieve, self.tierra, self.muelles = relieve, tierra, muelles
        shapely.prepare(tierra); shapely.prepare(muelles)

    def __call__(self, x, z):
        x = np.atleast_1d(np.asarray(x, np.float64)); z = np.atleast_1d(np.asarray(z, np.float64)); h = self.relieve(x, z)
        t = shapely.contains_xy(self.tierra, x, z); m = shapely.contains_xy(self.muelles, x, z) & ~t
        return np.where(t, np.maximum(h, TIERRA_MIN), np.where(m, MUELLE_M, np.clip(h, AGUA_FONDO, AGUA_MAX)))


# ---------------- la zona: las celdas de 250 m de la tanda que tienen algo (tierra, muelle, edificio o vía) ----------------
def armar_zona(V, tanda, cosas):
    forma_t = shapely.unary_union([Polygon([de_latlon(la, lo) for la, lo in TANDAS[k]['poligono']]) for k in range(1, tanda + 1)])
    TAM = V.TAM; x0, z0, x1, z1 = forma_t.bounds; arbol = STRtree(cosas); celdas = set()
    for i in range(int(x0 // TAM), int(x1 // TAM) + 1):
        for j in range(int(z0 // TAM), int(z1 // TAM) + 1):
            if not forma_t.contains(Point((i + 0.5) * TAM, (j + 0.5) * TAM)): continue
            if len(arbol.query(box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM), predicate='intersects')): celdas.add((i, j))
    # una sola pieza: el grupo de celdas vecinas más grande (una isla suelta, como la punta de Governors, queda fuera)
    grupos, visto = [], set()
    for c in sorted(celdas):
        if c in visto: continue
        pila, g = [c], set()
        while pila:
            q = pila.pop()
            if q in g or q not in celdas: continue
            g.add(q); pila += [(q[0] + 1, q[1]), (q[0] - 1, q[1]), (q[0], q[1] + 1), (q[0], q[1] - 1)]
        visto |= g; grupos.append(g)
    celdas = max(grupos, key=len)
    if len(grupos) > 1: avisar(f'la zona: quedan fuera {sum(len(g) for g in grupos) - len(celdas)} celdas sueltas')
    forma = shapely.unary_union([box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM) for i, j in celdas])
    for hueco in forma.interiors:   # los huecos de agua encerrados también son de la zona
        h = Polygon(hueco); bx = h.bounds
        celdas |= {(i, j) for i in range(int(bx[0] // TAM), int(bx[2] // TAM) + 1) for j in range(int(bx[1] // TAM), int(bx[3] // TAM) + 1)
                   if h.contains(Point((i + 0.5) * TAM, (j + 0.5) * TAM))}
    zona = V.Zona.__new__(V.Zona)   # la misma clase del valle (dentro, sid), con sus celdas puestas a mano
    zona.celdas = celdas
    zona.forma = shapely.unary_union([box(i * TAM, j * TAM, (i + 1) * TAM, (j + 1) * TAM) for i, j in celdas])
    I = [c[0] for c in celdas]; J = [c[1] for c in celdas]
    zona.caja = (min(I) * TAM, min(J) * TAM, (max(I) + 1) * TAM, (max(J) + 1) * TAM)
    return zona


# ---------------- las vías: los trozos de Overture con su nivel, su sentido y su rasante ----------------
def clase_k(clase, subclase):
    if subclase in ('sidewalk', 'crosswalk', 'parking_aisle', 'driveway', 'drive_through'): return None
    if clase in ('motorway', 'trunk'): return 31 if subclase == 'link' else 30
    if clase in ('primary', 'secondary', 'tertiary') and subclase == 'link': return 35
    return {'primary': 32, 'secondary': 33, 'tertiary': 34, 'residential': 35, 'unclassified': 35, 'living_street': 35,
            'pedestrian': 37, 'cycleway': 39}.get(clase, 36 if clase == 'service' and subclase == 'alley' else None)


def acceso_en(reglas, m):
    """el sentido (+1: solo hacia adelante de la geometría; −1: solo hacia atrás) y si la vía está cerrada a los carros"""
    sentido, cerrada = 0, False
    for r in reglas or []:
        b = r.get('between')
        if r.get('access_type') != 'denied' or (b and not b[0] <= m <= b[1]): continue
        w = r.get('when') or {}
        if any(w.get(k) for k in ('during', 'using', 'recognized', 'vehicle')): continue
        if w.get('mode') and not {'motor_vehicle', 'car'} & set(w['mode']): continue
        if w.get('heading') == 'backward': sentido = 1
        elif w.get('heading') == 'forward': sentido = -1
        else: cerrada = True
    return sentido, cerrada


def alto_de_capa(c): return 0.0 if c <= 0 else (6.5 if c == 1 else 3.5 + 3.0 * c)   # 1: un puente sobre la calle; 2: el High Line


def trozos_de_vias(filas, cerca, otra, lejos):
    """cada vía de Overture partida donde cambian su nivel o sus banderas; sin túneles, sin lo de adentro ni lo que está en obra.
    Lo de la capa 0 se corta en la otra tierra (la otra orilla y las otras islas del condado); los puentes y los viaductos, solo en
    la tierra lejana (los otros condados): así cruzan la isla Roosevelt y llegan hasta la otra orilla"""
    trozos = []
    for r in filas:
        k = clase_k(r['class'], r['subclass'])
        if k is None: continue
        g = a_metros(shapely.from_wkb(r['g']))
        if g.geom_type != 'LineString' or not g.intersects(cerca) or g.length < 0.5: continue
        niveles = json.loads(r['niveles'] or 'null') or []; flags = json.loads(r['flags'] or 'null') or []
        acceso = json.loads(r['acceso'] or 'null') or []
        cortes = sorted({0.0, 1.0} | {v for x in niveles + flags if x.get('between') for v in x['between'] if 0 <= v <= 1})
        for a, b in zip(cortes, cortes[1:]):
            if b - a < 1e-6: continue
            m = (a + b) / 2
            nivel = next((x['value'] for x in reversed(niveles) if not x.get('between') or x['between'][0] <= m <= x['between'][1]), 0)
            fl = {v for x in flags if not x.get('between') or x['between'][0] <= m <= x['between'][1] for v in x['values']}
            if nivel < 0 or fl & {'is_tunnel', 'is_indoor', 'is_under_construction'}: continue
            p = substring(g, a, b, normalized=True) if (a, b) != (0.0, 1.0) else g
            if p.geom_type != 'LineString' or p.length < 0.5: continue
            fuera = otra if int(nivel) == 0 else lejos
            piezas = [p]
            if fuera.intersects(p):
                q = p.difference(fuera); piezas = [x for x in getattr(q, 'geoms', [q]) if x.geom_type == 'LineString']
            sentido, cerrada = acceso_en(acceso, m)
            for pieza in piezas:
                if pieza.length < 0.5: continue
                trozos.append({'k': k, 'nombre': r['nombre'] or '', 'ancho': CALZADA[k], 'capa': int(nivel), 'linea': pieza,
                               'sentido': sentido if TIPOS_NY[k][0] == 'vial' and TIPOS_NY[k][1] != 'peatonal' else 0, 'cerrada': cerrada})
    return trozos


def tiras_de_trozos(V, trozos, suelo):
    """las tiras del valle (una capa y su rasante) con lo de Manhattan: la rasante sale del suelo, suavizada a lo largo de la vía,
    nunca bajo el agua; los puentes y los viaductos van a la altura de su capa y bajan en rampa donde se juntan con una capa más
    baja. La tira se parte en lo alto de cada rampa, para que la red tenga ahí un nodo con su altura"""
    class Tira(V.Tira):
        __slots__ = ('sentido', 'cerrada')
    clave = lambda p: (round(p[0], 2), round(p[1], 2))
    en_punta = defaultdict(list)
    for i, t in enumerate(trozos):
        c = t['linea'].coords
        for p in (c[0], c[-1]): en_punta[clave(p)].append(i)
    tiras = []
    for i, t in enumerate(trozos):
        L = t['linea'].length; capa = t['capa']; H = alto_de_capa(capa)
        def punta(p):
            otras = {trozos[j]['capa'] for j in en_punta[clave(p)] if j != i}
            if not otras or capa in otras or capa == 0: return H
            bajas = [c for c in otras if c < capa]
            return alto_de_capa(max(bajas)) if bajas else H
        c = t['linea'].coords; h0, h1 = punta(c[0]), punta(c[-1])
        R0 = 0.0 if h0 == H else min(90.0, L * (0.45 if h1 != H else 0.9))
        R1 = 0.0 if h1 == H else min(90.0, L * (0.45 if h0 != H else 0.9))
        cortes = sorted({0.0, L} | ({R0} if 0 < R0 < L else set()) | ({L - R1} if 0 < L - R1 < L else set()))
        for a, b in zip(cortes, cortes[1:]):
            if b - a < 0.05: continue
            p = substring(t['linea'], a, b) if (a, b) != (0.0, L) else t['linea']
            q = np.asarray(shapely.segmentize(p, 5.0).coords); d = a + np.concatenate([[0], np.cumsum(np.hypot(np.diff(q[:, 0]), np.diff(q[:, 1])))])
            piso = np.maximum(suelo(q[:, 0], q[:, 1]), TIERRA_MIN)
            if len(piso) > 2:   # suavizada en unos 30 m: el 3DEP tiene ruido de un metro entre cuadras
                w = 3; piso = np.convolve(np.pad(piso, w, mode='edge'), np.ones(2 * w + 1) / (2 * w + 1), mode='valid')
            extra = np.full(len(d), H)
            if R0 > 0: extra = np.where(d < R0, h0 + (H - h0) * d / R0, extra)
            if R1 > 0: extra = np.where(d > L - R1, h1 + (H - h1) * (L - d) / R1, extra)
            nueva = Tira(t['k'], t['nombre'], t['ancho'], capa, q[:, 0], q[:, 1], piso + extra)
            nueva.sentido = t['sentido']; nueva.cerrada = t['cerrada']; tiras.append(nueva)
    return tiras


# ---------------- los edificios: la huella o sus partes, con su altura ----------------
def limpiar(g):
    """un polígono en metros → su huella al centímetro (el contorno, simplificado a 15 cm), o None si queda chico o inválido"""
    if g.geom_type in ('MultiPolygon', 'GeometryCollection'): g = max((h for h in g.geoms if h.geom_type == 'Polygon'), key=lambda h: h.area, default=None)
    if g is None or g.geom_type != 'Polygon' or g.area < 12: return None
    g = shapely.Polygon(g.exterior).simplify(0.15)
    if g.is_empty: return None
    q = []
    for x, z in g.exterior.coords[:-1]:
        p = (round(x, 2), round(z, 2))
        if not q or p != q[-1]: q.append(p)
    if len(q) > 1 and q[0] == q[-1]: q.pop()
    if len(q) < 3: return None
    pol = shapely.Polygon(q)
    return q if pol.is_valid and pol.area >= 12 else None


def edificios_de_la_zona(V, filas, partes, zona, fuera):
    """cada edificio con su punto representativo en la zona. Los que tienen partes (los rascacielos escalonados) salen por partes,
    cada una con `elevacion_m` (la altura a la que arranca). Lo que ninguna parte cubre a ras de piso se rellena hasta donde
    arranca la parte de encima (la base de 5 pisos del edificio de la calle 34 está así en los datos); sin parte encima, hasta la
    parte a ras de piso más alta. Sin partes, sale la huella entera con su altura"""
    por_edif = defaultdict(list)
    for p in partes: por_edif[p['building_id']].append(p)
    salida, usados, nombres = [], set(), {}
    def poligono(wkb): return limpiar(a_metros(shapely.from_wkb(wkb)))
    def ident(base):
        i = base
        while i in usados: i += 'b'
        usados.add(i); return i
    for r in filas:
        if r['is_underground']: continue
        g = shapely.from_wkb(r['g'])
        c = a_metros(g.representative_point())
        if not zona.dentro(c.x, c.y) or fuera.contains(c): continue
        q = poligono(r['g'])
        if q is None: continue
        h, pisos, cls = r['height'], r['num_floors'], (r['class'] or '').lower()
        # un dato que se contradice (1 piso y 374 m, el 2 World Trade Center que no se ha construido): manda el número de pisos
        contradice = h and pisos and pisos <= 3 and h > 60 and not r['has_parts']
        if h and h > 2 and not contradice: alto, fuente = float(h), 'medida'
        elif pisos and pisos >= 1: alto, fuente = float(pisos) * 3.4 + 1.0, 'pisos'
        else: alto, fuente = V.pisos_estimados(r['id'], shapely.Polygon(q).area, 0) * 3.4 + 1.0, 'estimada'
        uso = 'bodega' if cls in ('warehouse', 'industrial', 'manufacture', 'hangar') else ('casa' if alto <= 7.5 and cls in ('house', 'residential', 'detached', 'semidetached_house', '') else 'edificio')
        base = {'uso': uso, 'altura_fuente': fuente, 'origen_huella': r['src'] or ''}
        nombre = r['nombre'] or ''
        ps = []
        if r['has_parts'] and por_edif.get(r['id']):
            for p in por_edif[r['id']]:
                qp = poligono(p['g'])
                if qp is None or not p['height']: continue
                elev = float(p['min_height'] or (p['min_floor'] or 0) * 3.4)
                if p['height'] - elev < 1: continue
                ps.append((qp, elev, float(p['height']), p['id']))
        if ps:
            padre = 'e' + r['id'].replace('-', '')[:14]
            a_ras = [shapely.Polygon(qp) for qp, e, _, _ in ps if e < 0.5]
            tope = max((a for _, e, a, _ in ps if e < 0.5), default=min(e for _, e, _, _ in ps))
            resto = shapely.Polygon(q).difference(shapely.unary_union(a_ras)) if a_ras else shapely.Polygon(q)
            for n, pieza in enumerate(sorted((h for h in getattr(resto, 'geoms', [resto]) if h.geom_type == 'Polygon' and h.area >= 12), key=lambda h: -h.area)):
                qr = limpiar(pieza)
                if qr is None: continue
                encima = [e for qp, e, _, _ in ps if e >= 0.5 and shapely.Polygon(qp).intersection(pieza).area > 0.5 * pieza.area]
                alto_r = min(encima) if encima else min(tope, alto)
                o = {'id': ident(f'{padre}_r{n}'), 'huella': [list(p) for p in qr], 'altura_m': round(alto_r, 1), 'base_m': 0.0,
                     'pisos': max(1, int(round(alto_r / 3.4))), **base, 'altura_fuente': 'medida', 'parte_de': padre}
                salida.append(o); nombres[o['id']] = nombre
            for qp, elev, alto_p, pid in ps:
                o = {'id': ident('p' + pid.replace('-', '')[:14]), 'huella': [list(p) for p in qp], 'altura_m': round(alto_p - elev, 1),
                     'base_m': 0.0, 'pisos': max(1, int(round((alto_p - elev) / 3.4))), **base, 'altura_fuente': 'medida', 'parte_de': padre}
                if elev >= 0.5: o['elevacion_m'] = round(elev, 1)
                salida.append(o); nombres[o['id']] = nombre
        else:
            o = {'id': ident('e' + r['id'].replace('-', '')[:14]), 'huella': [list(p) for p in q], 'altura_m': round(alto, 1), 'base_m': 0.0,
                 'pisos': max(1, int(round((alto - 1) / 3.4))), **base}
            salida.append(o); nombres[o['id']] = nombre
    return salida, nombres


# ---------------- los parques y los barrios ----------------
def parques_de_la_zona(filas, zona, objetos, tramos, sid, TIPOS, fuera):
    """los parques con nombre (Overture, land_use «park»), sin las calzadas ni los edificios, partidos por sector como en el valle:
    cada trozo lleva el id del parque con `__<sector>` y se dibuja con su sector"""
    obst = [shapely.Polygon(o['huella']).buffer(1.0) for o in objetos if not o.get('elevacion_m')] + \
           [LineString(t['puntos']).buffer(t['t'].ancho / 2 + 0.6) for t in tramos if TIPOS[t['t'].k][0] == 'vial' and TIPOS[t['t'].k][1] != 'peatonal' and t['t'].capa == 0]
    arbol_o = STRtree(obst); hitos, vistos = [], defaultdict(int)
    for r in filas:
        if r['subtype'] != 'park' or r['class'] not in ('park', 'garden', 'dog_park') or not r['nombre']: continue
        g = a_metros(shapely.from_wkb(r['g']))
        if not g.intersects(zona.forma): continue
        g = g.intersection(zona.forma).difference(fuera)
        cerca = [obst[i] for i in arbol_o.query(g, predicate='intersects')]
        if cerca: g = g.difference(shapely.unary_union(cerca))
        base = 'parque_' + slug(r['nombre']); vistos[base] += 1
        if vistos[base] > 1: base += f'_{vistos[base]}'
        if g.is_empty: continue
        bx = g.bounds; respeto = any(re.search(p, r['nombre']) for _, p, _ in RESPETO)
        for i, j in sorted(c for c in zona.celdas if bx[0] // 250 <= c[0] <= bx[2] // 250 and bx[1] // 250 <= c[1] <= bx[3] // 250):
            celda = box(i * 250, j * 250, (i + 1) * 250, (j + 1) * 250)
            if not g.intersects(celda): continue
            f = g.intersection(celda)
            partes = sorted((p for p in getattr(f, 'geoms', [f]) if p.geom_type == 'Polygon' and p.area > 150), key=lambda p: -p.area)
            if not partes: continue
            forma = shapely.Polygon(partes[0].exterior).simplify(0.3); rp = forma.representative_point()
            if forma.is_empty or not forma.is_valid: continue
            h = {'id': f'{base}__V{i}_{j}', 'nombre': r['nombre'], 'tipo': 'parque', 'posicion': [round(rp.x, 1), round(rp.y, 1)],
                 'fuente': 'Overture Maps (usos del suelo de OpenStreetMap)', 'area_m2': round(forma.area),
                 'poligono': [[round(x, 1), round(z, 1)] for x, z in list(forma.exterior.coords)[:-1]], '_sector': f'V{i}_{j}'}
            if respeto: h['respeto'] = True
            hitos.append(h)
    return hitos


def barrios_de_la_zona(filas, tierra):
    """los barrios: las regiones más cercanas a cada punto de barrio de Overture (Voronoi), recortadas a la tierra de la zona"""
    pts = []
    for r in filas:
        if r['subtype'] != 'neighborhood' or not r['nombre'] or BARRIOS_FUERA.search(r['nombre']): continue
        x, z = de_latlon(r['lat'], r['lon'])
        if tierra.buffer(150).contains(Point(x, z)): pts.append((NOMBRES_ES.get(r['nombre'], r['nombre']), x, z))
    vistos = set(); unicos = []
    for n, x, z in sorted(pts):
        if n in vistos: continue
        vistos.add(n); unicos.append((n, x, z))
    if not unicos: return []
    celdas = shapely.voronoi_polygons(shapely.MultiPoint([(x, z) for _, x, z in unicos]), extend_to=tierra.envelope.buffer(2000))
    salida = []
    for cel in celdas.geoms:
        n, x, z = next(u for u in unicos if cel.contains(Point(u[1], u[2])))
        f = cel.intersection(tierra)
        partes = sorted((p for p in getattr(f, 'geoms', [f]) if p.geom_type == 'Polygon' and p.area > 2000), key=lambda p: -p.area)
        if not partes: continue
        forma = shapely.Polygon(partes[0].exterior).simplify(4.0)
        salida.append({'id': 'b_' + slug(n), 'nombre': n, 'zona': 0, 'rural': False,
                       'poligono': [[round(a, 1), round(b, 1)] for a, b in list(forma.exterior.coords)[:-1]], 'forma': forma})
    return sorted(salida, key=lambda b: b['id'])


# ---------------- el craqueo ----------------
def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--run-city', default=str(RAIZ.parent / 'Run-City'), help='la carpeta de Run-City (el formato 2, el validador y las reglas del valle)')
    ap.add_argument('--tanda', type=int, default=1, choices=sorted(TANDAS))
    ap.add_argument('--salida', default=str(RAIZ / 'juegos' / 'turno-cero' / 'mundo' / 'manhattan'))
    ap.add_argument('--cache', default=str(RAIZ / 'geo' / 'cache' / 'manhattan'))
    ap.add_argument('--release', default=RELEASE)
    ap.add_argument('--revisar', action='store_true', help='solo revisa el contrato de las dependencias de lo que ya está en --salida, sin craquear')
    a = ap.parse_args()
    rc = Path(a.run_city).resolve()
    sys.path[:0] = [str(rc / 'mundo' / 'tuberia' / 'valle'), str(rc / 'mundo' / 'tuberia')]
    import craquear as V   # noqa: E402  las reglas del valle de Run City
    import red_gps, sector_formato   # noqa: E402
    from empaquetar import json_canonico, LIMITE as LIMITE_RCS1   # noqa: E402
    if a.revisar:
        casos, deps = revisar_carpeta(a.salida, sector_formato.decodificar)
        if casos: fallar_contrato(casos)
        print(f'el contrato de las dependencias se cumple: {len(deps)} celdas, {sum(map(len, deps.values()))} dependencias '
              f'y {max(map(len, deps.values()), default=0)} como máximo por celda')
        return
    V.TIPOS.update(TIPOS_NY); V.PRIORIDAD.update(PRIORIDAD_NY); TIPOS = V.TIPOS; TAM = V.TAM; TOPE = LIMITE_RCS1 - 1000
    fuente = FUENTE.format(r=a.release); cache = Path(a.cache); sal = Path(a.salida)
    D = bajar(cache, a.release)
    # el mar (la costa de OpenStreetMap en Overture: el océano, los ríos, las bahías y los estrechos), la tierra de Manhattan (el
    # condado menos el mar: la isla, sin las otras islas del condado ni Marble Hill), la otra tierra (la otra orilla y esas islas),
    # la tierra lejana (los otros condados) y los muelles pegados a la isla
    (lo0, la0, lo1, la1) = CAJA_ISLA; caja = box(*de_latlon(la0, lo0), *de_latlon(la1, lo1))
    def poligonos(filas):
        gs = (a_metros(shapely.from_wkb(r['g'])) for r in filas)
        return shapely.unary_union([g for g in gs if g.geom_type in ('Polygon', 'MultiPolygon')]).intersection(caja)
    mar = poligonos(r for r in D['agua'] if r['subtype'] in ('ocean', 'river') or r['class'] in ('bay', 'strait', 'tidal_channel'))
    tierra = poligonos(r for r in D['divisiones'] if r['nombre'] == 'Manhattan' and r['subtype'] == 'locality' and r['class'] == 'land').difference(mar)
    tierra = max(getattr(tierra, 'geoms', [tierra]), key=lambda g: g.area)
    condados = [r for r in D['divisiones'] if r['subtype'] == 'county' and r['class'] == 'land']
    otra = poligonos(condados).difference(mar).difference(tierra)
    lejos = poligonos(r for r in condados if r['nombre'] != 'New York County').difference(mar)
    shapely.prepare(otra); shapely.prepare(lejos)
    muelles = [a_metros(shapely.from_wkb(r['g'])) for r in D['infra'] if r['class'] == 'pier']
    muelles = shapely.unary_union([m if m.geom_type in ('Polygon', 'MultiPolygon') else m.buffer(2.5) for m in muelles])
    orilla15 = tierra.buffer(15); shapely.prepare(orilla15)
    muelles = shapely.unary_union([m for m in getattr(muelles, 'geoms', [muelles]) if orilla15.intersects(m)])   # los de la isla
    avisar(f'la isla: {tierra.area / 1e6:.1f} km² de tierra y {muelles.area / 1e4:.1f} ha de muelles; la otra tierra en la caja: {otra.area / 1e6:.1f} km²')
    # la zona: las celdas de la tanda con algo adentro
    puntos = [a_metros(shapely.from_wkb(r['g'])).representative_point() for r in D['edificios'] if not r['is_underground']]
    cosas = [tierra, muelles] + [c for c in puntos if not otra.contains(c)]
    zona0 = armar_zona(V, a.tanda, cosas)
    cerca = zona0.forma.buffer(120)
    trozos = trozos_de_vias(D['vias'], cerca, otra, lejos)
    zona = armar_zona(V, a.tanda, cosas + [t['linea'] for t in trozos if t['k'] != 39])
    x0, z0, x1, z1 = zona.caja; sid = zona.sid
    avisar(f'la zona de la tanda {a.tanda}: {len(zona.celdas)} celdas de {TAM} m')
    # el relieve y el suelo (con los muelles y los edificios sobre el agua como suelo firme)
    lon_a, lat_a = LON0 + (x0 - 300) / KXM, LATS + (z0 - 300) / KYM; lon_b, lat_b = LON0 + (x1 + 300) / KXM, LATS + (z1 + 300) / KYM
    relieve = Relieve(bajar_relieve(cache, (lon_a, lat_a, lon_b, lat_b)))
    avisar(f'el relieve: {relieve.picos} píxeles del 3DEP que no eran suelo, igualados a su vecindad')
    edificios, nombres = edificios_de_la_zona(V, D['edificios'], D['partes'], zona, otra)
    sobre_agua = [shapely.Polygon(o['huella']).buffer(1.5) for o in edificios if not tierra.contains(Point(o['huella'][0]))]
    firme = shapely.unary_union([muelles] + sobre_agua)
    suelo = Suelo(relieve, tierra, firme)
    # la red
    tiras = tiras_de_trozos(V, trozos, suelo)
    nodos, tramos, sueltos = V.armar_red(V.red_de_la_zona(tiras, zona), zona.caja)
    avisar(f'la red: {len(nodos)} nodos y {len(tramos)} tramos; quedan fuera, sueltos: {json.dumps(sueltos, ensure_ascii=False)}')
    tiras0 = [t for t in tiras if t.capa == 0]; arbol = STRtree([t.linea for t in tiras0])
    anchas_i = [k for k, t in enumerate(tiras0) if t.ancho / 2 + TIPOS[t.k][2] + 6 > 14]
    anchas = (STRtree([tiras0[k].linea for k in anchas_i]), max(tiras0[k].ancho / 2 + TIPOS[tiras0[k].k][2] + 6 for k in anchas_i), anchas_i) if anchas_i else None
    objetos = V.soberania(edificios, tramos)
    # los hitos: el edificio con el nombre de Overture (el de más área, o todas sus partes), con su nombre del juego y su dato
    hitos = []
    por_nombre = defaultdict(list)
    for o in objetos: por_nombre[nombres.get(o['id'], '')].append(o)
    for hid, patron, nombre, dato in HITOS + [(h, p, n, None) for h, p, n in RESPETO]:
        cand = [o for n, os_ in por_nombre.items() if n and re.search(patron, n) for o in os_]
        if not cand and hid in PUNTO_HITO:
            P = Point(de_latlon(*PUNTO_HITO[hid]))
            llaves = {o.get('parte_de', o['id']) for o in objetos if shapely.Polygon(o['huella']).contains(P)}
            cand = [o for o in objetos if o.get('parte_de', o['id']) in llaves]
        if not cand: avisar('⚠ el hito', hid, 'no aparece en la tanda'); continue
        grupo = defaultdict(list)
        for o in cand: grupo[o.get('parte_de', o['id'])].append(o)
        partes = max(grupo.values(), key=lambda g: sum(shapely.Polygon(o['huella']).area for o in g))
        for o in partes: o.update({'uso': 'hito', 'hito': True, 'nombre': nombre})
        alto = max(o['altura_m'] + o.get('elevacion_m', 0) for o in partes)
        base = max(partes, key=lambda o: shapely.Polygon(o['huella']).area)
        rp = shapely.Polygon(base['huella']).representative_point()
        h = {'id': hid, 'nombre': nombre, 'tipo': 'edificio', 'posicion': [round(rp.x, 1), round(rp.y, 1)], 'fuente': 'la huella de Overture (OpenStreetMap)',
             'huella': base['huella'], 'altura_m': round(alto, 1)}
        if dato: h['dato'] = dato
        if any(hid == r[0] for r in RESPETO):
            h.update({'tipo': 'plaza', 'respeto': True})
            for o in partes: o['respeto'] = True
        hitos.append(h)
    parques = parques_de_la_zona(D['uso'], zona, objetos, tramos, sid, TIPOS, otra)
    barrios = barrios_de_la_zona(D['barrios'], tierra.intersection(zona.forma))
    # los sectores: los nodos, los tramos (con su id del punto medio, estable), los objetos, los hitos y los parques
    por = defaultdict(lambda: {'nodos': [], 'tramos': [], 'objetos': [], 'hitos': [], 'agua': []})
    for n in nodos.values():
        t = n.pop('tipos'); g = n.pop('grado')
        carros = {k for k in t if TIPOS[k][0] == 'vial' and TIPOS[k][1] != 'peatonal'}
        if 39 in t and len(t) > 1: n['cruce'] = 'cebra'
        elif g <= 2: n['cruce'] = 'ninguno'
        elif carros & {32, 33, 34} and len(carros) >= 1 and g >= 3: n['cruce'] = 'semaforo'   # en Manhattan casi toda esquina de avenida tiene semáforo
        else: n['cruce'] = 'prioridad'
        por[sid(*n['posicion'])]['nodos'].append(n)
    medios = [LineString(tr['puntos']).interpolate(0.5, normalized=True) for tr in tramos]
    id_tr = [V.id_posicion('c' if TIPOS[tr['t'].k][0] == 'ciclovia' else 'v', m.x, m.y) for tr, m in zip(tramos, medios)]
    repetidos = defaultdict(list)
    for i, b in enumerate(id_tr): repetidos[b].append(i)
    for b, ii in repetidos.items():
        if len(ii) > 1:
            for r, i in enumerate(sorted(ii, key=lambda i: tramos[i]['puntos']), 1): id_tr[i] = f'{b}_{r}'
    unica, dobles = 0, 0
    for tr, m, ident in zip(tramos, medios, id_tr):
        t = tr['t']; red, tipo, anden = TIPOS[t.k]; q = tr['puntos']
        L = sum(math.dist(u, v) for u, v in zip(q, q[1:])); ha, hb = nodos[tr['desde']]['altura_m'], nodos[tr['hasta']]['altura_m']
        anden = tr.get('anden', anden)
        d = {'id': ident, 'red': red, 'desde': tr['desde'], 'hasta': tr['hasta'], 'ancho_m': math.floor((t.ancho + 2 * anden) * 100) / 100,
             'pendiente': round((hb - ha) / L, 5), 'nivel': int(t.capa), 'puntos': [list(p) for p in q], 'tipo': tipo}
        if t.nombre: d['nombre'] = t.nombre
        if red == 'vial':
            d.update({'calzada_m': math.floor(t.ancho * 100) / 100, 'anden_m': anden, 'carriles': 0 if tipo == 'peatonal' else max(1, int(round(t.ancho / 3.3)))})
            if t.sentido:   # el sentido del tramo, por la geometría de Overture: ¿va de «desde» a «hasta»?
                a0, a1 = t.linea.project(Point(q[0])), t.linea.project(Point(q[-1]))
                d['sentido'] = 'desde_hasta' if (a1 > a0) == (t.sentido > 0) else 'hasta_desde'; unica += 1
            elif tipo != 'peatonal': dobles += 1
            if t.cerrada: d['restringido'] = True
        por[sid(m.x, m.y)]['tramos'].append(d)
    for o in objetos:
        c = shapely.Polygon(o['huella']).representative_point(); por[sid(c.x, c.y)]['objetos'].append(o)
    for h in hitos: por[sid(*h['posicion'])]['hitos'].append(h)
    for h in parques: por[h.pop('_sector')]['hitos'].append(h)
    # el relieve de cada sector (igualado a la rasante bajo las vías de la capa 0) y la base de cada edificio
    celdas = sorted(zona.celdas, key=lambda c: (c[1], c[0])); rejillas = {}; t0 = time.time()
    for i, j in celdas:
        ox, oz = i * TAM, j * TAM; rejillas[f'V{i}_{j}'] = (ox, oz, V.relieve_sector(ox, oz, suelo, arbol, tiras0, anchas, None))
    avisar(f'el relieve de {len(celdas)} sectores: {round(time.time() - t0)} s')
    n_r = TAM // V.PASO_RELIEVE + 1
    def altura_final(x, z):
        ox, oz, A = rejillas[sid(x, z)]; u = min(max((x - ox) / V.PASO_RELIEVE, 0), n_r - 1.000001); v = min(max((z - oz) / V.PASO_RELIEVE, 0), n_r - 1.000001)
        i, j = int(u), int(v); fu, fv = u - i, v - j
        return A[j * n_r + i] * (1 - fu) * (1 - fv) + A[j * n_r + i + 1] * fu * (1 - fv) + A[(j + 1) * n_r + i] * (1 - fu) * fv + A[(j + 1) * n_r + i + 1] * fu * fv
    for o in objetos: o['base_m'] = round(min(altura_final(x, z) for x, z in o['huella']) + o.get('elevacion_m', 0.0), 2)
    # las puertas y el inicio: en la calle de carros más cercana, sobre su eje y con su altura
    calles = [(LineString(t['puntos']), t) for t in tramos if TIPOS[t['t'].k][0] == 'vial' and TIPOS[t['t'].k][1] != 'peatonal' and t['t'].capa == 0]
    arbol_calles = STRtree([l for l, _ in calles]); puertas = []
    for pu in PUERTAS:
        x, z = de_latlon(pu['lat'], pu['lon']); P = Point(x, z)
        cand = [calles[i] for i in arbol_calles.query(P, predicate='dwithin', distance=400)]
        if not cand: avisar('⚠ la puerta', pu['id'], 'no tiene una calle a menos de 400 m: se omite'); continue
        l, t = min(cand, key=lambda c: (c[0].distance(P), c[0].coords[0])); dd = l.project(P); q = l.interpolate(dd)
        ha, hb = nodos[t['desde']]['altura_m'], nodos[t['hasta']]['altura_m']
        puertas.append({'id': pu['id'], 'nombre': pu['nombre'], 'posicion': [round(q.x, 2), round(q.y, 2)], 'altura_m': round(ha + (hb - ha) * dd / l.length, 2),
                        'nota': pu['nota'], 'lat': pu['lat'], 'lon': pu['lon']})
    p0 = next(pu for pu in puertas if pu['id'] == INICIO)
    # el índice, como el del valle, con el agua en el relieve y la costa real
    orilla = tierra.union(firme).intersection(zona.forma)
    orilla = max(getattr(orilla, 'geoms', [orilla]), key=lambda g: g.area).simplify(2.0)
    nombre_tanda = ' + '.join(TANDAS[k]['nombre'] for k in range(1, a.tanda + 1))
    indice = {'version': 1, 'tamano_m': TAM, 'tipo': 'ciudad', 'zona': f'tanda_{a.tanda}', 'nombre': 'Manhattan · ' + nombre_tanda,
              'estado': 'F6.1 de Turno Cero: los datos del mundo; el juego los carga desde la F6.0',
              'descripcion': f'Manhattan craqueado de datos reales (F6 · Turno Cero, § 4.2), la tanda {a.tanda}. ' + fuente,
              'atribucion': fuente + '. Barrios: los puntos de barrio de Overture (divisiones).',
              'marco': {'origen': [LON0, LATS], 'escala_m_por_grado': [KXM, KYM], 'latitud_media': LATR, 'ejes': 'x al oriente y z al norte, en metros',
                        'sectores': f'de {TAM} m, con id V<columna>_<fila> = V<x // {TAM}>_<z // {TAM}>'},
              'agua_por_relieve': {'nivel_m': -0.05, 'regla': 'hay agua donde el relieve queda bajo −0,15 m, como en Guatapé: el río Hudson, el East River y la bahía'},
              'limites': [x0, z0, x1, z1], 'costa': [[round(x, 1), round(z, 1)] for x, z in list(orilla.exterior.coords)[:-1]],
              'inicio': {'posicion': p0['posicion'], 'rumbo_grados': 0, 'nota': p0['nombre'] + ': ' + p0['nota']},
              'puertas': puertas, 'estaciones': [], 'lineas': {}, 'escenas': [],
              'barrios': [{k: v for k, v in b.items() if k != 'forma'} for b in barrios], 'sectores': []}
    sal.mkdir(parents=True, exist_ok=True)
    for f in sal.glob('V*.json'): f.unlink()   # una tanda nueva reescribe todo (los ids son estables: lo que no cambió sale igual)
    (sal / 'indice.json').unlink(missing_ok=True)   # y si falla a mitad de camino, no queda un índice viejo con sectores nuevos
    pesos, comprimidos, recortes, ligeros = [], [], {}, {}
    for i, j in celdas:
        ox, oz = i * TAM, j * TAM; k = f'V{i}_{j}'; s = por[k]; celda = box(ox, oz, ox + TAM, oz + TAM)
        barrio = max(barrios, key=lambda b: (b['forma'].intersection(celda).area, b['id'])) if barrios else None
        barrio = barrio['nombre'] if barrio and barrio['forma'].intersects(celda) else 'Manhattan'
        for clave_l in ('tramos', 'objetos', 'hitos'): s[clave_l].sort(key=lambda e: (e['id'], json.dumps(e, sort_keys=True)))
        sector = {'id': k, 'version': 1, 'unidad': 'm', 'origen': [ox, oz], 'tamano_m': TAM, 'nombre': 'Manhattan', 'barrio': barrio, 'zona': 'zona_01',
                  'fuente': fuente, 'nodos': s['nodos'], 'tramos': s['tramos'], 'objetos': s['objetos'], 'hitos': s['hitos'], 'agua': [],
                  'relieve': {'nx': n_r, 'nz': n_r, 'alturas_m': rejillas[k][2],
                              'fuente': 'AWS Terrain Tiles (3DEP del USGS), igualado a la rasante bajo las vías de la capa 0; el agua, bajo −2,5 m'}}
        if len(json_canonico(sector)) > TOPE:   # el tope del paquete RCS1, como en el valle: se avisa (no debería pasar en Manhattan)
            recortes[k] = len(json_canonico(sector))
        texto = json.dumps(sector_formato.codificar(sector), ensure_ascii=False, separators=(',', ':')).encode('utf-8')
        (sal / f'{k}.json').write_bytes(texto); pesos.append(len(texto)); comprimidos.append(len(zlib.compress(texto, 9)))
        ligeros[k] = ligero(sector_formato.decodificar(json.loads(texto)))   # lo que lee el motor, de los mismos bytes
        indice['sectores'].append({'id': k, 'x': ox + TAM / 2, 'z': oz + TAM / 2, 'url': f'{k}.json'})
    # las dependencias con la regla del contrato del motor; la tubería falla si queda algún caso, antes de escribir el índice
    deps = dependencias_del_contrato(ligeros, TAM)
    for e in indice['sectores']: e['dependencias'] = deps[e['id']]
    casos = revisar_contrato(ligeros, deps, TAM)
    if casos: fallar_contrato(casos)
    (sal / 'indice.json').write_text(json.dumps(sector_formato.compactar_indice(indice), ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    casos, _ = revisar_carpeta(sal, sector_formato.decodificar)   # y otra vez, leyendo lo escrito
    if casos: (sal / 'indice.json').unlink(); fallar_contrato(casos)
    avisar(f'el contrato de las dependencias se cumple: {sum(map(len, deps.values()))} dependencias, {max(map(len, deps.values()))} como máximo por celda')
    r = red_gps.escribir(sal)
    extra = sum(len(f.read_bytes()) for f in (sal / 'indice.json', sal / red_gps.ARCHIVO))
    extra_z = sum(len(zlib.compress(f.read_bytes(), 9)) for f in (sal / 'indice.json', sal / red_gps.ARCHIVO))
    alt = defaultdict(int)
    for o in objetos: alt[o['altura_fuente']] += 1
    resumen = {'tanda': a.tanda, 'nombre': nombre_tanda, 'release': a.release, 'caja': list(zona.caja), 'sectores': len(pesos),
               'nodos': len(nodos), 'tramos_viales': sum(1 for t in tramos if TIPOS[t['t'].k][0] == 'vial'),
               'tramos_ciclovia': sum(1 for t in tramos if TIPOS[t['t'].k][0] == 'ciclovia'), 'tramos_de_una_via': unica, 'tramos_de_doble_via': dobles,
               'puentes': sum(1 for t in tramos if t['t'].capa != 0),
               'km_vial': round(sum(LineString(t['puntos']).length for t in tramos if TIPOS[t['t'].k][0] == 'vial') / 1000, 2),
               'km_ciclovia': round(sum(LineString(t['puntos']).length for t in tramos if TIPOS[t['t'].k][0] == 'ciclovia') / 1000, 2),
               'sueltos_fuera': sueltos, 'objetos': len(objetos), 'partes_de_edificio': sum(1 for o in objetos if 'parte_de' in o),
               'altura_de': dict(alt), 'hitos': sorted(h['id'] for h in hitos), 'parques': len(parques), 'barrios': len(barrios),
               'semaforos': sum(1 for s in por.values() for n in s['nodos'] if n['cruce'] == 'semaforo'),
               'picos_del_3dep_quitados': relieve.picos, 'altitud_m': [round(min(min(r[2]) for r in rejillas.values()), 1), round(max(max(r[2]) for r in rejillas.values()), 1)],
               'sobre_el_tope_rcs1': recortes,
               'dependencias': {'total': sum(map(len, deps.values())), 'maximo_por_celda': max(map(len, deps.values())),
                                'regla': 'los dueños de los extremos de todo tramo cuya caja con medio ancho toque la celda (el contrato del motor)'},
               'peso': {'sectores_kb': round(sum(pesos) / 1024, 1), 'sectores_comprimidos_kb': round(sum(comprimidos) / 1024, 1),
                        'indice_y_red_gps_kb': round(extra / 1024, 1), 'indice_y_red_gps_comprimidos_kb': round(extra_z / 1024, 1),
                        'total_mb': round((sum(pesos) + extra) / 1e6, 2), 'total_comprimido_mb': round((sum(comprimidos) + extra_z) / 1e6, 2),
                        'sector_max_kb': round(max(pesos) / 1024, 1), 'nota': 'comprimido: deflate nivel 9 por archivo, como en el APK'}}
    (sal / 'resumen.json').write_text(json.dumps(resumen, ensure_ascii=False, indent=1), encoding='utf-8')
    print('MANHATTAN', json.dumps(resumen, ensure_ascii=False))
    avisar(f'la red del GPS: {len(r["vias"])} vías y {len(r["hitos"])} hitos en {red_gps.ARCHIVO}')


if __name__ == '__main__':
    main()
