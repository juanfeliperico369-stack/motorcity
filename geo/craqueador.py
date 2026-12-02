"""MOTOR CITY 6 · EL CRAQUEADOR · cualquier lugar del planeta → su maqueta, en minutos, en todas las formas.

La idea de siempre del motor (el autor: «un motor que craquee rápidamente una ciudad en píxeles, 2D y vectorial, y 3D, entre otras
formas de diseño por computador y animación»), con el flujo que hace archiMap (MassLabs) para los arquitectos: buscar el lugar,
marcar el área (un círculo o un rectángulo), cargar los datos abiertos y exportar. Aquí van además las reglas del craqueo de Motor City:
  - la soberanía vial: ningún edificio sobre la calzada (se recorta lo que la pisa);
  - las vías a ras del suelo: el relieve se iguala a la rasante bajo cada vía, y los puentes van por encima;
  - la base de cada edificio, en el punto más bajo del suelo bajo su huella;
  - los anchos de las vías por su clase, y las alturas de los edificios medidas (o por pisos o por su clase).
Fuentes abiertas de todo el planeta:
  - Overture Maps: vías, rieles, agua, usos y cobertura del suelo, árboles sueltos, edificios con pisos y lugares;
  - el relieve: Terrain Tiles de AWS Open Data (terrarium: SRTM/NASA y otros).
Salidas en datos fuera de git (`salida/craqueos/<id>/`):
  - píxel: `mapa.png` (a color, con el relieve sombreado), `figura-fondo.png` (los edificios en negro, la lámina de los
    arquitectos) y `pixel.png` (píxel art);
  - 2D vectorial: `plano.svg` (por capas) y `plano.dxf` (DXF R12 para CAD; los edificios con su altura como espesor);
  - 3D: `modelo.glb` (glTF 2.0: Blender, three.js y visores), `modelo.obj` + `.mtl`, `modelo.stl` (para imprimir, en mm y a
    escala) y `modelo-3d.dxf` (3DFACE para Rhino, SketchUp y AutoCAD);
  - el visor (`visor.html`, con three.js) y, con herramientas/craqueador-video.mjs, el video de la órbita.
Uso:
  python3 geo/craqueador.py --id plaza-botero --centro=6.2518,-75.5682 --radio 500   (con «=»: una latitud del sur empieza con «-»)
  python3 geo/craqueador.py --id monas --buscar "Monas, Jakarta" --radio 1100
  python3 geo/craqueador.py --id candelaria --bbox=-74.080,4.594,-74.068,4.604 --relieve escalonado --curvas 2
Opciones: --forma circulo|rectangulo · --relieve suave|escalonado|plano · --curvas (m) · --paso (m de la rejilla del relieve) ·
          --estilo maqueta|color · --salidas png,svg,lamina,dxf,glb,obj,stl,dxf3d · --release (de Overture; por defecto, la última)
Necesita: duckdb, shapely 2, numpy, pillow y pyarrow (los mismos del Motor del Valle). Sin credenciales: los dos depósitos son públicos.
Atribución: © colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation; relieve: Terrain Tiles (AWS; SRTM/NASA y otros).
"""
import argparse, json, math, os, re, struct, sys, time, urllib.parse, urllib.request, zlib
from collections import defaultdict

import numpy as np
import shapely
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.strtree import STRtree
from shapely.prepared import prep
from shapely.geometry.polygon import orient
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = os.path.normpath(os.path.join(AQUI, '..'))
ATRIBUCION = ('© colaboradores de OpenStreetMap (ODbL), vía Overture Maps Foundation (con huellas de Microsoft y Google); '
              'relieve: Terrain Tiles de AWS Open Data (SRTM/NASA y otros)')
T0 = time.time()
def dice(*a): print(f'[{time.time() - T0:6.1f} s]', *a); sys.stdout.flush()

# ---------------------------------------------------------------- 0. el área ----------------------------------------------------------------
ap = argparse.ArgumentParser(description='El Craqueador de Motor City: cualquier lugar → su maqueta en PNG, SVG, DXF, GLB, OBJ y STL')
ap.add_argument('--id', required=True)
ap.add_argument('--nombre', default=None)
ap.add_argument('--centro', help='lat,lon del centro')
ap.add_argument('--buscar', help='el nombre del lugar (se busca en Nominatim de OpenStreetMap)')
ap.add_argument('--radio', type=float, default=500.0, help='m (círculo) o medio lado (rectángulo centrado)')
ap.add_argument('--bbox', help='lon0,latS,lon1,latN (rectángulo)')
ap.add_argument('--forma', choices=['circulo', 'rectangulo'], default=None)
ap.add_argument('--relieve', choices=['suave', 'escalonado', 'plano'], default='suave')
ap.add_argument('--curvas', type=float, default=2.0, help='intervalo de las curvas de nivel (m)')
ap.add_argument('--paso', type=float, default=0.0, help='m entre puntos del relieve (0: automático)')
ap.add_argument('--estilo', choices=['maqueta', 'color'], default='maqueta')
ap.add_argument('--salidas', default='png,svg,lamina,dxf,glb,obj,stl,dxf3d')
ap.add_argument('--release', default='')
ap.add_argument('--arboles', type=int, default=9000, help='tope de árboles en 3D')
ap.add_argument('--salida', default=os.path.join(RAIZ, 'salida', 'craqueos'))
A = ap.parse_args()
SALIDAS = set(A.salidas.split(','))
if not re.fullmatch(r'[a-z0-9][a-z0-9_-]{0,60}', A.id): sys.exit('✗ --id: minúsculas, números, - y _')

if A.buscar and not A.centro:
    url = 'https://nominatim.openstreetmap.org/search?' + urllib.parse.urlencode({'q': A.buscar, 'format': 'json', 'limit': 1})
    req = urllib.request.Request(url, headers={'User-Agent': 'MotorCity-Craqueador/1.0 (motor de juegos; datos abiertos)'})
    r = json.loads(urllib.request.urlopen(req, timeout=30).read().decode('utf-8'))
    if not r: sys.exit(f'✗ no encontré «{A.buscar}»')
    A.centro = f"{r[0]['lat']},{r[0]['lon']}"; A.nombre = A.nombre or r[0].get('display_name', A.buscar).split(',')[0]
    dice('encontrado:', r[0].get('display_name', '')[:90], A.centro)
if A.bbox:
    LON0, LATS, LON1, LATN = [float(v) for v in A.bbox.split(',')]; LAT_C, LON_C = (LATS + LATN) / 2, (LON0 + LON1) / 2
    FORMA = A.forma or 'rectangulo'
elif A.centro:
    LAT_C, LON_C = [float(v) for v in A.centro.split(',')]; FORMA = A.forma or 'circulo'
else: sys.exit('✗ falta el área: --centro con --radio, --bbox o --buscar')
MX = 111320.0 * math.cos(math.radians(LAT_C)); MY = 110574.0                  # metros por grado
if A.bbox: HX, HN = (LON1 - LON0) * MX / 2, (LATN - LATS) * MY / 2
else: HX = HN = A.radio
if FORMA == 'circulo': R = min(HX, HN); HX = HN = R
AREA = orient(Point(0, 0).buffer(HX, quad_segs=64) if FORMA == 'circulo' else box(-HX, -HN, HX, HN), 1.0)   # el anillo, antihorario
LON0, LON1 = LON_C - (HX + 60) / MX, LON_C + (HX + 60) / MX; LATS, LATN = LAT_C - (HN + 60) / MY, LAT_C + (HN + 60) / MY
NOMBRE = A.nombre or A.id
OUT = os.path.join(A.salida, A.id); CACHE = os.path.join(AQUI, 'cache', 'craqueos', A.id); DEM = os.path.join(AQUI, 'cache', 'craqueos', '_relieve')
for d in (OUT, CACHE, DEM): os.makedirs(d, exist_ok=True)
a_m = lambda xy: np.column_stack([(xy[:, 0] - LON_C) * MX, (xy[:, 1] - LAT_C) * MY])   # lon/lat → m (x al oriente, n al norte)
def metros(g): return shapely.transform(g, a_m)
dice(f'«{NOMBRE}»: {FORMA} de {2 * HX:.0f} × {2 * HN:.0f} m alrededor de {LAT_C:.5f}, {LON_C:.5f}')

# ---------------------------------------------------------------- 1. Overture ----------------------------------------------------------------
import duckdb
def ultima_release():
    try:
        x = urllib.request.urlopen('https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com/?list-type=2&prefix=release/&delimiter=/', timeout=30).read().decode()
        rs = sorted(re.findall(r'<Prefix>release/([0-9][^/<]*)/</Prefix>', x))
        return rs[-1] if rs else '2026-10-21.0'
    except Exception: return '2026-10-21.0'
REL = A.release or ultima_release()
c = duckdb.connect()
c.execute("INSTALL httpfs; LOAD httpfs; INSTALL spatial; LOAD spatial; SET s3_region='us-west-2'; SET http_timeout=120000;")
try: c.execute("CREATE SECRET anon (TYPE s3, KEY_ID '', SECRET '', REGION 'us-west-2')")
except Exception: pass
DENTRO = f"bbox.xmax > {LON0} AND bbox.xmin < {LON1} AND bbox.ymax > {LATS} AND bbox.ymin < {LATN}"
def tema(t, ty): return f"read_parquet('s3://overturemaps-us-west-2/release/{REL}/theme={t}/type={ty}/*', hive_partitioning=1)"
def q(nombre, sql):
    f = os.path.join(CACHE, nombre + '.parquet')
    if not os.path.exists(f):
        t = time.time(); c.execute(f"COPY ({sql}) TO '{f}' (FORMAT PARQUET)"); dice(f'  Overture {REL} · {nombre}: {time.time() - t:.0f} s')
    return c.execute(f"SELECT * FROM '{f}'").fetchall()
dice('bajando los datos de Overture (la primera vez; después salen de la caché)…')
EDIF = q('edificios', f"SELECT subtype, class, height, num_floors, names.primary n, sources[1].dataset src, ST_AsWKB(geometry) g FROM {tema('buildings', 'building')} WHERE {DENTRO}")
SEG = q('segmentos', f"SELECT subtype, class, subclass, names.primary n, to_json(road_flags) fl, ST_AsWKB(geometry) g FROM {tema('transportation', 'segment')} WHERE {DENTRO} AND subtype IN ('road', 'rail')")
AGUA = q('agua', f"SELECT subtype, class, names.primary n, ST_AsWKB(geometry) g FROM {tema('base', 'water')} WHERE {DENTRO}")
USO = q('uso', f"SELECT subtype, class, names.primary n, ST_AsWKB(geometry) g FROM {tema('base', 'land_use')} WHERE {DENTRO}")
TIERRA = q('tierra', f"SELECT subtype, class, names.primary n, ST_AsWKB(geometry) g FROM {tema('base', 'land')} WHERE {DENTRO}")
# la cobertura del suelo (de imágenes de satélite) viene generalizada para cada zoom: un «bosque» del zoom 0 a 7 cubre media Suramérica.
# Solo la del detalle (hasta el zoom 13 o más)
COBERTURA = q('cobertura13', f"SELECT subtype, ST_AsWKB(geometry) g FROM {tema('base', 'land_cover')} WHERE {DENTRO} AND cartography.max_zoom >= 13")
LUGARES = q('lugares', f"SELECT names.primary n, basic_category cat, confidence, ST_X(geometry) lon, ST_Y(geometry) lat FROM {tema('places', 'place')} WHERE {DENTRO} AND names.primary IS NOT NULL AND confidence > 0.6 ORDER BY confidence DESC LIMIT 300")
dice(f'  {len(EDIF)} edificios · {len(SEG)} vías y rieles · {len(AGUA)} agua · {len(USO)} usos · {len(TIERRA)} suelo · {len(COBERTURA)} cobertura · {len(LUGARES)} lugares')

# ---------------------------------------------------------------- 2. el relieve ----------------------------------------------------------------
Z = 15 if max(HX, HN) <= 1600 else 14 if max(HX, HN) <= 6000 else 13
PASO = A.paso or max(2.0, round(max(HX, HN) / 220 * 2) / 2)
tx = lambda lon: (lon + 180) / 360 * 2 ** Z
ty = lambda lat: (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / math.pi) / 2 * 2 ** Z
X0t, X1t = int(tx(LON0)), int(tx(LON1)); Y0t, Y1t = int(ty(LATN)), int(ty(LATS))
mos = np.zeros(((Y1t - Y0t + 1) * 256, (X1t - X0t + 1) * 256))
for yy in range(Y0t, Y1t + 1):
    for xx in range(X0t, X1t + 1):
        f = os.path.join(DEM, f'{Z}_{xx}_{yy}.png')
        if not os.path.exists(f):
            for intento in range(4):
                try: urllib.request.urlretrieve(f'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{Z}/{xx}/{yy}.png', f); break
                except Exception: time.sleep(2 ** intento)
        a = np.asarray(Image.open(f).convert('RGB'), dtype=np.float64)
        mos[(yy - Y0t) * 256:(yy - Y0t + 1) * 256, (xx - X0t) * 256:(xx - X0t + 1) * 256] = a[:, :, 0] * 256 + a[:, :, 1] + a[:, :, 2] / 256 - 32768
def srtm(x, n):
    """la altura del relieve (m) en metros locales, bilineal sobre el mosaico"""
    lon = LON_C + np.asarray(x, np.float64) / MX; lat = LAT_C + np.asarray(n, np.float64) / MY
    px = (lon + 180) / 360 * 2 ** Z * 256 - X0t * 256; py = ty(lat) * 256 - Y0t * 256
    i = np.clip(np.floor(px).astype(int), 0, mos.shape[1] - 2); j = np.clip(np.floor(py).astype(int), 0, mos.shape[0] - 2); fx, fy = px - i, py - j
    return mos[j, i] * (1 - fx) * (1 - fy) + mos[j, i + 1] * fx * (1 - fy) + mos[j + 1, i] * (1 - fx) * fy + mos[j + 1, i + 1] * fx * fy
NX, NN = int(round(2 * HX / PASO)) + 1, int(round(2 * HN / PASO)) + 1
GX = np.linspace(-HX, HX, NX); GN = np.linspace(-HN, HN, NN); PX, PN = GX[1] - GX[0], GN[1] - GN[0]   # de borde a borde, exacta
XX, NNg = np.meshgrid(GX, GN)                                      # fila j = n (de sur a norte), columna i = x
ALT = srtm(XX, NNg)
pad = np.pad(ALT, 2, mode='edge'); med = np.median(np.stack([pad[2 + a:2 + a + NN, 2 + b:2 + b + NX] for a in (-2, -1, 0, 1, 2) for b in (-2, -1, 0, 1, 2)]), axis=0)
ALT = np.where(np.abs(ALT - med) > 25, med, ALT)                    # los picos del modelo (radar)
def gauss(M, sigma):
    """desenfoque gaussiano separable (sigma en puntos de la rejilla), con los bordes repetidos"""
    r = max(1, int(3 * sigma)); k = np.exp(-0.5 * (np.arange(-r, r + 1) / sigma) ** 2); k /= k.sum()
    M = np.apply_along_axis(lambda f: np.convolve(np.pad(f, r, mode='edge'), k, mode='valid'), 1, M)
    return np.apply_along_axis(lambda f: np.convolve(np.pad(f, r, mode='edge'), k, mode='valid'), 0, M)
# el SRTM mide 30 m y es un modelo de superficie (mide también edificios y árboles): un desenfoque de ~15 m quita ese ruido y deja la
# topografía (en una ciudad plana, sin el desenfoque salían lomas de 20 m donde no las hay)
ALT = gauss(ALT, max(1.0, 15.0 / PASO))
COTA0 = float(np.percentile(ALT, 2))                                 # la cota de referencia (el cero del modelo)
dice(f'relieve terrarium z{Z}: {NX} × {NN} puntos cada {PASO:g} m, de {ALT.min():.0f} a {ALT.max():.0f} m')
def en_rejilla(x, n):
    """(i, j) fraccionarios de la rejilla del relieve"""
    return (np.asarray(x) + HX) / PX, (np.asarray(n) + HN) / PN
def altura(x, n, H=None):
    H = ALT if H is None else H; i, j = en_rejilla(x, n)
    i0 = np.clip(np.floor(i).astype(int), 0, NX - 2); j0 = np.clip(np.floor(j).astype(int), 0, NN - 2); fi, fj = np.clip(i - i0, 0, 1), np.clip(j - j0, 0, 1)
    return H[j0, i0] * (1 - fi) * (1 - fj) + H[j0, i0 + 1] * fi * (1 - fj) + H[j0 + 1, i0] * (1 - fi) * fj + H[j0 + 1, i0 + 1] * fi * fj

# ---------------------------------------------------------------- 3. las capas, en metros y recortadas al área ----------------------------------------------------------------
def partes(g, tipo):
    if g is None or g.is_empty: return []
    gs = list(getattr(g, 'geoms', [g]))
    return [p for p in gs if p.geom_type == tipo and not p.is_empty]
def recorte(wkb, tipo):
    try: g = shapely.make_valid(metros(shapely.from_wkb(wkb)))
    except Exception: return []
    if not g.intersects(AREA): return []
    out = []
    for h in partes(g.intersection(AREA), tipo) + [q2 for col in partes(g.intersection(AREA), 'GeometryCollection') for q2 in partes(col, tipo)]:
        out += partes(h, tipo) if h.geom_type.startswith('Multi') else [h]
    return out
# las vías: ancho por clase (los de Motor City: geo/territorio.py), si es de carros y su nivel (puente o túnel)
ANCHO = {'motorway': 22, 'trunk': 18, 'primary': 14, 'secondary': 11, 'tertiary': 8, 'residential': 7, 'unclassified': 6, 'living_street': 6,
         'service': 5, 'pedestrian': 5, 'footway': 2.5, 'steps': 2.5, 'path': 2, 'track': 3.5, 'cycleway': 2.6, 'bridleway': 2, 'unknown': 5}
CARROS = {'motorway', 'trunk', 'primary', 'secondary', 'tertiary', 'residential', 'unclassified', 'living_street', 'service', 'unknown'}
ORDEN = ['path', 'track', 'bridleway', 'footway', 'steps', 'cycleway', 'pedestrian', 'service', 'living_street', 'unclassified', 'residential', 'unknown',
         'tertiary', 'secondary', 'primary', 'trunk', 'motorway']
def nivel(fl):
    try: F = json.loads(fl) if fl else None
    except Exception: F = None
    vals = set()
    for f in F or []:
        v = f.get('values') if isinstance(f, dict) else f
        vals |= set(v if isinstance(v, list) else [v])
    return 1 if 'is_bridge' in vals else -1 if ('is_tunnel' in vals or 'is_covered' in vals or 'is_indoor' in vals) else 0
VIAS, RIELES = [], []
for st, cl, sub, n, fl, g in SEG:
    cl = cl or 'unknown'
    if st == 'road' and sub in ('sidewalk', 'crosswalk'): continue    # las aceras y las cebras van dentro de su calle
    for l in recorte(g, 'LineString'):
        if l.length < 1: continue
        if st == 'rail': RIELES.append({'g': l, 'clase': cl, 'nivel': nivel(fl), 'ancho': 6.0 if cl in ('standard_gauge', 'subway', 'light_rail') else 4.0, 'nombre': n or ''})
        else: VIAS.append({'g': l, 'clase': cl, 'nivel': nivel(fl), 'ancho': ANCHO.get(cl, 5), 'carros': cl in CARROS, 'nombre': n or ''})
VIAS.sort(key=lambda v: (ORDEN.index(v['clase']) if v['clase'] in ORDEN else 0))
VERDE_USO = {'park', 'grass', 'recreation_ground', 'pitch', 'garden', 'golf_course', 'cemetery', 'village_green', 'meadow', 'playground', 'zoo', 'nature_reserve', 'dog_park'}
BOSQUE = {'forest', 'wood', 'tree', 'shrub', 'scrub', 'shrubland', 'wetland'}
ARENA = {'beach', 'sand', 'bare_rock', 'rock', 'scree', 'desert', 'barren'}
AGUA_P, AGUA_L, VERDE, BOSQUES, ARENAS, PUNTOS_ARBOL, CULTIVO = [], [], [], [], [], [], []
for st, cl, n, g in AGUA:
    AGUA_P += [{'g': p, 'nombre': n or '', 'clase': cl or ''} for p in recorte(g, 'Polygon')]
    for l in recorte(g, 'LineString'): AGUA_L.append({'g': l, 'clase': cl or '', 'ancho': 3.0 if cl in ('stream', 'ditch', 'drain') else 10.0 if cl in ('canal',) else 14.0 if cl == 'river' else 3.0})
for st, cl, n, g in USO:
    if cl in VERDE_USO or st in ('park', 'recreation'): VERDE += [{'g': p, 'nombre': n or '', 'clase': cl or st} for p in recorte(g, 'Polygon')]
    elif cl in BOSQUE: BOSQUES += recorte(g, 'Polygon')
    elif cl in ('farmland', 'orchard', 'vineyard', 'plant_nursery', 'greenhouse_horticulture') or st == 'agriculture': CULTIVO += recorte(g, 'Polygon')
for st, cl, n, g in TIERRA:
    if cl == 'tree':
        for p in recorte(g, 'Point'): PUNTOS_ARBOL.append((p.x, p.y))
    elif cl in BOSQUE: BOSQUES += recorte(g, 'Polygon')
    elif cl in ARENA: ARENAS += recorte(g, 'Polygon')
    elif cl in ('grass', 'meadow', 'heath'): VERDE += [{'g': p, 'nombre': n or '', 'clase': cl} for p in recorte(g, 'Polygon')]
for st, g in COBERTURA:
    if st in ('forest', 'shrub', 'mangrove', 'wetland'): BOSQUES += recorte(g, 'Polygon')
    elif st in ('grass',): VERDE += [{'g': p, 'nombre': '', 'clase': 'cobertura'} for p in recorte(g, 'Polygon')]
    elif st in ('crop',): CULTIVO += recorte(g, 'Polygon')
    elif st in ('barren',): ARENAS += recorte(g, 'Polygon')
dice(f'en el área: {len(VIAS)} vías, {len(RIELES)} rieles, {len(AGUA_P)} + {len(AGUA_L)} de agua, {len(VERDE)} verdes, {len(BOSQUES)} bosques, {len(PUNTOS_ARBOL)} árboles sueltos')

# ---------------------------------------------------------------- 4. las vías a ras del suelo (la rasante) ----------------------------------------------------------------
# cada vía a nivel se muestrea cada 2 m sobre el relieve y se suaviza a lo largo (el radar del modelo de elevación mete ruido); los
# puentes van en línea recta entre sus extremos; luego el relieve se iguala a la rasante bajo el ancho de cada vía (y se funde 6 m)
def rasante(v):
    l = v['g']; n = max(2, int(l.length // 2) + 1); d = np.linspace(0, l.length, n)
    pts = np.array([l.interpolate(t).coords[0] for t in d]); h = altura(pts[:, 0], pts[:, 1])
    if v['nivel'] == 1: h = np.linspace(h[0], h[-1], n) + 0.0
    elif n > 5: k = min(9, n // 2 * 2 - 1); h = np.convolve(np.pad(h, k // 2, mode='edge'), np.ones(k) / k, mode='valid')
    v['pts'], v['h'] = pts, h
for v in VIAS + RIELES: rasante(v)
W, H = NX, NN
idx = Image.new('I', (W, H), 0); dI = ImageDraw.Draw(idx); SH = [0.0]; SR = [0.0]
for v in VIAS + RIELES:
    if v['nivel'] != 0: continue
    p, h, r = v['pts'], v['h'], v['ancho'] / 2 + 1.0
    for k in range(len(p) - 1):
        SH.append((h[k] + h[k + 1]) / 2); SR.append(r)
        a, b = en_rejilla(p[k:k + 2, 0], p[k:k + 2, 1]); dI.line([(a[0], H - 1 - b[0]), (a[1], H - 1 - b[1])], fill=len(SH) - 1, width=max(1, int(round(2 * r / PASO))))
I = np.flipud(np.asarray(idx, dtype=np.int64)); SH = np.array(SH)
bajo = I > 0
masc = Image.fromarray((np.flipud(bajo) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * max(1, int(round(6 / PASO))) + 1))
cerca = np.flipud(np.asarray(masc) > 0) & ~bajo
ALT_V = ALT.copy(); ALT_V[bajo] = SH[I[bajo]]
if cerca.any():   # el borde: se funde con lo de alrededor (el promedio de las vías vecinas)
    suma = np.zeros_like(ALT); cuenta = np.zeros_like(ALT); rr = max(1, int(round(6 / PASO)))
    for dj in range(-rr, rr + 1):
        for di in range(-rr, rr + 1):
            sj = np.roll(np.roll(np.where(bajo, ALT_V, 0), dj, 0), di, 1); sc = np.roll(np.roll(bajo.astype(float), dj, 0), di, 1); suma += sj; cuenta += sc
    m = cerca & (cuenta > 0); ALT_V[m] = 0.5 * ALT[m] + 0.5 * (suma[m] / cuenta[m])
ALT = ALT_V
if A.relieve == 'plano': ALT = np.full_like(ALT, COTA0)
elif A.relieve == 'escalonado': ALT = np.floor((ALT - COTA0) / A.curvas) * A.curvas + COTA0
for v in VIAS + RIELES:   # la rasante final sobre el relieve ya igualado (o plano, o escalonado)
    if v['nivel'] == 0 or A.relieve == 'plano': v['h'] = altura(v['pts'][:, 0], v['pts'][:, 1])

# ---------------------------------------------------------------- 5. los edificios (la soberanía vial y su base en el suelo) ----------------------------------------------------------------
POR_CLASE = {'house': 6.5, 'detached': 6.5, 'semidetached_house': 6.5, 'terrace': 7, 'bungalow': 4, 'hut': 3, 'cabin': 3.5, 'shed': 3, 'garage': 3, 'garages': 3,
             'carport': 3, 'roof': 4, 'greenhouse': 4, 'kiosk': 3.5, 'apartments': 15, 'residential': 9, 'hotel': 24, 'office': 18, 'commercial': 10, 'retail': 8,
             'supermarket': 7, 'industrial': 9, 'warehouse': 9, 'factory': 10, 'hangar': 14, 'church': 16, 'cathedral': 30, 'chapel': 8, 'mosque': 14, 'temple': 12,
             'school': 9, 'university': 14, 'college': 12, 'hospital': 20, 'civic': 12, 'government': 15, 'public': 10, 'stadium': 25, 'sports_hall': 12,
             'train_station': 12, 'transportation': 10, 'parking': 9, 'tower': 30}
calzadas = [LineString(v['pts']).buffer(v['ancho'] / 2, cap_style='flat', quad_segs=max(4, int(v['ancho']))) for v in VIAS if v['carros'] and v['nivel'] == 0]
arbol_c = STRtree(calzadas) if calzadas else None
EDIFICIOS = []; recortados = quitados = 0
for st, cl, hh, pisos, n, src, g in EDIF:
    for p in recorte(g, 'Polygon'):
        if p.area < 8: continue
        if arbol_c is not None:
            toca = [calzadas[i] for i in arbol_c.query(p, predicate='intersects')]
            if toca:
                resto = p.difference(shapely.unary_union(toca))
                resto = max(partes(resto, 'Polygon'), key=lambda h: h.area) if partes(resto, 'Polygon') else None
                if resto is None or resto.area < 12 or resto.area < 0.25 * p.area: quitados += 1; continue
                p = resto; recortados += 1
        p = p.simplify(0.15)
        if not p.is_valid or p.area < 8 or p.geom_type != 'Polygon': continue
        if hh is not None and hh > 1.5: alto, fuente = float(hh), 'medida'
        elif pisos: alto, fuente = float(pisos) * 3.2 + 1.0, 'pisos'
        else:
            a = p.area; alto = POR_CLASE.get(cl or '', 6 if a < 80 else 9 if a < 300 else 12 if a < 1200 else 15); fuente = 'clase'
        xs, ns = np.array(p.exterior.coords).T
        base = float(np.min(altura(xs, ns)))
        EDIFICIOS.append({'g': p, 'alto': min(alto, 600.0), 'base': base, 'clase': cl or st or '', 'fuente': fuente, 'nombre': n or '', 'src': src or ''})
dice(f'{len(EDIFICIOS)} edificios ({recortados} recortados y {quitados} quitados de la calzada); el más alto, {max((e["alto"] for e in EDIFICIOS), default=0):.0f} m')

# los árboles: los sueltos de OpenStreetMap y, en los bosques y los parques, sembrados con una semilla fija por la posición
def azar(x, n, k=0): return (zlib.crc32(f'{x:.1f},{n:.1f},{k}'.encode()) & 0xffffffff) / 4294967296
ocupado = shapely.unary_union([e['g'] for e in EDIFICIOS] + [LineString(v['pts']).buffer(v['ancho'] / 2 + 1) for v in VIAS + RIELES if v['nivel'] >= 0] + [w['g'] for w in AGUA_P]) if EDIFICIOS or VIAS else Polygon()
ocupado_p = prep(ocupado) if not ocupado.is_empty else None
ARBOLES = [(x, n) for x, n in PUNTOS_ARBOL if not (ocupado_p and ocupado_p.contains(Point(x, n)))]
for zonas, dens in ((BOSQUES, 90.0), ([v['g'] for v in VERDE], 260.0)):
    for z in zonas:
        cuantos = int(z.area / dens); x0, n0, x1, n1 = z.bounds; zp = prep(z); k = 0
        for k in range(cuantos * 3):
            if cuantos <= 0: break
            x = x0 + azar(x0, n0, 2 * k) * (x1 - x0); n = n0 + azar(x0, n0, 2 * k + 1) * (n1 - n0)
            if zp.contains(Point(x, n)) and not (ocupado_p and ocupado_p.contains(Point(x, n))): ARBOLES.append((x, n)); cuantos -= 1
if len(ARBOLES) > A.arboles: ARBOLES = [ARBOLES[int(i)] for i in np.linspace(0, len(ARBOLES) - 1, A.arboles)]
dice(f'{len(ARBOLES)} árboles')

# ---------------------------------------------------------------- 6. la paleta ----------------------------------------------------------------
if A.estilo == 'maqueta':   # la maqueta de estudio (como las de archiMap y las de las facultades): blanco, grises y verdes
    COL = {'suelo': (196, 198, 196), 'verde': (128, 158, 104), 'bosque': (96, 132, 84), 'cultivo': (176, 182, 140), 'arena': (214, 204, 176), 'agua': (150, 176, 196),
           'via': (74, 76, 80), 'via_menor': (112, 114, 118), 'peatonal': (178, 178, 172), 'riel': (92, 84, 80), 'edificio': (240, 240, 236), 'techo': (250, 250, 246),
           'arista': (60, 62, 66), 'arbol': (86, 128, 76), 'tronco': (110, 90, 70), 'base': (150, 152, 150), 'marca': (236, 236, 232)}
else:   # a color (la paleta de Motor City)
    COL = {'suelo': (206, 196, 168), 'verde': (120, 172, 92), 'bosque': (72, 128, 70), 'cultivo': (196, 186, 120), 'arena': (230, 214, 168), 'agua': (74, 150, 206),
           'via': (79, 85, 92), 'via_menor': (122, 120, 116), 'peatonal': (214, 200, 176), 'riel': (100, 80, 70), 'edificio': (214, 120, 90), 'techo': (160, 152, 140),
           'arista': (70, 52, 44), 'arbol': (66, 130, 64), 'tronco': (110, 84, 60), 'base': (140, 120, 96), 'marca': (244, 240, 230)}
def color_via(v):
    if v['clase'] in ('footway', 'path', 'steps', 'pedestrian', 'bridleway', 'track'): return COL['peatonal']
    if v['clase'] in ('service', 'living_street', 'unclassified', 'cycleway'): return COL['via_menor']
    return COL['via']

# el color del suelo en cada punto de la rejilla (verde, bosque, cultivo, arena, agua); el agua se hunde 0,6 m
def raster(polys, valor, img, dr):
    for p in polys:
        for q2 in partes(p, 'Polygon'):
            a, b = en_rejilla(*np.array(q2.exterior.coords).T); dr.polygon(list(zip(a, H - 1 - b)), fill=valor)
            for h in q2.interiors: a, b = en_rejilla(*np.array(h.coords).T); dr.polygon(list(zip(a, H - 1 - b)), fill=0)
cls = Image.new('L', (W, H), 0); dc = ImageDraw.Draw(cls)
raster(CULTIVO, 4, cls, dc); raster([v['g'] for v in VERDE], 1, cls, dc); raster(BOSQUES, 2, cls, dc); raster(ARENAS, 3, cls, dc); raster([w['g'] for w in AGUA_P], 5, cls, dc)
for w in AGUA_L:
    a, b = en_rejilla(*np.array(w['g'].coords).T); dc.line(list(zip(a, H - 1 - b)), fill=5, width=max(1, int(round(w['ancho'] / PASO))))
CLS = np.flipud(np.asarray(cls)).copy(); CLS[bajo] = 9   # 9: bajo una vía
ALT = np.where(CLS == 5, ALT - 0.6, ALT)
COL_SUELO = np.zeros((H, W, 3), np.float32)
for k, nombre in ((0, 'suelo'), (1, 'verde'), (2, 'bosque'), (3, 'arena'), (4, 'cultivo'), (5, 'agua'), (9, 'suelo')): COL_SUELO[CLS == k] = COL[nombre]

# ---------------------------------------------------------------- 7. las mallas 3D (y = arriba; z = −norte, como glTF) ----------------------------------------------------------------
class Malla:
    def __init__(s, nombre, color): s.nombre, s.color, s.v, s.c, s.f = nombre, color, [], [], []
    def tri(s, a, b, c2, col=None):
        k = len(s.v); s.v += [a, b, c2]; s.c += [col or s.color] * 3; s.f.append((k, k + 1, k + 2))
    def quad(s, a, b, c2, d, col=None): s.tri(a, b, c2, col); s.tri(a, c2, d, col)
    def arrays(s):
        V = np.array(s.v, np.float32).reshape(-1, 3); C = np.array(s.c, np.float32).reshape(-1, 3) / 255.0; F = np.array(s.f, np.uint32).reshape(-1, 3)
        return V, C, F
def P3(x, n, h): return (float(x), float(h - COTA0), float(-n))   # metros locales → (x, altura sobre la cota de referencia, −norte)
MALLAS = {}
# el relieve (con su falda hasta la base, para que la maqueta sea un bloque)
if FORMA == 'circulo':   # los puntos de afuera se llevan al borde del círculo: el relieve termina justo donde empieza la falda
    rr = np.hypot(XX, NNg); dentro = rr <= HX; k = np.where(rr > HX, HX / np.maximum(rr, 1e-9), 1.0); XC, NC = XX * k, NNg * k; HC = np.where(dentro, ALT, altura(XC, NC))
    celda = (dentro[:-1, :-1] | dentro[:-1, 1:] | dentro[1:, :-1] | dentro[1:, 1:])
else: XC, NC, HC = XX, NNg, ALT; celda = np.ones((H - 1, W - 1), bool)
VT = np.stack([XC, HC - COTA0, -NC], -1).astype(np.float32).reshape(-1, 3); CT = (COL_SUELO / 255.0).reshape(-1, 3)
jj, ii = np.nonzero(celda); a = (jj * W + ii).astype(np.uint32)
FT = np.concatenate([np.stack([a, a + 1, a + W], 1), np.stack([a + 1, a + W + 1, a + W], 1)]).astype(np.uint32)   # antihorario visto desde arriba
BASE = float(ALT.min() - COTA0 - max(3.0, (ALT.max() - ALT.min()) * 0.08))
falda = Malla('falda', COL['base']); borde = list(AREA.exterior.coords)
for (x1, n1), (x2, n2) in zip(borde, borde[1:]):
    h1, h2 = float(altura(x1, n1)) - COTA0, float(altura(x2, n2)) - COTA0
    falda.quad((x1, BASE, -n1), (x2, BASE, -n2), (x2, h2, -n2), (x1, h1, -n1))
# los edificios: muros, techo y aristas (la línea de la maqueta)
edi = Malla('edificios', COL['edificio']); ARISTAS = []
def techo(p):
    try: tris = partes(shapely.constrained_delaunay_triangles(p), 'Polygon')
    except Exception: tris = []
    return tris
for e in EDIFICIOS:
    p, b, t = e['g'], e['base'] - COTA0, e['base'] - COTA0 + e['alto']
    anillos = [list(p.exterior.coords)] + [list(h.coords) for h in p.interiors]
    for k, anillo in enumerate(anillos):
        ccw = shapely.LinearRing(anillo).is_ccw
        for (x1, n1), (x2, n2) in zip(anillo, anillo[1:]):
            if (ccw if k == 0 else not ccw): edi.quad((x1, b, -n1), (x2, b, -n2), (x2, t, -n2), (x1, t, -n1))
            else: edi.quad((x2, b, -n2), (x1, b, -n1), (x1, t, -n1), (x2, t, -n2))
            ARISTAS.append(((x1, t, -n1), (x2, t, -n2)))
        for (x1, n1) in anillo[:-1]: ARISTAS.append(((x1, b, -n1), (x1, t, -n1)))
    for tr in techo(p):
        q2 = list(tr.exterior.coords)[:3]
        if not shapely.LinearRing(q2 + [q2[0]]).is_ccw: q2 = q2[::-1]
        edi.tri(*[(x, t, -n) for x, n in q2], col=COL['techo'])
# las vías: cintas sobre la rasante (+12 a 16 cm por importancia, para que no peleen en los cruces)
via = Malla('vias', COL['via']); marcas = Malla('marcas', COL['marca'])
def cinta(m, pts, hs, ancho, dy, col, desp=0.0):
    if len(pts) < 2: return
    d = np.gradient(pts, axis=0); l = np.hypot(d[:, 0], d[:, 1]); l[l == 0] = 1; nx, nn = -d[:, 1] / l, d[:, 0] / l
    for k in range(len(pts) - 1):
        a0 = (pts[k, 0] + nx[k] * (desp - ancho / 2), pts[k, 1] + nn[k] * (desp - ancho / 2)); a1 = (pts[k, 0] + nx[k] * (desp + ancho / 2), pts[k, 1] + nn[k] * (desp + ancho / 2))
        b0 = (pts[k + 1, 0] + nx[k + 1] * (desp - ancho / 2), pts[k + 1, 1] + nn[k + 1] * (desp - ancho / 2)); b1 = (pts[k + 1, 0] + nx[k + 1] * (desp + ancho / 2), pts[k + 1, 1] + nn[k + 1] * (desp + ancho / 2))
        h0, h1 = hs[k] - COTA0 + dy, hs[k + 1] - COTA0 + dy
        m.quad((a0[0], h0, -a0[1]), (b0[0], h1, -b0[1]), (b1[0], h1, -b1[1]), (a1[0], h0, -a1[1]), col)
for v in VIAS:
    if v['nivel'] < 0: continue
    k = ORDEN.index(v['clase']) if v['clase'] in ORDEN else 0
    pts, hs = v['pts'][::2] if len(v['pts']) > 6 else v['pts'], v['h'][::2] if len(v['pts']) > 6 else v['h']
    if len(pts) < 2: pts, hs = v['pts'][[0, -1]], v['h'][[0, -1]]
    cinta(via, pts, hs, v['ancho'], 0.10 + 0.004 * k + (0.6 if v['nivel'] == 1 else 0), color_via(v))
    if v['carros'] and v['ancho'] >= 11:   # la línea del centro, discontinua
        for s in range(0, len(pts) - 2, 3): cinta(marcas, pts[s:s + 2], hs[s:s + 2], 0.25, 0.18 + 0.004 * k + (0.6 if v['nivel'] == 1 else 0), COL['marca'])
    if v['nivel'] == 1:   # el tablero del puente: un canto bajo la cinta
        cinta(via, pts, hs, v['ancho'] + 0.6, -0.6, COL['base'])
for v in RIELES:
    if v['nivel'] < 0: continue
    pts, hs = v['pts'][::2] if len(v['pts']) > 6 else v['pts'], v['h'][::2] if len(v['pts']) > 6 else v['h']
    if len(pts) >= 2: cinta(via, pts, hs, v['ancho'], 0.14 + (5.0 if v['nivel'] == 1 else 0), COL['riel'])
# los árboles: un tronco de 4 caras y una copa octaédrica (16 triángulos por árbol)
arb = Malla('arboles', COL['arbol'])
for x, n in ARBOLES:
    h0 = float(altura(x, n)) - COTA0; s = 0.75 + 0.6 * azar(x, n, 9); r, tc, cc = 0.25 * s, 2.6 * s, 3.2 * s
    for (dx1, dz1), (dx2, dz2) in zip(((r, 0), (0, r), (-r, 0), (0, -r)), ((0, r), (-r, 0), (0, -r), (r, 0))):
        arb.quad((x + dx1, h0, -n - dz1), (x + dx2, h0, -n - dz2), (x + dx2, h0 + tc, -n - dz2), (x + dx1, h0 + tc, -n - dz1), COL['tronco'])
    c0, rr = h0 + tc + cc * 0.5, cc * 0.55
    top, bot = (x, c0 + cc * 0.6, -n), (x, c0 - cc * 0.45, -n)
    anillo = [(x + rr, c0, -n), (x, c0, -n - rr), (x - rr, c0, -n), (x, c0, -n + rr)]
    for k in range(4): a, b = anillo[k], anillo[(k + 1) % 4]; arb.tri(a, b, top); arb.tri(b, a, bot)
# el agua: una lámina sobre cada polígono, a la cota más baja de su orilla (el relieve ya está hundido debajo)
agua = Malla('agua', COL['agua'])
for w in AGUA_P:
    xs, ns = np.array(w['g'].exterior.coords).T; h = float(np.min(altura(xs, ns))) - COTA0 + 0.25
    for tr in techo(w['g']):
        q2 = list(tr.exterior.coords)[:3]
        if not shapely.LinearRing(q2 + [q2[0]]).is_ccw: q2 = q2[::-1]
        agua.tri(*[(x, h, -n) for x, n in q2])
dice(f'mallas: relieve {len(FT)} triángulos, edificios {len(edi.f)}, vías {len(via.f) + len(marcas.f)}, árboles {len(arb.f)}, agua {len(agua.f)}')

# ---------------------------------------------------------------- 8. las curvas de nivel (cuadrados marchantes) ----------------------------------------------------------------
def curvas(Hm, intervalo):
    """las curvas de nivel cada «intervalo» m: cuadrados marchantes con numpy (los cruces de cada celda) y las líneas unidas"""
    out = []
    if A.relieve == 'plano': return out
    lo, hi = math.ceil(Hm.min() / intervalo) * intervalo, math.floor(Hm.max() / intervalo) * intervalo
    v = [Hm[:-1, :-1], Hm[:-1, 1:], Hm[1:, 1:], Hm[1:, :-1]]
    XA, NA = np.meshgrid(GX, GN); px = [XA[:-1, :-1], XA[:-1, 1:], XA[1:, 1:], XA[1:, :-1]]; pn = [NA[:-1, :-1], NA[:-1, 1:], NA[1:, 1:], NA[1:, :-1]]
    for nv in np.arange(lo, hi + 1e-6, intervalo):
        cx, cn, ok = [], [], []
        for k in range(4):
            a, b = k, (k + 1) % 4; cruza = (v[a] >= nv) != (v[b] >= nv); t = np.where(cruza, (nv - v[a]) / np.where(cruza, v[b] - v[a], 1), 0)
            cx.append(px[a] + (px[b] - px[a]) * t); cn.append(pn[a] + (pn[b] - pn[a]) * t); ok.append(cruza)
        cx, cn, ok = np.stack(cx, -1), np.stack(cn, -1), np.stack(ok, -1); cuantos = ok.sum(-1)
        segs = []
        for m in (2, 4):
            jj, ii = np.nonzero(cuantos == m)
            if not len(jj): continue
            orden = np.argsort(~ok[jj, ii], axis=1, kind='stable')[:, :m]
            X = np.take_along_axis(cx[jj, ii], orden, 1); N2 = np.take_along_axis(cn[jj, ii], orden, 1)
            for p0, p1 in ((0, 1), (2, 3))[:m // 2]: segs.append(np.stack([np.stack([X[:, p0], N2[:, p0]], -1), np.stack([X[:, p1], N2[:, p1]], -1)], 1))
        if not segs: continue
        L = shapely.linestrings(np.concatenate(segs)); g = shapely.line_merge(shapely.union_all(L)).intersection(AREA)
        for l in partes(g, 'LineString') + [m for mm in partes(g, 'MultiLineString') for m in mm.geoms]: out.append((float(nv), l.simplify(PASO * 0.2)))
    return out
CURVAS = curvas(ALT if A.relieve != 'escalonado' else ALT + 0.01, A.curvas) if ({'svg', 'dxf', 'png', 'lamina'} & SALIDAS) else []
dice(f'{len(CURVAS)} curvas de nivel cada {A.curvas:g} m')

# ---------------------------------------------------------------- 9. las salidas ----------------------------------------------------------------
resumen = {'id': A.id, 'nombre': NOMBRE, 'centro': [LAT_C, LON_C], 'forma': FORMA, 'medidas_m': [round(2 * HX), round(2 * HN)], 'relieve': A.relieve,
           'curvas_m': A.curvas, 'paso_relieve_m': PASO, 'cota_referencia_m': round(COTA0, 1), 'overture': REL, 'relieve_fuente': f'terrarium z{Z}',
           'edificios': len(EDIFICIOS), 'edificios_altura': {k: sum(1 for e in EDIFICIOS if e['fuente'] == k) for k in ('medida', 'pisos', 'clase')},
           'vias': len(VIAS), 'rieles': len(RIELES), 'agua': len(AGUA_P) + len(AGUA_L), 'verdes': len(VERDE), 'bosques': len(BOSQUES), 'arboles': len(ARBOLES),
           'curvas': len(CURVAS), 'atribucion': ATRIBUCION, 'archivos': {}}
def anotar(nombre): resumen['archivos'][nombre] = os.path.getsize(os.path.join(OUT, nombre))
hexc = lambda c: '#%02x%02x%02x' % tuple(int(v) for v in c)

# ---- PNG: el mapa a color con el relieve sombreado, la figura-fondo y el píxel art
if 'png' in SALIDAS:
    E = min(2.0, 3600 / (2 * max(HX, HN)))   # px por m (hasta 3600 px)
    Wp, Hp = int(2 * HX * E), int(2 * HN * E); pxy = lambda x, n: ((x + HX) * E, (HN - n) * E)
    gy, gx = np.gradient(ALT, PASO); luz = np.clip(0.75 + (-gx * 0.6 + gy * 0.6) / np.sqrt(1 + gx ** 2 + gy ** 2) * 0.5, 0.45, 1.15)
    base = (COL_SUELO * luz[:, :, None]).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(np.flipud(base)).resize((Wp, Hp), Image.BILINEAR); d = ImageDraw.Draw(im)
    for _, l in CURVAS: d.line([pxy(x, n) for x, n in l.coords], fill=(150, 150, 146) if A.estilo == 'maqueta' else (170, 150, 120), width=1)
    for v in VIAS:
        if v['nivel'] < 0: continue
        d.line([pxy(x, n) for x, n in v['pts']], fill=color_via(v), width=max(1, int(v['ancho'] * E)), joint='curve')
    for v in RIELES: d.line([pxy(x, n) for x, n in v['pts']], fill=COL['riel'], width=max(1, int(2 * E)))
    for x, n in ARBOLES: X, Y = pxy(x, n); r = max(1.0, 2.2 * E); d.ellipse([X - r, Y - r, X + r, Y + r], fill=COL['arbol'])
    for e in sorted(EDIFICIOS, key=lambda e: e['alto']):
        sombra = [pxy(x + e['alto'] * 0.35, n - e['alto'] * 0.35) for x, n in e['g'].exterior.coords]; d.polygon(sombra, fill=(110, 112, 110) if A.estilo == 'maqueta' else (120, 100, 80))
    for e in sorted(EDIFICIOS, key=lambda e: e['alto']):
        d.polygon([pxy(x, n) for x, n in e['g'].exterior.coords], fill=COL['techo'], outline=COL['arista'])
    mask = Image.new('L', (Wp, Hp), 0); ImageDraw.Draw(mask).polygon([pxy(x, n) for x, n in AREA.exterior.coords], fill=255)
    fondo = Image.new('RGB', (Wp, Hp), (246, 246, 242)); fondo.paste(im, (0, 0), mask); fondo.save(os.path.join(OUT, 'mapa.png'), optimize=True); anotar('mapa.png')
    ff = Image.new('RGB', (Wp, Hp), (255, 255, 255)); df = ImageDraw.Draw(ff)
    for e in EDIFICIOS: df.polygon([pxy(x, n) for x, n in e['g'].exterior.coords], fill=(20, 20, 20))
    df.line([pxy(x, n) for x, n in AREA.exterior.coords], fill=(120, 120, 120), width=2); ff.save(os.path.join(OUT, 'figura-fondo.png'), optimize=True); anotar('figura-fondo.png')
    chico = fondo.resize((max(64, Wp // 8), max(64, Hp // 8)), Image.BOX).quantize(colors=24, method=Image.Quantize.MEDIANCUT).convert('RGB')
    chico.resize((chico.width * 4, chico.height * 4), Image.NEAREST).save(os.path.join(OUT, 'pixel.png'), optimize=True); anotar('pixel.png')
    dice('PNG: mapa.png, figura-fondo.png y pixel.png', f'({Wp} × {Hp} px)')

# ---- SVG por capas (en metros; el norte arriba)
if 'svg' in SALIDAS:
    f = lambda x, n: f'{x + HX:.2f},{HN - n:.2f}'
    camino = lambda pts: 'M' + ' L'.join(f(x, n) for x, n in pts)
    poli = lambda p: ''.join(camino(list(r.coords)) + 'Z' for r in [p.exterior, *p.interiors])
    L = [f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {2 * HX:.1f} {2 * HN:.1f}" width="{2 * HX:.1f}mm" height="{2 * HN:.1f}mm">',
         f'<title>{NOMBRE} · El Craqueador de Motor City</title><desc>{ATRIBUCION}</desc>',
         f'<rect id="fondo" x="0" y="0" width="{2 * HX:.1f}" height="{2 * HN:.1f}" fill="#ffffff"/>',
         f'<g id="limite"><path d="{poli(AREA)}" fill="{hexc(COL["suelo"])}" stroke="#555" stroke-width="1.2"/></g>']
    for capa, lista, col in (('cultivo', CULTIVO, COL['cultivo']), ('verde', [v['g'] for v in VERDE], COL['verde']), ('bosque', BOSQUES, COL['bosque']), ('arena', ARENAS, COL['arena']), ('agua', [w['g'] for w in AGUA_P], COL['agua'])):
        L.append(f'<g id="{capa}" fill="{hexc(col)}">' + ''.join(f'<path d="{poli(p)}"/>' for p in lista) + '</g>')
    L.append(f'<g id="agua-lineas" fill="none" stroke="{hexc(COL["agua"])}" stroke-linecap="round">' + ''.join(f'<path d="{camino(w["g"].coords)}" stroke-width="{w["ancho"]:.1f}"/>' for w in AGUA_L) + '</g>')
    L.append('<g id="curvas" fill="none" stroke="#8d8d88" stroke-width="0.35">' + ''.join(f'<path d="{camino(l.coords)}" data-cota="{c0:.1f}"/>' for c0, l in CURVAS) + '</g>')
    L.append('<g id="vias" fill="none" stroke-linecap="round" stroke-linejoin="round">' + ''.join(f'<path d="{camino(v["pts"][::2] if len(v["pts"]) > 6 else v["pts"])}" stroke="{hexc(color_via(v))}" stroke-width="{v["ancho"]:.1f}"' + (' stroke-dasharray="4 3" opacity="0.5"' if v['nivel'] < 0 else '') + f' data-clase="{v["clase"]}"/>' for v in VIAS) + '</g>')
    L.append(f'<g id="rieles" fill="none" stroke="{hexc(COL["riel"])}" stroke-width="1.6" stroke-dasharray="6 2">' + ''.join(f'<path d="{camino(v["pts"])}"/>' for v in RIELES) + '</g>')
    L.append(f'<g id="arboles" fill="{hexc(COL["arbol"])}">' + ''.join(f'<circle cx="{x + HX:.1f}" cy="{HN - n:.1f}" r="2.2"/>' for x, n in ARBOLES) + '</g>')
    L.append(f'<g id="edificios" stroke="{hexc(COL["arista"])}" stroke-width="0.3">' + ''.join(f'<path d="{poli(e["g"])}" fill="{hexc(COL["techo"])}" data-altura="{e["alto"]:.1f}"/>' for e in EDIFICIOS) + '</g>')
    txt = [(n2, (lon - LON_C) * MX, (lat - LAT_C) * MY) for n2, cat, conf, lon, lat in LUGARES]
    L.append('<g id="lugares" font-family="sans-serif" font-size="9" fill="#222" text-anchor="middle">' + ''.join(f'<text x="{x + HX:.1f}" y="{HN - n:.1f}">{t.replace("&", "&amp;").replace("<", "")}</text>' for t, x, n in txt[:60] if AREA.contains(Point(x, n))) + '</g>')
    L.append(f'<g id="norte" transform="translate({2 * HX - 30:.1f},40)"><path d="M0,-22 L8,8 L0,2 L-8,8 Z" fill="#222"/><text y="22" font-size="12" text-anchor="middle" font-family="sans-serif">N</text></g>')
    esc = 100 if HX < 700 else 500
    L.append(f'<g id="escala" font-family="sans-serif" font-size="10"><rect x="20" y="{2 * HN - 30:.1f}" width="{esc}" height="4" fill="#222"/><text x="20" y="{2 * HN - 36:.1f}">{esc} m</text></g>')
    L.append('</svg>')
    open(os.path.join(OUT, 'plano.svg'), 'w', encoding='utf-8').write('\n'.join(L)); anotar('plano.svg'); dice('SVG: plano.svg')

# ---- LA LÁMINA (fase 3, 2‑dic): los seis planos de análisis del mismo lugar en una hoja, como las láminas de los arquitectos (y las de
#      archiMap): la figura-fondo, las vías por su jerarquía, las alturas, el verde y el agua, el relieve con sus curvas y el conjunto,
#      con el título, los números del lugar, la escala, el norte y la atribución. Sale en SVG (vectorial: para imprimir o editarla en
#      Inkscape, Illustrator o el CAD) y en PNG, los dos del mismo dibujo (Lienzo), con una sola lógica por plano.
if 'lamina' in SALIDAS:
    import base64, io, datetime
    from PIL import ImageFont
    S, MG, CAB, PIE = 760, 30, 150, 110                       # el lado de cada plano, el margen, el título y el pie (px)
    WL, HL = 3 * S + 4 * MG, CAB + 2 * S + 3 * MG + PIE
    def letra(t, negrita=False):
        for f in (('DejaVuSans-Bold.ttf', 'LiberationSans-Bold.ttf') if negrita else ('DejaVuSans.ttf', 'LiberationSans-Regular.ttf')):
            for d0 in ('/usr/share/fonts/truetype/dejavu', '/usr/share/fonts/truetype/liberation'):
                if os.path.exists(os.path.join(d0, f)): return ImageFont.truetype(os.path.join(d0, f), t)
        return ImageFont.load_default(t)
    xml = lambda t: str(t).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;').replace('"', '&quot;')
    hx = lambda c: c if isinstance(c, str) else '#%02x%02x%02x' % tuple(int(v) for v in c)
    rgb = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) if isinstance(c, str) else tuple(int(v) for v in c)
    def trozos(pts, on, off):   # una línea discontinua: los tramos «on» a lo largo de la polilínea
        out, cur, d, dib = [], [pts[0]], 0.0, True
        for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
            L0 = math.hypot(x1 - x0, y1 - y0); t = 0.0
            while L0 - t > 1e-9:
                paso = min((on if dib else off) - d, L0 - t); t += paso; d += paso
                q = (x0 + (x1 - x0) * t / L0, y0 + (y1 - y0) * t / L0)
                if dib: cur.append(q)
                if d >= (on if dib else off) - 1e-9:
                    if dib and len(cur) > 1: out.append(cur)
                    dib, d, cur = not dib, 0.0, [q]
        if dib and len(cur) > 1: out.append(cur)
        return out
    class Lienzo:
        """el mismo dibujo en SVG y en PIL, en px de la hoja (y hacia abajo)"""
        def __init__(s, fondo='#faf9f5'):
            s.svg = []; s.im = Image.new('RGB', (WL, HL), rgb(fondo)); s.d = ImageDraw.Draw(s.im); s.rect(0, 0, WL, HL, fondo)
        def rect(s, x, y, w, h, fill=None, stroke=None, sw=1.0):
            s.svg.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" fill="{hx(fill) if fill else "none"}"' + (f' stroke="{hx(stroke)}" stroke-width="{sw:g}"' if stroke else '') + '/>')
            s.d.rectangle([x, y, x + w, y + h], fill=rgb(fill) if fill else None, outline=rgb(stroke) if stroke else None, width=max(1, int(round(sw))) if stroke else 0)
        def poligono(s, anillos, fill, stroke=None, sw=0.6):
            if not anillos or len(anillos[0]) < 3: return
            s.svg.append('<path d="' + ''.join('M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in r) + 'Z' for r in anillos) + f'" fill="{hx(fill)}" fill-rule="evenodd"' + (f' stroke="{hx(stroke)}" stroke-width="{sw:g}"' if stroke else '') + '/>')
            if len(anillos) == 1: s.d.polygon(anillos[0], fill=rgb(fill), outline=rgb(stroke) if stroke else None)
            else:   # con huecos: por una máscara del tamaño de su caja
                xs = [p[0] for p in anillos[0]]; ys = [p[1] for p in anillos[0]]; x0, y0 = int(min(xs)), int(min(ys))
                m = Image.new('L', (int(max(xs)) - x0 + 2, int(max(ys)) - y0 + 2), 0); dm = ImageDraw.Draw(m)
                dm.polygon([(x - x0, y - y0) for x, y in anillos[0]], fill=255)
                for r in anillos[1:]: dm.polygon([(x - x0, y - y0) for x, y in r], fill=0)
                s.im.paste(rgb(fill), (x0, y0, x0 + m.width, y0 + m.height), m)
                if stroke: s.d.line(anillos[0] + [anillos[0][0]], fill=rgb(stroke), width=1)
        def linea(s, pts, color, ancho, raya=None):
            if len(pts) < 2: return
            s.svg.append('<path d="M' + 'L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + f'" fill="none" stroke="{hx(color)}" stroke-width="{ancho:.2f}" stroke-linecap="round" stroke-linejoin="round"' + (f' stroke-dasharray="{raya[0]:g} {raya[1]:g}"' if raya else '') + '/>')
            for t in (trozos(pts, *raya) if raya else [pts]): s.d.line(t, fill=rgb(color), width=max(1, int(round(ancho))), joint='curve')
        def punto(s, x, y, r, color):
            s.svg.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{hx(color)}"/>'); s.d.ellipse([x - r, y - r, x + r, y + r], fill=rgb(color))
        def texto(s, x, y, t, tam=14, color='#222222', negrita=False, ancla='l'):
            a = {'l': 'start', 'm': 'middle', 'r': 'end'}[ancla]
            s.svg.append(f'<text x="{x:.1f}" y="{y:.1f}" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="{tam}"' + (' font-weight="bold"' if negrita else '') + f' fill="{hx(color)}" text-anchor="{a}">{xml(t)}</text>')
            s.d.text((x, y), str(t), fill=rgb(color), font=letra(tam, negrita), anchor=ancla + 's')
        def imagen(s, img, x, y):
            b = io.BytesIO(); img.save(b, 'PNG', optimize=True)
            s.svg.append(f'<image x="{x:.1f}" y="{y:.1f}" width="{img.width}" height="{img.height}" href="data:image/png;base64,{base64.b64encode(b.getvalue()).decode()}"/>')
            s.im.paste(img, (int(x), int(y)))
    LZ = Lienzo()
    PAD = 18; k = (S - 2 * PAD) / (2 * max(HX, HN))           # px por m en cada plano
    def plano(col, fila):
        ox, oy = MG + col * (S + MG), CAB + MG + fila * (S + MG)
        dx, dy = ox + (S - 2 * HX * k) / 2, oy + (S - 2 * HN * k) / 2
        return ox, oy, (lambda x, n: (dx + (x + HX) * k, dy + (HN - n) * k))
    tol = 0.6 / k                                             # simplificar a menos de un px (en m)
    def anillos(g, T):
        g = g.simplify(tol, preserve_topology=True)
        return [[T(x, n) for x, n in list(r.coords)[:-1]] for r in [g.exterior, *g.interiors]] if g.geom_type == 'Polygon' and not g.is_empty else []
    VIS = [e for e in EDIFICIOS if e['g'].area * k * k >= 0.6]   # lo que mide al menos medio px
    area_px = lambda T: [T(x, n) for x, n in list(AREA.exterior.coords)[:-1]]
    def marco(ox, oy, titulo, n):
        LZ.rect(ox, oy, S, S, None, '#3a3a3a', 1.2); LZ.rect(ox + 1, oy + 1, 250, 34, '#ffffff')
        LZ.texto(ox + 12, oy + 24, f'{n} · {titulo}', 17, '#1d1d1d', True)
    def leyenda(ox, oy, filas):
        h = 14 + 24 * len(filas); x0, y0 = ox + 12, oy + S - h - 12
        LZ.rect(x0, y0, 250, h, '#ffffff', '#9a9a9a', 0.8)
        for i, (c, t, forma) in enumerate(filas):
            y = y0 + 12 + 24 * i
            if forma == 'linea': LZ.linea([(x0 + 10, y + 7), (x0 + 38, y + 7)], c, 4)
            elif forma == 'raya': LZ.linea([(x0 + 10, y + 7), (x0 + 38, y + 7)], c, 3, (6, 4))
            else: LZ.rect(x0 + 10, y, 28, 14, c, '#555555', 0.5)
            LZ.texto(x0 + 48, y + 13, t, 13, '#222222')
    # 1. la figura-fondo
    ox, oy, T = plano(0, 0); LZ.rect(ox, oy, S, S, '#ffffff'); LZ.poligono([area_px(T)], '#ffffff', '#9a9a9a', 1.0)
    for e in VIS: LZ.poligono(anillos(e['g'], T), '#141414')
    marco(ox, oy, 'Figura-fondo', 1)
    # 2. las vías por su jerarquía
    JER = [('#b2182b', 'Autopistas y troncales', ('motorway', 'trunk')), ('#e0603a', 'Principales', ('primary',)), ('#f2a65a', 'Secundarias', ('secondary', 'tertiary')),
           ('#8a8a8a', 'Locales y de servicio', ('residential', 'unclassified', 'living_street', 'service', 'unknown')), ('#3f8f3a', 'Peatonales y ciclorrutas', ('footway', 'path', 'steps', 'pedestrian', 'bridleway', 'track', 'cycleway'))]
    ox, oy, T = plano(1, 0); LZ.rect(ox, oy, S, S, '#ffffff'); LZ.poligono([area_px(T)], '#f4f3ee', '#9a9a9a', 1.0)
    for e in VIS: LZ.poligono(anillos(e['g'], T), '#e2e1dc')
    for c, _, clases in reversed(JER):
        for v in VIAS:
            if v['clase'] in clases and v['nivel'] >= 0:
                pts = [T(x, n) for x, n in v['g'].simplify(tol).coords]
                LZ.linea(pts, c, max(1.2, v['ancho'] * k), (5, 3) if c == '#3f8f3a' else None)
    for v in RIELES: LZ.linea([T(x, n) for x, n in v['pts']], '#222222', max(1.5, 2 * k), (7, 4))
    marco(ox, oy, 'Vías por jerarquía', 2); leyenda(ox, oy, [(c, t, 'raya' if c == '#3f8f3a' else 'linea') for c, t, _ in JER] + ([('#222222', 'Rieles', 'raya')] if RIELES else []))
    # 3. las alturas
    RANGOS = [(0, 7, '#fde9a9', '1 y 2 pisos'), (7, 13, '#fdb863', '3 y 4 pisos'), (13, 25, '#f1783a', '5 a 8 pisos'), (25, 50, '#c9372b', '9 a 16 pisos'), (50, 1e9, '#6b1717', '17 pisos o más')]
    ox, oy, T = plano(2, 0); LZ.rect(ox, oy, S, S, '#ffffff'); LZ.poligono([area_px(T)], '#f4f3ee', '#9a9a9a', 1.0)
    cuenta = [0] * len(RANGOS)
    for e in sorted(VIS, key=lambda e: e['alto']):
        i = next(i for i, r in enumerate(RANGOS) if r[0] <= e['alto'] < r[1]); cuenta[i] += 1
        LZ.poligono(anillos(e['g'], T), RANGOS[i][2], '#5a5a5a', 0.3)
    marco(ox, oy, 'Alturas', 3); leyenda(ox, oy, [(r[2], f'{r[3]} ({c})', 'caja') for r, c in zip(RANGOS, cuenta)])
    # 4. el verde y el agua
    ox, oy, T = plano(0, 1); LZ.rect(ox, oy, S, S, '#ffffff'); LZ.poligono([area_px(T)], '#f3f1ea', '#9a9a9a', 1.0)
    for lista, c in ((CULTIVO, '#d9dcae'), ([v['g'] for v in VERDE], '#9cc47e'), (BOSQUES, '#5f9150'), ([w['g'] for w in AGUA_P], '#6aa9d8')):
        for g in lista:
            for q2 in partes(g, 'Polygon'): LZ.poligono(anillos(q2, T), c)
    for w in AGUA_L: LZ.linea([T(x, n) for x, n in w['g'].coords], '#6aa9d8', max(1.5, w['ancho'] * k))
    for e in VIS: LZ.poligono(anillos(e['g'], T), '#dadad6')
    for x, n in ARBOLES[::max(1, len(ARBOLES) // 4000)]: X, Y = T(x, n); LZ.punto(X, Y, max(1.2, 2.2 * k), '#3d7a3a')
    marco(ox, oy, 'Verde y agua', 4); leyenda(ox, oy, [('#9cc47e', 'Parques y zonas verdes', 'caja'), ('#5f9150', 'Bosque', 'caja'), ('#d9dcae', 'Cultivos', 'caja'), ('#6aa9d8', 'Agua', 'caja'), ('#3d7a3a', 'Árboles', 'caja')])
    # 5. el relieve: el sombreado, las curvas (cada quinta, más gruesa) y las cotas
    ox, oy, T = plano(1, 1); LZ.rect(ox, oy, S, S, '#ffffff')
    gy, gx = np.gradient(ALT, PASO); som = np.clip(0.72 + (-gx * 0.6 + gy * 0.6) / np.sqrt(1 + gx ** 2 + gy ** 2) * 0.55, 0.35, 1.1)
    cota = (ALT - ALT.min()) / max(1e-6, ALT.max() - ALT.min())
    rgbm = np.stack([214 + 34 * cota, 222 + 22 * cota, 204 + 18 * cota], -1) * (0.55 + 0.45 * som[:, :, None])   # claro: del verde gris de lo bajo al ocre de lo alto
    x0p, y0p = T(-HX, HN); x1p, y1p = T(HX, -HN)
    img = Image.fromarray(np.flipud(rgbm.clip(0, 255).astype(np.uint8))).resize((max(1, int(x1p - x0p)), max(1, int(y1p - y0p))), Image.BILINEAR)
    mk = Image.new('L', img.size, 0); ImageDraw.Draw(mk).polygon([(x - x0p, y - y0p) for x, y in area_px(T)], fill=255)
    lienzo_r = Image.new('RGB', img.size, (255, 255, 255)); lienzo_r.paste(img, (0, 0), mk); LZ.imagen(lienzo_r, x0p, y0p)
    cmin, cmax = float(ALT.min()), float(ALT.max())
    for c0, l in CURVAS:
        gruesa = abs(round((c0 - COTA0) / A.curvas)) % 5 == 0
        LZ.linea([T(x, n) for x, n in l.simplify(tol).coords], '#6d5a44' if gruesa else '#9b8b76', 1.3 if gruesa else 0.6)
    marco(ox, oy, 'Relieve', 5); leyenda(ox, oy, [('#6d5a44', f'Curvas cada {A.curvas:g} m', 'linea'), ('#e8e6d6', f'Cotas de {cmin:.0f} a {cmax:.0f} m', 'caja')])
    # 6. el conjunto (como el mapa a color)
    ox, oy, T = plano(2, 1); LZ.rect(ox, oy, S, S, '#ffffff'); LZ.poligono([area_px(T)], hexc(COL['suelo']), '#9a9a9a', 1.0)
    for lista, c in ((CULTIVO, COL['cultivo']), ([v['g'] for v in VERDE], COL['verde']), (BOSQUES, COL['bosque']), (ARENAS, COL['arena']), ([w['g'] for w in AGUA_P], COL['agua'])):
        for g in lista:
            for q2 in partes(g, 'Polygon'): LZ.poligono(anillos(q2, T), hexc(c))
    for w in AGUA_L: LZ.linea([T(x, n) for x, n in w['g'].coords], hexc(COL['agua']), max(1.5, w['ancho'] * k))
    for v in VIAS:
        if v['nivel'] >= 0: LZ.linea([T(x, n) for x, n in v['g'].simplify(tol).coords], hexc(color_via(v)), max(1.0, v['ancho'] * k))
    for v in RIELES: LZ.linea([T(x, n) for x, n in v['pts']], hexc(COL['riel']), max(1.2, 2 * k), (7, 4))
    for x, n in ARBOLES[::max(1, len(ARBOLES) // 4000)]: X, Y = T(x, n); LZ.punto(X, Y, max(1.0, 2.0 * k), hexc(COL['arbol']))
    for e in sorted(VIS, key=lambda e: e['alto']): LZ.poligono(anillos(e['g'], T), hexc(COL['techo']), hexc(COL['arista']), 0.3)
    marco(ox, oy, 'El conjunto', 6)
    # el título y los números del lugar
    area_m2 = AREA.area; huella = sum(e['g'].area for e in EDIFICIOS); altos = [e['alto'] for e in EDIFICIOS]
    verde = shapely.union_all([v['g'] for v in VERDE] + BOSQUES).intersection(AREA).area if (VERDE or BOSQUES) else 0.0
    km_c = sum(v['g'].length for v in VIAS if v['clase'] in CARROS) / 1000; km_p = sum(v['g'].length for v in VIAS if v['clase'] not in CARROS) / 1000
    LZ.texto(MG, 62, NOMBRE, 38, '#141414', True)
    LZ.texto(MG, 98, f'{LAT_C:.5f}, {LON_C:.5f} · {"círculo de " + str(round(HX)) + " m de radio" if FORMA == "circulo" else f"{2 * HX:.0f} × {2 * HN:.0f} m"} · {area_m2 / 1e4:.1f} ha', 18, '#444444')
    LZ.texto(MG, 126, f'Lámina del Craqueador de Motor City · {datetime.date.today().isoformat()} · Overture {REL}', 15, '#666666')
    nums = [f'{len(EDIFICIOS)} edificios · ocupan el {100 * huella / area_m2:.0f} % del suelo', f'altura media {np.mean(altos) if altos else 0:.0f} m · la más alta {max(altos) if altos else 0:.0f} m',
            f'{km_c:.1f} km de vías · {km_p:.1f} km peatonales', f'{100 * verde / area_m2:.0f} % verde · cotas de {cmin:.0f} a {cmax:.0f} m']
    for i, t in enumerate(nums): LZ.texto(WL - MG, 44 + 26 * i, t, 17, '#222222', i == 0, 'r')
    # el pie: la escala, el norte y la atribución
    esc = next(e for e in (10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000) if e * k >= 90)
    yb = HL - PIE + 40; LZ.rect(MG, yb, esc * k, 8, '#222222'); LZ.rect(MG + esc * k / 2, yb, esc * k / 2, 8, '#ffffff', '#222222', 1)
    LZ.texto(MG, yb - 8, f'{esc} m (la misma escala en los seis planos)', 14, '#222222')
    xn = MG + max(esc * k, 330) + 50; LZ.poligono([[(xn, yb - 26), (xn + 10, yb + 8), (xn, yb + 1), (xn - 10, yb + 8)]], '#222222'); LZ.texto(xn, yb + 30, 'N', 15, '#222222', True, 'm')
    for i, t in enumerate(re.findall(r'.{1,150}(?:\s|$)', 'Datos: ' + ATRIBUCION)[:3]): LZ.texto(WL - MG, yb - 12 + 20 * i, t.strip(), 12, '#666666', False, 'r')
    cuerpo = '\n'.join(LZ.svg)
    open(os.path.join(OUT, 'lamina.svg'), 'w', encoding='utf-8').write(f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {WL} {HL}" width="{WL}" height="{HL}">\n<title>{xml(NOMBRE)} · la lámina del Craqueador de Motor City</title>\n<desc>{xml(ATRIBUCION)}</desc>\n{cuerpo}\n</svg>\n')
    LZ.im.save(os.path.join(OUT, 'lamina.png'), optimize=True); anotar('lamina.svg'); anotar('lamina.png')
    dice(f'la lámina: lamina.svg y lamina.png ({WL} × {HL} px; seis planos a {1 / k:.2f} m por px)')

# ---- DXF R12 (ASCII): el plano 2D por capas, con los edificios extruidos (espesor = altura), y el 3D con 3DFACE
def dxf(nombre, cuerpo, capas):
    t = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '6', '0', 'ENDSEC',
         '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', str(len(capas))]
    for c2, aci in capas: t += ['0', 'LAYER', '2', c2, '70', '0', '62', str(aci), '6', 'CONTINUOUS']
    t += ['0', 'ENDTAB', '0', 'ENDSEC', '0', 'SECTION', '2', 'ENTITIES'] + cuerpo + ['0', 'ENDSEC', '0', 'EOF']
    with open(os.path.join(OUT, nombre), 'w', encoding='ascii', errors='replace') as fh: fh.write('\n'.join(t) + '\n')
    anotar(nombre)
def polilinea(pts, capa, cerrada=False, elev=0.0, espesor=0.0):
    o = ['0', 'POLYLINE', '8', capa, '66', '1', '10', '0', '20', '0', '30', f'{elev:.3f}', '70', '1' if cerrada else '0'] + (['39', f'{espesor:.3f}'] if espesor else [])
    for x, n in pts: o += ['0', 'VERTEX', '8', capa, '10', f'{x:.3f}', '20', f'{n:.3f}', '30', f'{elev:.3f}']
    return o + ['0', 'SEQEND', '8', capa]
if 'dxf' in SALIDAS:
    C = []
    C += polilinea(list(AREA.exterior.coords)[:-1], 'LIMITE', True)
    for c0, l in CURVAS: C += polilinea(list(l.coords), 'CURVAS', False, c0 - COTA0)
    for w in AGUA_P: C += polilinea(list(w['g'].exterior.coords)[:-1], 'AGUA', True)
    for w in AGUA_L: C += polilinea(list(w['g'].coords), 'AGUA', False)
    for p in [v['g'] for v in VERDE] + BOSQUES: C += polilinea(list(p.exterior.coords)[:-1], 'VERDE', True)
    for v in VIAS:
        capa = 'VIAS_' + ('PRINCIPALES' if v['clase'] in ('motorway', 'trunk', 'primary', 'secondary') else 'PEATONALES' if not v['carros'] else 'LOCALES')
        C += polilinea([tuple(p) for p in v['pts'][::2]] + [tuple(v['pts'][-1])], capa if v['nivel'] >= 0 else 'TUNELES', False)
        if v['nivel'] >= 0:
            borde = LineString(v['pts']).buffer(v['ancho'] / 2, cap_style='flat')
            for q2 in partes(borde, 'Polygon'): C += polilinea(list(q2.exterior.coords)[:-1], capa + '_BORDE', True)
    for v in RIELES: C += polilinea([tuple(p) for p in v['pts']], 'RIELES', False)
    for e in EDIFICIOS: C += polilinea(list(e['g'].exterior.coords)[:-1], 'EDIFICIOS', True, e['base'] - COTA0, e['alto'])
    for x, n in ARBOLES: C += ['0', 'CIRCLE', '8', 'ARBOLES', '10', f'{x:.2f}', '20', f'{n:.2f}', '30', f'{float(altura(x, n)) - COTA0:.2f}', '40', '2.0']
    for t2, cat, conf, lon, lat in LUGARES[:80]:
        x, n = (lon - LON_C) * MX, (lat - LAT_C) * MY
        if AREA.contains(Point(x, n)): C += ['0', 'TEXT', '8', 'NOMBRES', '10', f'{x:.2f}', '20', f'{n:.2f}', '30', '0', '40', '4', '1', re.sub(r'[^\x20-\x7e]', '?', t2)[:60]]
    dxf('plano.dxf', C, [('LIMITE', 7), ('CURVAS', 8), ('AGUA', 5), ('VERDE', 3), ('VIAS_PRINCIPALES', 1), ('VIAS_PRINCIPALES_BORDE', 1), ('VIAS_LOCALES', 9),
                         ('VIAS_LOCALES_BORDE', 9), ('VIAS_PEATONALES', 30), ('VIAS_PEATONALES_BORDE', 30), ('TUNELES', 8), ('RIELES', 6), ('EDIFICIOS', 7), ('ARBOLES', 94), ('NOMBRES', 7)])
    dice('DXF: plano.dxf (R12, por capas; los edificios con su altura como espesor)')

# ---- GLB (glTF 2.0 binario): una malla por capa, con color por vértice, y las aristas de los edificios como líneas
def glb(nombre, mallas, lineas):
    bins, vistas, accs, meshes, nodos, mats = bytearray(), [], [], [], [], []
    def vista(datos, objetivo):
        while len(bins) % 4: bins.append(0)
        vistas.append({'buffer': 0, 'byteOffset': len(bins), 'byteLength': len(datos), **({'target': objetivo} if objetivo else {})}); bins.extend(datos); return len(vistas) - 1
    def acc(arr, tipo, comp, objetivo, minmax=False):
        a = {'bufferView': vista(arr.tobytes(), objetivo), 'componentType': comp, 'count': int(arr.shape[0]), 'type': tipo}
        if minmax: a['min'] = arr.min(0).tolist(); a['max'] = arr.max(0).tolist()
        accs.append(a); return len(accs) - 1
    for nombre_m, V, Cv, F, color in mallas:
        if len(F) == 0: continue
        Vn = np.zeros_like(V); t = V[F]; nrm = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        for k in range(3): np.add.at(Vn, F[:, k], nrm)
        Vn /= np.maximum(np.linalg.norm(Vn, axis=1, keepdims=True), 1e-9)
        mats.append({'name': nombre_m, 'pbrMetallicRoughness': {'baseColorFactor': [1, 1, 1, 1], 'metallicFactor': 0.0, 'roughnessFactor': 0.92}, 'doubleSided': nombre_m in ('agua', 'falda')})
        prim = {'attributes': {'POSITION': acc(V.astype(np.float32), 'VEC3', 5126, 34962, True), 'NORMAL': acc(Vn.astype(np.float32), 'VEC3', 5126, 34962),
                               'COLOR_0': acc(Cv.astype(np.float32), 'VEC3', 5126, 34962)}, 'indices': acc(F.astype(np.uint32).reshape(-1), 'SCALAR', 5125, 34963), 'material': len(mats) - 1}
        meshes.append({'name': nombre_m, 'primitives': [prim]}); nodos.append({'name': nombre_m, 'mesh': len(meshes) - 1})
    if lineas:
        Lv = np.array(lineas, np.float32).reshape(-1, 3)
        mats.append({'name': 'aristas', 'pbrMetallicRoughness': {'baseColorFactor': [c2 / 255 for c2 in COL['arista']] + [1], 'metallicFactor': 0, 'roughnessFactor': 1}})
        meshes.append({'name': 'aristas', 'primitives': [{'attributes': {'POSITION': acc(Lv, 'VEC3', 5126, 34962, True)}, 'mode': 1, 'material': len(mats) - 1}]})
        nodos.append({'name': 'aristas', 'mesh': len(meshes) - 1})
    while len(bins) % 4: bins.append(0)
    doc = {'asset': {'version': '2.0', 'generator': 'Motor City · El Craqueador', 'copyright': ATRIBUCION}, 'scene': 0,
           'scenes': [{'name': NOMBRE, 'nodes': list(range(len(nodos)))}], 'nodes': nodos, 'meshes': meshes, 'materials': mats, 'accessors': accs,
           'bufferViews': vistas, 'buffers': [{'byteLength': len(bins)}], 'extras': {k: v for k, v in resumen.items() if k != 'archivos'}}
    js = json.dumps(doc, ensure_ascii=False, separators=(',', ':')).encode('utf-8')
    while len(js) % 4: js += b' '
    with open(os.path.join(OUT, nombre), 'wb') as fh:
        fh.write(struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(bins)))
        fh.write(struct.pack('<II', len(js), 0x4E4F534A)); fh.write(js); fh.write(struct.pack('<II', len(bins), 0x004E4942)); fh.write(bins)
    anotar(nombre)
LISTA = [('relieve', VT, CT, FT, COL['suelo'])] + [(m.nombre, *m.arrays(), m.color) for m in (falda, edi, via, marcas, agua, arb) if m.f]
if 'glb' in SALIDAS: glb('modelo.glb', LISTA, ARISTAS); dice('GLB: modelo.glb')

# ---- OBJ + MTL: un grupo y un material por capa (los colores por vértice van como extensión, que leen Blender y MeshLab)
if 'obj' in SALIDAS:
    with open(os.path.join(OUT, 'modelo.mtl'), 'w') as fm:
        for nombre_m, V, Cv, F, color in LISTA: fm.write(f'newmtl {nombre_m}\nKd {color[0] / 255:.3f} {color[1] / 255:.3f} {color[2] / 255:.3f}\nKa 0 0 0\nKs 0 0 0\nd 1\n\n')
    with open(os.path.join(OUT, 'modelo.obj'), 'w') as fo:
        fo.write(f'# {NOMBRE} · El Craqueador de Motor City · {ATRIBUCION}\n# metros; y arriba; z = −norte\nmtllib modelo.mtl\n'); k0 = 1
        for nombre_m, V, Cv, F, color in LISTA:
            fo.write(f'o {nombre_m}\ng {nombre_m}\nusemtl {nombre_m}\n')
            fo.write(''.join(f'v {x:.3f} {y:.3f} {z:.3f} {r:.3f} {g2:.3f} {b2:.3f}\n' for (x, y, z), (r, g2, b2) in zip(V.tolist(), Cv.tolist())))
            fo.write(''.join(f'f {a + k0} {b + k0} {c3 + k0}\n' for a, b, c3 in F.tolist())); k0 += len(V)
    anotar('modelo.obj'); anotar('modelo.mtl'); dice('OBJ: modelo.obj y modelo.mtl')

# ---- STL binario para imprimir: el bloque del relieve (con falda y fondo) y los edificios, en mm, a una escala redonda y con z arriba
if 'stl' in SALIDAS:
    diam = 2 * max(HX, HN); ESC = next(e for e in (500, 1000, 1250, 2000, 2500, 5000, 10000, 20000, 25000, 50000, 100000) if diam / e * 1000 <= 220)
    k = 1000.0 / ESC; tris = []
    def add(V, F): t = V[F]; tris.append(t[:, :, [0, 2, 1]] * np.array([1, -1, 1], np.float32))   # (x, y, z) del glTF → (x, norte, arriba)
    add(VT, FT); Vf, _, Ff = falda.arrays(); add(Vf, Ff); Ve, _, Fe = edi.arrays(); add(Ve, Fe)
    cen = np.array(AREA.exterior.coords)[:-1]; fondo_v = np.array([(x, BASE, -n) for x, n in cen] + [(0.0, BASE, 0.0)], np.float32)
    add(fondo_v, np.array([(len(cen), (i + 1) % len(cen), i) for i in range(len(cen))], np.uint32))
    Tt = np.concatenate(tris) * k; Tt[:, :, 2] -= BASE * k
    nrm = np.cross(Tt[:, 1] - Tt[:, 0], Tt[:, 2] - Tt[:, 0]); nrm /= np.maximum(np.linalg.norm(nrm, axis=1, keepdims=True), 1e-9)
    with open(os.path.join(OUT, 'modelo.stl'), 'wb') as fh:
        fh.write((f'Motor City · El Craqueador · {A.id} · 1:{ESC} en mm').encode('ascii', 'replace')[:80].ljust(80, b' ')); fh.write(struct.pack('<I', len(Tt)))
        reg = np.zeros(len(Tt), dtype=[('n', '<f4', 3), ('v', '<f4', (3, 3)), ('a', '<u2')]); reg['n'] = nrm; reg['v'] = Tt; fh.write(reg.tobytes())
    resumen['stl_escala'] = f'1:{ESC} (mm)'; anotar('modelo.stl'); dice(f'STL: modelo.stl a 1:{ESC} en mm ({diam / ESC * 1000:.0f} mm de lado)')

# ---- DXF 3D con 3DFACE: el relieve, los edificios y las vías (Rhino, SketchUp y AutoCAD lo leen como caras)
if 'dxf3d' in SALIDAS:
    C = []
    def caras(V, F, capa):
        for a, b, c3 in F.tolist():
            p = [V[a], V[b], V[c3]]
            C.extend(['0', '3DFACE', '8', capa] + [x for i, (X, Y, Zz) in enumerate(p + [p[2]]) for x in (str(10 + i), f'{X:.3f}', str(20 + i), f'{-Zz:.3f}', str(30 + i), f'{Y:.3f}')])
    caras(VT, FT, 'RELIEVE'); caras(*falda.arrays()[::2], 'FALDA')
    for m, capa in ((edi, 'EDIFICIOS'), (via, 'VIAS'), (agua, 'AGUA'), (arb, 'ARBOLES')):
        if m.f: V, _, F = m.arrays(); caras(V, F, capa)
    dxf('modelo-3d.dxf', C, [('RELIEVE', 8), ('FALDA', 8), ('EDIFICIOS', 7), ('VIAS', 9), ('AGUA', 5), ('ARBOLES', 3)])
    dice('DXF 3D: modelo-3d.dxf (3DFACE)')

# ---- el visor (three.js) y el resumen
VISOR = os.path.join(RAIZ, 'herramientas', 'craqueador', 'visor.html')
if os.path.exists(VISOR):
    html = open(VISOR, encoding='utf-8').read().replace('__TITULO__', NOMBRE.replace('<', '')).replace('__ATRIBUCION__', ATRIBUCION)
    open(os.path.join(OUT, 'visor.html'), 'w', encoding='utf-8').write(html)
    tj = os.path.join(RAIZ, 'js', 'vendor', 'three-0.170.0.module.min.js')
    if os.path.exists(tj): open(os.path.join(OUT, 'three.module.min.js'), 'wb').write(open(tj, 'rb').read())
resumen['segundos'] = round(time.time() - T0, 1)
open(os.path.join(OUT, 'resumen.json'), 'w', encoding='utf-8').write(json.dumps(resumen, ensure_ascii=False, indent=1))
print('CRAQUEO', json.dumps({k: v for k, v in resumen.items() if k not in ('atribucion',)}, ensure_ascii=False))
print(f'✓ «{NOMBRE}» craqueado en {time.time() - T0:.0f} s → {os.path.relpath(OUT, RAIZ)}/')
