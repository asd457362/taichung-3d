#!/usr/bin/env python3
"""Convert data/osm.json.gz (OpenStreetMap, ODbL) into public/world.json for the scene.

World frame: origin = centre of 臺中驛 (old station); +x runs along the railway
(bearing THETA north of east), +z points to the back of the station (south-east).
"""
import gzip, json, math, random, sys

L0, G0 = 24.136915, 120.68527
KE = 111320 * math.cos(math.radians(L0)); KN = 110900
THETA = math.radians(24.6); C, S = math.cos(THETA), math.sin(THETA)

def fr(p):
    E = (p['lon'] - G0) * KE; N = (p['lat'] - L0) * KN
    return (round(E * C + N * S, 1), round(E * S - N * C, 1))

def area(g):
    return sum(g[i][0] * g[i - 1][1] - g[i - 1][0] * g[i][1] for i in range(len(g))) / 2

def inside(pt, poly):
    x, z = pt; c = False
    for i in range(len(poly)):
        x1, z1 = poly[i]; x2, z2 = poly[i - 1]
        if (z1 > z) != (z2 > z) and x < (x2 - x1) * (z - z1) / (z2 - z1) + x1: c = not c
    return c

def rings(members):
    segs = [[fr(p) for p in m['geometry'] if p] for m in members if m.get('role') == 'outer' and m.get('geometry')]
    out = []
    while segs:
        r = segs.pop(0)
        changed = True
        while r[0] != r[-1] and changed:
            changed = False
            for s in segs:
                if s[0] == r[-1]: r += s[1:]; segs.remove(s); changed = True; break
                if s[-1] == r[-1]: r += s[::-1][1:]; segs.remove(s); changed = True; break
        if len(r) > 3: out.append(r)
    return out

d = json.load(gzip.open('data/osm.json.gz'))
els = d['elements']
nodes = {e['tags'].get('name'): fr(e) for e in els if e['type'] == 'node' and 'tags' in e and 'name' in e['tags']}
SKIP = {'臺中驛', '臺中車站', '帝國製糖廠臺中營業所', '樂成宮'}
WIDTH = {'motorway': 22, 'trunk': 24, 'primary': 20, 'secondary': 14, 'tertiary': 10, 'unclassified': 7, 'residential': 7,
         'living_street': 6, 'service': 4.5, 'pedestrian': 5, 'footway': 2.5, 'path': 2, 'cycleway': 2.5}
random.seed(7)
W = {'theta': 24.6, 'origin': [L0, G0], 'buildings': [], 'roads': [], 'rails': [], 'water': [], 'waterways': [], 'parks': [],
     'railarea': [], 'plazas': [], 'landmarks': {}, 'pois': {}}
lala = None; mall_rel = []
for e in els:
    t = e.get('tags', {})
    if t.get('name') == 'LaLaport 台中' and 'geometry' in e: lala = [fr(p) for p in e['geometry']]

for e in els:
    t = e.get('tags', {}); n = t.get('name', '')
    if e['type'] == 'node':
        continue
    polys = []
    if e['type'] == 'way' and 'geometry' in e:
        g = [fr(p) for p in e['geometry'] if p]
        polys = [g]
    elif e['type'] == 'relation':
        polys = rings(e.get('members', []))
    if not polys: continue
    if n in SKIP or (e['type'] == 'relation' and n == '樂成宮'):
        g = max(polys, key=lambda p: abs(area(p)))
        W['landmarks'][n] = g
        continue
    if 'building' in t or 'building:part' in t:
        if 'building:part' in t and 'building' not in t: continue
        for g in polys:
            if g[0] != g[-1] or len(g) < 4: continue
            g = g[:-1]
            if area(g) < 0: g = g[::-1]
            A = abs(area(g))
            if A < 12: continue
            lv = t.get('building:levels')
            try: lv = int(float(lv))
            except Exception: lv = None
            hgt = None
            try: hgt = round(float(str(t.get('height', '')).replace('m', '').strip()), 1)
            except Exception: hgt = None
            if hgt is not None and lv is None: lv = max(1, round(hgt / 3.2))
            kind = 'house'
            cx = sum(p[0] for p in g) / len(g); cz = sum(p[1] for p in g) / len(g)
            if '倉庫' in n or '20號倉庫' in n: kind = 'warehouse'
            elif n == '臺中轉運中心': kind = 'transfer'
            elif n == '大魯閣新時代' or (lala and inside((cx, cz), lala) and A > 800): kind = 'mall'
            elif t.get('building') in ('temple', 'church') or t.get('amenity') == 'place_of_worship': kind = 'temple'
            elif inside(nodes.get('宮原眼科', (1e9, 1e9)), g): kind = 'brick'
            if lv is None:
                if kind == 'warehouse': lv = 1
                elif kind == 'mall': lv = 6
                elif A < 40: lv = random.randint(1, 2)  # kiosks, stair towers, sheds
                elif A < 120: lv = random.randint(2, 5)
                else: lv = random.randint(3, 12)
            W['buildings'].append({'p': g, 'lv': lv, 'k': kind, 'n': n, **({'h': hgt} if hgt else {})})
        continue
    if 'highway' in t and e['type'] == 'way' and t['highway'] in WIDTH:
        g = polys[0]
        if t.get('area') == 'yes' or t.get('highway') == 'pedestrian' and g[0] == g[-1]:
            W['plazas'].append(g[:-1]); continue
        if t.get('tunnel') == 'yes' or t.get('indoor') == 'yes': continue
        W['roads'].append({'p': g, 't': t['highway'], 'w': WIDTH[t['highway']], 'n': n,
                           'o': 1 if t.get('oneway') == 'yes' else 0, 'l': t.get('lanes', '')})
        continue
    if t.get('railway') in ('rail', 'light_rail') and e['type'] == 'way':
        W['rails'].append({'p': polys[0], 'l': t.get('layer', '0'), 'b': 1 if t.get('bridge') else 0}); continue
    if 'waterway' in t and e['type'] == 'way':
        w = {'river': 22, 'canal': 10, 'stream': 8, 'drain': 6, 'ditch': 3}.get(t['waterway'], 6)
        if n == '綠川': w = 11
        if n == '旱溪': w = 26
        if n == '柳川': w = 11
        W['waterways'].append({'p': polys[0], 'w': w, 'n': n, 'c': 1 if t.get('tunnel') or t.get('covered') else 0}); continue
    if t.get('natural') == 'water' or t.get('water'):
        for g in polys:
            if g[0] == g[-1]: W['water'].append(g[:-1])
        continue
    if t.get('leisure') in ('park', 'garden', 'playground', 'dog_park') or t.get('landuse') in ('grass', 'recreation_ground', 'village_green'):
        for g in polys:
            if g[0] == g[-1]: W['parks'].append(g[:-1])
        continue
    if t.get('landuse') == 'railway':
        for g in polys:
            if g[0] == g[-1]: W['railarea'].append(g[:-1])

for key in ['宮原眼科', '帝國製糖廠', '樂成宮', '新時代購物中心']:
    if key in nodes: W['pois'][key] = nodes[key]
json.dump(W, open('public/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print({k: len(v) for k, v in W.items() if isinstance(v, (list, dict))}, file=sys.stderr)
