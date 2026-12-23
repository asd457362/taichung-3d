#!/usr/bin/env python3
"""Sunken water courses → public/world.json `riv` (run last: after osm2world.py and zone_infill.py; reads and rewrites world.json).

riv.L / riv.R   top of the left and right embankment of the 旱溪, one point per 8 m station; riv.C the stream line on the same stations
riv.path        cycle and foot paths and street edges on the embankment (the slope starts beyond them); riv.bridge  roads crossing the channel
riv.chan        open city channels (綠川, 柳川 …), minus the streets that cross them
riv.edge        slivers between the surveyed channel and L / R; riv.wet  riverbed upstream / downstream of the detailed part
riv.gnd         the flat ground plane, 250 m cells that a channel cuts into ("i,j": polygons); riv.parks  parks cut the same way
"""
import json, math, os
import numpy as np
from shapely.geometry import LineString, MultiLineString, MultiPolygon, Point, Polygon, box
from shapely.ops import linemerge, unary_union

F = os.path.join(os.path.dirname(__file__), '../public/world.json')
W = json.load(open(F)); W.pop('riv', None)
polys = lambda g: [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > .3]
ring = lambda p: [[round(x, 1), round(z, 1)] for x, z in p.exterior.coords][:-1]
def simple(g):
    """polygons without holes (split through each hole), ready for ear clipping"""
    out = []
    for p in polys(g):
        if not p.interiors: out.append(p); continue
        c = Polygon(p.interiors[0]).centroid; x0, z0, x1, z1 = p.bounds
        for half in (box(x0 - 1, z0 - 1, c.x, z1 + 1), box(c.x, z0 - 1, x1 + 1, z1 + 1)): out += simple(p.intersection(half))
    return out

lot = next(l for l in W['lots'] if l['t'] == 'river'); P = Polygon(lot['p']).buffer(0)
han = next(w for w in W['waterways'] if w['n'] == '旱溪')['p']; full = LineString(han)
mid = full.intersection(P); mid = max(mid.geoms, key=lambda g: g.length) if hasattr(mid, 'geoms') else mid
n = int(mid.length // 8); pts = np.array([mid.interpolate(k * 8).coords[0] for k in range(n + 1)])
for _ in range(12): pts[1:-1] = (pts[:-2] + 2 * pts[1:-1] + pts[2:]) / 4
d = np.gradient(pts, axis=0); d /= np.linalg.norm(d, axis=1)[:, None]
for _ in range(8): d[1:-1] = (d[:-2] + 2 * d[1:-1] + d[2:]) / 4
d /= np.linalg.norm(d, axis=1)[:, None]; nm = np.stack([-d[:, 1], d[:, 0]], 1)
def reach(p, v):
    h = LineString([p, p + v * 90]).intersection(P)
    h = min(h.geoms, key=lambda g: g.distance(Point(p))) if hasattr(h, 'geoms') else h
    return max(18, h.length - .4)
wid = np.array([[reach(p, v), reach(p, -v)] for p, v in zip(pts, nm)])
low = wid.copy()
for k in range(len(wid)): low[k] = wid[max(0, k - 2):k + 3].min(0)
for _ in range(3): low[1:-1] = (low[:-2] + 2 * low[1:-1] + low[2:]) / 4
wid = np.minimum(wid, low); L, R = pts + nm * wid[:, :1], pts - nm * wid[:, 1:]
hole = Polygon([*L, *R[::-1]]); print('stations', len(pts), 'width %.0f–%.0f m' % (wid.sum(1).min(), wid.sum(1).max()), 'valid', hole.is_valid, 'z monotone', bool((np.diff(L[:, 1]) > 0).all()))
assert hole.is_valid

LAND = {'cycleway', 'footway', 'path'}; path, bridge = [], []
for r in W['roads']:
    l = LineString(r['p'])
    if not l.intersects(hole): continue
    c = l.intersection(hole); crosses = c.intersects(LineString(pts))
    for g in (c.geoms if hasattr(c, 'geoms') else [c]):
        if g.geom_type != 'LineString' or g.length < 2: continue
        q = [[round(x, 1), round(z, 1)] for x, z in g.coords]
        if crosses and g.length > 40 and (r['t'] not in LAND or g.length < 160): bridge.append({'p': q, 'w': r['w'], 't': r['t'], 'n': r.get('n', '')})
        else: path.append({'p': q, 'w': r['w']})
print('bridges', [(b['n'], b['t']) for b in bridge], 'paths', len(path))

streets = unary_union([LineString(r['p']).buffer(r['w'] / 2 + (1 if r['t'] in LAND else 2.6), cap_style=2) for r in W['roads']])
solid = unary_union([Polygon(b['p']).buffer(.6) for b in W['buildings'] if len(b['p']) > 2 and not b.get('s')] + [Polygon(p).buffer(.5) for p in W['plazas'] if len(p) > 2])
course = unary_union([LineString(w['p']).buffer(w['w'] / 2, cap_style=2) for w in W['waterways'] if not w.get('c') and w['n'] != '旱溪'])
chan = [p for p in polys(course.difference(streets).difference(solid).difference(P.buffer(1))) if p.area > 60 and p.buffer(-2).area > 20]
chan = [q for p in chan for q in simple(p.simplify(.2))]
holes = unary_union([hole, *chan])
gnd = {}
for i in range(28):
    for j in range(28):
        c = box(-3500 + i * 250, -3500 + j * 250, -3250 + i * 250, -3250 + j * 250)
        if c.intersects(holes): gnd[f'{i},{j}'] = [ring(p) for p in simple(c.difference(holes))]
parks = {}
for i, p in enumerate(W['parks']):
    if len(p) < 4: continue
    q = Polygon(p).buffer(0)
    if q.intersection(holes).area > 5: parks[i] = [ring(s) for s in simple(q.difference(holes))]
big = max((Polygon(p).buffer(0) for p in W['water']), key=lambda q: q.intersection(P).area)
out = full.difference(hole.buffer(.5)); out = list(out.geoms) if hasattr(out, 'geoms') else [out]
r1 = lambda A: [[round(float(x), 2), round(float(z), 2)] for x, z in A]
W['riv'] = {'L': r1(L), 'R': r1(R), 'C': r1(pts), 'path': path, 'bridge': bridge, 'chan': [ring(p) for p in chan], 'edge': [ring(p) for p in simple(P.difference(hole))],
            'wet': [ring(p) for p in simple(big.difference(hole).difference(P))], 'line': [[[round(x, 1), round(z, 1)] for x, z in g.coords] for g in out if g.length > 5], 'gnd': gnd, 'parks': parks}
json.dump(W, open(F, 'w'), ensure_ascii=False, separators=(',', ':'))
print('channels', len(chan), 'ground cells', len(gnd), 'parks', len(parks), 'KB', len(json.dumps(W['riv'])) // 1024)
