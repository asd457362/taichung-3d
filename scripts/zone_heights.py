#!/usr/bin/env python3
"""Measured heights for all generated houses. Run after zone_real.py and before zone_look.py (it can run again on its own output).

data/real_heights.json.gz: [height in m, outline in scene coordinates] of every building part that stands on one of our plots. Source: 內政部國土測繪中心 三維建物模型 (3D building models, about LOD1),
from the copy at huggingface.co/datasets/yhzkiki/taiwan-nlsc-buildings (harvested October 2026, Government Open Data License 1.0, non-commercial use, credit in index.html).
Writes for every plot that the models cover: h = height of the roof, lv = storeys (OpenStreetMap's number where it fits the height, else ESTIMATED from the height at 3.25 m each),
and up = [[outline, height, storeys], …], the parts that rise out of a lower base (a tower on its podium).
"""
import gzip, json, os, re
from shapely import STRtree, make_valid, unary_union
from shapely.geometry import Polygon
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); poly = lambda p: make_valid(Polygon(p))
H = [(poly(p), h) for h, p in json.load(gzip.open(os.path.join(ROOT, 'data/real_heights.json.gz'), 'rt'))]; T = STRtree([g for g, h in H])
TAG = {}
for e in json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))['elements']:
    t = e.get('tags', {})
    if t.get('name') and re.fullmatch(r'\d+', t.get('building:levels', '')): TAG[t['name']] = int(t['building:levels'])
# modelled by hand, found by name or first corner in the source: their records stay as they are
SRC = '\n'.join(open(os.path.join(d, f)).read() for d, _, F in os.walk(os.path.join(ROOT, 'src')) for f in F if f.endswith('.js'))
CORNER = {(round(float(a), 1), round(float(b), 1)) for a, b in re.findall(r'(-?\d+\.?\d*),\s*(-?\d+\.?\d*)', SRC)}
hand = lambda b: (b['n'] and b['n'] in SRC) or (round(b['p'][0][0], 1), round(b['p'][0][1], 1)) in CORNER
def storeys(h, n=0, hall=False):
    if n and 2.7 <= h / n <= 4.6: return n
    return 1 if hall else max(1, round((h - .7) / 3.25))
def flat(g):  # the biggest simple outline of a shape, a little inside, so that its walls do not lie in those of the base
    g = g.buffer(-.25, join_style='mitre').simplify(.2); g = max(g.geoms, key=lambda q: q.area) if hasattr(g, 'geoms') and len(g.geoms) else g
    return [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords[:-1]] if g.geom_type == 'Polygon' and not g.is_empty else None
for path, name in (('public/world.json', 'buildings'), ('public/zones/central.json', 'b'), ('public/zones/west.json', 'b'), ('public/zones/west_map.json', 'buildings'), ('public/zones/north.json', 'b')):
    path = os.path.join(ROOT, path); W = json.load(open(path)); n = up = kept = new = 0; dif = []
    for b in W[name]:
        b.pop('up', None)
        if b['k'] != 'house' or hand(b): kept += 1; continue
        g = poly(b['p']); A = g.area; P = {}
        for j in T.query(g):
            q = H[j][0].intersection(g)
            if q.area > .03 * A and q.area > 4: P.setdefault(H[j][1], []).append(q)
        P = {h: unary_union(q) for h, q in P.items()}
        if not P or unary_union(list(P.values())).area < .5 * A: continue
        hs = sorted(P); base = max(hs, key=lambda h: P[h].area)
        # what is higher than the base by two storeys or more, on a sizeable part of the plot, is built on top of it
        top = [h for h in hs if h > base + 6.5 and P[h].area > max(45, .12 * A)]
        # a tower that fills most of the plot with a low annexe: the annexe is the base
        low = [h for h in hs if h < base - 6.5 and h > 3 and P[h].area > max(60, .15 * A)] if A > 300 and not top else []
        if low and P[base].area < .8 * A: top = [base]; base = max(low, key=lambda h: P[h].area)
        L = []
        for h in top:
            p = flat(P[h])
            if p and poly(p).area > 40: L.append([p, h, storeys(h)])
        # newer than the models: OpenStreetMap or the 2024 aerial photo (x: 4, sorted by eye) shows a tower where the model has a low house
        most = max([base] + [h for _, h, _ in L]); old = TAG.get(b['n'], 0)
        if (old >= 9 and most < old * 1.9) or (b.get('x') == 4 and b['lv'] >= 9 and most < 14.5): new += 1; continue
        r = b.get('r', ''); lv = storeys(base, TAG.get(b['n'], 0), r[:1] in ('I', 'W') and base < 11 and A > 220); dif.append(abs(lv - b['lv'])); b['lv'] = lv; b['h'] = base; n += 1
        if L: b['up'] = L; up += 1
    json.dump(W, open(path, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(name, os.path.basename(path), len(W[name]), 'plots:', n, 'measured,', up, 'with a tower on a base,', kept, 'by hand or other kinds,', new, 'towers newer than the models; storeys changed by 2 or more:', sum(d > 1 for d in dif), os.path.getsize(path) // 1000, 'K')
