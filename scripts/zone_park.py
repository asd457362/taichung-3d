#!/usr/bin/env python3
"""臺中公園 → public/zones/park.json (read by src/zones/central/park.js; world.json is not touched).

  python3 scripts/zone_park.py --extract water.parquet land_use.parquet   # once: Overture files → data/overture_park.json
  python3 scripts/zone_park.py                                            # after zone_rivers.py

Real: outline of the park, 日月湖 and its island, paths, courts, buildings (OSM / Overture 2026-12-16).
Estimated: where single trees and palms stand, heights of the two small hills.
"""
import gzip, json, math, os, sys
from shapely import wkb, wkt, STRtree
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import unary_union, split
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); EXT = os.path.join(ROOT, 'data/overture_park.json')
L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
def fr(p):
    E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
    return (round(E * C + N * S, 2), round(E * S - N * C, 2))
def polys(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and q.area > .5]
def ring(p): return [[round(x, 1), round(z, 1)] for x, z in p.exterior.coords][:-1]
def simple(g, k=0):
    """polygons without holes: cut through the middle of the first hole until none is left"""
    out = []
    for p in polys(g):
        if not p.interiors or k > 60: out.append(p); continue
        x = Polygon(p.interiors[0]).centroid.x; a, b, c, d = p.bounds
        out += simple(p.intersection(box(a - 1, b - 1, x, d + 1)), k + 1) + simple(p.intersection(box(x, b - 1, c + 1, d + 1)), k + 1)
    return out
def h01(x, z, k=0):
    s = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return s - math.floor(s)

if '--extract' in sys.argv:
    import pyarrow.parquet as pq
    out = {}; i = sys.argv.index('--extract')
    for f in sys.argv[i + 1:i + 3]:
        for r in pq.read_table(f).to_pylist():
            n = (r.get('names') or {}).get('primary'); g = wkb.loads(r['geometry'])
            k = {'日月湖': 'lake', '臺中公園': 'park', '外操場': 'track'}.get(n)
            c = fr((g.centroid.x, g.centroid.y))
            if k == 'track' and not (60 < c[0] < 220 and -980 < c[1] < -860): continue
            if k: out[k] = [[[round(x, 7), round(y, 7)] for x, y in q.coords] for q in (g.exterior, *g.interiors)]
    json.dump(out, open(EXT, 'w'), separators=(',', ':')); print({k: len(v) for k, v in out.items()}); sys.exit()

X = {k: Polygon([fr(p) for p in v[0]], [[fr(p) for p in h] for h in v[1:]]).buffer(0) for k, v in json.load(open(EXT)).items()}
W = json.load(open(os.path.join(ROOT, 'public/world.json'))); O = json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))['elements']
PARK, LAKE, TRACK = X['park'], X['lake'].simplify(.25), X['track']
way = {e['id']: [fr((q['lon'], q['lat'])) for q in e['geometry'] if q] for e in O if e['type'] == 'way' and 'geometry' in e}
COURT, FIELD = Polygon(way[272289010]), Polygon(way[322993357])
paths = [LineString(r['p']).buffer(r['w'] / 2 + .1) for r in W['roads'] if len(r['p']) > 1 and LineString(r['p']).distance(PARK) < 3]
blds = [Polygon(b['p']).buffer(0) for b in W['buildings'] if len(b['p']) > 2 and not b.get('s') and Polygon(b['p']).distance(PARK) < 25]
play = [Polygon(p).buffer(.05) for p in W['parks'] if len(p) > 2 and PARK.contains(Point(p[0]))]
PAV = Polygon(way[322820685]).buffer(2.6, join_style=2)  # 湖心亭 stands in the water, OSM joins it to the island
LAKE = max(polys(LAKE.union(PAV)), key=lambda p: p.area)
full = Polygon(LAKE.exterior); island = Polygon(LAKE.interiors[0])
hard = unary_union(paths + play + [COURT.buffer(1.5), TRACK.buffer(.1), Polygon(TRACK.exterior)] + [b.buffer(.8) for b in blds])
grass = PARK.difference(LAKE.buffer(.6)).difference(hard)
grass = [p for g in polys(grass) for p in simple(g.simplify(.15)) if p.area > 3]
# ground plane: 250 m cells cut around the lake (cells already cut by 綠川 or 柳川 keep those cuts)
G0_ = W['riv']['gnd']; gnd = {}
for i in range(28):
    for j in range(28):
        c = box(-3500 + i * 250, -3500 + j * 250, -3250 + i * 250, -3250 + j * 250)
        if not c.intersects(LAKE): continue
        have = unary_union([Polygon(p).buffer(0) for p in G0_[f'{i},{j}']]) if f'{i},{j}' in G0_ else c
        gnd[f'{i},{j}'] = [ring(p) for p in simple(have.difference(LAKE))]
# trees: loose rows along the paths and the shore, open lawn between
HILL = [[204, -886, 17, 4], [293.5, -848.5, 12, 2.2]]
no = unary_union(paths + [b.buffer(3.5) for b in blds] + play + [COURT.buffer(4), Polygon(TRACK.exterior).buffer(2), LAKE.buffer(1.8)]); trees = []; x0, z0, x1, z1 = PARK.bounds
inner = PARK.buffer(-2.5)
for i in range(int((x1 - x0) / 7.4)):
    for j in range(int((z1 - z0) / 7.4)):
        x, z = x0 + 7.4 * (i + .15 + .7 * h01(i, j, 1)), z0 + 7.4 * (j + .15 + .7 * h01(i, j, 2)); p = Point(x, z)
        if not inner.contains(p) or no.distance(p) < .9 or any(math.hypot(x - h[0], z - h[1]) < h[2] * .95 for h in HILL): continue
        if h01(i // 4, j // 4, 5) < .22 and h01(i, j, 3) < .85 or h01(i, j, 3) < .32: continue  # clearings
        trees.append([round(x, 1), round(z, 1), round(.95 + .55 * h01(i, j, 4), 2), 3 if h01(i // 3, j // 3, 6) < .5 else 0])
shore = LAKE.exterior; palm = []
for k in range(int(shore.length / 9)):
    if h01(k, 3) < .2: continue
    p = shore.interpolate(k * 9 + 4 * h01(k, 4)); q = p.buffer(4.2).difference(full.buffer(2.2))
    if q.is_empty: continue
    q = q.representative_point()
    if no.distance(q) > .6 and PARK.contains(q) and all(math.hypot(q.x - a[0], q.y - a[1]) > 3.5 for a in trees): palm.append([round(q.x, 1), round(q.y, 1), round(8 + 6 * h01(k, 7), 1)])
for k in range(9):
    p = island.exterior.interpolate(k * island.exterior.length / 9); q = p.buffer(3).intersection(island.buffer(-1.6))
    if not q.is_empty:
        q = q.representative_point()
        if no.distance(q) > .5: palm.append([round(q.x, 1), round(q.y, 1), round(9 + 5 * h01(k, 8), 1)])
out = {'park': ring(PARK), 'lake': ring(LAKE), 'island': [[round(x, 1), round(z, 1)] for x, z in LAKE.interiors[0].coords][:-1], 'water': [ring(p) for p in simple(LAKE)], 'grass': [ring(p) for p in grass], 'gnd': gnd,
       'court': ring(COURT), 'field': ring(FIELD), 'track': [ring(TRACK), [[round(x, 1), round(z, 1)] for x, z in TRACK.interiors[0].coords][:-1]], 'trees': trees, 'palm': palm, 'hill': HILL}
f = os.path.join(ROOT, 'public/zones/park.json'); json.dump(out, open(f, 'w'), separators=(',', ':'))
print('grass', len(grass), 'cells', list(gnd), 'trees', len(trees), 'palms', len(palm), 'lake', len(out['lake']), 'KB', os.path.getsize(f) // 1024)
