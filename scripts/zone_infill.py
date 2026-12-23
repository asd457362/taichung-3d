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
from shapely.affinity import rotate, scale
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
deck = Polygon([(111.5, -14.2), (59.6, -29.7), (64.6, -46.6), (116.5, -31.1)])  # 站前平台與大階梯（zones/station/front_platform.js）
keep += [night, jw, deck]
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

def square(g):
    """a roof traced from the photo is a blob: give it straight walls"""
    r = g.minimum_rotated_rectangle; k = math.sqrt(max(.5, g.area / r.area)) if r.area else 1
    return scale(r, max(k, .86), max(k, .86))

def rec(g, flag, lv=None, h=None):
    g = g.simplify(.35)
    if g.geom_type != 'Polygon' or g.area < 18: return
    p = [(round(x, 1), round(z, 1)) for x, z in g.exterior.coords][:-1]
    if len(p) < 3: return
    if sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))) < 0: p = p[::-1]
    c = g.centroid
    new.append({'p': p, 'lv': lv or levels(c.x, c.y, g.area), 'k': 'house', 'n': '', **({'h': h} if h else {}), 'x': flag})

# 東區 itself, and the streets just across its border
near = unary_union([D] + [LineString(r['p']).buffer(70) for r in W['roads'] if len(r['p']) > 1 and r['w'] >= 6])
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

# ---- what stands on the remaining ground: NLSC land-use survey + 2024 aerial photo (scripts/zone_landuse.py)
import cv2, numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from zone_landuse import CLASSES, X0, Z0, GW, GH
LU = np.asarray(Image.open(os.path.join(ROOT, 'data/landuse_east.png'))); CV = np.asarray(Image.open(os.path.join(ROOT, 'data/cover_east.png')))
CN = [n for _, n in CLASSES]; isc = lambda *n: np.isin(LU, [i for i, c in enumerate(CN) if c in n])
def burn(gs):
    m = np.zeros((GH, GW), np.uint8)
    for g in gs:
        for q in parts(g):
            t = np.zeros_like(m) if q.interiors else m
            cv2.fillPoly(t, [np.round((np.array(q.exterior.coords) - [X0, Z0]) - .5).astype(np.int32)], 1)
            if q.interiors:
                cv2.fillPoly(t, [np.round((np.array(r.coords) - [X0, Z0]) - .5).astype(np.int32) for r in q.interiors], 0); m |= t
    return m > 0
disc = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1))
opened = lambda m, r: cv2.morphologyEx(m.astype(np.uint8), cv2.MORPH_OPEN, disc(r)) > 0
def comps(m, lo):
    n, l, s, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8), connectivity=4)
    for i in range(1, n):
        x, y, w, h, a = s[i]
        if a >= lo: yield (l[y:y + h, x:x + w] == i), x, y
def outline(m, x, y, tol):
    """mask -> polygons in scene metres, holes included"""
    k = 2; q = cv2.resize(np.pad(m, 1).astype(np.uint8), None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST)
    cs, hi = cv2.findContours(q, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE); out = []
    for j, c in enumerate(cs):
        if hi[0][j][3] >= 0 or len(c) < 3: continue
        f = lambda c: (c[:, 0, :] + .5) / k - 1 + [x + X0, y + Z0]
        hs, h = [], hi[0][j][2]
        while h >= 0:
            if len(cs[h]) > 2: hs.append(f(cs[h]))
            h = hi[0][h][0]
        out += parts(Polygon(f(c), hs).buffer(.25).simplify(tol).buffer(0))
    return out

nr = sum(len(r['p']) > 1 for r in W['roads'])
road = unary_union(keep[:nr])
hand = [poly(W['landmarks'][k]).buffer(2) for k in W['landmarks']] + [temple.buffer(40), night.buffer(10), jw.buffer(8), box(-600, -60, 330, 80)] + [poly(p) for p in W['plazas'] + W['railarea']]
hand += [poly(b['p']).buffer(30) for b in W['buildings'] if b['k'] == 'mall' or b['n'] == '臺中市公有建國零售市場']
R = lambda p, w: LineString(p).buffer(w, cap_style=2)
rails = unary_union([R(r['p'], 7) for r in W['rails'] if len(r['p']) > 1])
Dm = burn(parts(D)) & burn([near.context]); RIV = isc('河道', '堤防')
base = Dm & ~burn(parts(road)) & ~burn(parts(rails)) & ~burn(hand) & ~burn(q for s in stops for q in parts(s.buffer(-1)))
built = burn(poly(b['p']) for b in W['buildings'] if not b.get('s'))
green0 = burn(poly(p) for p in W['parks'] + W['water'])

# 1. plots with a building on the map and a roof on the photo, but nothing in the scene
LIVE = ('純住宅', '兼商業使用住宅', '兼工業使用住宅', '兼其他使用住宅', '零售批發', '服務業'); SHED = ('製造業', '倉儲', '其他建築')
CIVIC = ('政府機關', '宗教', '幼兒園', '醫療保健', '社會福利設施', '一般文化設施', '電力')
gap = base & ~green0 & ~(cv2.dilate(built.astype(np.uint8), disc(1)) > 0)
roofish = cv2.blur((CV == 4).astype(np.float32), (9, 9)) > .3
n0 = len(new); got = []; solid = keep + [poly(b['p']) for b in W['buildings'] if not b.get('s')]; ST = STRtree(solid)
for names, kind in ((LIVE, 'live'), (SHED, 'shed'), (CIVIC, 'civic')):
    for m, x, y in comps(opened(gap & isc(*names) & roofish, 3), 75):
        cv = CV[y:y + m.shape[0], x:x + m.shape[1]][m]
        if (cv == 4).mean() < .42 or (cv == 0).mean() > .3: continue
        c = LU[y:y + m.shape[0], x:x + m.shape[1]][m]; cn = CN[np.bincount(c).argmax()]
        for g in outline(m, x, y, 1.1):
            g = Polygon(g.exterior)
            if g.area < 60: continue
            for q in (cut(g) if kind == 'live' and g.area > 300 else [g]):
                q = square(q); hit = [solid[i] for i in ST.query(q)] + [p for p in got if p.intersects(q)]
                q = max(parts(q.difference(unary_union(hit).buffer(.05))) or [Polygon()], key=lambda p: p.area) if hit else q
                if q.area < 30 or q.buffer(-1.6).is_empty: continue
                got.append(q)
                r = h01(q.centroid.x, q.centroid.y, 6)
                rec(q, 3, None if kind == 'live' and cn != '純住宅' else 2 + int(r * 2.6) if kind == 'live' else 1 + int(r * 1.5) if kind == 'shed' else 2 + int(r * 2))
W['buildings'] += new[n0:]; st['roof'] = len(new) - n0
built = burn(poly(b['p']) for b in W['buildings'] if not b.get('s'))

# OSM still maps some paved-over lots as grass: those park polygons are not drawn (scene keeps drawing order by index)
# 2. ground. Corrections from 2026 satellite pictures: sites finished, started or paved since the survey
FIX = [('parking', 24.14194, 120.68885), ('parking', 24.14125, 120.68860), ('parking', 24.14119, 120.68971), ('parking', 24.14210, 120.68974), ('paved', 24.14125, 120.69053),
       ('dry', 24.14167, 120.68971), ('grass', 24.14260, 120.68840), ('frame', 24.14242, 120.69152), ('frame', 24.14071, 120.68846), ('parking', 24.14071, 120.68890), ('drive', 24.13149, 120.69362), ('drive', 24.13070, 120.69362), ('parking', 24.13140, 120.69437)]
# survey says "under construction", finished by 2026: (lat, lon, radius m) 浩瀚湖濱城, 干城 towers, 轉運中心, 建德街 tower
DONE = [(24.13539, 120.69369, 90), (24.14168, 120.69165, 110), (24.13917, 120.68662, 170), (24.12997, 120.69538, 40)]
seed = {}
for t, la, lo in FIX: x, z = fr((lo, la)); seed[(int(x - X0), int(z - Z0))] = t
flip = [Point(*fr((lo, la))) for t, la, lo in FIX if t != 'grass']
W['pskip'] = [i for i, p in enumerate(W['parks']) if any(poly(p).contains(q) for q in flip)]
green0 = burn(poly(p) for i, p in enumerate(W['parks']) if i not in W['pskip']) | burn(poly(p) for p in W['water'])
lots = []; done = np.zeros_like(built)
def lay(t, g, tol=.3):
    for q in parts(g):
        q = Polygon(q.exterior, [r for r in q.interiors if Polygon(r).area > 25]).simplify(tol)
        if q.is_empty or q.area < 30: continue
        # the scene triangulates simple rings only: slice polygons with holes through each hole
        if q.interiors:
            x0, z0, x1, z1 = q.bounds; hx = Polygon(q.interiors[0]).centroid.x
            for h in (q.intersection(box(x0, z0, hx, z1)), q.intersection(box(hx, z0, x1, z1))): lay(t, h, 0)
        else: lots.append({'t': t, 'p': [(round(x, 1), round(z, 1)) for x, z in q.exterior.coords][:-1]})
def put(t, m, lo=60, r=1, tol=.9):
    global done
    o = opened(m & ~done, r)
    o = (cv2.GaussianBlur(o.astype(np.float32), (0, 0), 1.6) > .5) & ~built  # the survey raster has ragged edges
    for q, x, y in comps(o, lo):
        for g in outline(q, x, y, tol): lay(t, g)
    done |= m
# mapped sports grounds first, then the river, then plot by plot
allb = [poly(b['p']) for b in W['buildings'] if not b.get('s')]; BT = STRtree(allb); taken = []
for t in ('track', 'pitch', 'parking'):
    for e in X['ground']:
        if e['t'] != t: continue
        g = poly(e['p']); g = g.difference(road) if t == 'parking' else g
        near_b = [allb[i] for i in BT.query(g)] + [q for q in taken if q.intersects(g)]
        if near_b: g = g.difference(unary_union(near_b))
        if not g.is_empty: lay(t, g, .4); taken.append(g.buffer(.05))
done |= burn(taken)
hx = [w for w in W['waterways'] if w['n'] == '旱溪' and not w['c']]
RV = RIV & burn(LineString(w['p']).buffer(85) for w in hx) & ~burn(hand)
RV = cv2.morphologyEx(RV.astype(np.uint8), cv2.MORPH_CLOSE, disc(20)) > 0  # bridges cross it
RV &= ~burn(allb)
for q, x, y in comps(opened(RV, 4), 3000):
    for g in outline(q, x, y, 1.5): lay('river', g, 1)
done |= RV
free = base & ~built & ~green0
OPEN = isc('未使用地', '草生地', '人工改變中土地', '興建中', '公園綠地廣場', '停車場及道路設施', '旱田', '水田', '果園', '闊葉林')
for m, x, y in comps(opened(free & OPEN & ~done, 2), 60):
    sl = np.s_[y:y + m.shape[0], x:x + m.shape[1]]
    full = np.zeros_like(done); full[sl] = m
    for k in np.unique(LU[sl][m]):
        for q, qx, qy in comps(full[sl] & (LU[sl] == k), 60):
            s2 = np.s_[y + qy:y + qy + q.shape[0], x + qx:x + qx + q.shape[1]]
            cv = np.bincount(CV[s2][q], minlength=5) / q.sum(); n = CN[k]
            hit = [t for (px, pz), t in seed.items() if 0 <= pz - y - qy < q.shape[0] and 0 <= px - x - qx < q.shape[1] and q[pz - y - qy, px - x - qx]]
            t = hit[0] if hit else None
            if not t and n == '興建中':
                mz, mx = np.argwhere(q).mean(0) + [y + qy + Z0, x + qx + X0]
                if any(math.dist((mx, mz), fr((lo, la))) < r for la, lo, r in DONE): t = 'paved'
            if not t:
                if n in ('旱田', '水田'): t = 'farm'
                elif n == '果園': t = 'orchard'
                elif n == '闊葉林': t = 'wood'
                elif n == '公園綠地廣場': t = 'grass'
                elif n in ('興建中', '人工改變中土地'): t = 'site'
                elif n == '停車場及道路設施': t = 'parking' if q.sum() > 250 and cv2.erode(np.pad(q, 1).astype(np.uint8), disc(5)).any() else 'paved'
                else: t = 'grass' if cv[1] > .3 else 'dry' if cv[2] > .3 else 'paved'
            f2 = np.zeros_like(done); f2[s2] = q; put(t, f2, 60, 1)
# yards of schools, offices, houses and factories: green where the photo is green; unmapped lanes in asphalt
rest = free & ~done & (LU != len(CN) - 1)
put('grass', rest & (cv2.blur((CV == 1).astype(np.float32), (7, 7)) > .5), 60, 2)
put('lane', rest & isc('道路', '省道', '國道'), 80, 1, 1.1)
bays = []
for e in X['ground']:
    if e['t'] != 'bay' or len(e['p']) < 4: continue
    r = list(poly(e['p']).minimum_rotated_rectangle.exterior.coords); (a, b, c) = r[:3]
    if math.dist(a, b) < math.dist(b, c): a, b, c = b, c, r[3]
    m = poly(e['p']).centroid
    if any(allb[i].contains(m) for i in BT.query(m)): continue
    bays.append([round(m.x, 1), round(m.y, 1), round(math.dist(a, b), 1), round(math.dist(b, c), 1), round(math.atan2(-(b[1] - a[1]), b[0] - a[0]), 2)])
# trees where the photo shows crowns, on a jittered 10 m grid
crown = (cv2.blur((CV == 1).astype(np.float32), (5, 5)) > .85) & Dm & ~RV & ~built & ~burn(poly(p) for i, p in enumerate(W['parks']) if i not in W['pskip']) & ~burn(parts(road.buffer(1))) & ~burn(hand)
trees = []; isc_open = isc('旱田', '水田') | burn(poly(l['p']) for l in lots if l['t'] in ('drive', 'parking', 'frame', 'site', 'track', 'pitch', 'lane'))
for gz in range(0, GH, 10):
    for gx in range(0, GW, 10):
        px_, pz_ = gx + int(h01(gx, gz, 1) * 7), gz + int(h01(gx, gz, 2) * 7)
        if px_ < GW and pz_ < GH and crown[pz_, px_] and not isc_open[pz_, px_]: trees.append([px_ + X0, pz_ + Z0, round(.75 + .5 * h01(gx, gz, 3), 2)])
W['east'] = [[(round(x), round(z)) for x, z in Polygon(p).simplify(3).exterior.coords][:-1] for p in X['district']]
W['trees'] = trees; st['trees'] = len(trees)
W['lots'], W['bays'] = lots, bays
W['shops'] = json.load(gzip.open(os.path.join(ROOT, 'data/shops_east.json.gz'), 'rt'))['places']  # real names at their real spot (Overture places)
st['lots'] = str(collections.Counter(l['t'] for l in lots)); st['bays'] = len(bays)
print({t: int(sum(poly(l['p']).area for l in lots if l['t'] == t)) for t in {l['t'] for l in lots}})
json.dump(W, open(WJ, 'w'), ensure_ascii=False, separators=(',', ':'))
print(dict(st), 'total', len(W['buildings']), os.path.getsize(WJ))
