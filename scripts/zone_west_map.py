#!/usr/bin/env python3
"""Map features of 西區 that public/world.json lacks → public/zones/west_map.json, merged into WORLD by src/core/west_data.js before anything is built.

usage: python3 scripts/zone_west_map.py segment.parquet building.parquet land_use.parquet infrastructure.parquet    (water.parquet is read as wa.parquet beside lu.parquet; Overture Maps, cut to the city centre; run before zone_shops.py west and zone_central.py west)

world.json was cut from OpenStreetMap along the edge of the old town: west of 民生路 many side streets, small parks and mapped buildings are missing.
Only OpenStreetMap features are taken, and only those not in world.json yet. Footways are left out (crossings and pavements are made by the kit).
"""
import json, math, os, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import LineString, Point, Polygon, box
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
def fr(p):
    E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
    return (round(E * C + N * S, 1), round(E * S - N * C, 1))
sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from zone_west_part import PART, PARTN, S5, S6, S7, S8, S9, S10, S11, S12, S13, S14, EAST, TAKE
from school_shapes import court, fence, oval
WIDTH = {'primary': 20, 'secondary': 14, 'tertiary': 10, 'unclassified': 7, 'residential': 7, 'living_street': 6, 'service': 4.5, 'pedestrian': 5}  # as in osm2world.py
LANES = {'五權路': '2', '林森路': '4'}  # per way, as world.json has them elsewhere on these roads
LEVELS = {'彰化商業銀行': 4, '臺中臺中路郵局': 3, '臺灣中小企業銀行': 7, '信義分隊': 4, '台中商業銀行': 5, '臺中警察局第三分局': 5, '長春里/城隍里聯合活動中心': 4, '萬安聯合集會所': 2, '帝一碳燒薑母鴨': 2, '貴族世家': 2, '東王金宮': 3, '藝術哈佛': 14, '挪威森林文創休閒旅館': 5, '臺灣菸酒臺中營業處南區營業所': 3, '京都特區': 14, '京邑特區': 14, '京城特區': 14, '台中市召會復興大樓': 5, '鳳邑大廈': 14, '聖明宮三官廟': 1, '亞泰經華大樓': 12, '長億實業大樓': 12, '西區區公所': 4, '師院美術大廈': 12, 'CHI Coffee': 1, '7-Eleven': 1, '光明福德祠': 1, '英才福德廟': 1, '中正國小英才門': 1, '中正國小舊大門': 1, '伯爵': 12, '巴塞隆納大樓': 12, '華太企業大樓': 9, '全國大飯店': 13, '台中市第二信用合作社': 5, '忠明福德祠': 1, '消防局第七大隊': 5, '集玄宮': 3, '新光產物保險大樓': 12, '企業家大廈': 14, '鄉林科學大樓': 12, '興富發百達艷麗': 34, '台中貿易中心': 14, '龐德羅莎': 3, '基督教台中錫安堂': 5, '御博苑': 20, '科博園邸': 14, '科博綠園': 12, '科博行館': 14, '應天宮': 3}
# storeys of mapped blocks without a name or a number: 龍寶品臻邸, 黃金新象, 宏都雙子星 (estate agents' pages); the rest are estimates
LEVELP = {(-1784, 88): 3, (-2229, -1451): 19, (-2219, -1521): 12, (-2039, -1360): 13, (-2085, -1371): 14, (-2115, -1385): 14, (-2022, -1392): 14, (-2140, -1406): 12, (-2579, -1487): 7, (-2610, -1484): 12, (-2594, -1520): 7, (-2573, -1599): 14, (-2651, -1500): 12, (-2630, -1546): 12, (-2492, -1564): 3, (-2523, -1501): 7, (-4629, 816): 19, (-4660, 818): 19, (-4693, 827): 14, (-4653, 845): 14, (-4598, 837): 14, (-4562, 834): 14, (-4561, 880): 14, (-5006, 895): 14, (-4246, 629): 14, (-4520, 883): 12, (-4494, 874): 12, (-4509, 908): 12, (-4470, 887): 12, (-4477, 912): 12, (-4424, 821): 5, (-4544, 908): 1, (-4134, 408): 3, (-4297, 639): 5, (-4386, 656): 5, (-4379, 1559): 14, (-4405, 1547): 14, (-4495, 1532): 12, (-4452, 1538): 12, (-3786.9, 1218.5): 14, (-3747.8, 1240.8): 14, (-3710.3, 1261.5): 14, (-4296.9, 1538.2): 14, (-4275.7, 1553.6): 14}
W = json.load(open(os.path.join(ROOT, 'public/world.json')))
name = lambda r: (r['names'] or {}).get('primary') or ''
osm = lambda r: r['sources'][0]['dataset'] == 'OpenStreetMap'
old = [LineString(r['p']) for r in W['roads'] if len(r['p']) > 1 and r['t'] in WIDTH]; had = unary_union([l.buffer(3) for l in old if l.intersects(PART.buffer(80))])
near = PART.buffer(45); roads = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in WIDTH: continue
    p = [fr(q) for q in wkb.loads(r['geometry']).coords]; l = LineString(p)
    if l.intersects(S12) and any('is_under_construction' in (f.get('values') or []) and not f['between'] for f in r['road_flags'] or []): continue  # the streets of 九德 open in 2027
    if not l.intersects(PART) or l.centroid.y > -380 and l.centroid.x > -1235 and not l.intersects(S7.buffer(-8)): continue  # the south end is complete
    # drop the parts already in world.json, edge by edge, and what lies far outside
    run = []; runs = []
    for a, b in zip(p, p[1:]):
        e = LineString([a, b])
        if e.length and e.intersection(had).length < .8 * e.length and e.intersects(near): run = run or [a]; run.append(b)
        elif run: runs.append(run); run = []
    if run: runs.append(run)
    if len(runs) > 1 or runs and len(runs[0]) < len(p): print('partly known', name(r), [len(q) for q in runs], 'of', len(p))
    one = any('is_oneway' in (f.get('values') or []) for f in r['road_flags'] or []) or r['class'] in ('primary',)
    for q in runs: roads.append({'p': q, 't': r['class'], 'w': WIDTH[r['class']], 'n': name(r), 'o': int(one), 'l': LANES.get(name(r), '')})
roads = [r for r in roads if not (r['n'].startswith('環中路') and (r['t'] == 'tertiary' or '迴轉道' in r['n']))]  # the viaduct of 環中路 and its U-turn lanes: zones/south/huanzhong.js
LU = [(r, Polygon([fr(q) for q in g.exterior.coords]).buffer(0)) for r in pq.read_table(sys.argv[3]).to_pylist() for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Polygon']
XS = next(g for r, g in LU if name(r) == '向上國中'); roads = [r for r in roads if not (r['t'] == 'service' and LineString(r['p']).intersection(XS).length > .75 * LineString(r['p']).length)]  # drives inside the school would cut its ground in two
TCIV = next(g for r, g in LU if name(r) == '臺中高工'); roads = [r for r in roads if not (r['t'] == 'service' and LineString(r['p']).intersection(TCIV).length > .7 * LineString(r['p']).length)]  # its drives are laid by hand (zones/south/gaogong.js)
QIAO = next(g for r, g in LU if name(r) == '僑泰高中' and r['class'] == 'school').intersection(S11).buffer(-1).buffer(1); QIAO = max(getattr(QIAO, 'geoms', [QIAO]), key=lambda q: q.area).difference(Polygon([(-2884.6, 1748.3), (-2875.8, 1735.8), (-2895, 1700), (-2930, 1718)])); QIAO = max(getattr(QIAO, 'geoms', [QIAO]), key=lambda q: q.area)  # the lane in front of the gate belongs to the street
roads = [r for r in roads if not (r['t'] == 'service' and LineString(r['p']).intersection(QIAO).length > .7 * LineString(r['p']).length)]  # zones/south/qiaotai.js
roads = [{**r, 'p': [[round(x, 1), round(z, 1)] for x, z in g.coords]} if hit else r for r in roads for l in [LineString(r['p'])] for hit in [r['t'] == 'service' and l.intersects(QIAO)] for d in [l.difference(QIAO)] for g in (getattr(d, 'geoms', [d]) if hit else [l]) if not hit or g.length > 6]
NMNS = next(g for r, g in LU if name(r) == '國立自然科學博物館' and r['class'] == 'park'); roads = [r for r in roads if not (r['t'] in ('service', 'pedestrian') and LineString(r['p']).intersection(NMNS).length > .5 * LineString(r['p']).length)]  # laid by hand in zones/west/nmns.js
UNI = next(g for r, g in LU if name(r) == '國立臺中教育大學'); uni = []
NCHU = max((q for r in pq.read_table(sys.argv[3]).to_pylist() if name(r) == '國立中興大學' for g in [wkb.loads(r['geometry'])] for h in getattr(g, 'geoms', [g]) if h.geom_type == 'Polygon' for q0 in [Polygon([fr(c) for c in h.exterior.coords]).buffer(0).intersection(PARTN)] for q in getattr(q0, 'geoms', [q0])), key=lambda q: q.area); nchu = []; PARKH = next(g for r, g in LU if name(r) == '健康公園' and r['class'] == 'park')  # 國立中興大學 north of 忠明南路, 健康公園 (zones/south/nchu*.js, health_park.js)
NCHS = max((q for r in pq.read_table(sys.argv[3]).to_pylist() if name(r) == '國立中興大學' for g in [wkb.loads(r['geometry'])] for h in getattr(g, 'geoms', [g]) if h.geom_type == 'Polygon' for q0 in [Polygon([fr(c) for c in h.exterior.coords]).buffer(0).intersection(S5).difference(PARTN)] for q in getattr(q0, 'geoms', [q0]) if q.geom_type == 'Polygon'), key=lambda q: q.area); nchs = []  # the campus south of 忠明南路 (zones/south/nchu_south.js)
SE = {k: next(g for r, g in LU if name(r) == n and r['class'] in c and g.centroid.within(S7)) for k, n, c in (('guo', '國光國小', ('school',)), ('ming', '明德中學', ('school',)), ('xiao', '明德雙語小學', ('school',)), ('nv', '中興大學女生宿舍', ('residential',)), ('jiao', '中興大學教職員宿舍', ('residential',)), ('er', '興大二村', ('residential',)))}; SE |= {k: next(g for r, g in LU if name(r) == n and g.centroid.within(S9)) for k, n in (('he', '和平國小'), ('yi', '舊宜寧中學(已遷校)'), ('xc', 'X City 昌佑雲之境'), ('bsmi', '經濟部標準檢驗局台中分局'))} | {k: next(g for r, g in LU if name(r) == n and g.centroid.within(S10)) for k, n in (('gao', '臺中高工'), ('kun', '坤悅語文心'), ('rui', '和瑞文心樂章'))}; se = []  # 國光國小, 明德高中 and its primary school, dormitories and staff housing of 國立中興大學 (nineteenth part, zones/south/guoguang_school.js, mingde.js, nchu_dorms.js)
SE['yi'] = max(getattr(SE['yi'].difference(SE['xc'].buffer(.1)), 'geoms', [SE['yi'].difference(SE['xc'].buffer(.1))]), key=lambda g: g.area)  # 和平國小, the empty campus of 宜寧中學 with the towers of X CITY on its old playing field, 標準檢驗局 (twentieth part, zones/south/heping.js, yining.js, gongxue.js)
SE['yx'] = Polygon([(-3212, 1512), (-3197, 1508.5), (-3160.5, 1528.5), (-3178, 1556), (-3189.5, 1554.5), (-3223, 1539.5), (-3222, 1528.5)]); SE['gaf'] = Polygon([(-3364, 1332), (-3296.4, 1363.5), (-3283.8, 1361.6), (-3271.7, 1358.8), (-3235.9, 1372.2), (-3211.4, 1367), (-3198, 1359), (-3183, 1412), (-3104, 1425.5), (-3099, 1437), (-3186, 1417), (-3240, 1398), (-3292, 1375), (-3368, 1340)]); SE['fu'] = Polygon([(-3181, 1567), (-3165, 1565.5), (-3163, 1575), (-3180, 1577.5)])  # 永興宮 with its two halls and car park, 永興里福德祠 beside 綠川, the strip in front of 臺中高工: read off the aerial view of 2024, moved to fit the mapped houses (twenty-first part, zones/south/gaogong*.js, yongxing.js, wenxin_sites.js)
SE['qiao'] = QIAO; SE['kin'] = next(g for r, g in LU if name(r) == '新衛斯理幼兒園'); SE['shed'] = Polygon([(-2667, 1768), (-2650, 1763), (-2636, 1808), (-2623, 1831), (-2603, 1900), (-2603, 1948), (-2641, 1948), (-2645, 1911), (-2655, 1901), (-2659, 1865), (-2661, 1828)]).difference(QIAO.buffer(.3)); SE['shed'] = max(getattr(SE['shed'], 'geoms', [SE['shed']]), key=lambda g: g.area)
SE['ball'] = Polygon([(-2316, 1920), (-2310, 1896), (-2300, 1892), (-2274, 1903), (-2272, 1914), (-2234, 1932), (-2250, 2016), (-2262, 2018), (-2288, 2002), (-2307, 1978), (-2317, 1950)]); SE['yun'] = Polygon([(-2331, 1952), (-2322, 1950), (-2318, 1970), (-2296, 2003), (-2262, 2019), (-2255, 2064), (-2331, 2068)]); SE['yunw'] = Polygon([(-2374, 1964), (-2386, 1992), (-2420, 2024), (-2480, 2046), (-2480, 2068), (-2376, 2068)]); SE['mpk'] = Polygon([(-2507.5, 1095.6), (-2495, 1091.5), (-2478, 1098.5), (-2494, 1124.4), (-2514.5, 1110.6)]); SE['mky'] = Polygon([(-2458, 1109.5), (-2451.5, 1112.5), (-2480, 1172), (-2492, 1171)])  # both ends of 雲橋 stay open; car park of 全聯, yard beside 健康黃昏市場
# 樹德國小 with the kindergarten and the land across 九德溝, 中山醫學大學大慶運動場, the yard of tour buses beside 元泰駕訓班: read off the aerial view of 2024; 元泰駕訓班 and the plots of 九德 (land readjustment) are mapped (twenty-third part, zones/south/shude.js, csmu_field.js, jiude.js)
STREET12 = unary_union([LineString(r['p']).buffer(r['w'] / 2 + 2.6, cap_style=2) for r in roads if r['t'] != 'service' and LineString(r['p']).intersects(S12)]); big = lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
SE['shu'] = big(Polygon([(-4459.5, 570.5), (-4378.8, 550.5), (-4233.5, 518.0), (-4237.5, 590.0), (-4252.5, 593.8), (-4283.8, 617.0), (-4295.0, 605.0), (-4326.2, 604.2), (-4351.2, 593.8), (-4332.5, 652.5), (-4330.5, 668.0), (-4381.2, 682.0), (-4419.5, 695.5), (-4428.8, 691.5)]).difference(STREET12)); SE['csm'] = Polygon([(-4005.0, 376.2), (-3970.0, 407.5), (-3962.0, 417.5), (-3933.8, 430.0), (-3946.2, 460.0), (-3960.0, 482.5), (-3986.2, 518.0), (-3996.2, 526.2), (-4002.8, 534.4), (-4032.8, 530.0), (-4062.8, 519.0), (-4067.5, 509.5), (-4052.5, 487.5), (-4020.0, 402.5)]); SE['yuan'] = next(g for r, g in LU if name(r) == '元泰駕訓班').buffer(-.2); SE['bus'] = big(Polygon([(-4621.7, 642.7), (-4581.7, 657.3), (-4580.0, 685.0), (-4542.7, 700.0), (-4541.7, 744.0), (-4603.3, 766.0), (-4613.3, 770.0), (-4636.0, 770.0), (-4680.0, 753.3), (-4670.7, 731.7), (-4650.0, 726.7), (-4635.0, 710.7), (-4636.7, 691.7), (-4627.3, 668.3)]).difference(SE['yuan'].buffer(.3)).difference(STREET12)); SE['yao'] = Polygon([(-4212.8, 755.6), (-4332.3, 711.1), (-4348.9, 755.6), (-4338.9, 838.9), (-4329.5, 847.2), (-4282.3, 813.9), (-4254.5, 794.4)])
VIA = LineString([(-4990, 355), (-4990 + 1110 * .2998, 355 + 1110 * .954)]).buffer(25, cap_style=3).union(Polygon([(-4990, 355), (-4770, 1055), (-5200, 1055), (-5200, 355)]))  # viaduct of 環中路 with its side streets, and what lies west of it
JIU = next(g for r, g in LU if name(r) == '烏日九德地區區段徵收' and g.intersects(S12)) if any(name(r) == '烏日九德地區區段徵收' and g.intersects(S12) for r, g in LU) else Polygon(); JIU = JIU.union(Polygon([(-4500, 330), (-4395, 318), (-4310, 450), (-4300, 540), (-4440, 575), (-4530, 600), (-4640, 640), (-4900, 740), (-4940, 560)])).union(Polygon([(-5008, 390), (-4500, 316), (-4440, 315), (-4400, 335), (-4560, 420), (-4640, 640), (-4860, 740)])).difference(VIA).difference(unary_union([g for r, g in LU if r['class'] in ('industrial', 'park', 'driving_school') and g.intersects(S12)])).difference(unary_union([SE[k].buffer(1) for k in ('shu', 'yuan', 'bus')])).intersection(S12).buffer(-1).buffer(1); SE |= {f'jiu{i}': q for i, q in enumerate(sorted([q for q in getattr(JIU.difference(STREET12), 'geoms', [JIU.difference(STREET12)]) if q.area > 400], key=lambda q: -q.area))}; print('part 23:', {k: round(q.area) for k, q in SE.items() if k[:3] in ('shu', 'csm', 'yua', 'bus', 'yao', 'jiu')})
# 樹義國小 and the plots of 登陽大地悅章 (mapped); 福田水資源回收中心, 國聚之新, four towers on 大慶街一段, the plot of 鎮宇森語間, 正德福德祠 and the pitch beside 舞蝶橋: read off the aerial view of 2024 (twenty-fourth part, zones/south/shuyi.js, futian.js, dengyang.js, zhengde.js)
SE['syi'] = next(g for r, g in LU if name(r) == '樹義國小'); SE['dy'] = next(g for r, g in LU if r['class'] == 'construction' and g.centroid.distance(Point(-3915, 1576)) < 8); SE['ta'] = next(g for r, g in LU if r['class'] == 'construction' and g.centroid.distance(Point(-3848, 1146)) < 8)
SE['gx'] = Polygon([(-3895.8, 1639), (-3839, 1659), (-3852, 1696), (-3900, 1677)]); SE['zy'] = Polygon([(-3690, 1626), (-3650, 1614), (-3640, 1640), (-3655, 1668), (-3672, 1690), (-3690, 1672)])
SE['fut'] = Polygon([(-3825, 1679), (-3667, 1744), (-3600, 1772), (-3574, 1783), (-3570, 1850), (-3578, 1890), (-3586, 1960), (-3590, 2035), (-3640, 2048), (-3870, 2052), (-3930, 2050), (-3965, 2010), (-4026, 1965), (-4018, 1935), (-4006, 1906), (-3935, 1882), (-3902, 1858), (-3888, 1818), (-3872, 1783)]); SE['fdc'] = Polygon([(-4594, 47), (-4542, 28), (-4522, 104), (-4576, 121)]); SE['ball2'] = Polygon([(-4683, 72), (-4634, 57), (-4608, 138), (-4658, 156)])
SE['wx'] = Polygon([(-3777, 1103), (-3800, 1145), (-3733, 1183), (-3692, 1195), (-3723, 1113)]); SE['wm'] = Polygon([(-4248, 1533), (-4210, 1548), (-4192, 1557), (-4210, 1598), (-4267, 1577)])  # triangular block at 文心南路, white tower on 福田一街
STREET13 = unary_union([LineString(r['p']).buffer(r['w'] / 2 + 2.6, cap_style=2) for r in roads if r['t'] != 'service' and LineString(r['p']).intersects(S13.union(S14))])
for k in ('dy', 'ta', 'gx', 'zy', 'fut', 'fdc', 'ball2', 'wx', 'wm'): SE[k] = big(SE[k].difference(STREET13)).simplify(.3); print('part 24:', k, round(SE[k].area))
roads = [r for r in roads if not (r['t'] == 'service' and any(SE[k].buffer(-1).contains(LineString(r['p']).centroid) for k in ('syi', 'fut', 'dy', 'fdc')))]
# 僑泰高中, 新衛斯理幼兒園, the long sheds between them, 大里區壘球場 with 永隆宮: the last two read off the aerial view of 2024 (twenty-second part, zones/south/qiaotai.js, hanxi_park.js)
ESTLV = {'永和國宅': 8, '德昌中華': 12, '佳福森活學': 15, '總太居易': 14, '廣三大時代': 13, '大慶中山社區': 14, '登陽聽河': 15, '富宇綠都心': 15, '日光行宮': 4, '太紅臻靜': 4, '千松大樹': 5, '工學天下': 14}; EST10 = [(ESTLV[name(r)], g) for r, g in LU if r['class'] == 'residential' and name(r) in ESTLV and g.centroid.within(S10.union(S11))]  # storeys of estates whose blocks have no number (estate agents' pages; 大慶中山社區, 太紅臻靜, 千松大樹 and 工學天下 estimated)
ONE9 = ('愛買復興店', '中山醫學大學附設醫院中興分院', '工學市場', '南區聯合辦公大樓', '親家未來之翼A棟', '親家未來之翼B棟', '親家未來之翼C棟', '義德祠', '臺中高工學生宿舍', '臺中高工實習工場', '健康黃昏市場', '全聯福利中心', '蝦威夷美食現炒餐廳(附設釣蝦場)')
mid = lambda p: Point(sum(q[0] for q in p) / len(p), sum(q[1] for q in p) / len(p))
TAKEN = unary_union(TAKE); W['buildings'] = [b for b in W['buildings'] if len(b['p']) > 2 and not mid(b['p']).within(TAKEN)]  # taken over: src/core/west_data.js leaves the same ones out
ESTATE = unary_union([g for r, g in LU if r['class'] == 'residential' and name(r) and 500 < g.area < 12000 and g.within(TAKEN.buffer(5))])
B0 = [Polygon(b['p']).buffer(0) for b in W['buildings']]; BT = STRtree(B0); out = []
for r in pq.read_table(sys.argv[2]).to_pylist():
    g = wkb.loads(r['geometry'])
    if not osm(r) or g.geom_type != 'Polygon' or r['class'] == 'roof': continue  # open canopies are not houses
    g = Polygon([fr(q) for q in g.exterior.coords]).buffer(0)
    if g.geom_type != 'Polygon' or not g.centroid.within(PART) or g.area < 12: continue
    if sum(B0[i].intersection(g).area for i in BT.query(g)) > .3 * g.area: continue
    if UNI.contains(g.centroid): uni.append({'n': name(r), 'p': [(round(x, 1), round(z, 1)) for x, z in g.simplify(.15).exterior.coords][:-1]}); continue  # campus buildings are modelled by hand
    if NCHU.contains(g.centroid): nchu.append({'n': name(r), 'lv': r['num_floors'] or 0, 'p': [(round(x, 1), round(z, 1)) for x, z in g.simplify(.15).exterior.coords][:-1]}); continue
    if NCHS.contains(g.centroid): nchs.append({'n': name(r), 'lv': r['num_floors'] or 0, 'p': [(round(x, 1), round(z, 1)) for x, z in g.simplify(.15).exterior.coords][:-1]}); continue
    if any(q.buffer(1).contains(g.centroid) for q in SE.values()) or name(r) == '慈明寺' or math.dist((-734.5, 830.5), g.centroid.coords[0]) < 6: se.append({'k': next((k for k, q in SE.items() if q.buffer(1).contains(g.centroid)), 'ci'), 'n': name(r) or ('圓通寶殿' if math.dist((-734.5, 830.5), g.centroid.coords[0]) < 6 else ''), 'lv': r['num_floors'] or 0, 'p': [(round(x, 1), round(z, 1)) for x, z in g.simplify(.15).exterior.coords][:-1]}); continue
    if name(r) in ONE9 and g.centroid.within(unary_union([S9, S10, S11, S12, S13])): se.append({'k': 'x9', 'n': name(r), 'lv': r['num_floors'] or 0, 'p': [(round(x, 1), round(z, 1)) for x, z in g.simplify(.15).exterior.coords][:-1]}); continue
    if g.centroid.within(TAKEN) and not name(r) and not r['num_floors'] and g.area > 240 and not ESTATE.buffer(2).contains(g.centroid): print('row of houses', round(g.area)); continue  # drawn as one outline in the map; zone_central.py fills the street fronts with plots
    p = [(round(x, 1), round(z, 1)) for x, z in g.exterior.coords][:-1]
    if sum(p[i][0] * p[i - 1][1] - p[i - 1][0] * p[i][1] for i in range(len(p))) < 0: p = p[::-1]
    n = name(r); tall = g.centroid.within(TAKEN) and not n and g.area > 330 and ESTATE.buffer(2).contains(g.centroid) and not r['num_floors']; lv = 14 if tall else LEVELS.get(n) or next((v for k, v in LEVELP.items() if math.dist(k, g.centroid.coords[0]) < 3), None) or r['num_floors'] or next((v for v, q in EST10 if g.area > 100 and q.contains(g.centroid)), None) or (1 if g.area < 40 else 2 if g.area < 120 else 4); out.append({'p': p, 'lv': int(lv), 'k': 'house', 'n': n}); print('building', n, p[0], round(g.area), lv)
# ---- school grounds (as in zone_schools.py, whose extract ends at the old town): outline, track, courts, fence; the gate faces the street of the address
SCH = [('臺中市西區忠信國民小學', '忠信國小', '五廊街'), ('國立臺中教育大學附設實驗國民小學', '中教大實小', '民權路'), ('臺中市立光明國民中學', '光明國中', '自由路'), ('臺中市立向上國民中學', '向上國中', '美村路'), ('國立臺中教育大學英才校區', '中教大英才校區', '民生路'), ('臺中市西區中正國民小學', '中正國小', '公益路'), ('臺中市西區大勇國民小學', '大勇國小', '忠明南路'), ('臺中市立崇倫國民中學', '崇倫國中', '忠明南路'), ('臺中市立四育國民中學', '四育國中', '復興路'), ('臺中市南區信義國民小學', '信義國小', '五權南路'), ('臺中市南區國光國民小學', '國光國小', '國光路'), ('臺中市私立明德高級中學', '明德中學', '明德街'), ('臺中市南區和平國民小學', '和平國小', '復興路'), ('臺中市立臺中工業高級中等學校', '臺中高工', '高工路'), ('臺中市私立僑泰高級中學', '僑泰高中', '樹王路'), ('樹義國小', '樹義國小', '福田路')]; KIND = {'basketball', 'volleyball', 'tennis'}
# ---- 忠明地下道: 忠明南路 runs under 中興大學 in a tunnel (OSM), the campus and its courts lie on top. Only the ways up to the ramps stay streets; ramps, tunnel and traffic in it: zones/south/zhongming_under.js
# axis frame: s along the tunnel, o to the south; lanes = the four carriageways [centre, width], ramps from s0 / s3 down to the portals s1 / s2 (width, slope and depth estimated)
UO, UU = (-1722, 1382), (.908, .4190); uat = lambda s, o: (round(UO[0] + s * UU[0] - o * UU[1], 2), round(UO[1] + s * UU[1] + o * UU[0], 2)); uin = lambda p: ((p[0] - UO[0]) * UU[0] + (p[1] - UO[1]) * UU[1], -(p[0] - UO[0]) * UU[1] + (p[1] - UO[1]) * UU[0])
US = [-312, -205, 209.5, 316.5]; UL = [[-6.3, 5], [-.45, 7.2], [7.05, 7.2], [13.4, 5]]; under = {'o': UO, 'u': UU, 's': US, 'lanes': UL, 'edge': [-9, 16.1], 'ways': []}
for r in [r for r in roads if r['t'] == 'primary' and r['o'] and r['n'] in ('', '忠明南路地下道') and min(uin(p)[0] for p in r['p']) < -350 and max(uin(p)[0] for p in r['p']) > 330 and abs(uin(r['p'][len(r['p']) // 2])[1]) < 30]:
    q = [uin(p) for p in r['p']]; east = q[0][0] < q[-1][0]; k = min(range(4), key=lambda k: abs(UL[k][0] - next(b[1] + (a[1] - b[1]) * (b[0] - 0) / (b[0] - a[0] or 1) for a, b in zip(q, q[1:]) if (a[0] <= 0 <= b[0]) or (b[0] <= 0 <= a[0]))))
    lo, hi = US[0], US[3]; c = UL[k][0]; A, B = (lo, hi) if east else (hi, lo); first = [p for p, t in zip(r['p'], q) if (t[0] < lo - 12 if east else t[0] > hi + 12)]; last = [p for p, t in zip(r['p'], q) if (t[0] > hi + 12 if east else t[0] < lo - 12)]
    roads.remove(r); g = {**r, 'n': '忠明南路', 'w': UL[k][1] + .5, 'nt': 1}; roads += [{**g, 'p': [list(p) for p in first] + [list(uat(A, c))]}, {**g, 'p': [list(uat(B, c))] + [list(p) for p in last]}]
    under['ways'].append({'k': k, 'w': UL[k][1], 'p': [list(p) for p in first] + [list(uat(A, c)), list(uat(B, c))] + [list(p) for p in last]})
print('under', len(under['ways']), [(w['k'], [tuple(round(v) for v in uin(p)) for p in w['p']]) for w in under['ways']])
allr = [(LineString(q['p']), q) for q in W['roads'] + roads if len(q['p']) > 1 and q['t'] in WIDTH]; blds = B0 + [Polygon(b['p']).buffer(0) for b in out]; camp = []; tracks = []; courts = []; grounds = []
near45 = [q for q in allr if q[0].distance(PART) < 60]; street = unary_union([l.buffer(q['w'] / 2 + .4, cap_style=2) for l, q in near45])
for n, k, st in SCH:
    g = next(g for r, g in LU if name(r) == k); g = Polygon(max(getattr(g.difference(street), 'geoms', [g.difference(street)]), key=lambda q: q.area).exterior).simplify(.6); R = unary_union([l for l, q in near45 if q['n'].startswith(st) and l.distance(g) < 45]); best = (1e9, None)
    p = list(g.exterior.coords)[:-1]
    for a, b in zip(p, p[1:] + p[:1]):
        L = math.dist(a, b)
        for t in range(8, int(L) - 7, 2):
            q = (a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L); d = R.distance(Point(q)) + abs(t - L / 2) / L * 6 + (30 if any(o.distance(Point(q)) < 3.5 for o in blds if o.distance(g) < 5) else 0)
            if d < best[0]: best = (d, q)
    if k == '明德中學': best = (0, (-908, 1650.8))  # at the corner of 明德街 (estimated)
    if k == '和平國小': best = (0, (-3015, 587.2))  # beside the round forecourt on 復興路 (aerial view of 2024)
    if k == '臺中高工': best = (0, (-3289.5, 1363.5))  # at the end of the straight drive (aerial view of 2024)
    if k == '僑泰高中': best = (0, (-2880.2, 1742))  # white portal over 樹王路463巷 (aerial view, 2024)
    if k == '樹義國小': best = (0, (-3712, 1390))  # beside the booth on 福田路 (aerial view of 2024)
    camp.append({'n': n, 'p': [[round(x, 1), round(z, 1)] for x, z in p], 'gate': [round(v, 1) for v in best[1]]}); grounds.append(g); print('school', n, round(g.area), 'gate', best)
TS = []; pit = []
for r, g in LU:
    if r['class'] == 'track' and any(q.contains(g.centroid) for q in grounds + [UNI, PARKH, NCHS]): o, st = oval(g); o in tracks or tracks.append(o); TS.append(st); print('track', o)
for r, g in LU:
    if r['class'] == 'pitch' and any(q.buffer(6).contains(g.centroid) for q in grounds) and g.area > 90 and not any(t.contains(g.centroid) for t in TS): pit.append(g); courts.append(court(g))
for r, g in LU:
    if (r['class'] == 'pitch' or r['class'] == 'stadium' and '籃球' in name(r) and not any(q['class'] == 'pitch' and g.buffer(1).contains(h.centroid) for q, h in LU)) and g.area > 200 and g.centroid.within(S5) and not any(t.contains(g.centroid) for t in TS): courts.append(court(g))
for c, g in zip(camp, grounds): c['fence'] = fence(c, g, [q.buffer(.6) for q in blds if q.distance(g) < 5] + [Point(c['gate']).buffer(5)], [street.intersection(g.buffer(5))] + [t.buffer(.5) for t in TS] + pit)
G9 = next(g for c, g in zip(camp, grounds) if '和平國' in c['n']); next(c for c in camp if '和平國' in c['n']).update({'own': fence({'p': []}, G9, [q.buffer(.6) for q in blds if q.distance(G9) < 5] + [Point(q).buffer(r) for q, r in (((-3015, 587.2), 9), ((-3079, 625), 6), ((-3041, 498.3), 6.5))], [street.intersection(G9.buffer(5))]), 'fence': []})  # its own wall with three ways in (zones/south/heping.js)
P0 = unary_union([Polygon(p).buffer(0) for p in W['parks']]); parks = []
for r in pq.read_table(sys.argv[3]).to_pylist():
    g = wkb.loads(r['geometry'])
    if r['class'] != 'park' or g.geom_type != 'Polygon': continue
    p = [fr(q) for q in g.exterior.coords][:-1]; g = Polygon(p).buffer(0)
    if g.intersection(PART).area > .4 * g.area and not UNI.contains(g.centroid) and not (NCHU.contains(g.centroid) and name(r) != '興大廣場') and not NCHS.contains(g.centroid) and g.intersection(P0).area < .3 * g.area: parks.append({'n': name(r), 'p': p}); print('park', name(r), round(g.area), p[0])
parks.append({'n': '樹仁公園', 'p': [(-4382, 1437), (-4304, 1469), (-4325, 1535), (-4371, 1523), (-4402, 1511), (-4394, 1482)]})  # not mapped as a park: aerial view of 2024, name after its bicycle dock
# ---- walled grounds without shop rows: building sites, vacant lots, religious houses, and housing estates whose blocks are mapped
B1 = B0 + [Polygon(b['p']).buffer(0) for b in out]; grounds = []
for r, g in LU:
    if r['class'] not in ('residential', 'religious', 'greenfield', 'brownfield', 'construction') or not g.centroid.within(PART) or not 900 < g.area < 20000: continue
    if r['class'] == 'residential' and '官舍' not in name(r) and sum(q.intersection(g).area for q in B1 if q.distance(g) == 0) < .2 * g.area: continue
    if any(q.contains(g.centroid) for q in SE.values()): continue
    if any(q['k'] == r['class'] and Polygon(q['p']).intersection(g).area > .8 * g.area for q in grounds): continue
    grounds.append({'n': name(r), 'k': r['class'], 'p': [[round(x, 1), round(z, 1)] for x, z in g.simplify(.3).exterior.coords][:-1]}); print('ground', r['class'], name(r), round(g.area), grounds[-1]['p'][0])
for r, g in LU:  # the village of 1969 is modelled by hand (zones/west/shenji.js)
    if name(r) in ('PARK2 草悟廣場', '勤美之森'): grounds.append({'n': name(r), 'k': 'plaza', 'p': [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords][:-1]})  # modelled by hand (zones/west/caowu_plaza.js, cmp_block.js)
    if r['class'] == 'grass' and 13000 < g.area < 15000 and PART.contains(g): grounds.append({'n': '市民廣場', 'k': 'lawn', 'p': [[round(x, 1), round(z, 1)] for x, z in g.simplify(.15).exterior.coords][:-1]})
    if name(r) == '美村綜合服務園區' or r['class'] == 'village_green' and 9000 < g.area < 9800 and PART.contains(g): grounds.append({'n': name(r) or '富邦天空樹', 'k': 'plaza', 'p': [[round(x, 1), round(z, 1)] for x, z in g.simplify(.15).exterior.coords][:-1]})  # zones/west/meicun.js, sky_tree.js
    if r['class'] == 'village_green' and 20000 < g.area < 30000 and PART.contains(g): grounds.append({'n': '臺中司法新廈', 'k': 'plaza', 'p': [[round(x, 1), round(z, 1)] for x, z in g.simplify(.15).exterior.coords][:-1]}); print('court', round(g.area))  # zones/west/sifa.js
    if name(r) in ('廣三SOGO', '台中金典酒店'): grounds.append({'n': name(r), 'k': 'plaza', 'p': [[round(x, 1), round(z, 1)] for x, z in g.simplify(.15).exterior.coords][:-1]})
    if name(r) == '審計新村' and r['class'] == 'commercial': grounds.append({'n': '審計新村', 'k': 'village', 'p': [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords][:-1]})
# (西川景觀人行橋 is modelled in zones/west/banping.js)
# ---- 柳川 upstream of the stretch in world.json, to 五權路 (line from OSM; bed and walls as zone_rivers.py makes them)
LINE = [(-1201.7, -896.6), (-2125.3, -528.8), (-2393.7, -418.8), (-2425, -428), (-2475, -443), (-2525, -449), (-2568, -458), (-2604, -466.5), (-2625, -469.3), (-2640.4, -468.2), (-2654.3, -463), (-2667, -456.4), (-2681.8, -442.8), (-2692, -427.3), (-2710.5, -387.9), (-2730.9, -343), (-2845.3, -92), (-2844.6, 57.8), (-2844.4, 111.1), (-2845, 149.3), (-2848.5, 163), (-2856, 172.5), (-2866, 177.5), (-2946, 177.5)]  # (-2425, -428) to (-2568, -458) is the middle between the two streets
# the bed widens below 美村柳橋: half widths (x or z reached -> metres) read off the mapped water surface
half = lambda x, z: 8.5 if z > -92 else 5.5 + min(2, max(0, -2568 - x) / 40)
low = LineString(LINE[LINE.index((-2568, -458)):]); bed = LineString(LINE[:LINE.index((-2568, -458)) + 1]).buffer(5.5, cap_style=2).union(unary_union([LineString([low.interpolate(t), low.interpolate(t + 6)]).buffer(half(*low.interpolate(t + 3).coords[0]), cap_style=2 if t + 9 > low.length else 1) for t in range(0, int(low.length) - 5, 3)]))
ring = lambda p: [[round(x, 1), round(z, 1)] for x, z in p.exterior.coords][:-1]; polys = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > 1]
bridges = unary_union([l.buffer(q['w'] / 2 + 2.6, cap_style=2) for l, q in near45 if l.distance(LineString(LINE)) < 30] + [LineString([(-2532, -430), (-2526, -462)]).buffer(2.4, cap_style=2)]); chan = [p.simplify(.2) for p in polys(bed.difference(bridges)) if p.area > 60]
# ---- 梅川: open between 梅川東路 and 梅川西路 from 民生路 to 英才路 (same bed and walls), then the stream rebuilt in 2001 as a chain of ponds through the museum park (zones/west/meichuan.js), covered beyond 五權西路
LINE2 = [(-1171, -1459), (-1173.3, -1464.2)][:1] + [(-1214.4, -1372.7), (-1222, -1362), (-1234, -1353.5), (-1252.5, -1345.4), (-1509.1, -1233.8), (-1521, -1229.4)]
br2 = unary_union([l.buffer(q['w'] / 2 + 2, cap_style=2) for l, q in allr if l.distance(LineString(LINE2)) < 30]); chan2 = [p.simplify(.2) for p in polys(LineString(LINE2).buffer(4.2, cap_style=2, join_style=1).difference(br2)) if p.area > 60]; chan += chan2; print('梅川', [round(q.area) for q in chan2])
def simple(g):  # no holes: cut through them
    o = []
    for q in polys(g):
        if not q.interiors: o.append(q); continue
        x = Polygon(q.interiors[0]).centroid.x; a, b, c, d = q.bounds; o += simple(q.intersection(box(a - 1, b - 1, x, d + 1))) + simple(q.intersection(box(x, b - 1, c + 1, d + 1)))
    return o
# ---- 麻園頭溪 between 臺灣大道 and 民生路: the mapped water surface (bed and rails: zones/west/mayuan.js)
MY = max((g for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() if r['class'] == 'river' for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Polygon'), key=lambda g: Polygon([fr(q) for q in g.exterior.coords]).buffer(0).intersection(PART).area)
MY = Polygon([fr(q) for q in MY.exterior.coords]).buffer(0).intersection(PART.buffer(12))
MY = MY.union(unary_union([q for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() if r['class'] == 'river' for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Polygon' for q in [Polygon([fr(c) for c in g.exterior.coords]).buffer(0)] if q.intersection(S8).area > 9000]).intersection(PART.buffer(2)))  # its next stretch, down to 三民西路 (nineteenth part)
FB8 = [LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).buffer(2.4, cap_style=2) for r in pq.read_table(sys.argv[1]).to_pylist() if name(r) == '麻園景觀人行橋']
br3 = unary_union(FB8 + [l.buffer(q['w'] / 2 + 1.4, cap_style=2) for l, q in allr if l.distance(MY) < 30]); chan3 = [p.simplify(.25) for p in polys(MY.difference(br3).buffer(-1).buffer(1)) if p.area > 60]; chan += chan3; print('麻園頭溪', round(MY.area), [round(q.area) for q in chan3])
# middle line of the bed and the riverside walk of November 2026 (公益路 to 民生路, on the side of 華美西街 and 大忠街)
def middle(g):  # middle of the chords across a channel piece, from end to end
    r = g.minimum_rotated_rectangle.exterior.coords; e = max(zip(r, r[1:]), key=lambda q: math.dist(*q)); L = math.dist(*e); u = ((e[1][0] - e[0][0]) / L, (e[1][1] - e[0][1]) / L); c = g.centroid; o = []
    for t in range(-int(L), int(L) + 1, 6):
        x, z = c.x + u[0] * t, c.y + u[1] * t; h = max(polys_l(LineString([(x - u[1] * 60, z + u[0] * 60), (x + u[1] * 60, z - u[0] * 60)]).intersection(g)), key=lambda q: q.length, default=None)
        if h is not None: o.append((h.centroid.x, h.centroid.y, h.length))
    w = sorted(q[2] for q in o)[len(o) // 2] if o else 0; o = [q[:2] for q in o if q[2] > .85 * w]  # cut corners at the bridges give short, shifted chords
    if len(o) < 3: return []
    if len(o) > 8: o = o[2:-2]
    k = min(3, len(o) - 1); ext = lambda a, b: (a[0] + (a[0] - b[0]) / k * 20, a[1] + (a[1] - b[1]) / k * 20); return [[round(x, 1), round(z, 1)] for x, z in [ext(o[0], o[k])] + o + [ext(o[-1], o[-1 - k])]]
ops_merge = lambda L: unary_union(L)
polys_l = lambda g: [q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'LineString' and q.length > 1]
midl = [middle(q) for q in chan3]
WALKW = unary_union([l.buffer(30, cap_style=2, single_sided=True) for l, q in allr if q['n'] == '大忠街' and l.distance(MY) < 40] + [l.buffer(-30, cap_style=2, single_sided=True) for l, q in allr if q['n'] == '大忠街' and l.distance(MY) < 40])
rds = unary_union([l.buffer(q['w'] / 2 + .3, cap_style=2) for l, q in allr if l.distance(MY) < 40]); prom = [q.simplify(.15) for q in polys(unary_union(chan3).buffer(4.5).difference(unary_union(chan3).buffer(.4)).intersection(WALKW).difference(rds).buffer(-.35).buffer(.35)) if q.area > 25]; prom = [r for q in prom for r in simple(q)]; print('walk', [round(q.area) for q in prom])
W2 = unary_union([l.buffer(k * 32, cap_style=2, single_sided=True) for l, q in allr for k in (1, -1) if q['n'] == '大忠南街' and l.distance(MY) < 40]); promo = [r for q in polys(unary_union(chan3).buffer(3.4).difference(unary_union(chan3).buffer(.4)).intersection(W2).difference(rds).buffer(-.35).buffer(.35)) if q.area > 25 for r in simple(q.simplify(.15))]; print('older walk', [round(q.area) for q in promo])
# ---- 興大康橋: the old 旱溪 from 國光路 down to 興大路, sunken between grass banks (width, depth and slopes estimated after photos; zones/south/kangqiao.js)
KL = ops_merge([l for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() for g in [wkb.loads(r['geometry'])] if g.geom_type == 'LineString' for l in [LineString([fr(q) for q in g.coords])] if l.intersects(S5) and l.distance(Point(-1850, 1572)) < 420 and '綠川' not in name(r)]); KP = unary_union([g for r, g in LU if name(r) in ('興大康橋水岸公園', '國光公園') and g.centroid.within(S5)] + [NCHS]).buffer(.5); kbr = unary_union([l.buffer(q['w'] / 2 + 3.2, cap_style=2) for l, q in allr if q['n'] in ('國光路', '國光路二段', '興大路', '環河路') and l.distance(S5) < 5])
KB = box(-2250, 1500, -1430, 1760); KS = max(polys(KL.simplify(2).buffer(9.2).buffer(14).buffer(-14).intersection(KB).difference(kbr)), key=lambda q: q.area); KV = max(polys(KL.simplify(2).buffer(23.5).buffer(20).buffer(-20).intersection(KP.buffer(-1.5)).intersection(KB).difference(kbr).buffer(-3).buffer(3)), key=lambda q: q.area); KV = max(polys(KV.difference(unary_union([Polygon(b['p']).buffer(3, join_style=2) for b in out if KV.intersects(Polygon(b['p']))])).buffer(-2).buffer(2)), key=lambda q: q.area); KS = max(polys(KS.intersection(KV)), key=lambda q: q.area).simplify(.3).segmentize(7); KV = Polygon(KV.exterior).simplify(.3).segmentize(7)
kb = []; prev = KS
for d in (.45, 2.8): nx = KS.buffer(d).intersection(KV).segmentize(7); kb.append([ring(q) for p in polys(nx.difference(prev)) for q in simple(p) if q.area > .3]); prev = nx
nx = KV.difference(prev); kb.append([ring(p) for x in range(-2260, -1430, 7) for p in polys(nx.intersection(box(x, 1490, x + 7, 1780))) if p.area > .05])  # the slope in short pieces: long triangles would fold it
print('康橋', round(KS.area), round(KV.area), KV.bounds, [len(b) for b in kb], [round(v) for v in KL.bounds])
# ---- 麻園頭溪 below 五權西路 and 柳川 below 忠明南路 (eighteenth part): the mapped water surfaces, open between the bridges; ponds, paths and bridges of 西川公園 (zones/south/xichuan.js, xichuan_bridges.js)
W6 = [(r['class'], Polygon([fr(q) for q in g.exterior.coords]).buffer(0)) for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Polygon']; W6 = [(k, g) for k, g in W6 if g.intersection(S6).area > 40]
R6 = unary_union([g for k, g in W6 if k == 'stream'] + [Polygon([(-4028, -188), (-4078, -185), (-4146, -166), (-4250, -137), (-4452, -80), (-4452, -42), (-4396, -57), (-4250, -99), (-4139, -130), (-4072, -152), (-4022, -158)])])  # west of 文心南路 the map has no water surface: drawn between 精誠南路 and the mapped path on the south bank, ends at 遶境橋
R6 = R6.buffer(.3).buffer(-.3).intersection(S6.buffer(6)); L6 = max((g for k, g in W6 if k == 'river'), key=lambda g: g.area).intersection(S6.buffer(6).union(box(-2965, 150, -2940, 200)))
FB6 = [LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).buffer(2.4, cap_style=2) for r in pq.read_table(sys.argv[1]).to_pylist() if name(r) in ('麻園第二橋', '麻園第三橋')] + [Polygon([(-3444, -358), (-3434, -318), (-3421, -318), (-3397, -377), (-3409, -368)]).buffer(1), Polygon([(-3392, -377), (-3417, -318), (-3372.5, -335), (-3383, -374)]).buffer(1), Polygon([(-4436.3, -89.2), (-4421.6, -28.1), (-4378.2, -38.9), (-4394, -99.8)])]  # footbridges, both triangular squares on 玉音橋, 遶境橋
PO6 = [g.simplify(.2) for k, g in W6 if k == 'pond' and g.centroid.x < -3180 and g.centroid.x > -3230]; BAS = box(-3217, -399, -3189, -379)  # basin between 西川橋 and the culvert into the river
b6 = lambda g, m: unary_union([l.buffer(q['w'] / 2 + m, cap_style=2) for l, q in allr if l.distance(g) < 5] + FB6); c6 = [[p.simplify(.25) for p in polys(g.difference(b6(g, m)).buffer(-1).buffer(1)) if p.area > 60] for g, m in ((R6, 2.2), (L6, 1.4))]
CH6 = unary_union(polys(L6)).difference(unary_union(chan).buffer(.1)); c6[1] = [p for p in c6[1] if p.centroid.x < -2948]; c6.append(PO6 + [BAS]); chan += c6[0] + c6[1] + c6[2]; print('part 18: river', [round(p.area) for p in c6[0]], '柳川', [round(p.area) for p in c6[1]])
XP = unary_union([Polygon([fr(q) for q in h.exterior.coords]).buffer(0) for r in pq.read_table(sys.argv[3]).to_pylist() if name(r) == '西川公園' for g in [wkb.loads(r['geometry'])] for h in getattr(g, 'geoms', [g])]); path6 = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in ('footway', 'path', 'cycleway', 'steps', 'pedestrian') or r['subclass'] in ('sidewalk', 'crosswalk'): continue
    g = LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).intersection(S6.union(S8))
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length > 4: path6.append({'k': r['class'][0], 'n': name(r), 'p': [[round(x, 1), round(z, 1)] for x, z in l.simplify(.2).coords]})
MRT6 = [[list(fr(q)) for q in wkb.loads(r['geometry']).coords] for r in pq.read_table(sys.argv[1]).to_pylist() if r['subtype'] == 'rail' and r['class'] == 'subway' and any(-4700 < fr(q)[0] < -3950 and -600 < fr(q)[1] < 400 for q in wkb.loads(r['geometry']).coords)]
parks = [p for p in parks if p['n'] != '西川公園'] + [{'n': '西川公園', 'p': ring(q)} for p in polys(XP.difference(unary_union([g.buffer(.3) for g in c6[2]] + c6[0]))) if p.area > 25 for q in simple(p.simplify(.2))]
xi = {'river': [ring(q) for q in c6[0]], 'liu': [ring(q) for q in c6[1]], 'mid': [q for q in (middle(q) for q in c6[0]) if q], 'park': [ring(p.simplify(.2)) for p in polys(XP)], 'pond': [ring(g) for g in PO6], 'paths': path6, 'mrt': MRT6}; print('西川公園', len(xi['pond']), 'ponds', len(path6), 'paths', len(MRT6), 'metro ways')
# ---- 大智排水 and the old 旱溪 (nineteenth part): mapped water surfaces above 明德街, below it only the line is mapped (width estimated); open between the bridges (zones/south/dazhi.js)
W7 = []; L7 = []
for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist():
    g = wkb.loads(r['geometry'])
    if g.geom_type == 'Polygon' and r['class'] == 'stream': g = Polygon([fr(q) for q in g.exterior.coords]).buffer(0); g.centroid.within(S7) and W7.append(g)
    elif g.geom_type == 'LineString' and name(r) in ('大智排水', '舊旱溪'): L7.append(LineString([fr(q) for q in g.coords]).intersection(S7.buffer(6)))
low7 = unary_union([l.difference(unary_union(W7).buffer(2)) for l in L7 if not l.is_empty]).intersection(box(-1432, 1690, -850, 1905)); R7 = unary_union(W7 + [low7.buffer(8.5, cap_style=2, join_style=1)]).buffer(3).buffer(-3).intersection(S7.buffer(2)); c7 = [p.simplify(.25) for p in polys(R7.difference(b6(R7, 1.6)).buffer(-1).buffer(1)) if p.area > 60]
W9 = unary_union([g for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() if r['class'] == 'river' for h in [wkb.loads(r['geometry'])] if h.geom_type == 'Polygon' for g in [Polygon([fr(q) for q in h.exterior.coords]).buffer(0)] if g.intersection(S9.union(S12)).area > 40]).union(LineString([(-3398, 447), (-3433, 499), (-3450, 530)]).buffer(9.4, cap_style=2)).buffer(1.5).buffer(-1.5).intersection(S9.union(S12).buffer(2)).difference(unary_union(c6[1]).buffer(1.6)); c9 = [p.simplify(.25) for p in polys(W9.difference(b6(W9, 1.4)).buffer(-1).buffer(1)) if p.area > 60]  # 柳川 down to 文心南路 (twentieth part)
b14 = unary_union([l.buffer(q['w'] / 2 + .6, cap_style=2) for l, q in allr if l.distance(S13.union(S14)) < 40]); c9 += [p.simplify(.25) for p in polys(unary_union([Polygon([(-4690, 27), (-4690, 0), (-4647, -13), (-4643, 14)]), Polygon([(-4602, 5), (-4606, -24), (-4550, -38), (-4515, -52), (-4442, -73), (-4442, -46), (-4465, -36), (-4530, -13)]), LineString([(-3668, 1744.5), (-3652, 1751), (-3545, 1795.5)]).buffer(2.4, cap_style=2)]).difference(b14)) if p.area > 60]  # 麻園頭溪 on both sides of 舞蝶橋 (width from the aerial view of 2024), 下橋子頭排水 along 福田二街 (width estimated)
chan += c9; xi['liu'] += [ring(q) for q in c9]; print('part 20: 柳川', [(round(p.area), [round(v) for v in p.bounds]) for p in c9])
L10 = [LineString([fr(q) for q in wkb.loads(r['geometry']).coords]) for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() if name(r) in ('綠川', '下橋子頭排水')]; W10 = unary_union([l.buffer(5 if l.distance(Point(-2942, 1621)) < 2 or l.distance(Point(-3447, 1785)) < 9 else 3, cap_style=2, join_style=1) for l in L10]).buffer(1).buffer(-1).intersection(S10); c10 = [p.simplify(.25) for p in polys(W10.difference(b6(W10, 1.4)).buffer(-1).buffer(1)) if p.area > 60]; print('part 21: 綠川', [(round(p.area), [round(v) for v in p.bounds]) for p in c10])  # 綠川 below 美村南路 and the ditch that joins it: only their lines are mapped, widths after the aerial view (twenty-first part)
W11 = unary_union([Polygon([(-2344.5, 1603), (-2327, 1587), (-2309, 1603), (-2308, 1620), (-2322, 1615.5), (-2346, 1607)])] + [g for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() if r['class'] == 'stream' for h in [wkb.loads(r['geometry'])] if h.geom_type == 'Polygon' for g in [Polygon([fr(q) for q in h.exterior.coords]).buffer(0)] if g.intersection(S11).area > 4000]).buffer(1).buffer(-1); c11 = [p.simplify(.25) for p in polys(W11.difference(b6(W11, 1.4)).buffer(-1).buffer(1)) if p.area > 60]; print('part 22: 旱溪排水', [(round(p.area), [round(v) for v in p.bounds]) for p in c11])
# below 積善橋 the map has no water surface: top of the bank and edge of the water on both sides, read off the aerial view of 2024 (zones/south/hanxi.js)
HAN = {'wt': [(-2360, 1645), (-2383, 1684), (-2398, 1723), (-2402, 1757), (-2396, 1800), (-2382, 1857), (-2371, 1913), (-2368, 1947), (-2372, 2010), (-2374, 2047), (-2378, 2100)], 'ww': [(-2348, 1645), (-2366, 1684), (-2380, 1721), (-2388, 1750), (-2383.5, 1800), (-2370, 1851), (-2358, 1912), (-2358, 1947), (-2362, 2010), (-2365, 2047), (-2369, 2100)],
       'ew': [(-2323.5, 1652), (-2341, 1688), (-2357.5, 1723), (-2365, 1757), (-2358.5, 1807), (-2345, 1850), (-2336.5, 1909), (-2338, 1947), (-2341, 2010), (-2342, 2040), (-2344, 2100)], 'et': [(-2317, 1654), (-2328, 1687), (-2342, 1718), (-2351.5, 1757), (-2346, 1807), (-2334.5, 1850), (-2325, 1908), (-2327, 1947), (-2328.5, 2010), (-2329, 2040), (-2333, 2100)]}
def smooth(p, n=6):  # Catmull-Rom, n points for each edge
    q = [p[0]] + p + [p[-1]]; o = []
    for a, b, c, d in zip(q, q[1:], q[2:], q[3:]): o += [tuple(round(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3), 2) for k in (0, 1)) for t in (i / n for i in range(n))]
    return o + [p[-1]]
HAN = {k: smooth(v) for k, v in HAN.items()}; HV = Polygon(HAN['wt'] + HAN['et'][::-1]).buffer(0); print('valley', round(HV.area), 'streets in it', [(q['n'], q['t'], round(l.buffer(q['w'] / 2, cap_style=2).intersection(HV).area)) for l, q in allr if l.buffer(q['w'] / 2, cap_style=2).intersection(HV).area > 1])
hpath = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in ('footway', 'path', 'cycleway', 'pedestrian') or r['subclass'] in ('sidewalk', 'crosswalk') or name(r) == '雲橋': continue
    g = LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).intersection(S11.buffer(4).difference(QIAO.buffer(6)).difference(HV))
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length > 4: hpath.append({'k': r['class'][0], 'n': name(r), 'p': [[round(x, 1), round(z, 1)] for x, z in l.simplify(.2).coords]})
han = {**{k: [[round(x, 1), round(z, 1)] for x, z in v] for k, v in HAN.items()}, 'paths': hpath, 'park': {k: ring(next(g for r, g in LU if r['class'] == 'park' and g.contains(Point(q)))) for k, q in (('river', (-2310, 1750)), ('ji', (-2274, 1591)), ('g1', (-2430, 1190)), ('g2', (-2532, 1430)), ('yong', (-2398, 1386)))}}
chan += c7 + c10 + c11; dz = {'han': han, 'river': [ring(q) for q in c7 + c10 + c11], 'liu': [ring(q) for q in c9]}; print('part 19: river', [(round(p.area), [round(v) for v in p.bounds]) for p in c7], 'campus', [(q['k'], q['n'], q['lv'], q['p'][0]) for q in se])
MEI = [(-1524, -1228.3), (-1550.4, -1218.9), (-1562.0, -1217.4), (-1576.8, -1212.5), (-1589.4, -1210.9), (-1604.3, -1211.5), (-1612, -1206.8), (-1623.3, -1202.4), (-1633.5, -1197.4), (-1645, -1190), (-1656.4, -1184.5), (-1671.7, -1184.0), (-1685.9, -1188.5), (-1693.1, -1194.5), (-1707.3, -1204.6), (-1740, -1215.2), (-1762, -1226), (-1779.9, -1235.5)]
for _ in range(2): MEI = [MEI[0]] + [q for a, b in zip(MEI, MEI[1:]) for q in ((a[0] * .75 + b[0] * .25, a[1] * .75 + b[1] * .25), (a[0] * .25 + b[0] * .75, a[1] * .25 + b[1] * .75))] + [MEI[-1]]
ml = LineString(MEI); POOL = [(-1779, -1236.5, 6), (-1709, -1202.5, 6.2), (-1703, -1200, 5.6), (-1716, -1204.6, 5.2), (-1571, -1212.5, 5.6), (-1564, -1214.4, 5.4)]  # round pool at the west end, the wide water below the tiled steps, the pond with an island below 大墩文化中心
wet2 = unary_union([Point(ml.interpolate(t)).buffer(2.5 + .55 * math.sin(t / 5.3) + .35 * math.sin(t / 2.1 + 1)) for t in range(0, int(ml.length) + 1)] + [Point(x, z).buffer(r) for x, z, r in POOL]).buffer(1.5).buffer(-1.5)
mbr = unary_union([l.buffer(q['w'] / 2 + 1.1, cap_style=2) for l, q in allr if q['t'] != 'pedestrian' and l.distance(ml) < 30])
VAL = [p for p in polys(wet2.buffer(1.5).difference(mbr).intersection(next(Polygon(p['p']) for p in parks if p['n'] == '臺灣美術館園區').buffer(-.8))) if p.area > 60]; wet2 = [q.simplify(.15) for q in polys(wet2.intersection(unary_union(VAL)))]; VAL = [q.simplify(.15) for q in VAL]
print('stream', [round(q.area) for q in wet2], [round(q.area) for q in VAL])
# sunken garden of the 國立臺灣美術館 (zones/west/museum.js): u = east, v = south from the south-west corner of the building, which stands square to true north
MU = (-1921.4, -1386.3); mu = lambda a, b: (MU[0] + C * a - S * b, MU[1] + S * a + C * b); PIT = Polygon([mu(122, -27), mu(177, -27), mu(177, 15), mu(122, 15)]); holes = unary_union(chan + [PIT, KV, HV] + VAL + [Polygon([uat(a, -9), uat(b, -9), uat(b, 16.1), uat(a, 16.1)]) for a, b in ((US[0], US[1]), (US[2], US[3]))]); gnd = {}
for i in range(-6, 28):
    for j in range(28):
        c = box(-3500 + i * 250, -3500 + j * 250, -3250 + i * 250, -3250 + j * 250); k = f'{i},{j}'
        if c.intersects(holes): gnd[k] = [ring(q) for q in simple((unary_union([Polygon(q).buffer(0) for q in W['riv']['gnd'][k]]) if k in W['riv']['gnd'] else c).difference(holes))]
# car parks beside the museum: bays are painted by zones/east/ground.js, so their mapped aisles go
PARKING = [Polygon([fr(q) for q in g.exterior.coords]).buffer(0) for r in pq.read_table(sys.argv[4]).to_pylist() if r['class'] == 'parking' for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Polygon']
MUP = next(Polygon(p['p']).buffer(0) for p in parks if p['n'] == '臺灣美術館園區').union(next(Polygon(p['p']).buffer(0) for p in parks if p['n'] == '國立自然科學博物館')); CUNZ = Polygon([(-2330, -1945), (-1890, -1740), (-1960, -1440), (-2070, -1200), (-2700, -1520), (-2560, -1780)]); NANT = Polygon([(-2740, -860), (-2560, -770), (-2520, -700), (-2420, -720), (-2460, -830), (-2640, -760)]).convex_hull  # the car parks along 存中街 and 五權西路, along 南屯路 and beside 靜和醫院
PARKING = [g for g in PARKING if g.intersection(MUP).area > .8 * g.area or g.area > 400 and CUNZ.contains(g) or 1400 < g.area < 1900 and NANT.contains(g.centroid) or g.area > 1500 and box(-1690, 155, -1575, 230).contains(g)]; PU = unary_union(PARKING)
roads = [r for r in roads if not (r['t'] == 'service' and LineString(r['p']).intersection(PU.buffer(9)).length > .7 * LineString(r['p']).length)]
lots = [ring(q) for q in polys(PU.difference(unary_union([LineString(r['p']).buffer(r['w'] / 2 + .4, cap_style=2) for r in roads if LineString(r['p']).distance(PU) < 9]))) if q.area > 60]
print('car parks', [round(q.area) for q in PARKING]); holes = holes.union(PU)
cut = {i: [ring(q) for q in simple(Polygon(p['p']).buffer(0).difference(holes))] for i, p in enumerate(parks) if Polygon(p['p']).buffer(0).intersection(holes).area > 5}
print('channel', [round(q.area) for q in chan], 'cells', list(gnd), 'parks', list(cut))
liu = {'p': LINE, 'mei': {'p': LINE2, 'l': [[round(x, 1), round(z, 1)] for x, z in ml.simplify(.1).coords], 's': [ring(q) for q in wet2], 'v': [ring(q) for q in VAL]}, 'may': [ring(q) for q in chan3], 'mid': [q for q in midl if q], 'walk': [ring(q) for q in prom], 'old': [ring(q) for q in promo], 'chan': [ring(q) for q in chan], 'gnd': gnd, 'parks': cut}
# ---- 綠川 from 忠孝路 to 忠明南路 is one open piece in world.json, cut before the streets of 南區 were read: open it at every bridge (mapped bridge outlines, footbridges, streets)
i9, LONG = max(enumerate(W['riv']['chan']), key=lambda q: Polygon(q[1]).buffer(0).area if min(x for x, z in q[1]) < -1500 else 0); LP = Polygon(LONG).buffer(0); BR = []
for r in pq.read_table(sys.argv[4]).to_pylist():
    if r['class'] != 'bridge': continue
    g = wkb.loads(r['geometry'])
    if g.geom_type == 'Polygon': BR.append(Polygon([fr(q) for q in g.exterior.coords]).buffer(0))
    elif g.geom_type == 'LineString' and LineString([fr(q) for q in g.coords]).distance(Point(-2008, 1063)) < 8: BR.append(LineString([fr(q) for q in g.coords]).buffer(1.8, cap_style=2))
DECK = unary_union([g.buffer(.2) for g in BR if g.intersects(LP)] + [l.buffer(q['w'] / 2 + 1.7, cap_style=2) for l, q in allr if l.intersection(LP).length > 6]).buffer(.6).buffer(-.6)
green = {'key': LONG[0], 'n': len(LONG), 'chan': [ring(q.simplify(.1)) for p in polys(LP.difference(DECK).buffer(-.6).buffer(.6, join_style=2)) if p.area > 25 for q in simple(p)], 'deck': [ring(q.simplify(.1)) for p in polys(LP.buffer(.4).intersection(DECK.buffer(.3))) if p.area > 5 for q in simple(p)]}; print('綠川', [round(Polygon(q).area) for q in green['chan']], 'decks', len(green['deck']))
BANK = Polygon([(-1868, 770), (-1838, 790), (-1806, 804), (-1836, 830), (-2022, 1232), (-2050, 1240), (-2116, 1216), (-1905, 775)]); keep4 = BANK.difference(unary_union([l.buffer(q['w'] / 2 + .5, cap_style=2) for l, q in allr if l.distance(BANK) < 5] + [Polygon(q) for q in green['chan']])); rpath = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in ('footway', 'path', 'cycleway') or r['subclass'] == 'crosswalk': continue
    g = LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).intersection(keep4)
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length > 3: rpath.append({'k': r['class'][0], 'p': [[round(x, 1), round(z, 1)] for x, z in l.simplify(.2).coords]})
green['paths'] = rpath; green['lawn'] = [ring(q.simplify(.15)) for p in polys(BANK.difference(unary_union([l.buffer(q['w'] / 2 + 2.6, cap_style=2) for l, q in allr if l.distance(BANK) < 6] + [LP.buffer(.5), DECK.buffer(2)])).buffer(-.8).buffer(.8)) if p.area > 30 for q in simple(p)]
# ---- 中興大學 and 健康公園: mapped lawns, water and footpaths
G2 = NCHU.union(PARKH).buffer(1.5); keep2 = G2.difference(unary_union([Polygon(b['p']).buffer(.3) for b in nchu] + [q.buffer(.5) for q in B1 if q.distance(G2) == 0])); npath = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in ('footway', 'path', 'cycleway', 'steps') or r['subclass'] in ('sidewalk', 'crosswalk'): continue
    g = LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).intersection(keep2)
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length > 4: npath.append({'k': r['class'][0], 'p': [[round(x, 1), round(z, 1)] for x, z in l.simplify(.3).coords]})
WA = [(name(r), Polygon([fr(q) for q in g.exterior.coords]).buffer(0)) for r in pq.read_table(sys.argv[3].replace('lu.', 'wa.')).to_pylist() for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Polygon']
nchu = {'p': ring(NCHU.simplify(.2)), 'b': nchu, 'water': [{'n': n, 'p': ring(g.simplify(.1))} for n, g in WA if NCHU.contains(g)], 'lawn': [{'n': name(r), 'p': ring(g.simplify(.2))} for r, g in LU if r['class'] in ('park', 'grass') and NCHU.contains(g.centroid) and g.area > 200 and name(r) != '興大廣場'],
        'pave': [ring(g.simplify(.2)) for r, g in LU if r['class'] == 'pedestrian' and NCHU.contains(g.centroid)], 'paths': npath, 'park': ring(PARKH), 'area': [{'k': r['class'], 'p': ring(g.simplify(.15))} for r, g in LU if r['class'] in ('meadow', 'dog_park', 'plaza', 'pitch', 'track') and PARKH.contains(g.centroid)]}
GH = unary_union([g for r, g in LU if r['class'] == 'greenhouse_horticulture' and NCHU.buffer(5).contains(g)]); rn = unary_union([l.buffer(q['w'] / 2 + (2.6 if q['w'] > 5 else .8), cap_style=2) for l, q in allr if l.distance(NCHU) < 5])
turf = NCHU.buffer(-2.2).difference(unary_union([rn, GH] + [Polygon(b['p']).buffer(3.4, join_style=2) for b in nchu['b']] + [Polygon(q['p']).buffer(.25) for q in nchu['water']])).buffer(-1.4).buffer(1.4, join_style=2)
nchu['house'] = [ring(q.simplify(.2)) for q in polys(GH)]; nchu['turf'] = [ring(q) for p in polys(turf) if p.area > 70 for q in simple(p.simplify(.2))]; parks += [{'n': '中興大學', 'p': q} for q in nchu.pop('turf')]; print('lawns of the campus', sum(p['n'] == '中興大學' for p in parks), round(turf.area))
print('campus', len(nchu['b']), 'buildings', [(b['n'], b['lv']) for b in nchu['b']], len(npath), 'paths', [q['n'] for q in nchu['water']], [q['n'] for q in nchu['lawn']], [q['k'] for q in nchu['area']])
# ---- the campus south of 忠明南路, 興大康橋水岸公園 and 國光公園
SP = {n: next(g for r, g in LU if name(r) == n and g.centroid.within(S5)) for n in ('興大康橋水岸公園', '國光公園')}; G5 = unary_union(list(SP.values()) + [NCHS]).buffer(1.5); keep5 = G5.difference(unary_union([Polygon(b['p']).buffer(.3) for b in nchs])); kpath = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in ('footway', 'path', 'cycleway', 'steps', 'pedestrian') or r['subclass'] in ('sidewalk', 'crosswalk'): continue
    g = LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).intersection(keep5)
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length > 4: kpath.append({'k': r['class'][0], 'p': [[round(x, 1), round(z, 1)] for x, z in l.simplify(.3).coords]})
rn5 = unary_union([l.buffer(q['w'] / 2 + (2.6 if q['w'] > 5 else .8), cap_style=2) for l, q in allr if l.distance(NCHS) < 5]); PT5 = [g for r, g in LU if r['class'] in ('pitch', 'track', 'recreation_ground', 'farmland', 'stadium') and NCHS.contains(g.centroid)]
turf5 = NCHS.buffer(-2.2).difference(unary_union([rn5, KV.buffer(.3)] + [Polygon(b['p']).buffer(3.4, join_style=2) for b in nchs] + [q.buffer(1.5) for q in PT5])).buffer(-1.4).buffer(1.4, join_style=2); parks += [{'n': '中興大學南', 'p': ring(q)} for p in polys(turf5) if p.area > 90 for q in simple(p.simplify(.2))]
nchs = {'p': [ring(q) for p in polys(NCHS.simplify(.2).difference(KV.buffer(.2))) if p.area > 60 for q in simple(p)], 'b': nchs, 'area': [{'k': r['class'], 'n': name(r), 'p': ring(g.simplify(.15))} for r, g in LU if r['class'] in ('pitch', 'track', 'recreation_ground', 'farmland', 'stadium') and g.centroid.within(S5)], 'park': {n: ring(g.simplify(.15)) for n, g in SP.items()}, 'paths': kpath, 's': ring(KS), 'v': ring(KV), 'band': kb, 'lawn': [ring(q) for p in polys(unary_union(list(SP.values())).buffer(.1).difference(unary_union([KV, NCHS, unary_union([l.buffer(q['w'] / 2 + 2.6, cap_style=2) for l, q in allr if l.distance(G5) < 9 and q['n'] != '']), unary_union([l.buffer(q['w'] / 2 + .3, cap_style=2) for l, q in allr if l.distance(G5) < 9])])).simplify(.2)) if p.area > 25 for q in simple(p)], 'line': [[[round(x, 1), round(z, 1)] for x, z in l.coords] for l in polys_l(KL.intersection(KB))], 'art': [[*fr(g.coords[0]), name(r)] for r in pq.read_table(sys.argv[4]).to_pylist() if r['class'] == 'artwork' for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Point' and Point(fr(g.coords[0])).within(S5)]}
print('campus south', len(nchs['b']), [(b['n'], b['lv']) for b in nchs['b']], len(kpath), 'paths', [(q['k'], q['n']) for q in nchs['area']], nchs['art'])
# ---- footpaths and sculptures in the parks round the museum and along 美術園道
GREEN = [Polygon(p['p']).buffer(0) for p in parks if (p['p'][0][0] < -1550 or p['n'] in ('草悟道', '市民廣場', '國立自然科學博物館', '中美公園')) and p['p'][0][1] < -560 and p['n'] not in ('上公館公園', '樂群公園') and Polygon(p['p']).area != 0 and not Polygon(p['p']).buffer(0).intersects(LineString(LINE))]
GU = unary_union(GREEN).buffer(1.5); keep = GU.difference(unary_union([PIT.buffer(1), PU, unary_union(VAL).buffer(.9)] + [q.buffer(.5) for q in B1 if q.distance(GU) == 0])); paths = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    if r['subtype'] != 'road' or r['class'] not in ('footway', 'path', 'cycleway', 'steps', 'pedestrian') or r['subclass'] in ('sidewalk', 'crosswalk'): continue
    g = LineString([fr(q) for q in wkb.loads(r['geometry']).coords]).intersection(keep)
    for l in getattr(g, 'geoms', [g]):
        if l.geom_type == 'LineString' and l.length > 4: paths.append({'k': r['class'][0], 'p': [[round(x, 1), round(z, 1)] for x, z in l.simplify(.3).coords]})
art = [[*fr(g.coords[0]), name(r)] for r in pq.read_table(sys.argv[4]).to_pylist() if r['class'] == 'artwork' for g in [wkb.loads(r['geometry'])] if g.geom_type == 'Point' and Point(fr(g.coords[0])).within(GU)]
print('paths', len(paths), round(sum(LineString(q['p']).length for q in paths)), 'sculptures', len(art))
# open land of the redevelopment area north of the railway and other wide gaps inside the eighteenth part: rough grass
FX = unary_union([l.buffer(q['w'] / 2 + 4.5, cap_style=2) for l, q in allr if l.distance(S6) < 20] + [LineString(q['p']).buffer(11) for q in W['rails'] if len(q['p']) > 1] + [Polygon(b['p']).buffer(0).buffer(6) for b in out if S6.distance(Point(b['p'][0])) < 30] + [Polygon(p['p']).buffer(0).buffer(.5) for p in parks + courts + tracks + [{'p': q} for q in lots] if len(p.get('p', [])) > 2] + [g.buffer(1) for g in c6[0] + c6[1]]
    + [XP, box(-4345, 155, -4070, 250), Polygon([(-4032, 112), (-4034, 150), (-4155, 168), (-4135, 112)]), Polygon([(-3891, -67), (-3942, -40), (-3947, -1), (-3975, -36), (-3993, -36), (-3986, 15), (-4002, 45), (-3988, 136), (-3981, 142), (-3911, 128), (-3780, 108), (-3745, 55), (-3700, -8), (-3705, -60), (-3728, -140), (-3805, -120)])]
    + [g for r, g in LU if r['class'] in ('industrial', 'commercial', 'retail', 'residential', 'school', 'hospital', 'construction', 'pedestrian') and g.intersects(S6)])
xi['field'] = [ring(q.simplify(.4)) for g in polys(S6.buffer(-2).difference(FX).buffer(-7).buffer(7)) if g.area > 900 for q in simple(g)]; xi['site'] = [ring(g) for r, g in LU if r['class'] == 'construction' and g.intersects(S6) and g.area > 500]; print('fields', len(xi['field']), round(sum(Polygon(p).area for p in xi['field'])), 'sites', len(xi['site']))
f = os.path.join(ROOT, 'public/zones/west_map.json'); json.dump({'roads': roads, 'buildings': out, 'parks': parks, 'camp': camp, 'tracks': tracks, 'courts': courts, 'liu': liu, 'open': grounds, 'lots': lots, 'paths': paths, 'art': art, 'take': [[[round(x), round(z)] for x, z in q.exterior.coords][:-1] for q in TAKE], 'nchu': nchu, 'nchs': nchs, 'under': under, 'green': green, 'xi': xi, 'dz': dz, 'se': {'b': se, 'g': {k: ring(q) for k, q in SE.items()}}, 'uni': {'p': [[round(x, 1), round(z, 1)] for x, z in UNI.simplify(.2).exterior.coords][:-1], 'b': uni}}, open(f, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(roads), 'roads', len(out), 'buildings', len(parks), 'parks', os.path.getsize(f))
