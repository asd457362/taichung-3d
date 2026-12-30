#!/usr/bin/env python3
"""The strip of the city seen from the green line. src/core/metro_data.js merges it.
  south: 文心南路 (南屯區) from the railway to 永春東路 → public/zones/wenxin.json
  mid: 文心路一段 to 三段 (南屯區, 西屯區, 北屯區) from 永春東路 to 中清路 → public/zones/wenxin_mid.json. Its LOOK is still empty: all fronts there are ESTIMATED
  east: 松竹路一段 and 敦富東街 (北屯區) from the railway to 北屯總站 → public/zones/songzhu_east.json, fronts ESTIMATED too
  north: the railway (北屯區, 潭子區) from 松竹車站 to 頭家厝車站 → public/zones/toujia.json, fronts ESTIMATED too
  west: 建國路 and 高鐵一路 (烏日區) from 九張犁 to 高鐵臺中站 → public/zones/wuri.json, fronts ESTIMATED; also the ground there: paved, grass, river beds, cut open for the ramps of 光日路 (src/zones/wuri/ground.js)

usage: python3 scripts/zone_wenxin.py south|mid|east|north|west segment.parquet land_use.parquet infrastructure.parquet place.parquet nlsc.json
  parquet files: Overture Maps 2026-12-16.0 (OpenStreetMap), cut to 120.635–120.66, 24.115–24.142 (mid: 120.63–120.70, 24.13–24.185; east: 120.695–120.716, 24.176–24.196; north: the same files; west: 120.604–120.648, 24.094–24.126), west also water.parquet as the last file
  nlsc.json: [outline in scene coordinates, {h, fl}, source file] from huggingface.co/datasets/yhzkiki/taiwan-nlsc-buildings (內政部國土測繪中心 三維建物模型; newer buildings from its list new-buildings)
Real: streets, park, car parks, outlines, heights, shop names. ESTIMATED: storeys where the source has none, fronts and colours (a few noted from the street, LOOK).
"""
import json, math, os, re, sys
from shapely import STRtree, wkb
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import substring, unary_union
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); WEST = sys.argv[1:2] == ['west']; EAST = sys.argv[1:2] == ['east']; NORTH = sys.argv[1:2] == ['north']; MID = EAST or NORTH or WEST or sys.argv[1:2] == ['mid']; OUT = os.path.join(ROOT, 'public/zones', 'wuri.json' if WEST else 'toujia.json' if NORTH else 'songzhu_east.json' if EAST else 'wenxin_mid.json' if MID else 'wenxin.json')
LINE = LineString([(-4050, -230), (-4107, -490), (-4090, -580), (-3796.5, -1180), (-3706, -1370), (-3560, -1670)])
if MID: LINE = LineString([(-3560, -1670), (-3448, -1882), (-3170, -2486), (-2799, -3276), (-2575, -3758), (-2532, -3814), (-2210, -4035), (-1868, -4265), (-1652, -4375), (-1435, -4451), (-1105, -4533), (-974, -4549), (-724, -4534), (-425, -4500), (-145, -4455), (341, -4331), (558, -4268), (666, -4210)])
if EAST: LINE = LineString([(3610, -3812), (3691, -3830), (3900, -3743), (4131, -3646), (4207, -3618), (4339, -3567), (4389, -3564), (4434, -3586), (4465, -3631), (4487, -3781), (4545, -4091), (4602, -4389), (4628, -4470)])
if NORTH: LINE = LineString([(3712, -3930), (3900, -4249), (4076, -4544), (4158, -4675), (4349, -4984), (4424, -5101), (4546, -5302), (4650, -5475)])
if WEST: LINE = LineString([(-5494, 399), (-5624, 421), (-5903, 466), (-6013, 482), (-6093, 489), (-6177, 487), (-6220, 482), (-6425, 453), (-6510, 439), (-6581, 421), (-6662, 391), (-6746, 352), (-6827, 304), (-6955, 221), (-7307, 14), (-7405, -41), (-7554, -147), (-7625, -193), (-7884, -345), (-8000, -411)])
PART = LINE.buffer(150, cap_style='flat'); FAR = LINE.buffer(330)  # beyond PART only the tall blocks, as a skyline
# modelled by hand (zones/south/fengle.js, jingsi.js): the station with its entrance building, 靜思堂
HAND = unary_union([Polygon([(-3891, -1282), (-3918, -1225), (-3834.3, -1184.5), (-3806.4, -1245.4)]), Polygon([(-3781.2, -1246.6), (-3812.4, -1180.3), (-3786.7, -1168.2), (-3755.5, -1234.5)]), Polygon([(-3735.7, -1195.3), (-3766, -1209.5), (-3790, -1158), (-3751.4, -1140)])]).buffer(1)
if MID and not EAST and not WEST and not NORTH:  # the seven stations (src/zones/wenxin/): middle, direction towards 北屯總站, then boxes [a0, a1, b0, b1] in that frame
    HAND = []
    for o, u, *Q in [((-3391.5, -2004.8), (.4194, -.9078), (-48, 49, -14, 14), (-42, -28, 9, 24), (-52, -14, 24, 77.5)), ((-3168.7, -2486.2), (.4218, -.9067), (-44, 44, -14, 14), (-38, -19, -23, -9), (-52.5, -12, -48.2, -22)),
        ((-2799.3, -3275.8), (.4233, -.906), (-46, 46, -14, 14), (7, 28, -29, -9), (3.5, 30, -66, -28)), ((-2210.4, -4035.5), (.8314, -.5556), (-65, 65, -14, 14), (13, 27, 12, 30), (7, 93.5, 29, 62.5), (20, 54, -35, -12), (-6, 79, -86.5, -33.5)),
        ((-1506.6, -4429.3), (.9568, -.2908), (-53, 53, -14, 14), (10, 29, -26, -12), (10, 49.5, -56.5, -24.5)), ((-723.6, -4533.9), (.9949, .1007), (-56, 56, -14, 14), (13, 36, -18, -12), (13.5, 83.5, -53.5, -17)),
        ((341.5, -4331.3), (.9674, .2534), (-43, 43, -14, 14), (-37, 38, 12, 39.5))]:
        HAND += [Polygon([(o[0] + a * u[0] - b * u[1], o[1] + a * u[1] + b * u[0]) for a, b in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))]) for a0, a1, b0, b1 in Q]
    HAND = unary_union(HAND).buffer(1)
if EAST:  # 舊社站 with its entrance building, 北屯總站, the depot behind its wall (src/zones/beitun/metro_jiushe.js, metro_main.js)
    HAND = unary_union([Polygon([(4156, -3622), (4165, -3648), (4088, -3677), (4079, -3652)]), Polygon([(4161, -3651), (4184, -3701), (4136, -3722), (4114, -3672)]), Polygon([(4540, -4155), (4562, -4155), (4615, -4360), (4570, -4366), (4530, -4200)]),
        Polygon([(4500, -3935), (4560, -3910), (4700, -4080), (4830, -4190), (4900, -4300), (4900, -4600), (4760, -4600), (4660, -4545), (4610, -4400), (4555, -4150), (4530, -4100)])]).buffer(1)
if NORTH:  # 頭家厝車站 with the open floor below it (src/zones/beitun/toujiacuo.js), in the frame of core/tra_north.js
    HAND = Polygon([(4424.96 + a * .526 + b * .8505, -5101.45 - a * .8505 + b * .526) for a, b in ((-94, -13), (96, -13), (96, 9), (-94, 9))]).buffer(1)
if WEST:  # 九德, 烏日, 高鐵臺中 with their entrance buildings and bridges, the railway stations 烏日 and 新烏日, 台灣高鐵台中站 (src/zones/wuri/); boxes in the frame of each metro station
    HAND = []
    for o, u, *Q in [((-5903.2, 466.4), (.98721, -.15941), (-28, 45, -12, 17), (-23, 23, -35, -11), (-21, -10, 14, 66), (-48, -3, 63, 75)), ((-6874.3, 272.9), (.83877, .54448), (-38, 35, -15, 15), (15, 40.5, -52, -12), (23, 35, 12, 71), (0, 43, 69, 88)),
        ((-7812.5, -302.4), (.85697, .51537), (-84, 98, -13, 11), (-84, 122, 9, 51), (-260, -83, 9, 46), (-54, -5, -57, -11)), ((-7113.73, 154.93), (.8553, .5181), (-12, 58, -5, 5), (-13, 49, 7, 31))]:
        HAND += [Polygon([(o[0] + a * u[0] - b * u[1], o[1] + a * u[1] + b * u[0]) for a, b in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))]) for a0, a1, b0, b1 in Q]
    HAND += [Polygon([(-7506, -528), (-7508, -545), (-7523, -529), (-7594, -429), (-7619, -386), (-7676, -277), (-7727, -270), (-7703, -250), (-7647, -216), (-7600, -200), (-7560, -190), (-7413, -275), (-7475, -330), (-7471, -524)]), Polygon([(-7128, 163), (-7082, 194), (-7088, 206), (-7127, 185)])]
    HAND = unary_union(HAND).buffer(1)
# ramps of 光日路, which passes under the railway and 建國路: from the mouth outwards
RAMPS = [((-6892, 412), (-6920, 454)), ((-6761, 212), (-6733, 170))]; RAMP = unary_union([LineString(r).buffer(7, cap_style='flat') for r in RAMPS])
# stairs of the underpass of 臺鐵烏日站 (src/zones/wuri/tra_wuri.js): open ground
if WEST: RAMP = unary_union([RAMP] + [Polygon([(-7113.73 + a * .8553 - b * .5181, 154.93 + a * .5181 + b * .8553) for a, b in ((a0, b0), (a1, b0), (a1, b1), (a0, b1))]) for a0, a1, b0, b1 in ((-11.1, 5, 8.1, 10.9), (-11.1, 8, -1.4, 1.4))])
# seen from the street (views of 2024–2025), by eye: a point in the house → front and colour
LOOK = [] if MID else [(-3876, -1119, 'pier e2ded4'), (-3819, -1026, 'wide 8d8f92'), (-3947, -1095, 'balc 8c7f72'), (-3971, -983, 'clad 4a4c50'), (-3840, -946, 'fin b9bbb8'), (-3859, -975, 'fin 5a5854'), (-3720, -1459, 'pier d8cfbd'), (-3680, -1310, 'balc cfc6b6'), (-3704, -1291, 'balc cfc6b6'), (-3678, -1280, 'balc cfc6b6'), (-3672, -1354, 'wide d9d4c8')]

def main(seg, land, infra, place, nlsc, water=None):
    import pyarrow.parquet as pq
    L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
    def fr(p):
        E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
        return (round(E * C + N * S, 1), round(E * S - N * C, 1))
    WIDTH = {'primary': 20, 'secondary': 14, 'tertiary': 10, 'unclassified': 7, 'residential': 7, 'living_street': 6, 'service': 4.5, 'pedestrian': 5}
    name = lambda r: ((r['names'] or {}).get('primary') or '').replace('Jhancyu 1st Road', '站區一路'); J = lambda f: json.load(open(os.path.join(ROOT, f)))
    ps = lambda g: [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords][:-1]; big = lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
    def polys(f):
        for r in pq.read_table(f).to_pylist():
            g = wkb.loads(r['geometry'])
            for h in getattr(g, 'geoms', [g]):
                if h.geom_type == 'Polygon': yield r, Polygon([fr(q) for q in h.exterior.coords]).buffer(0)
    # ---- streets, edge by edge, without the ones that are known
    W = J('public/world.json'); WM = J('public/zones/west_map.json'); WE = J('public/zones/west.json'); NO = J('public/zones/north.json') if MID and not WEST else {'roads': [], 'b': []}; WX = J('public/zones/songzhu_east.json') if NORTH else J('public/zones/wenxin.json') if MID and not EAST and not WEST else {'roads': [], 'b': []}; roads = []
    # streets near 九張犁 that src/core/metro_data.js has by hand
    HMADE = [{'t': 'secondary', 'p': p} for p in ([(-5255.9, 356.2), (-5310.6, 364.9), (-5386, 378)], [(-5459, 401.5), (-5364.4, 385.7), (-5253.9, 367.4)], [(-5494.7, 255.9), (-5410.5, 231.7), (-5323.7, 207.7), (-5096.5, 151.6)], [(-5275.9, 290), (-5258.5, 341.1)])] if WEST else []
    had = unary_union([LineString(r['p']).buffer(3) for r in W['roads'] + WM['roads'] + NO['roads'] + WX['roads'] + HMADE if len(r['p']) > 1 and r['t'] in WIDTH and LineString(r['p']).intersects(FAR)]); near = PART.buffer(20)
    for r in pq.read_table(seg).to_pylist():
        lane = NORTH and r['subtype'] == 'road' and (r.get('subclass') == 'alley' or r['class'] == 'footway' and '弄' in name(r))  # the lanes beside the railway
        if lane: r['class'] = 'service'; r['subclass'] = None
        if r['subtype'] != 'road' or r['class'] not in WIDTH or r.get('subclass') in ('parking_aisle', 'alley', 'driveway'): continue
        p = [fr(q) for q in wkb.loads(r['geometry']).coords]; run, runs = [], []
        if not LineString(p).intersects(PART) or EAST and LineString(p).intersection(HAND).length > .5 * LineString(p).length and not name(r): continue
        off = []
        if WEST:  # no underpasses, no ramps and decks round the high-speed station
            for f in r['road_flags'] or []:
                v = f['values']; t = f.get('between') or (0, 1); g = substring(LineString(p), *t, normalized=True)
                if 'is_tunnel' in v or 'is_bridge' in v and g.centroid.x < -7000 and name(r) not in ('建國路', '高鐵一路'): off.append(g.buffer(2, cap_style='flat'))
            off = unary_union(off + [RAMP]); q = LineString(p).difference(off); parts = [list(h.coords) for h in getattr(q, 'geoms', [q]) if h.length > 6]
        for a, b in [e for p in (parts if WEST else [p]) for e in [*zip(p, p[1:]), (None, None)]]:
            if a is None:
                if run: runs.append(run); run = []
                continue
            e = LineString([a, b])
            if e.length and e.intersection(had).length < .8 * e.length and e.intersects(near): run = run or [a]; run.append(b)
            elif run: runs.append(run); run = []
        if run: runs.append(run)
        one = any('is_oneway' in (f.get('values') or []) for f in r['road_flags'] or []) or any(a.get('access_type') == 'denied' and (a.get('when') or {}).get('heading') == 'backward' for a in r['access_restrictions'] or [])
        # turning lanes at 三民西路 are narrower than the street
        roads += [{'p': q, 't': r['class'], 'w': 5 if r.get('subclass') == 'link' else {'文心南路': 11.5, '三民西路二段': 9, '永春東路': 8.5, **{f'文心路{q}段': 10.2 for q in '一二三四'}, '松竹路一段': 8.6, '北屯路': 12.4}.get(name(r), {'primary': 14, 'secondary': 10, 'tertiary': 8}.get(r['class'], WIDTH[r['class']]) if MID else WIDTH[r['class']]) if one else WIDTH[r['class']], 'n': name(r), 'o': int(one), 'l': ''} for q in runs]
    if EAST:  # the pavement in front of 北屯總站 is some 6 m wide (street views)
        for r in roads:
            if r['n'] == '敦富東街': r['p'] = [(round(x - 2, 1), round(z - .4, 1)) if -4360 < z < -4100 else (x, z) for x, z in r['p']]
    if NORTH:  # the lane east of 頭家厝車站 runs along the foot of the houses
        for r in roads:
            if r['t'] == 'service': r['w'] = 4
            if r['n'] == '中山路一段386巷':
                at = lambda p: ((p[0] - 4424.96) * .526 - (p[1] + 5101.45) * .8505, (p[0] - 4424.96) * .8505 + (p[1] + 5101.45) * .526); r['p'] = [(round(x + 1.1, 1), round(z + .7, 1)) if at((x, z))[0] < 110 else (x, z) for x, z in r['p']]
    street = unary_union([LineString(r['p']).buffer(r['w'] / 2 + .4, cap_style='flat') for r in roads])
    # ---- houses: measured outlines; a higher part inside a bigger one becomes the tower on its base
    H = [(Polygon(p).buffer(0), q, f) for p, q, f in json.load(open(nlsc))]; old = unary_union([Polygon(b['p']).buffer(0) for b in WE['b'] + WM['buildings'] + NO['b'] + WX['b'] if Polygon(b['p']).intersects(FAR)])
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
        g = q['g']; hall = q['lv'] <= 2 and g.area > 420 or g.area > 5000; shop = g.distance(street) < 14 and q['lv'] <= 7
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
    if EAST:  # blocks that are still fields (aerial photo)
        for q in ([(4184, -3627), (4255, -3777), (4456, -3685), (4368, -3543)], [(4440, -4354), (4488, -4499), (4603, -4448), (4555, -4330), (4500, -4318)]):
            g = Polygon(q).buffer(-6).difference(unary_union([street.buffer(5), body.buffer(2)] + [Polygon(l['p']).buffer(1) for l in lots])).buffer(-1).buffer(1)
            lots += [{'t': 'grass', 'p': ps(h.simplify(.5))} for h in getattr(g, 'geoms', [g]) if h.area > 150]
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
    more = {}
    if WEST:  # ---- ground in tiles, cut open along the rivers and at the ramps
        riv = [g.simplify(.8) for r, g in polys(water) if r['class'] in ('river', 'stream') and g.area > 1500 and g.intersects(LINE.buffer(1900))]; RIV = unary_union(riv).buffer(0); cut = unary_union([RIV, RAMP])
        urban = unary_union([q['g'].buffer(9) for q in B] + [street.buffer(3), HAND.buffer(6)]).buffer(7).buffer(-7)
        # rings without holes, for a triangulation that knows none
        def rings(g):
            for h in getattr(g, 'geoms', [g]):
                if h.geom_type != 'Polygon' or h.area < .5: continue
                if h.interiors:
                    x0, z0, x1, z1 = h.bounds; c = h.interiors[0].centroid
                    for k in (box(x0, z0, c.x, z1), box(c.x, z0, x1, z1)): yield from rings(h.intersection(k))
                else: yield ps(h)
        near = PART.buffer(60); gr, pv = [], []
        for x in range(-8960, -5440, 160):
            for z in range(-2080, 2400, 160):
                T0 = box(x, z, min(x + 160, -5480), z + 160)
                if not near.intersects(T0): gr += rings(T0.difference(cut)); continue
                for t in (box(x + i, z + k, min(x + i + 80, -5480), z + k + 80) for i in (0, 80) if x + i < -5480 for k in (0, 80)):
                    pv += rings(t.intersection(urban).difference(cut).simplify(.3)); gr += rings(t.difference(unary_union([cut, urban])).simplify(.1))
        w = [q for g in riv for q in rings(g.intersection(box(-8960, -2080, -5400, 2400)))]
        more = {'grass': gr, 'pave': pv, 'river': w, 'ramps': RAMPS}
        print(len(gr), 'pieces of grass,', len(pv), 'paved,', len(w), 'river')
    json.dump({'district': ps(PART.simplify(1)), 'roads': roads, 'b': b, 'parks': parks, 'lots': lots, 'shops': shops, **more}, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':'))
    print(len(roads), 'streets,', len(b), 'houses,', sum('up' in q for q in b), 'with a tower,', len(parks), 'parks,', len(lots), 'car parks,', len(shops), 'shops', os.path.getsize(OUT) // 1000, 'K')
if __name__ == '__main__': main(*sys.argv[2:8])
