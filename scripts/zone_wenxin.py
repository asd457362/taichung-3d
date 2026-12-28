#!/usr/bin/env python3
"""文心南路 (南屯區) from the railway to 永春東路, the strip of the city seen from the green line → public/zones/wenxin.json. src/core/metro_data.js merges it.

usage: python3 scripts/zone_wenxin.py segment.parquet land_use.parquet infrastructure.parquet place.parquet nlsc.json
  parquet files: Overture Maps 2026-12-16.0 (OpenStreetMap), cut to 120.635–120.66, 24.115–24.142
  nlsc.json: [outline in scene coordinates, {h, fl}, source file] from huggingface.co/datasets/yhzkiki/taiwan-nlsc-buildings (內政部國土測繪中心 三維建物模型; newer buildings from its list new-buildings)
Real: streets, park, car parks, outlines, heights, shop names. ESTIMATED: storeys where the source has none, fronts and colours (a few noted from the street, LOOK).
"""
import json, math, os, re, sys
from shapely import STRtree, wkb
from shapely.geometry import LineString, Point, Polygon
from shapely.ops import unary_union
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(ROOT, 'public/zones/wenxin.json')
LINE = LineString([(-4050, -230), (-4107, -490), (-4090, -580), (-3796.5, -1180), (-3706, -1370), (-3560, -1670)])
PART = LINE.buffer(150, cap_style='flat'); FAR = LINE.buffer(330)  # beyond PART only the tall blocks, as a skyline
# modelled by hand (zones/south/fengle.js, jingsi.js): the station with its entrance building, 靜思堂
HAND = unary_union([Polygon([(-3891, -1282), (-3918, -1225), (-3834.3, -1184.5), (-3806.4, -1245.4)]), Polygon([(-3781.2, -1246.6), (-3812.4, -1180.3), (-3786.7, -1168.2), (-3755.5, -1234.5)]), Polygon([(-3735.7, -1195.3), (-3766, -1209.5), (-3790, -1158), (-3751.4, -1140)])]).buffer(1)
# seen from the street (views of 2024–2025), by eye: a point in the house → front and colour
LOOK = [(-3876, -1119, 'pier e2ded4'), (-3819, -1026, 'wide 8d8f92'), (-3947, -1095, 'balc 8c7f72'), (-3971, -983, 'clad 4a4c50'), (-3840, -946, 'fin b9bbb8'), (-3859, -975, 'fin 5a5854'), (-3720, -1459, 'pier d8cfbd'), (-3680, -1310, 'balc cfc6b6'), (-3704, -1291, 'balc cfc6b6'), (-3678, -1280, 'balc cfc6b6'), (-3672, -1354, 'wide d9d4c8')]

def main(seg, land, infra, place, nlsc):
    import pyarrow.parquet as pq
    L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
    def fr(p):
        E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
        return (round(E * C + N * S, 1), round(E * S - N * C, 1))
    WIDTH = {'primary': 20, 'secondary': 14, 'tertiary': 10, 'unclassified': 7, 'residential': 7, 'living_street': 6, 'service': 4.5, 'pedestrian': 5}
    name = lambda r: (r['names'] or {}).get('primary') or ''; J = lambda f: json.load(open(os.path.join(ROOT, f)))
    ps = lambda g: [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords][:-1]; big = lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
    def polys(f):
        for r in pq.read_table(f).to_pylist():
            g = wkb.loads(r['geometry'])
            for h in getattr(g, 'geoms', [g]):
                if h.geom_type == 'Polygon': yield r, Polygon([fr(q) for q in h.exterior.coords]).buffer(0)
    # ---- streets, edge by edge, without the ones that are known
    W = J('public/world.json'); WM = J('public/zones/west_map.json'); WE = J('public/zones/west.json'); roads = []
    had = unary_union([LineString(r['p']).buffer(3) for r in W['roads'] + WM['roads'] if len(r['p']) > 1 and r['t'] in WIDTH and LineString(r['p']).intersects(FAR)]); near = PART.buffer(20)
    for r in pq.read_table(seg).to_pylist():
        if r['subtype'] != 'road' or r['class'] not in WIDTH or r.get('subclass') in ('parking_aisle', 'alley', 'driveway'): continue
        p = [fr(q) for q in wkb.loads(r['geometry']).coords]; run, runs = [], []
        if not LineString(p).intersects(PART): continue
        for a, b in zip(p, p[1:]):
            e = LineString([a, b])
            if e.length and e.intersection(had).length < .8 * e.length and e.intersects(near): run = run or [a]; run.append(b)
            elif run: runs.append(run); run = []
        if run: runs.append(run)
        one = any('is_oneway' in (f.get('values') or []) for f in r['road_flags'] or []) or any(a.get('access_type') == 'denied' and (a.get('when') or {}).get('heading') == 'backward' for a in r['access_restrictions'] or [])
        # turning lanes at 三民西路 are narrower than the street
        roads += [{'p': q, 't': r['class'], 'w': 5 if r.get('subclass') == 'link' else {'文心南路': 11.5, '三民西路二段': 9, '永春東路': 8.5}.get(name(r), WIDTH[r['class']]) if one else WIDTH[r['class']], 'n': name(r), 'o': int(one), 'l': ''} for q in runs]
    street = unary_union([LineString(r['p']).buffer(r['w'] / 2 + .4, cap_style='flat') for r in roads])
    # ---- houses: measured outlines; a higher part inside a bigger one becomes the tower on its base
    H = [(Polygon(p).buffer(0), q, f) for p, q, f in json.load(open(nlsc))]; old = unary_union([Polygon(b['p']).buffer(0) for b in WE['b'] + WM['buildings'] if Polygon(b['p']).intersects(FAR)])
    H = [(big(g), float(q['h']), int(q.get('fl') or 0), 'new' in f) for g, q, f in H if g.area > 14 and (g.centroid.within(PART) or g.centroid.within(FAR) and q['h'] > 34)]
    H = sorted((h for h in H if h[0].intersection(HAND).area < .2 * h[0].area and h[0].intersection(old).area < .2 * h[0].area), key=lambda h: (h[3], -h[0].area)); B = []
    storeys = lambda h, n: n if n and 2.6 <= h / n <= 5.2 else max(1, round((h - .7) / 3.25))
    for g, h, fl, new in H:
        q = g.difference(street)
        if q.area < .75 * g.area: continue
        g = Polygon(big(q).exterior).simplify(.25); host = next((b for b in B if b['g'].intersection(g).area > .8 * g.area), None)
        if host:
            if h > host['h'] + 6.5 and g.area > 45:
                t = big(g.intersection(host['g']).buffer(-.25, join_style='mitre')).simplify(.2)
                if t.area > 40: host['up'].append([ps(t), h, storeys(h, 0)])
            continue
        if any(b['g'].intersection(g).area > .25 * g.area for b in B if b['g'].intersects(g)): continue
        if g.geom_type == 'Polygon' and len(g.exterior.coords) > 3: B.append({'g': g, 'h': round(h, 2), 'lv': storeys(h, fl), 'up': []})
    b = []
    for q in B:
        g = q['g']; hall = q['lv'] <= 2 and g.area > 420; shop = g.distance(street) < 14 and q['lv'] <= 7
        o = {'p': ps(g), 'lv': q['lv'], 'k': 'house', 'n': '', 'x': 4, 'r': ('W' if hall else 'M' if shop else 'R') + 'x', 'h': q['h']}
        if q['up']: o['up'] = q['up']
        for x, z, v in LOOK:
            if g.contains(Point(x, z)): o['v'] = v
        b.append(o)
    body = unary_union([q['g'] for q in B] + [HAND]); T = STRtree([q['g'] for q in B])
    # ---- parks and car parks
    parks = [{'n': name(r), 'p': ps(g.difference(HAND.buffer(3)).simplify(.3) if g.difference(HAND.buffer(3)).geom_type == 'Polygon' else big(g.difference(HAND.buffer(3))))} for r, g in polys(land) if r['class'] in ('park', 'garden') and g.intersects(PART) and g.area > 100]; lots = []
    for r, g in polys(infra):
        if r['class'] != 'parking' or not g.centroid.within(PART) or g.area < 150: continue
        g = g.difference(unary_union([body, street])).buffer(-1).buffer(1)
        lots += [{'t': 'parking', 'p': ps(q.simplify(.4))} for q in getattr(g, 'geoms', [g]) if q.area > 60]
    # ---- names over the shops: trades that have a shop front, on the wall that faces the street
    CAT = {'food_and_drink': 0, 'shopping': 1, 'lodging': 4, 'health_care': 3}; shops = []
    for r in pq.read_table(place).to_pylist():
        g = wkb.loads(r['geometry']); p = Point(fr((g.x, g.y))); n = name(r); h = (r['taxonomy'] or {}).get('hierarchy') or []
        if r['confidence'] < .85 or not p.within(PART) or not h or (r['operating_status'] or '').endswith('closed') or len(n) > 16 or re.search(r'[樓F]$|房仲|買屋|老師|工作室|網路|公司|YC|・|｜|@', n): continue
        k = 5 if any('vehicle' in q or 'automotive' in q for q in h) else 2 if any('beauty' in q or 'animal' in q for q in h) else CAT.get(h[0])
        if k is None or not len(T.geometries): continue
        q = B[int(T.nearest(p))]['g']
        if q.distance(p) > 16: continue
        e = q.exterior.interpolate(q.exterior.project(Point(min((s for s in LINE.buffer(12).exterior.coords), key=lambda s: math.dist(s, (p.x, p.y)))))) if p.distance(LINE) < 60 else q.exterior.interpolate(q.exterior.project(p))
        if all(math.dist((e.x, e.y), s[:2]) > 5 and n != s[2] for s in shops): shops.append([round(e.x, 1), round(e.y, 1), n, k])
    json.dump({'district': ps(PART.simplify(1)), 'roads': roads, 'b': b, 'parks': parks, 'lots': lots, 'shops': shops}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(roads), 'streets,', len(b), 'houses,', sum('up' in q for q in b), 'with a tower,', len(parks), 'parks,', len(lots), 'car parks,', len(shops), 'shops', os.path.getsize(OUT) // 1000, 'K')
if __name__ == '__main__': main(*sys.argv[1:6])
