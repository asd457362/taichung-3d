#!/usr/bin/env python3
"""Street-furniture areas and real traffic-signal positions -> src/kit/areas.js

  python3 scripts/kit_signals.py --extract infrastructure.parquet division_area.parquet   # Overture Maps, cut to the map's bounding box -> data/signals.json
  python3 scripts/kit_signals.py --west infrastructure.parquet                            # adds the points of 西區 or 北區 beyond that box
  python3 scripts/kit_signals.py                                                          # writes src/kit/areas.js

The kit fills in signals, signs, lamps and islands only inside these areas (東區, 中區 and the built part of 西區, + 15 m):
  AREAS    district outlines (Overture divisions), scene coordinates
  SIGNALS  signal nodes inside them (OpenStreetMap highway=traffic_signals, via Overture 2026-12-16.0)
  SCHOOLS  school grounds (OpenStreetMap amenity=school) near them
  HYDRANTS fire hydrants inside them (OpenStreetMap emergency=fire_hydrant, via Overture)
  STOPS    bus stops of 中區 and 西區 [x, z, name, has a shelter]; BIKES  YouBike stations of 中區 and 西區 [x, z, docks, name] (OpenStreetMap).
           Those of 東區 and the station front are listed by hand in zones/east.js and zones/station.js.
To add a district: put its name in NAMES, extract again, then run without arguments.
"""
import gzip, json, math, os, re, sys
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L0, G0 = 24.136915, 120.68527
NAMES = ['東區', '中區']
KE = 111320 * math.cos(math.radians(L0)); KN = 110900
TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
OUT = os.path.join(ROOT, 'src/kit/areas.js'); SJ = os.path.join(ROOT, 'data/signals.json')

def fr(lon, lat):
    e, n = (lon - G0) * KE, (lat - L0) * KN
    return [round(e * C + n * S, 1), round(e * S - n * C, 1)]

if len(sys.argv) > 3 and sys.argv[1] == '--extract':
    import pyarrow.parquet as pq, shapely
    rows = lambda f, *c: pq.read_table(f, columns=[*c, 'geometry']).to_pylist()
    pts = lambda c: sorted(fr(g.x, g.y) for r in rows(sys.argv[2], 'class') if r['class'] == c for g in [shapely.from_wkb(r['geometry'])] if g.geom_type == 'Point')
    area = {}
    for r in rows(sys.argv[3], 'names'):
        n = (r['names'] or {}).get('primary')
        if n not in NAMES: continue
        g = shapely.from_wkb(r['geometry'])
        area[n] = [[fr(*p) for p in q.exterior.coords][:-1] for q in getattr(g, 'geoms', [g])]
    json.dump({'release': '2026-12-16.0', 'areas': {n: area[n] for n in NAMES}, 'signals': pts('traffic_signals'), 'hydrants': pts('fire_hydrant')}, open(SJ, 'w'), ensure_ascii=False, separators=(',', ':'))

J = json.load(open(SJ))
if len(sys.argv) > 2 and sys.argv[1] == '--west':  # points beyond the first extract, which ends at the edge of the old town
    import pyarrow.parquet as pq, shapely
    P = [(r['class'], fr(g.x, g.y), (r['names'] or {}).get('primary') or '') for r in pq.read_table(sys.argv[2]).to_pylist() for g in [shapely.from_wkb(r['geometry'])] if g.geom_type == 'Point']
    more = lambda key, c: J.update({key: sorted(J[key] + [p for k, p, _ in P if k == c and all(math.dist(p, q) > 3 for q in J[key])])})
    more('signals', 'traffic_signals'); more('hydrants', 'fire_hydrant')
    new = lambda key, L: J.update({key: J.get(key, []) + [q for q in L if all(math.dist(q[:2], o[:2]) > 1 for o in J.get(key, []))]})
    new('stops', [[*p, n, 0] for k, p, n in P if k == 'bus_stop' and n]); new('bikes', [[*p, 10, n] for k, p, n in P if k == 'bicycle_rental' and n])
    json.dump(J, open(SJ, 'w'), ensure_ascii=False, separators=(',', ':'))
# 西區 so far only as far as it is built (scripts/zone_central.py west)
J['areas']['西區'] = [json.load(gzip.open(os.path.join(ROOT, 'data/overture_west.json.gz')))['district']]
# 北區 as far as it is built (scripts/zone_north.py)
J['areas']['北區'] = [json.load(open(os.path.join(ROOT, 'public/zones/north.json')))['district']]
# 文心南路 up to 永春東路 (scripts/zone_wenxin.py)
J['areas']['文心南路'] = [json.load(open(os.path.join(ROOT, 'public/zones/wenxin.json')))['district']]
A = unary_union([Polygon(p).buffer(0) for q in J['areas'].values() for p in q]).buffer(15)
signals = [p for p in J['signals'] if A.contains(Point(p))]
hydrants = [p for p in J['hydrants'] if A.contains(Point(p))]
central = unary_union([Polygon(p).buffer(0) for n in ('中區', '西區', '北區', '文心南路') for p in J['areas'][n]]).buffer(15)
near = lambda p, key, d: any(math.dist(p, q) < d for q in DONE[key])
src = open(os.path.join(ROOT, 'zones/station.js')).read()
DONE = {k: [(float(a), float(b)) for a, b in re.findall(k + r': \[(-?[\d.]+), (-?[\d.]+)\]', src)] for k in ('near', 'at')}
schools, stops, bikes = [], [], []
for e in json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))['elements']:
    t = e.get('tags', {})
    if e['type'] == 'node' and (t.get('highway') == 'bus_stop' or t.get('amenity') == 'bicycle_rental'):
        p = fr(e['lon'], e['lat'])
        if not central.contains(Point(p)): continue
        if t.get('highway') == 'bus_stop':
            if not near(p, 'near', 8): stops.append([*p, t['name'], int(t.get('shelter') == 'yes')])
        elif not near(p, 'at', 8): bikes.append([*p, max(6, min(16, round(int(t.get('capacity', 20)) / 2))), t['name']])
    if t.get('amenity') != 'school' or 'geometry' not in e: continue
    g = Polygon([fr(p['lon'], p['lat']) for p in e['geometry'] if p]).buffer(0)
    if g.distance(A) < 60: schools.append([[round(x, 1), round(z, 1)] for x, z in g.simplify(2).exterior.coords][:-1])
for key, L in (('stops', stops), ('bikes', bikes)):  # in 西區 and 北區 outside the OpenStreetMap extract; number of docks unknown
    L += [p for p in J.get(key, []) if any(Polygon(J['areas'][n][0]).buffer(0).contains(Point(p[:2])) for n in ('西區', '北區', '文心南路')) and all(math.dist(p[:2], q[:2]) > 12 for q in L)]
outline = [[[round(x), round(z)] for x, z in Polygon(p).simplify(3).exterior.coords][:-1] for q in J['areas'].values() for p in q]
js = lambda v: json.dumps(v, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w').write(f"""// Generated by scripts/kit_signals.py. Map data (c) OpenStreetMap contributors, via Overture Maps.
// Districts whose streets the kit fills in ({'、'.join(J['areas'])}), real signal positions and school grounds in them.
const AREAS={js(outline)};
const SIGNALS={js(signals)};
const SCHOOLS={js(schools)};
const HYDRANTS={js(hydrants)};
const STOPS={js(stops)};
const BIKES={js(bikes)};
""")
print('areas', len(outline), 'signals', len(signals), 'schools', len(schools), 'hydrants', len(hydrants), 'stops', len(stops), 'bikes', len(bikes))
