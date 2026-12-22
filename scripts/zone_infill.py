#!/usr/bin/env python3
"""Fill 東區 with the real buildings that OpenStreetMap lacks -> public/world.json

world.json (from osm2world.py) leaves whole blocks of 東區 empty, because nobody has drawn
them in OSM, and holds other blocks as one single footprint although they are rows of shophouses.
This script
  1. appends real footprints from data/overture_east.json.gz (Overture Maps extract, flag "x":1),
  2. cuts oversized untagged footprints into shophouse-sized plots (original gets "s":1 = not
     drawn, the plots carry "x":2),
  3. writes ground areas ("lots": parking, grass, pitches, tracks, bare sites) and mapped parking
     bays ("bays"), drawn by src/zones/east/ground.js.
Storeys are estimates (neither source maps them), except where the extract has a height.
Idempotent: earlier output is removed first. Run order: osm2world.py, zone_bldtags.py, this.

  python3 scripts/zone_infill.py            use the saved extract
  python3 scripts/zone_infill.py --extract building.parquet division_area.parquet land_use.parquet infrastructure.parquet
"""
import collections, gzip, json, math, os, re, sys
from shapely import wkb
from shapely.affinity import rotate
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
EXT = os.path.join(ROOT, 'data/overture_east.json.gz'); WJ = os.path.join(ROOT, 'public/world.json')
L0, G0 = 24.136915, 120.68527
KE = 111320 * math.cos(math.radians(L0)); KN = 110900
TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
def fr(p):
    E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
    return (round(E * C + N * S, 1), round(E * S - N * C, 1))
def parts(g):
    return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]
def h01(x, z, k=0):
    s = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return s - math.floor(s)

if '--extract' in sys.argv:
    import pyarrow.parquet as pq
    i = sys.argv.index('--extract')
    # the biggest polygon called 東區 around here is Taichung's East District
    A = max((wkb.loads(r['geometry']) for r in pq.read_table(sys.argv[i + 2]).to_pylist()
             if r['names']['primary'] == '東區' and r['class'] == 'land'), key=lambda g: g.area)
    out = []
    for r in pq.read_table(sys.argv[i + 1]).to_pylist():
        g = wkb.loads(r['geometry'])
        if not g.centroid.within(A): continue
        for q in parts(g):
            out.append({'p': [fr(p) for p in q.exterior.coords][:-1], 'o': int(r['sources'][0]['dataset'] == 'OpenStreetMap'),
                        'h': r['height'], 'l': r['num_floors'], 'c': r['class'], 'n': (r['names'] or {}).get('primary')})
    ground = []
    want = {'grass': 'grass', 'village_green': 'grass', 'meadow': 'grass', 'farmland': 'grass', 'greenfield': 'grass', 'pitch': 'pitch',
            'track': 'track', 'construction': 'bare', 'brownfield': 'bare', 'parking': 'parking', 'parking_space': 'bay'}
    for f in sys.argv[i + 3:i + 5]:
        for r in pq.read_table(f).to_pylist():
            g = wkb.loads(r['geometry'])
            if r['class'] not in want or not g.intersects(A): continue
            for q in parts(g): ground.append({'t': want[r['class']], 'p': [fr(p) for p in q.exterior.coords][:-1]})
    D = [[fr(p) for p in q.exterior.coords] for q in parts(A)]
    json.dump({'release': '2026-12-16.0', 'district': D, 'buildings': out, 'ground': ground}, gzip.open(EXT, 'wt'), ensure_ascii=False, separators=(',', ':'))
    print('extract', len(out))

X = json.load(gzip.open(EXT, 'rt')); W = json.load(open(WJ))
W['buildings'] = [b for b in W['buildings'] if not b.get('x')]
for b in W['buildings']: b.pop('s', None)
D = unary_union([Polygon(p).buffer(0) for p in X['district']])
poly = lambda p: Polygon(p).buffer(0)

# ---- what new footprints must keep clear of
keep = [(LineString(r['p']).buffer(r['w'] / 2 + (1.2 if r['w'] >= 6 else .4), cap_style=2)) for r in W['roads'] if len(r['p']) > 1]
keep += [LineString(r['p']).buffer(9) for r in W['rails'] if len(r['p']) > 1]
keep += [LineString(r['p']).buffer(r['w'] / 2 + (8 if r['n'] == '旱溪' else 2)) for r in W['waterways'] if not r['c']]
keep += [poly(p) for p in W['water'] + W['railarea']]
keep += [poly(p).buffer(1) for p in W['landmarks'].values()]
# hand-built sites: 樂成宮廟埕 + 戲台, 旱溪夜市, 精武車站, 湧泉公園／糖廠
night = Polygon([(1466, 958), (1556, 999), (1550, 1038), (1460, 999)]).buffer(3)
temple = poly(W['landmarks']['樂成宮']); tc = temple.centroid
jw = LineString([(1660, -620), (1786, -805)]).buffer(17)
keep += [night, jw]
# bus stops and other street furniture placed by zones/east.js
stops = [Point(float(a), float(b)).buffer(3) for a, b in re.findall(r'near: \[([-\d.]+), ([-\d.]+)\]', open(os.path.join(ROOT, 'zones/east.js')).read())]
keep += stops
KT = STRtree(keep)
old = [poly(b['p']) for b in W['buildings']]; OT = STRtree(old)

def levels(x, z, A):
    """東區's old streets are 2-4 storeys, with the odd 華廈; big single halls are sheet-metal sheds"""
    r, q = h01(x, z, 1), h01(x, z, 2)
    if A < 45: return 1 + int(r * 2)
    if A < 260: return 2 + int(r * 2.6)
    if A < 700: return 3 + int(r * 3) if q < .9 else 7 + int(r * 5)
    return 1 if q < .45 else 4 + int(r * 3) if q < .85 else 8 + int(r * 6)

def cut(g):
    """split a block footprint into plots ~9-18 m wide and ~16 m deep along its long side"""
    r = list(g.minimum_rotated_rectangle.exterior.coords); a = max(zip(r, r[1:]), key=lambda e: math.dist(*e))
    ang = math.degrees(math.atan2(a[1][1] - a[0][1], a[1][0] - a[0][0])); o = g.centroid
    q = rotate(g, -ang, origin=o); x0, z0, x1, z1 = q.bounds
    rows = max(1, round((z1 - z0) / 17)); d = (z1 - z0) / rows; out = []
    for j in range(rows):
        x, k = x0, 0
        while x < x1 - .5:
            w = 4.4 * (2 + int(h01(o.x + k, o.y + j, 3) * 3)); e = x + w if x1 - x - w > 4 else x1
            for p in parts(q.intersection(box(x, z0 + j * d, e, z0 + (j + 1) * d))):
                if p.area >= 18: out.append(rotate(p, ang, origin=o))
            x, k = e, k + 1
    return out

def rec(g, flag, lv=None, h=None):
    g = g.simplify(.35)
    if g.geom_type != 'Polygon' or g.area < 18: return
    p = [(round(x, 1), round(z, 1)) for x, z in g.exterior.coords][:-1]
    if len(p) < 3: return
    if sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))) < 0: p = p[::-1]
    c = g.centroid
    new.append({'p': p, 'lv': lv or levels(c.x, c.y, g.area), 'k': 'house', 'n': '', **({'h': h} if h else {}), 'x': flag})

# only where the scene has streets: footprints beyond the road data would stand in a void
near = unary_union([LineString(r['p']).buffer(70) for r in W['roads'] if len(r['p']) > 1 and r['w'] >= 6])
from shapely.prepared import prep
near = prep(near)
new = []; st = collections.Counter(); placed = []
cand = [(poly(b['p']), b) for b in X['buildings']]
cand = sorted((c for c in cand if c[0].area >= 18), key=lambda c: -c[0].area)
for g, b in cand:
    if b['n'] in ('臺中車站', '精武車站', '臺中轉運中心', '樂成宮'): continue
    if not near.contains(g.centroid): st['far'] += 1; continue
    if any(old[i].intersection(g).area > .3 * g.area for i in OT.query(g)): st['have'] += 1; continue
    A0 = g.area; cut_by = [keep[i] for i in KT.query(g)] + [old[i].buffer(.05) for i in OT.query(g)]
    q = max(parts(g.difference(unary_union(cut_by))) or [Polygon()], key=lambda p: p.area) if cut_by else g
    if q.area < max(18, .45 * A0): st['blocked'] += 1; continue
    # drop slivers left between obstacles
    if q.buffer(-1.4).is_empty: st['sliver'] += 1; continue
    placed.append((Polygon(q.exterior), b))
T = STRtree([p for p, _ in placed]); dead = set()
for i, (g, b) in enumerate(placed):
    if any(j < i and j not in dead and placed[j][0].intersection(g).area > .25 * g.area for j in T.query(g)): dead.add(i); st['dup'] += 1
for i, (g, b) in enumerate(placed):
    if i in dead: continue
    for j in T.query(g):
        if j < i and j not in dead: g = max(parts(g.difference(placed[j][0].buffer(.05))) or [Polygon()], key=lambda p: p.area)
    if g.is_empty: continue
    lv = b['l'] or (max(1, round(b['h'] / 3.2)) if b['h'] else None)
    if lv is None and g.area > 420 and h01(*g.centroid.coords[0], 5) < .8:
        for q in cut(g): rec(q, 1)
    else: rec(g, 1, lv, b['h'])
st['new'] = len(new)

# ---- blocks drawn as one footprint
tags = open(os.path.join(ROOT, 'src/gen/bld_tags.js'), encoding='utf8').read(); tags = json.loads(tags[tags.index('({') + 1:tags.rindex('}') + 1])
for b, g in zip(list(W['buildings']), old):
    if b['k'] != 'house' or b['n'] or b.get('h') or g.area < 700 or not g.centroid.within(D): continue
    if tags.get('%g,%g' % tuple(b['p'][0])): continue
    ps = cut(g)
    if len(ps) < 4: continue
    b['s'] = 1; st['cut'] += 1
    for q in ps:
        if not any(p.intersects(q) for p in stops): rec(q, 2)
W['buildings'] += new

# ---- ground
allb = [poly(b['p']) for b in W['buildings'] if not b.get('s')]; BT = STRtree(allb)
road = unary_union(keep[:sum(len(r['p']) > 1 for r in W['roads'])])
wet = unary_union([poly(p) for p in W['water'] + W['railarea'] + W['parks']] + keep[len(W['roads']):])
lots = []
def lay(t, g, tol=.4):
    for q in parts(g):
        q = Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > 60]).simplify(tol)
        if q.is_empty or q.area < 40: continue
        # the scene triangulates simple rings only: slice polygons with holes through each hole
        while q.interiors:
            x0, z0, x1, z1 = q.bounds; hx = Polygon(q.interiors[0]).centroid.x
            for h in (q.intersection(box(x0, z0, hx, z1)), q.intersection(box(hx, z0, x1, z1))): lay(t, h, 0)
            break
        else: lots.append({'t': t, 'p': [(round(x, 1), round(z, 1)) for x, z in q.exterior.coords][:-1]})
taken = []
for t in ('track', 'pitch', 'parking', 'grass', 'bare'):
    for e in X['ground']:
        if e['t'] != t: continue
        g = poly(e['p']); g = g.difference(road).difference(wet) if t not in ('track', 'pitch') else g
        near_b = [allb[i] for i in BT.query(g)]
        if near_b: g = g.difference(unary_union(near_b))
        hit = [q for q in taken if q.intersects(g)]
        if hit: g = g.difference(unary_union(hit))
        if g.is_empty: continue
        lay(t, g); taken.append(g.buffer(.05))
bays = []
for e in X['ground']:
    if e['t'] != 'bay' or len(e['p']) < 4: continue
    r = list(poly(e['p']).minimum_rotated_rectangle.exterior.coords); (a, b, c) = r[:3]
    if math.dist(a, b) < math.dist(b, c): a, b, c = b, c, r[3]
    m = poly(e['p']).centroid
    if any(allb[i].contains(m) for i in BT.query(m)): continue
    bays.append([round(m.x, 1), round(m.y, 1), round(math.dist(a, b), 1), round(math.dist(b, c), 1), round(math.atan2(-(b[1] - a[1]), b[0] - a[0]), 2)])
# large open ground that no source describes: in 東區 (干城, the old sugar and railway land) it is unpaved, not tiled
busy = [g.buffer(34 if b['n'] else 9) for b, g in zip((b for b in W['buildings'] if not b.get('s')), allb)]
site = box(-600, -60, 330, 80)
D2 = D.intersection(unary_union([LineString(r['p']).buffer(110) for r in W['roads'] if len(r['p']) > 1 and r['w'] >= 6]))
v = D2.difference(unary_union(busy + taken + [road, wet, site, temple.buffer(40), night.buffer(10), jw.buffer(25)] + [poly(p) for p in W['plazas']]))
lay('vacant', v.buffer(-11).buffer(9), 1)
W['lots'], W['bays'] = lots, bays
st['lots'] = str(collections.Counter(l['t'] for l in lots)); st['bays'] = len(bays)
json.dump(W, open(WJ, 'w'), ensure_ascii=False, separators=(',', ':'))
print(dict(st), 'total', len(W['buildings']), os.path.getsize(WJ))
