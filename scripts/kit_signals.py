#!/usr/bin/env python3
"""Real traffic-signal positions of 東區 for kit/lamps_signals.js.

  python3 scripts/kit_signals.py --extract infrastructure.parquet   # Overture Maps base/infrastructure, cut to the map's bounding box
  python3 scripts/kit_signals.py                                    # writes the keys below into public/world.json

Rerun the second form after osm2world.py. Keys written:
  signals  signal nodes inside 東區 + 15 m (OpenStreetMap highway=traffic_signals, via Overture 2026-12-16.0)
  schools  school grounds (OpenStreetMap amenity=school) near it
"""
import gzip, json, math, os, sys
from shapely.geometry import Point, Polygon
from shapely.ops import unary_union
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L0, G0 = 24.136915, 120.68527
KE = 111320 * math.cos(math.radians(L0)); KN = 110900
TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
WJ = os.path.join(ROOT, 'public/world.json'); SJ = os.path.join(ROOT, 'data/signals.json')

def fr(lon, lat):
    e, n = (lon - G0) * KE, (lat - L0) * KN
    return [round(e * C + n * S, 1), round(e * S - n * C, 1)]

if len(sys.argv) > 2 and sys.argv[1] == '--extract':
    import pyarrow.parquet as pq, shapely
    out = [fr(g.x, g.y) for r in pq.read_table(sys.argv[2], columns=['class', 'geometry']).to_pylist() if r['class'] == 'traffic_signals' for g in [shapely.from_wkb(r['geometry'])] if g.geom_type == 'Point']
    json.dump({'release': '2026-12-16.0', 'signals': sorted(out)}, open(SJ, 'w'), separators=(',', ':'))

east = unary_union([Polygon(p).buffer(0) for p in json.load(gzip.open(os.path.join(ROOT, 'data/overture_east.json.gz'), 'rt'))['district']]).buffer(15)
W = json.load(open(WJ))
W['signals'] = [p for p in json.load(open(SJ))['signals'] if east.contains(Point(p))]
W['schools'] = []
for e in json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))['elements']:
    if e.get('tags', {}).get('amenity') != 'school' or 'geometry' not in e: continue
    g = Polygon([fr(p['lon'], p['lat']) for p in e['geometry'] if p]).buffer(0)
    if g.distance(east) < 60: W['schools'].append([[round(x, 1), round(z, 1)] for x, z in g.simplify(2).exterior.coords][:-1])
json.dump(W, open(WJ, 'w'), ensure_ascii=False, separators=(',', ':'))
print('signals', len(W['signals']), 'schools', len(W['schools']))
