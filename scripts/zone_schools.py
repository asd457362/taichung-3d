#!/usr/bin/env python3
"""School grounds and the houses round them → public/zones/schools.json (src/core/central_data.js, src/kit/school_grounds.js).

usage: python3 scripts/zone_schools.py [--extract building.parquet]    (after zone_infill.py, zone_central.py, zone_park.py)

Real: running tracks and courts (land-use survey, OSM), campus outlines (OSM; the three without one take their street block), footprints of houses (Overture, OSM).
Estimated: lane count, infield turf, court markings where OSM names no sport, stage, fence line, gate spot on the address side, storeys without a mapped number."""
import gzip, json, math, os, sys
from shapely import wkb
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); EXT = os.path.join(ROOT, 'data/overture_schools.json.gz')
L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
def fr(p):
    E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
    return (round(E * C + N * S, 1), round(E * S - N * C, 1))
def parts(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]
def h01(x, z, k=0):
    s = math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453
    return s - math.floor(s)
poly = lambda p: Polygon(p).buffer(0)
rd = lambda ps, n=2: [[round(x, n), round(z, n)] for x, z in ps]
J = lambda f: json.load(open(os.path.join(ROOT, f)))
W = J('public/world.json'); CEN = J('public/zones/central.json'); PARK = J('public/zones/park.json'); OSM = json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))['elements']
if '--extract' in sys.argv:
    import pyarrow.parquet as pq
    out = []
    for r in pq.read_table(sys.argv[sys.argv.index('--extract') + 1]).to_pylist():
        if r['sources'][0]['dataset'] == 'OpenStreetMap': continue
        g = wkb.loads(r['geometry']); c = fr((g.centroid.x, g.centroid.y))
        if -1750 < c[0] < 900 and -1550 < c[1] < 450:
            for q in parts(g): out.append({'p': [fr(p) for p in q.exterior.coords][:-1], 'lv': r['num_floors'] or (round(r['height'] / 3.3) if r['height'] else 0)})
    json.dump(out, gzip.open(EXT, 'wt'), separators=(',', ':')); print('extract', len(out))
roads = [(LineString(r['p']), r) for r in W['roads'] if len(r['p']) > 1]; CAR = ('footway', 'path', 'cycleway', 'steps', 'pedestrian')
street = unary_union([l.buffer(r['w'] / 2 + .4, cap_style=2) for l, r in roads if r['t'] not in CAR])
osm = lambda e: poly([fr((q['lon'], q['lat'])) for q in e['geometry'] if q])
way = {e['id']: e for e in OSM if e.get('geometry') and len(e['geometry']) > 3}
# ---------- campuses: name, OSM way (or None: the street block round a point), street of the address
CAMP = [('臺中市東區臺中國民小學', 282841572, '臺中路'), ('國立臺中家商', 284562557, '和平街'), ('國立中興大學附屬臺中高級農業職業學校', 288628110, '臺中路'), ('臺中市東區大智國民小學', 288628115, '大智路'),
        ('臺中市東區進德國民小學', 344624487, '進化路'), ('臺中市東區樂業國民小學', 344746243, '樂業路'), ('臺中市立光明國民中學', 331613655, '自由路一段'), ('臺中市西區忠孝國民小學', 139029007, '三民路一段'),
        ('臺中市西區大同國民小學', 202795279, '自由路一段'), ('國立臺中女子高級中學', 202795278, '自由路一段'),
        ('臺中市東區成功國民小學', [(1180, 612), 1], '旱溪西路一段'), ('臺中市立育英國民中學', [(1180, 612), -1], '育英路'), ('臺中市東區力行國民小學', [(1353.3, -1160.8), (1495.8, -1086.8), (1435.3, -945.6), (1284, -1012.9)], '進化路')]  # 成功國小 and 育英國中 share a block: cut between their buildings; 力行國小: traced round its buildings
tk = [l for l in W['lots'] if l['t'] == 'track']; blds = [b for b in W['buildings'] if not b.get('s')]; BP = [poly(b['p']) for b in blds]; BT = STRtree(BP)
camp = []; shapes = []
for n, k, st in CAMP:
    if isinstance(k, int): g = osm(way[k])
    else:
        if len(k) == 4: g = poly(k).difference(street)
        else:
            face = box(990, 290, 1530, 970).difference(street); g = next(p for p in parts(face) if p.contains(Point(1273, 551))); (x, z), sd = k; v, u = (.9126, .4089), (-.4089, .9126)  # v across the block, u along it
            g = g.buffer(-1.5).buffer(1.2).intersection(poly([(x - v[0] * 300, z - v[1] * 300), (x + v[0] * 300, z + v[1] * 300), (x + v[0] * 300 - sd * u[0] * 500, z + v[1] * 300 - sd * u[1] * 500), (x - v[0] * 300 - sd * u[0] * 500, z - v[1] * 300 - sd * u[1] * 500)]))
    g = Polygon(max(parts(g), key=lambda q: q.area).exterior).simplify(.6); own = [r for r in roads if r[1]['n'].replace('台', '臺').startswith(st) and r[0].distance(g) < 45]
    p = list(g.exterior.coords)[:-1]; gate = None
    if own:
        R = unary_union([r[0] for r in own]); best = (1e9, None)
        for a, b in zip(p, p[1:] + p[:1]):
            L = math.dist(a, b)
            for t in range(8, int(L) - 7, 2):
                q = (a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L); d = R.distance(Point(q)) + abs(t - L / 2) / L * 6 + (30 if any(BP[i].distance(Point(q)) < 3.5 for i in BT.query(Point(q).buffer(4))) else 0)
                if d < best[0]: best = (d, q)
        gate = best[1]
    print(n, round(g.area), 'gate', gate, sorted({r[1]['n'] for r in own}))
    camp.append({'n': n, 'p': rd(g.exterior.coords, 1)[:-1], 'gate': gate and rd([gate], 1)[0]}); shapes.append(g)
# ---------- running tracks: a stadium fitted to the mapped outline; what sticks out are the sprint straights
def oval(g):
    core = max(parts(g.buffer(-7).buffer(7)), key=lambda q: q.area); m = core.minimum_rotated_rectangle; q = list(m.exterior.coords); a, b = math.dist(q[0], q[1]), math.dist(q[1], q[2]); i = 0 if a > b else 1
    L, R = max(a, b), min(a, b) / 2; u = ((q[i + 1][0] - q[i][0]) / L, (q[i + 1][1] - q[i][1]) / L); c = m.centroid
    lanes = 8 if R > 34 else 6 if R > 21 else 5 if R > 17 else 4; s = L / 2 - R
    st = LineString([(c.x - u[0] * s, c.y - u[1] * s), (c.x + u[0] * s, c.y + u[1] * s)]).buffer(R); ch = []
    for q in parts(g.difference(st.buffer(.6))):
        if q.area < 25: continue
        m = [((x - c.x) * u[0] + (z - c.y) * u[1], -(x - c.x) * u[1] + (z - c.y) * u[0]) for x, z in q.exterior.coords]; a0, a1 = min(p[0] for p in m), max(p[0] for p in m); b0, b1 = min(p[1] for p in m), max(p[1] for p in m)
        if a1 - a0 > 7 and b1 - b0 < 14: ch.append([round(v, 1) for v in (a0, a1, b0, b1)])
    return {'c': [round(c.x, 1), round(c.y, 1)], 'u': [round(u[0], 4), round(u[1], 4)], 's': round(s, 1), 'r': round(R, 1), 'n': lanes, 'ch': ch}, st
tracks = []; TS = []
for g in [poly(l['p']) for l in tk] + [osm(way[1240686937])] + [poly(PARK['track'][0])] + [poly(p) for p in W['parks'] if poly(p).area < 4500 and poly(p).distance(Point(-704, -90)) < 25]:
    o, st = oval(g); tracks.append(o); TS.append(st); print('track', o, round(g.symmetric_difference(st).area / g.area, 2))
# ---------- courts
SP = {'basketball': 0, 'volleyball': 1, 'tennis': 2}; DIM = [(28, 15, 2), (18, 9, 2.5), (23.8, 11, 3)]; courts = []; pit = []
src = [(osm(e), e['tags'].get('sport')) for e in OSM if e.get('geometry') and len(e['geometry']) > 3 and e.get('tags', {}).get('leisure') == 'pitch' and e['tags'].get('sport') in (None, 'basketball', 'volleyball', 'tennis')]
src = [q for q in src if any(s.buffer(6).contains(q[0].centroid) for s in shapes)] + [(poly(l['p']), None) for l in W['lots'] if l['t'] == 'pitch' and any(s.buffer(6).contains(poly(l['p']).centroid) for s in shapes)]
for g, sp in src:
    if g.area < 90 or any(g.intersection(o).area > .3 * min(g.area, o.area) for o in pit): continue
    pit.append(g); m = g.minimum_rotated_rectangle; q = list(m.exterior.coords); a, b = math.dist(q[0], q[1]), math.dist(q[1], q[2]); i = 0 if a > b else 1; L, D = max(a, b), min(a, b); u = ((q[i + 1][0] - q[i][0]) / L, (q[i + 1][1] - q[i][1]) / L); c = m.centroid
    if sp is None: sp = 'basketball' if L > 21 and D > 11 else 'volleyball'
    k = SP[sp]; l, d, mg = DIM[k]; best = None
    for turn in (0, 1):
        A, B = (L, D) if not turn else (D, L); n, r = max(1, int((A + mg) // (l + mg))), max(1, int((B + mg) // (d + mg)))
        f = min(1, A / (n * (l + 1)), B / (r * (d + 1)))
        if f > .55 and (best is None or n * r * f > best[0]): best = (n * r * f, turn, n, r, f)
    cs = []
    if best:
        _, turn, n, r, f = best; v = (-u[1], u[0]); U, V = (u, v) if not turn else (v, (-u[0], -u[1])); A, B = (L, D) if not turn else (D, L)
        for x in range(n):
            for y in range(r):
                s, t = (x + .5) / n * A - A / 2, (y + .5) / r * B - B / 2; cc = (c.x + U[0] * s + V[0] * t, c.y + U[1] * s + V[1] * t)
                if g.buffer(1).contains(Point(cc)): cs.append([round(cc[0], 1), round(cc[1], 1), round(l * f, 1), round(d * f, 1)])
        cs = [q + [round(U[0], 4), round(U[1], 4)] for q in cs]
    courts.append({'p': rd(g.simplify(.3).exterior.coords, 1)[:-1], 'k': k, 'c': cs})
print('courts', len(courts), sum(len(c['c']) for c in courts))
# ---------- stage (司令台): 11 × 5 m beside a long side of the track, where nothing else stands
busy = unary_union([p for p in BP if any(p.distance(t) < 60 for t in TS)] + pit + [street]); allT = unary_union(TS)
for o, st in zip(tracks, TS):
    v = (-o['u'][1], o['u'][0]); best = None
    for sd in (1, -1):
        for a in (0, 6, -6, 12, -12, 18, -18):
            for d in (2.5, 4, 6, 9):
                w = o['r'] + d + 2.5; q = (o['c'][0] + o['u'][0] * a + v[0] * sd * w, o['c'][1] + o['u'][1] * a + v[1] * sd * w)
                if any(b0 - 1 < sd * w + 3 and b1 + 1 > sd * w - 3 and a0 < a + 7 and a1 > a - 7 for a0, a1, b0, b1 in o['ch']): continue
                g = LineString([(q[0] - o['u'][0] * 5.5, q[1] - o['u'][1] * 5.5), (q[0] + o['u'][0] * 5.5, q[1] + o['u'][1] * 5.5)]).buffer(2.6, cap_style=2)
                if g.buffer(1).intersects(busy) or not any(s.contains(g) for s in shapes): continue
                k = abs(a) + d * 2
                if best is None or k < best[0]: best = (k, q, sd)
    if best: o['stage'] = [round(best[1][0], 1), round(best[1][1], 1), best[2]]
print('stages', sum('stage' in o for o in tracks), 'of', len(tracks))
# ---------- fences: campus outline without the parts at houses, streets and gates
gates = [Point(c['gate']).buffer(5) for c in camp if c['gate']]; keep = []
for c, g in zip(camp, shapes):
    ring = LineString(list(g.buffer(-.3).exterior.coords)); near = [BP[i].buffer(.6) for i in BT.query(g.buffer(5))]
    side = []; p = c['p']
    for a, b in zip(p, p[1:] + p[:1]):
        L = math.dist(a, b); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if L > 60 and (not c['gate'] or math.dist(m, c['gate']) > 30): side.append(Point(m).buffer(2.4))
    r = ring.difference(unary_union(near + gates + side + [street.intersection(g.buffer(5)), allT.buffer(.5)] + pit + [LineString(q['p']).buffer(q['w'] / 2 + .8) for l, q in roads if q['t'] in CAR and l.distance(g) < 3]))
    c['fence'] = [rd(l.simplify(.2).coords, 1) for l in (r.geoms if hasattr(r, 'geoms') else [r]) if l.length > 2.5]
# ---------- houses round the grounds that lie outside 東區 and 中區
D = unary_union([poly(CEN['district'])] + [poly(p) for p in W['east']]).buffer(0); park = poly(PARK['park'])
area = unary_union([s.buffer(260) for s in shapes if not D.contains(s.centroid)] + [park.buffer(260)]).difference(D.buffer(1)); area = area.buffer(25).buffer(-25)
rail = unary_union([LineString(r['p']).buffer(9) for r in W['rails'] if len(r['p']) > 1]); wet = unary_union([LineString(w['p']).buffer(w['w'] / 2 + 3) for w in W['waterways'] if len(w['p']) > 1 and not w['c']] + [poly(p) for p in W['water']])
hand = unary_union([box(-560, 13, 705, 75), box(-330, -62, 400, 200)]); solid = unary_union([street, rail, wet, hand, allT, park] + pit + [poly(p) for p in W['parks'] if poly(p).intersects(area)])
CB = [poly(b['p']) for b in CEN['b']]; CT = STRtree(CB); new = []; put = []; 
for b in sorted(json.load(gzip.open(EXT, 'rt')), key=lambda b: -poly(b['p']).area):
    g = poly(b['p']); A0 = g.area
    if A0 < 30 or not area.contains(g.centroid): continue
    cut = [BP[i].buffer(.2) for i in BT.query(g)] + [CB[i].buffer(.2) for i in CT.query(g)] + [q.buffer(.2) for q in put if q.distance(g) < 1]
    g = g.difference(solid).difference(unary_union(cut)); g = max(parts(g) or [Polygon()], key=lambda q: q.area)
    if g.area < max(30, .5 * A0) or g.buffer(-1.6).is_empty: continue
    g = Polygon(g.exterior).simplify(.25); p = [(round(a, 1), round(c, 1)) for a, c in g.exterior.coords][:-1]
    if len(p) < 3: continue
    if sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))) < 0: p = p[::-1]
    c = g.centroid; sch = any(s.contains(c) for s in shapes); h = h01(c.x, c.y, 7); lv = b['lv'] or (4 if sch and A0 > 250 else 1 + int(h * 2) if A0 < 60 else 2 + int(h * 3) if A0 < 260 else 3 + int(h * 3) if A0 < 700 else 4 + int(h * 4))
    put.append(g); new.append({'p': p, 'lv': int(lv), 'k': 'house', 'n': '', 'x': 1, **({'tg': 'school'} if sch else {})})
# the corner of 臺中公園 with its running track: lawn up to the streets, a row of trees along them (tree spots estimated)
turf = next(p for p in parts(box(-60, -1100, 420, -600).difference(unary_union([street, park])) ) if p.contains(Point(tracks[-2]['c']))); turf = max(parts(turf.buffer(-3).buffer(1)), key=lambda q: q.area); line = max(parts(turf.buffer(-3)), key=lambda q: q.area).exterior; tree = []
for i in range(int(line.length / 8.5)):
    q = line.interpolate(i * 8.5)
    if q.distance(street) < 12 and all(q.distance(o) > 6 for o in TS + [box(0, 0, 1, 1)]) and not any(BP[j].distance(q) < 5 for j in BT.query(q.buffer(5))): tree.append([round(q.x, 1), round(q.y, 1), round(.85 + .3 * h01(q.x, q.y), 2), 0])
print('turf', round(turf.area), [round(v) for v in turf.bounds], 'trees', len(tree))
out = {'camp': camp, 'turf': [rd(Polygon(turf.exterior).simplify(.4).exterior.coords, 1)[:-1]], 'tree': tree, 'tracks': tracks, 'courts': courts, 'b': new, 'area': [rd(q.simplify(4).exterior.coords, 0)[:-1] for q in parts(area) if q.area > 3000]}
f = os.path.join(ROOT, 'public/zones/schools.json'); json.dump(out, open(f, 'w'), ensure_ascii=False, separators=(',', ':')); print('houses', len(new), 'KB', os.path.getsize(f) // 1024, 'area', len(out['area']))
