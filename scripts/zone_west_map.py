#!/usr/bin/env python3
"""Map features of 西區 that public/world.json lacks → public/zones/west_map.json, merged into WORLD by src/core/west_data.js before anything is built.

usage: python3 scripts/zone_west_map.py segment.parquet building.parquet land_use.parquet    (Overture Maps, cut to the city centre; run before zone_shops.py west and zone_central.py west)

world.json was cut from OpenStreetMap along the edge of the old town: west of 民生路 many side streets, small parks and mapped buildings are missing.
Only OpenStreetMap features are taken, and only those not in world.json yet. Footways are left out (crossings and pavements are made by the kit).
"""
import json, math, os, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
def fr(p):
    E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
    return (round(E * C + N * S, 1), round(E * S - N * C, 1))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from zone_west_part import PART
WIDTH = {'primary': 20, 'secondary': 14, 'tertiary': 10, 'unclassified': 7, 'residential': 7, 'living_street': 6, 'service': 4.5, 'pedestrian': 5}  # as in osm2world.py
LANES = {'五權路': '2', '林森路': '4'}  # per way, as world.json has them elsewhere on these roads
LEVELS = {'長億實業大樓': 12, '西區區公所': 4, '師院美術大廈': 12}
W = json.load(open(os.path.join(ROOT, 'public/world.json')))
name = lambda r: (r['names'] or {}).get('primary') or ''
osm = lambda r: r['sources'][0]['dataset'] == 'OpenStreetMap'
old = [LineString(r['p']) for r in W['roads'] if len(r['p']) > 1 and r['t'] in WIDTH]; had = unary_union([l.buffer(3) for l in old if l.intersects(PART.buffer(80))])
near = PART.buffer(45); roads = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in WIDTH: continue
    p = [fr(q) for q in wkb.loads(r['geometry']).coords]; l = LineString(p)
    if not l.intersects(PART) or l.centroid.y > -380: continue  # the south end is complete
    # drop the parts already in world.json, edge by edge, and what lies far outside
    run = []; runs = []
    for a, b in zip(p, p[1:]):
        e = LineString([a, b])
        if e.length and e.intersection(had).length < .8 * e.length and e.intersects(near): run = run or [a]; run.append(b)
        elif run: runs.append(run); run = []
    if run: runs.append(run)
    if len(runs) > 1 or runs and len(runs[0]) < len(p): print('partly known', name(r), [len(q) for q in runs], 'of', len(p))
    one = any('is_oneway' in (f.get('values') or []) for f in r['road_flags'] or []) or r['class'] in ('primary',)
    for q in runs: roads.append({'p': q, 't': r['class'], 'w': WIDTH[r['class']], 'n': name(r), 'o': int(one), 'l': LANES.get(name(r), '')})
B0 = [Polygon(b['p']).buffer(0) for b in W['buildings'] if len(b['p']) > 2]; BT = STRtree(B0); out = []
for r in pq.read_table(sys.argv[2]).to_pylist():
    g = wkb.loads(r['geometry'])
    if not osm(r) or g.geom_type != 'Polygon': continue
    g = Polygon([fr(q) for q in g.exterior.coords]).buffer(0)
    if g.geom_type != 'Polygon' or not g.centroid.within(PART) or g.area < 12: continue
    if sum(B0[i].intersection(g).area for i in BT.query(g)) > .3 * g.area: continue
    p = [(round(x, 1), round(z, 1)) for x, z in g.exterior.coords][:-1]
    if sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))) < 0: p = p[::-1]
    n = name(r); lv = LEVELS.get(n) or r['num_floors'] or (1 if g.area < 40 else 2 if g.area < 120 else 4); out.append({'p': p, 'lv': int(lv), 'k': 'house', 'n': n}); print('building', n, p[0], round(g.area), lv)
P0 = unary_union([Polygon(p).buffer(0) for p in W['parks']]); parks = []
for r in pq.read_table(sys.argv[3]).to_pylist():
    g = wkb.loads(r['geometry'])
    if r['class'] != 'park' or g.geom_type != 'Polygon': continue
    p = [fr(q) for q in g.exterior.coords][:-1]; g = Polygon(p).buffer(0)
    if g.intersects(PART) and g.intersection(P0).area < .3 * g.area: parks.append({'n': name(r), 'p': p}); print('park', name(r), round(g.area), p[0])
f = os.path.join(ROOT, 'public/zones/west_map.json'); json.dump({'roads': roads, 'buildings': out, 'parks': parks}, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(roads), 'roads', len(out), 'buildings', len(parks), 'parks', os.path.getsize(f))
