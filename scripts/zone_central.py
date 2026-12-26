#!/usr/bin/env python3
"""中區 (Central District) plots → public/zones/central.json, loaded beside world.json and built only near the player (src/core/chunks.js).

usage: python3 scripts/zone_central.py [west] [--extract building.parquet division_area.parquet]    (run order: osm2world.py, zone_infill.py, zone_rivers.py, this)
'west' does the same for the built part of 西區 (zone_west_part.py) → public/zones/west.json (after zone_schools.py, zone_west_map.py and zone_shops.py west; inside the district these plots replace the houses of schools.json).

OSM maps about a third of the old town's houses. The rest of each street front is filled with rows of shophouse plots:
 - streets, channels, mapped buildings, car parks, building sites and parks are real (OSM) and stay clear
 - the plots between them are ESTIMATED: 4.4–5.2 m units, 1–4 to a building, 12–17 m deep, 2–5 storeys
 - footprints from Overture Maps (traced from satellite images) fill the inside of the blocks
Real shop names: scripts/zone_shops.py place.parquet central → data/shops_central.json.gz, copied in here.
"""
import collections, gzip, json, math, os, sys
from shapely import wkb
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); WEST = 'west' in sys.argv; KEY = 'west' if WEST else 'central'; EXT = os.path.join(ROOT, 'data/overture_%s.json.gz' % KEY)
L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
def fr(p):
    E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
    return (round(E * C + N * S, 1), round(E * S - N * C, 1))
def parts(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]
def h01(x, z, k=0):
    s = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return s - math.floor(s)
poly = lambda p: Polygon(p).buffer(0)
from zone_west_part import PART, SOUTH, NORTH, TAKE, S6  # built part of 西區 so far

if '--extract' in sys.argv:
    import pyarrow.parquet as pq
    i = sys.argv.index('--extract')
    A = max((wkb.loads(r['geometry']) for r in pq.read_table(sys.argv[i + 2]).to_pylist() if r['names']['primary'] == ('西區' if WEST else '中區') and r['class'] == 'land'), key=lambda g: g.area)
    if WEST: A = poly([fr(p) for p in A.exterior.coords]).union(SOUTH).union(NORTH).intersection(PART); back = lambda g: poly([fr(p) for p in g.exterior.coords]) if g.geom_type == 'Polygon' else Polygon()
    out = [[fr(p) for p in q.exterior.coords][:-1] for r in pq.read_table(sys.argv[i + 1]).to_pylist() for g in [wkb.loads(r['geometry'])]
           if (back(g).centroid if WEST else g.centroid).within(A) and r['sources'][0]['dataset'] != 'OpenStreetMap' for q in parts(g)]
    json.dump({'release': '2026-12-16.0', 'district': [p if WEST else fr(p) for p in A.exterior.coords][:-1], 'buildings': out}, gzip.open(EXT, 'wt'), separators=(',', ':'))
    print('extract', len(out))

TAKEN = unary_union(TAKE); X = json.load(gzip.open(EXT, 'rt')); W = json.load(open(os.path.join(ROOT, 'public/world.json'))); OSM = json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))['elements']
if WEST:  # side streets, parks and mapped buildings that world.json lacks (scripts/zone_west_map.py)
    M = json.load(open(os.path.join(ROOT, 'public/zones/west_map.json'))); W['roads'] += M['roads']; W['buildings'] = [b for b in W['buildings'] if not Point(sum(q[0] for q in b['p']) / len(b['p']), sum(q[1] for q in b['p']) / len(b['p'])).within(TAKEN)] + M['buildings']; W['parks'] += [p['p'] for p in M['parks']]
D = poly(X['district']); st = collections.Counter()

# ---- ground that stays clear
CAR = ('footway', 'path', 'cycleway', 'steps')
roads = [(LineString(r['p']), r) for r in W['roads'] if len(r['p']) > 1]
near = lambda g: g.intersects(D.buffer(40))
street = [l.buffer(r['w'] / 2 + (1.6 if r['w'] >= 6 else .5), cap_style=2) for l, r in roads if near(l) and r['t'] not in CAR]
street += [l.buffer(r['w'] / 2 + .3, cap_style=2) for l, r in roads if near(l) and r['t'] in CAR]
if WEST: W['waterways'] += [{'p': M['liu']['p'], 'w': 11, 'n': '柳川', 'c': 0}, {'p': M['liu']['mei']['p'], 'w': 9, 'n': '梅川', 'c': 0}]
wet = [LineString(w['p']).buffer(w['w'] / 2 + 3.2) for w in W['waterways'] if len(w['p']) > 1 and not w['c'] and w['n'] != '旱溪'] + [poly(p) for p in W['water']] + ([poly(p).buffer(4) for p in M['liu'].get('may', [])] if WEST else [])
lots = []; openg = [poly(p) for p in W['parks'] + W['plazas'] + W['railarea']] + [LineString(r['p']).buffer(9) for r in W['rails'] if len(r['p']) > 1]
B0 = [poly(b['p']) for b in W['buildings'] if not b.get('s') and len(b['p']) > 2]
if WEST:
    SG = json.load(open(os.path.join(ROOT, 'public/zones/schools.json'))); openg += [poly(c['p']) for c in SG['camp'] + M['camp']] + [poly(M['uni']['p']), poly(M['nchu']['p'])] + [poly(q) for q in M['nchs']['p'] + [M['nchs']['v']] + list(M['nchs']['park'].values())] + [poly([(M['under']['o'][0] + s * M['under']['u'][0] - o * M['under']['u'][1], M['under']['o'][1] + s * M['under']['u'][1] + o * M['under']['u'][0]) for s, o in ((-330, -14), (335, -14), (335, 20), (-330, 20))])]
    openg += [Polygon(p) for p in ([(-488, -420), (-563, -597), (-643, -557), (-693, -537), (-748, -512), (-730, -455), (-663, -473), (-628, -381)],  # 臺中州廳 and 大屯郡役所
              [(-497, -425), (-535, -409), (-525, -388), (-488, -393), (-488, -415)], [(-775, -396), (-750, -404), (-733, -362), (-757, -352)], [(-1235, -55), (-1262, -245), (-1160, -290), (-1062, -60)],  # 臺中市役所, 儒考棚, 國家漫畫博物館
              [(-693, -347), (-573, -393), (-540, -283), (-657, -240)], [(-1063, -90), (-1083, -177), (-883, -250), (-857, -170)],  # 居仁國中, law courts
              [(-853, -563), (-797, -587), (-763, -510), (-817, -483)], [(-853, -157), (-660, -237), (-613, -137), (-570, -30), (-790, -23)], [(-1935, -14), (-1935, 60), (-300, 60), (-300, -10), (-1300, -28)])]  # police station, 大同國小, strip along the railway
    openg += [poly(g['p']) for g in M['open']] + [poly(p) for p in M['lots']] + [Polygon([(-1929, -186), (-1906, -186), (-1904, -134), (-1921, -126), (-1929, -130)]), Polygon([(-1437, -127), (-1415, -136), (-1414, -128), (-1421, -108), (-1433, -109)]),
              Polygon([(-1400, -336), (-1309, -372), (-1254, -218), (-1335, -184)]), Polygon([(-1456, -309), (-1408, -331), (-1383, -270), (-1435, -253)])]  # petrol station, 光明福德祠, prosecutors' building site and the vacant lot beside it up to 三民路 (nothing stands there on the satellite image)
    openg += [Polygon([(-1325, -1657), (-1375, -1540), (-1275, -1497), (-1177, -1540), (-1190, -1600)]), Polygon([(-1510, -1587), (-1380, -1537), (-1320, -1665), (-1470, -1645)])]  # forecourts of 財政部中區國稅局 and 臺中英才郵局
    openg += [Polygon([(-1366, -2118), (-1272, -2076), (-1262, -2098), (-1356, -2140)]), Polygon([(-1257, -2371), (-1329, -2404), (-1356, -2333), (-1290, -2300)])]  # south side of PARK2, pavements round 勤美誠品綠園道
    openg += [Polygon(p) for p in ([(-3891, -67), (-3942, -40), (-3947, -1), (-3975, -36), (-3993, -36), (-3986, 15), (-4002, 45), (-3988, 136), (-3981, 142), (-3911, 128), (-3780, 108), (-3745, 55), (-3700, -8), (-3692, -60), (-3728, -140), (-3805, -120)], [(-4098, 59), (-4094, 86), (-4029, 135), (-4042, 50)], [(-4345, 160), (-4260, 160), (-4075, 184), (-4075, 222), (-4270, 250), (-4345, 236)])]  # 中山醫學大學 and its hospital, both stations 大慶 (zones/south)
    openg += [poly(p) for k, p in M['se']['g'].items()] + [poly(b['p']).buffer(6) for b in M['se']['b'] if b['k'] in ('ci', 'x9')] + [poly(p).buffer(4) for p in M['dz']['river']] + [Polygon([(-697.9, 839.2), (-709, 834), (-719, 848.5), (-701, 855.7), (-695.3, 845.8)])]  # campuses, 慈明寺 and 大智排水 of the nineteenth part
    openg += [poly(p) for p in M['dz']['liu']] + [LineString([(-5023, 250), (-4990, 355), (-4600, 1596)]).buffer(24, cap_style=2), Polygon([(-5040, 230), (-4990, 355), (-4836, 845), (-4765, 1070), (-4807, 1062), (-4822, 1020), (-4866, 900), (-4895, 845), (-5060, 480)])]  # 柳川, viaduct of 環中路 with its side streets, fields and car park west of it
    openg += [Polygon([(-4840, 765), (-4690, 700), (-4640, 740), (-4630, 766), (-4700, 800), (-4822, 838)]), Polygon([(-3847, 882), (-3806, 870), (-3795, 911), (-3835, 927)]), Polygon([(-4816, 868), (-4808, 848), (-4744, 826), (-4742, 846), (-4676, 893), (-4662, 910), (-4700, 1000), (-4715, 1006), (-4755, 1010)])]  # rest of 復興北公園 up to the street, yard of lorries south of 柳川, showroom beside 愛買
    openg += [Polygon(p) for p in ([(-4700, -120), (-4425, -120), (-4425, -40), (-4395, 95), (-4430, 185), (-4700, 185)], [(-4393, 1591), (-4314, 1598), (-4314, 1673), (-4393, 1673)], [(-4193, 1676), (-4125, 1687), (-4125, 1744), (-4193, 1744)], [(-3929, 1819), (-3879, 1819), (-3879, 1866), (-3929, 1866)], [(-4079, 1567), (-3899, 1634), (-3907, 1644), (-3929, 1662), (-4079, 1601)], [(-4068, 1416), (-4007, 1437), (-3971, 1509), (-4014, 1487), (-4079, 1451)], [(-3570, 1791), (-3536, 1801), (-3536, 1884), (-3570, 1884)])]  # fields round 舞蝶橋 and 正德福德祠; cleared land, orchard and meadow at 福田, trees by the river (aerial view of 2024)
    openg += [Polygon([(-1147.8, -727.6), (-1120, -659), (-1078.5, -676), (-1074.5, -685), (-1097.1, -741.2), (-1105.8, -744.4)])]  # 第五市場
    openg += [Polygon([(-2453, -768), (-2471, -777), (-2475, -775), (-2481, -778), (-2484, -770), (-2534, -793), (-2550, -760), (-2551, -755), (-2547, -751), (-2495, -673), (-2467, -736), (-2406, -708), (-2396, -731), (-2410, -728), (-2417, -736), (-2421, -746), (-2430, -754), (-2445, -762), (-2447, -769), (-2452, -772)])]  # forecourt and garden of 靜和醫院
    openg += [Polygon([(-2536.5, -428), (-2527, -424), (-2471, -409), (-2469, -434), (-2476, -437), (-2526, -443), (-2532, -444), (-2568, -451.5), (-2568, -432.5)]), Polygon([(-2520, -455), (-2470, -448.5), (-2470, -453), (-2521, -465.5), (-2528, -467), (-2566, -475), (-2568, -464)])]  # lawns of 柳川 at both ends of 西川景觀人行橋
    openg += [box(-684, 158, -452, 447), box(-998.5, 189.5, -948, 251), box(-1118.5, 322, -1077, 350), box(-1118.5, 352, -1080, 368.5), box(-776, 634, -753, 684)]  # 文化部文化資產園區, 林氏宗祠, 醒修宮 and its square, 城隍廟: modelled by hand (zones/south)
    openg += [Polygon([(-1868, 770), (-1838, 790), (-1806, 804), (-1836, 830), (-2022, 1232), (-2050, 1240), (-2116, 1216), (-1905, 775)]), Polygon([(-1572, 887), (-1531, 905), (-1537, 919), (-1578, 901)])]  # both banks of 綠川 along 興大路, main gate of 中興大學
    GROUNDS = ('hospital', 'school', 'university', 'courthouse', 'police', 'place_of_worship', 'townhall')
BT = STRtree(B0)
for e in OSM:
    t = e.get('tags', {})
    if 'geometry' not in e or len(e['geometry']) < 4: continue
    if WEST and t.get('amenity') in GROUNDS and not t.get('building'):
        g = poly([fr((q['lon'], q['lat'])) for q in e['geometry'] if q])
        if g.intersects(D): openg.append(g); print('ground', t.get('name'), round(g.area))
        continue
    k = 'parking' if t.get('amenity') == 'parking' and t.get('parking', 'surface') == 'surface' else 'site' if t.get('landuse') == 'construction' else None
    if not k: continue
    g = poly([fr((q['lon'], q['lat'])) for q in e['geometry'] if q])
    if not g.centroid.within(D): continue
    openg.append(g); q = g.difference(unary_union(street + wet + [B0[i] for i in BT.query(g)]))
    lots += [{'t': k, 'p': [(round(x, 1), round(z, 1)) for x, z in p.simplify(.4).exterior.coords][:-1]} for p in parts(q) if p.area > 60 and not p.interiors]
# station front, its bus bays and the plaza are built by hand (src/zones/station)
hand = box(-330, -62, 400, 200)
block = parts(D.difference(unary_union(street)).difference(unary_union(wet + openg + [hand])))
if WEST: block = [q for b in block for q in parts(b.buffer(-6.3).buffer(6.5, join_style=2).intersection(b))]  # wide pavements before a school or hospital are not plots
print('blocks', len(block), 'lots', len(lots))

# ---- rows of plots along the street fronts, widest street first
drive = [(l, r) for l, r in roads if r['t'] not in CAR and near(l)]; DT = STRtree([l for l, _ in drive])
def front(m):
    best = (99, None)
    for i in DT.query(Point(m).buffer(16)):
        d = drive[i][0].distance(Point(m)) - drive[i][1]['w'] / 2
        if d < best[0]: best = (d, drive[i][1])
    return best
REAL = [poly(p) for p in X['buildings']] if WEST else []; RT = STRtree(REAL)  # north of the railway in the eighteenth part many blocks are still empty: rows only where houses are seen from above
bare = lambda q: WEST and S6.contains(q.centroid) and sum(REAL[i].intersection(q).area for i in RT.query(q)) < .3 * q.area
E = []
for bi, b in enumerate(block):
    if b.area < 60: continue
    p = list(Polygon(b.exterior).simplify(.8).exterior.coords)
    if Polygon(p).exterior.is_ccw: p = p[::-1]
    for a, c in zip(p, p[1:]):
        L = math.dist(a, c)
        if L < 5: continue
        d, r = front(((a[0] + c[0]) / 2, (a[1] + c[1]) / 2))
        if r is None or d > 3.5: continue
        E.append((r['w'], L, bi, a, c, r))
E.sort(key=lambda e: (-e[0], -e[1]))
put = []; cells = collections.defaultdict(list); new = []
def hits(g):
    x0, z0, x1, z1 = g.bounds
    return {j for i in range(int(x0 // 25), int(x1 // 25) + 1) for k in range(int(z0 // 25), int(z1 // 25) + 1) for j in cells[i, k]}
def add(g, lv, x):
    g = g.simplify(.25)
    if g.geom_type != 'Polygon' or g.interiors: g = Polygon(max(parts(g), key=lambda q: q.area).exterior)
    p = [(round(a, 1), round(b, 1)) for a, b in g.exterior.coords][:-1]
    if len(p) < 3: return
    if sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))) < 0: p = p[::-1]
    j = len(put); put.append(g); x0, z0, x1, z1 = g.bounds
    for i in range(int(x0 // 25), int(x1 // 25) + 1):
        for k in range(int(z0 // 25), int(z1 // 25) + 1): cells[i, k].append(j)
    new.append({'p': p, 'lv': lv, 'k': 'house', 'n': '', 'x': x})
for w, L, bi, a, c, r in E:
    ux, uz = (c[0] - a[0]) / L, (c[1] - a[1]) / L; nx, nz = -uz, ux
    m = ((a[0] + c[0]) / 2 + nx, (a[1] + c[1]) / 2 + nz)
    if not block[bi].contains(Point(m)): nx, nz = -nx, -nz
    s, k = 0, 0; row = h01(a[0], a[1], 1)
    while s < L - 3.6:
        u = 4.4 + .8 * h01(a[0] + k, a[1], 2); n = 1 + int(h01(a[0], a[1] + k, 3) ** 1.6 * 4) if w >= 6 else 1 + int(h01(a[0], a[1] + k, 3) * 2)
        e = min(L, s + u * n); e = L if L - e < 3.6 else e; dep = (15 if w >= 10 else 13 if w >= 6 else 10) + 2.5 * h01(a[0] + k, a[1], 4)
        q = Polygon([(a[0] + ux * t + nx * o, a[1] + uz * t + nz * o) for t, o in ((s, 0), (e, 0), (e, dep), (s, dep))]).intersection(block[bi])
        cut = [B0[i].buffer(.05) for i in BT.query(q)] + [put[j].buffer(.03) for j in hits(q)]
        if cut: q = q.difference(unary_union(cut))
        q = max(parts(q) or [Polygon()], key=lambda g: g.area)
        # keep it only if it still has a street front and is not a sliver
        f = LineString([(a[0] + ux * s, a[1] + uz * s), (a[0] + ux * e, a[1] + uz * e)]).buffer(.4)
        if q.area > 26 and not bare(q) and q.intersection(f).area > .4 * 3 and not q.buffer(-1.5).is_empty and q.area > .5 * (R := q.minimum_rotated_rectangle).area and min(math.dist(*list(R.exterior.coords)[i:i + 2]) for i in (0, 1)) > 4 \
                and block[bi].intersection(q.centroid.buffer(9)).area > 130:  # not on the strip between a street and a channel
            h = h01(a[0] + k * 7, a[1], 5); lv = 3 + int(h * 2.6) if w >= 10 else 3 + int(h * 2.2) if w >= 6 else 2 + int(h * 2.5)  # the generator draws 1-2 storeys as plain cottages, so street rows start at 3
            if w >= 10 and q.area > 170 and h01(a[0], a[1] + k, 6) < .16: lv = 6 + int(h * 6)
            add(q, lv, 1); st['front'] += 1
        else: st['no room'] += 1
        s, k = e, k + 1
free = unary_union(block)
for p in sorted(X['buildings'], key=lambda p: -poly(p).area):
    g = poly(p); A0 = g.area
    if A0 < 30 or not g.intersects(free): continue
    g = g.intersection(free); cut = [B0[i].buffer(.3) for i in BT.query(g)] + [put[j].buffer(.3) for j in hits(g)]
    if cut: g = g.difference(unary_union(cut))
    g = max(parts(g) or [Polygon()], key=lambda q: q.area)
    if g.area < max(40, .55 * A0) or g.buffer(-2).is_empty: continue
    c = g.centroid; add(g, 2 + int(h01(c.x, c.y, 7) * 2.7), 2); st['inside'] += 1
sh = os.path.join(ROOT, 'data/shops_%s.json.gz' % KEY); shops = json.load(gzip.open(sh, 'rt'))['places'] if os.path.exists(sh) else []
out = {'district': [(round(x), round(z)) for x, z in D.simplify(3).exterior.coords][:-1], 'b': new, 'lots': lots, 'shops': shops}
os.makedirs(os.path.join(ROOT, 'public/zones'), exist_ok=True); f = os.path.join(ROOT, 'public/zones/%s.json' % KEY)
json.dump(out, open(f, 'w'), ensure_ascii=False, separators=(',', ':')); print(dict(st), len(new), 'plots', len(shops), 'shops', os.path.getsize(f))
