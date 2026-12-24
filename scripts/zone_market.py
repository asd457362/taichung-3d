#!/usr/bin/env python3
"""第二市場, 柳川水岸 and the 興中 car park for src/zones/central/second_market.js and liuchuan.js → public/zones/market.json (needs shapely; run after zone_rivers.py and zone_central.py).
Outlines, lanes inside the market, river, riverside parks and footbridges are OSM; block depth, stall widths, terrace widths and stairs are estimates after press photos."""
import json, math, os
from shapely.geometry import LineString, Polygon, Point, box
from shapely.ops import unary_union, triangulate
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W = json.load(open(os.path.join(ROOT, 'public/world.json'))); CEN = json.load(open(os.path.join(ROOT, 'public/zones/central.json')))
def polys(g, a=.5): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and q.area > a]
def ring(p): return [[round(x, 2), round(z, 2)] for x, z in p.exterior.coords][:-1]
def simple(g, k=0):
    """polygons without holes: cut through the middle of the first hole until none is left"""
    out = []
    for p in polys(g):
        if not p.interiors or k > 60: out.append(p); continue
        x = Polygon(p.interiors[0]).centroid.x; a, b, c, d = p.bounds
        out += simple(p.intersection(box(a - 1, b - 1, x, d + 1)), k + 1) + simple(p.intersection(box(x, b - 1, c + 1, d + 1)), k + 1)
    return out
# ---------- 第二市場 ----------
M = Polygon(next(b['p'] for b in W['buildings'] if b.get('n') == '第二市場')).buffer(0); HEX = Polygon(next(b['p'] for b in W['buildings'] if b.get('n') == '六角樓'))
A, B, C_, D, E_ = (-294.3, -808.1), (-297.4, -799.1), (-376.5, -768.5), (-412.3, -848.1), (-326.4, -884.1)  # corners: 三民路 east end, 三民路 × 臺灣大道, rear corners
strip = lambda a, b, w: LineString([a, b]).buffer(w, cap_style=2).intersection(M)
tall = unary_union([strip(B, C_, 13), strip(C_, D, 12), Point(C_).buffer(14).intersection(M)])  # three storeys on the two main streets
low2 = unary_union([strip(D, E_, 9), strip(E_, A, 8)]).difference(tall.buffer(.05))  # two storeys along the back streets
lanes = [LineString(r['p']) for r in W['roads'] if r['t'] == 'footway' and LineString(r['p']).intersection(M).length > 4]
# the walk around the hexagon and paths that hug the outside do not count as lanes
lanes = [l for l in lanes if not l.is_ring and l.intersection(M.buffer(-3)).length > 4]
# two more lanes, so no shed is deeper than about 20 m (estimated)
LANE = unary_union([l.buffer(1.7, cap_style=2, join_style=2) for l in lanes]); court = HEX.buffer(3.4, join_style=2)
open_ = LANE.union(court)
ARC = unary_union([LineString([B, C_]).buffer(3), LineString([C_, D]).buffer(3), Point(C_).buffer(6.5)])  # open arcade on the two main streets
gt = simple(tall.difference(open_).difference(ARC)); gl = simple(low2.difference(open_)); sheds = M.difference(tall).difference(low2).difference(open_).buffer(-.05)
cells = []
for p in polys(sheds, 6):  # cut deep sheds by extra aisles parallel to 三民路
    ux, uz = (C_[0] - B[0]), (C_[1] - B[1]); L = math.hypot(ux, uz); ux /= L; uz /= L
    cut = []
    for k in range(1, 7):
        o = 13 + 1.5 + k * 14
        a = (B[0] - uz * o, B[1] + ux * o)
        cut.append(LineString([(a[0] - ux * 40, a[1] - uz * 40), (a[0] + ux * 140, a[1] + uz * 140)]).buffer(1.25, cap_style=2))
    aisles = unary_union(cut); cells += simple(p.difference(aisles))
sheds = [p.simplify(.15) for p in cells if p.area > 7]
free = M.difference(unary_union([tall, low2] + sheds + [court]).buffer(.02)).buffer(0)
walls = lambda ps: [[[round(v, 2) for v in q] for q in ring(p)] for p in ps]
market = {'m': ring(M), 'hex': ring(HEX), 'tall': [ring(p) for p in simple(tall)], 'tallg': walls(gt), 'low': [ring(p) for p in simple(low2)], 'lowg': walls(gl), 'shed': walls(sheds), 'lane': [ring(p) for p in simple(free.buffer(.01)) if p.area > 1], 'corner': C_, 'shops': [s for s in CEN['shops'] if M.buffer(5).contains(Point(s[0], s[1]))]}
# ---------- 柳川 between 中正柳橋 and 民權柳橋 ----------
V = W['riv']; parks = [Polygon(W['parks'][i]).buffer(0) for i in (25, 26, 27)]
wt = next(p for p in W['water'] if abs(p[0][0] + 387.5) < 1 and abs(p[0][1] + 1020.9) < 1); WATER = Polygon(wt).buffer(0)
area = unary_union([Polygon(p).convex_hull.buffer(12) for p in W['parks'][25:28]])
drop = [i for i, p in enumerate(V['chan']) if Polygon(p).buffer(0).intersection(WATER).area > .25 * Polygon(p).area]
CH = unary_union([Polygon(V['chan'][i]).buffer(0) for i in drop])
STREAM = WATER.intersection(LineString([(-378, -1020), (-650, -866)]).buffer(90)).buffer(-.6).buffer(.6)  # low water: the surveyed outline
valley = unary_union(parks + [WATER.buffer(4.2)]).buffer(1.5).buffer(-1.5)
lim = box(-660, -1040, -381, -840); valley = max(polys(valley.intersection(lim)), key=lambda p: p.area); valley = Polygon(valley.exterior).simplify(.25)
STREAM = max(polys(STREAM.intersection(valley.buffer(-.1))), key=lambda p: p.area); ISL = [Polygon(r) for r in STREAM.interiors if Polygon(r).area > 6]; STREAM = Polygon(STREAM.exterior).simplify(.3)
S = STREAM.buffer(1.2).buffer(-1.2)
W1, STEP, NS = 2.9, .85, 3
quay = S.buffer(W1).intersection(valley).difference(S); rings = []; prev = S.buffer(W1)
for k in range(NS):
    cur = S.buffer(W1 + STEP * (k + 1)); rings.append([ring(p) for p in simple(cur.difference(prev).intersection(valley))]); prev = cur
lawn = valley.difference(prev); cells = []
x0, z0, x1, z1 = lawn.bounds; g = 2.0
for i in range(int((x1 - x0) / g) + 1):
    for j in range(int((z1 - z0) / g) + 1):
        c = box(x0 + i * g, z0 + j * g, x0 + i * g + g, z0 + j * g + g).intersection(lawn)
        cells += [ring(p) for p in simple(c) if p.area > .02]
# street decks over the valley: 中山柳橋 and 民族柳橋, from footpath to footpath
decks = [[(-470.5, -960.4), (-459.8, -932.8), (-447.6, -937.0), (-459.4, -966.9)][0:4], [(-549.6, -905.0), (-563.4, -899.0), (-551.6, -868.6), (-535.6, -874.8)]]
gnd = {}
for i in range(28):
    for j in range(28):
        c = box(-3500 + i * 250, -3500 + j * 250, -3250 + i * 250, -3250 + j * 250); k = f'{i},{j}'
        if not c.intersects(valley): continue
        have = unary_union([Polygon(p).buffer(0) for p in V['gnd'][k]]).union(CH.intersection(c)) if k in V['gnd'] else c
        gnd[k] = [ring(p) for p in simple(have.difference(valley))]
liu = {'v': ring(valley), 's': ring(S), 'quay': [ring(p) for p in simple(quay)], 'step': rings, 'lawn': cells, 'riser': [[ring(p) for p in polys(S.buffer(W1 + STEP * k))] for k in range(NS)], 'dims': [W1, STEP, NS], 'chan': [ring(p) for p in simple(CH.difference(valley.buffer(.3)))if p.area > 8], 'drop': drop, 'gnd': gnd, 'deck': decks,
       'parks': {str(i): [ring(p) for p in simple(unary_union([Polygon(q).buffer(0) for q in V['parks'].get(str(i), [W['parks'][i]])]).difference(valley))] for i in (25, 26, 27)}}
# ---------- 第二市場（興中）停車場, seven storeys, opened 2025-06-20 ----------
CP = [(-324.1, -1045.3), (-318, -1043.5), (-301.4, -1048.5), (-285.8, -1054.6), (-276.2, -1051.6), (-255, -998.6), (-267, -989.1), (-287.1, -983), (-300, -985.4)]
AN = [(-262.5, -986.4), (-250.5, -991.7), (-245.1, -979.4), (-269, -968.8), (-274.4, -982)]; both = Polygon(CP).union(Polygon(AN))
over = lambda L: [[round(b['p'][0][0], 1), round(b['p'][0][1], 1)] for b in L if Polygon(b['p']).buffer(0).intersection(both).area > .3 * Polygon(b['p']).buffer(0).area]
car = {'p': CP, 'annex': AN, 'drop': over(W['buildings']) + over(CEN['b'])}
f = os.path.join(ROOT, 'public/zones/market.json'); json.dump({'market': market, 'liu': liu, 'car': car}, open(f, 'w'), separators=(',', ':'), ensure_ascii=False)
print('sheds', len(sheds), 'lanes', len(lanes), 'KB', os.path.getsize(f) // 1024, 'drop chan', drop, 'car', car['drop'], 'lawn', len(cells), 'isl', len(ISL))
if __name__ == '__main__' and os.environ.get('PLOT'):
    from PIL import Image, ImageDraw
    def pl(name, bx, s, L):
        im = Image.new('RGB', (int((bx[2] - bx[0]) * s), int((bx[3] - bx[1]) * s)), '#ddd'); d = ImageDraw.Draw(im)
        for ps, col in L:
            for p in ps: d.polygon([((x - bx[0]) * s, (z - bx[1]) * s) for x, z in p], fill=col, outline='#333')
        im.save(name)
    pl('/tmp/ck/mk.png', (-420, -890, -285, -760), 6, [([market['m']], '#fff'), (market['tall'], '#cbb'), (market['tallg'], '#a88'), (market['lowg'], '#8a8'), (market['shed'], '#88c'), (market['lane'], '#fe9'), ([market['hex']], '#c44')])
    pl('/tmp/ck/liu.png', (-690, -1050, -360, -835), 4, [([p for p in W['parks'][25:28]], '#eec'), ([liu['v']], '#7a5'), (liu['lawn'], '#9c7'), ([q for r in rings for q in r], '#dca'), (liu['quay'], '#eed'), ([liu['s']], '#48c'), (decks, '#999'), (liu['chan'], '#f0f')])
