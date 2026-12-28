#!/usr/bin/env python3
"""Looks of the generated houses. Run last, after zone_heights.py (it can run again on its own output).

v = "front colour": noted by eye from the street, data/street_look.txt; or taken over from such a house in the same row (ESTIMATED).
w = number of the row a house belongs to: houses of 2 to 6 storeys that share a wall and are equally tall (within 0.45 m) were built together and get the same front and colour. ESTIMATED from the measured outlines and heights.
"""
import json, os
from shapely import STRtree
from shapely.geometry import Polygon
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
LOOK = {}
for l in open(os.path.join(ROOT, 'data/street_look.txt')):
    if l[0] != '#': x, z, st, c, *h = l.split(); LOOK[(float(x), float(z), *map(float, h))] = f'{st} {c}'
FILES = [('public/world.json', 'buildings'), ('public/zones/central.json', 'b'), ('public/zones/west.json', 'b'), ('public/zones/west_map.json', 'buildings'), ('public/zones/north.json', 'b')]
D = [(os.path.join(ROOT, f), json.load(open(os.path.join(ROOT, f))), k) for f, k in FILES]; seen = 0; B = []
for f, W, k in D:
    for b in W[k]:
        b.pop('v', None); b.pop('w', None)
        if b['k'] != 'house': continue
        v = LOOK.get((*b['p'][0], b.get('h'))) or LOOK.get(tuple(b['p'][0]))
        if v: b['v'] = v; seen += 1
        if b.get('h') and 2 <= b['lv'] <= 6 and len(b['p']) > 2:
            g = Polygon(b['p']).buffer(0)
            if 25 < g.area < 400: B.append((b, g))
# 北區 has rows of its own and is numbered last, so that the number (and with it the look) of every older row stays
NEW = {id(b) for b in D[-1][1][D[-1][2]]}; OLD = sum(id(b) not in NEW for b, _ in B)
T = STRtree([g for b, g in B]); up = list(range(len(B)))
def root(i):
    while up[i] != i: up[i] = up[up[i]]; i = up[i]
    return i
for i, (b, g) in enumerate(B):
    q = g.buffer(.4)
    for j in T.query(q):
        c, o = B[j]
        # a shared wall: at least 5 m of the outlines run side by side
        if j > i and (j < OLD) == (i < OLD) and c['lv'] == b['lv'] and abs(c['h'] - b['h']) <= .45 and q.intersection(o).area > 5 * .35: up[root(i)] = root(int(j))
R = {}; mates = 0
for i in range(len(B)): R.setdefault(root(i), []).append(i)
R = [r for r in R.values() if len(r) > 1]
for n, r in enumerate(R, 1):
    for i in r: B[i][0]['w'] = n
    # houses next to one that was seen: as built, the row was all the same. Not for fronts that were changed later (sheet cladding, panels). ESTIMATED
    m = [B[i][0]['v'] for i in r if B[i][0].get('v', 'board').split()[0] in ('balc', 'wide', 'pier', 'rib', 'slat', 'fin')]
    if m:
        for i in r:
            if 'v' not in B[i][0]: B[i][0]['v'] = max(sorted(set(m)), key=m.count); mates += 1
for f, W, k in D: json.dump(W, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
print('seen', seen, 'of', len(LOOK), '| rows', len(R), 'with', sum(map(len, R)), 'houses |', mates, 'like the seen house in their row')
