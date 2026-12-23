# Last step for the 東區 plots in public/world.json: closes the seams between neighbouring footprints and tidies the ground.
#   1. infill footprints (b.x) that lie inside another one are dropped (s = 1), self-crossing outlines are repaired
#   2. slits narrower than 0.6 m between neighbours are closed: the later plot follows the outline of the earlier one (OSM outlines never move)
#   3. footprints reaching into a mapped carriageway are cut back to the kerb (f = original first vertex, the key into src/gen/bld_tags.js)
#   4. unmapped lanes (lots 'lane') are smoothed and joined to the streets, so no ragged patches of asphalt are left at the junctions
# Needs shapely. Run after osm2world.py, zone_infill.py, zone_rivers.py (safe to run twice): python3 scripts/zone_seams.py
import json, math, os, collections
from shapely.geometry import Polygon, Point, LineString, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'world.json')
w = json.load(open(F)); SEAM = .6; log = collections.Counter()
EAST = unary_union([Polygon(p).buffer(0) for p in w['east']])
big = lambda g: max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') and len(g.geoms) else g
ring = lambda P: [list(c) for c in P.exterior.coords[:-1]]
def clean(r):                                                             # drop repeated and nearly collinear points
    o = []
    for q in r:
        if not o or math.dist(o[-1], q) > .12: o.append(q)
    if len(o) > 3 and math.dist(o[0], o[-1]) < .12: o.pop()
    k = 0
    while len(o) > 4 and k < len(o):
        a, b, c = o[k - 1], o[k], o[(k + 1) % len(o)]; L = math.dist(a, c)
        if L > .01 and abs((c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0])) / L < .015: o.pop(k)
        else: k += 1
    return o

B = w['buildings']; idx = []
# mapped as houses by the footprint source, but the aerial photo (docs/quality/refs/yongquan_park_aerial.jpg) shows timber decks by the lake: drawn in sugar_factory.js
DECKS = [(625, 190), (657, 218)]
for b in B:
    if b.get('x') and any(math.hypot(sum(q[0] for q in b['p']) / len(b['p']) - x, sum(q[1] for q in b['p']) / len(b['p']) - z) < 2 for x, z in DECKS): b['s'] = 1
for i, b in enumerate(B):
    if b.get('s') or len(b['p']) < 3: continue
    P = Polygon(b['p'])
    if not P.is_valid and b.get('x'):
        P = big(P.buffer(0))
        if P.area > 5: b['p'] = [[round(x, 2), round(y, 2)] for x, y in ring(P)]; log['repaired'] += 1
    P = P if P.is_valid else P.buffer(0)
    if EAST.buffer(60).contains(P.representative_point()): idx.append(i)
G = {i: (lambda P: P if P.is_valid else big(P.buffer(0)))(Polygon(B[i]['p'])) for i in idx}
T = STRtree([G[i] for i in idx]); near = lambda g: [idx[j] for j in T.query(g)]
gone = set()
for i in idx:
    if B[i].get('x'):
        for j in near(G[i]):
            if j != i and j not in gone and G[i].intersection(G[j]).area > .8 * G[i].area and (G[j].area > G[i].area or j < i): B[i]['s'] = 1; gone.add(i); log['inside another'] += 1; break

# --- carriageways
CAR = {'primary', 'trunk', 'secondary', 'tertiary', 'unclassified', 'residential', 'living_street'}
RG = [LineString(r['p']).buffer(r['w'] / 2 - .1, cap_style=2, join_style=2) for r in w['roads'] if len(r['p']) > 1 and r['t'] in CAR and not r.get('b')]
RT = STRtree(RG); KEEP = {'temple', 'mall', 'transfer', 'brick', 'warehouse'}; NAMED = {'精武火車站', '舊臺中後站', '臺中市公有建國零售市場', '天幕空橋'}
for i in idx:
    b = B[i]
    if i in gone or b['k'] in KEEP or b.get('n') in NAMED: continue
    P = G[i]; hit = [RG[j] for j in RT.query(P) if RG[j].intersection(P).area > 1]
    if not hit: continue
    Q = big(P.difference(unary_union(hit)).buffer(-.4, join_style=2).buffer(.4, join_style=2))
    if Q.is_empty or Q.area < max(18, .45 * P.area) or Q.interiors: log['on a street, left as is'] += 1; continue
    if not b.get('x') and 'f' not in b: b['f'] = f"{b['p'][0][0]:g},{b['p'][0][1]:g}"
    b['p'] = [[round(x, 2), round(y, 2)] for x, y in clean(ring(Q.simplify(.1)))]; G[i] = Polygon(b['p']); log['cut back to the kerb'] += 1

# --- seams
def follow(i):
    b, P = B[i], G[i]
    N = [j for j in near(P.buffer(SEAM)) if j != i and j not in gone and (not B[j].get('x') or j < i) and P.distance(G[j]) < SEAM]
    if not N: return
    r, out, moved = b['p'], [], 0
    for k, a in enumerate(r):
        q, bd = a, SEAM
        for j in N:
            d = G[j].exterior.distance(Point(a))
            if .008 < d < bd: e = G[j].exterior; bd = d; q = list(e.interpolate(e.project(Point(a))).coords[0])
            elif d <= .008: q, bd = a, 0
        if q is not a: moved += 1
        out.append(q); c = r[(k + 1) % len(r)]; L = math.dist(a, c)
        if L < 1: continue
        ins = []
        for j in N:
            for v in G[j].exterior.coords[:-1]:
                t = ((v[0] - a[0]) * (c[0] - a[0]) + (v[1] - a[1]) * (c[1] - a[1])) / L; d = abs((v[0] - a[0]) * (c[1] - a[1]) - (v[1] - a[1]) * (c[0] - a[0])) / L
                if .3 < t < L - .3 and .02 < d < SEAM: ins.append((t, list(v)))
        for t, v in sorted(ins, key=lambda q: q[0]): out.append(v); moved += 1
    if not moved: return
    c = clean([[round(x, 2), round(y, 2)] for x, y in out])
    if len(c) < 3: log['seam kept'] += 1; return
    Q = Polygon(c)
    if not Q.is_valid or not .82 < Q.area / P.area < 1.25 or any(Q.intersection(G[j]).area > max(.6, P.intersection(G[j]).area + .3) for j in near(Q) if j != i and j not in gone): log['seam kept'] += 1; return
    b['p'] = c; G[i] = Q; log['followed a neighbour'] += 1
for i in idx:
    if B[i].get('x') and i not in gone: follow(i)

# --- lanes
lots = w['lots']; lane = [Polygon(l['p']).buffer(0) for l in lots if l['t'] == 'lane']
if lane and not w.get('seam'):
    roads = unary_union([LineString(r['p']).buffer(r['w'] / 2) for r in w['roads'] if len(r['p']) > 1 and r['t'] in CAR | {'service'}] ).intersection(EAST.buffer(40))
    houses = unary_union([G[i].buffer(.05) for i in idx if i not in gone]); L = unary_union(lane)
    J = unary_union([L, roads]).buffer(2.6).buffer(-2.6); J = J.difference(roads.buffer(-.6)).intersection(unary_union([L.buffer(6), L])).difference(houses)
    J = J.buffer(-.5).buffer(.5).simplify(.12); rest = [l for l in lots if l['t'] != 'lane']; n = 0
    for g in (J.geoms if hasattr(J, 'geoms') else [J]):
        if g.area < 14: continue
        st = [g]
        while st:                                                         # a patch with holes is cut in two until none is left
            q = st.pop()
            if not q.interiors:
                if q.area > 4: rest.append({'t': 'lane', 'p': [[round(x, 1), round(y, 1)] for x, y in ring(q)]}); n += 1
                continue
            hx = Polygon(q.interiors[0]).centroid.x; x0, y0, x1, y1 = q.bounds
            for h in (box(x0 - 1, y0 - 1, hx, y1 + 1), box(hx, y0 - 1, x1 + 1, y1 + 1)):
                z = q.intersection(h); st += [s for s in (z.geoms if hasattr(z, 'geoms') else [z]) if s.geom_type == 'Polygon']
    log['lane patches'] = f'{len(lane)} -> {n}'; w['lots'] = rest; w['seam'] = 1
json.dump(w, open(F, 'w'), ensure_ascii=False, separators=(',', ':')); print(dict(log))
