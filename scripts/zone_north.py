#!/usr/bin/env python3
"""北區 → public/zones/north.json: streets, parks, sports grounds, car parks, hand-made sites and shop names. src/core/north_data.js merges it before anything is built.

usage: python3 scripts/zone_north.py segment.parquet building.parquet land_use.parquet infrastructure.parquet    (Overture Maps, cut to the district)
       python3 scripts/zone_north.py shops    (after zone_shops.py north: puts data/shops_north.json.gz in)
Then zone_real.py (real house outlines) and zone_heights.py (measured heights), always in this order. Both read this file.

Only what public/world.json does not have yet is taken from OpenStreetMap. The houses are all real outlines, so there are no estimated plots here.
"""
import gzip, json, math, os, sys
from shapely import wkb
from shapely.geometry import LineString, Point, Polygon, box
from shapely.prepared import prep
from shapely.ops import unary_union
from shapely.strtree import STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); OUT = os.path.join(ROOT, 'public/zones/north.json'); sys.path.insert(0, os.path.join(ROOT, 'scripts'))
from school_shapes import court, oval
def simple(g, k=0):
    """polygons without holes: cut through the middle of the first hole until none is left"""
    out = []
    for p in (q for q in getattr(g, 'geoms', [g]) if q.geom_type == 'Polygon' and q.area > .5):
        if not p.interiors or k > 60: out.append(p); continue
        x = Polygon(p.interiors[0]).centroid.x; a, b, c, d = p.bounds
        out += simple(p.intersection(box(a - 1, b - 1, x, d + 1)), k + 1) + simple(p.intersection(box(x, b - 1, c + 1, d + 1)), k + 1)
    return out
# first part: 一中商圈 between 五權路, 雙十路, 精武路 and 中區 (中友百貨, 一中街, 臺中一中, 國立臺中科技大學, 太平國小)
N1 = Polygon([(-44, -1403), (150, -1445), (375, -1690), (505, -1795), (915, -1795), (1150, -1532), (548, -933), (400, -987), (285, -1012), (200, -992), (120, -962), (34, -957), (134, -1043)])
# second part: 雙十路 to 進化路 (國立臺灣體育運動大學 with 棒球場 and 體育場, 孔廟, 忠烈祠, 雙十國中, 臺中放送局, 新民高中, 力行國小, 育仁小學), and 寶覺寺 north of 健行路
N2 = Polygon([(548, -933), (1150, -1532), (915, -1795), (925, -2085), (1000, -2243), (1165, -2166), (1165, -2226), (1300, -2230), (1372, -2110), (1537, -1970), (1867, -2246), (1789, -1693), (1642, -1349), (1518, -1095), (1390, -797), (1346, -724), (1267, -770), (1173, -803), (1026, -825), (855, -828), (771, -850), (533, -884)])
# third part: 五權路 north to 育德園道, west to 英才路 (中國醫藥大學 and its hospital, 中正公園, 中山堂, 北區國民運動中心, 五權國中, 臺中二中, 篤行國小, 光大國宅)
N3 = Polygon([(-44, -1403), (150, -1445), (375, -1690), (505, -1795), (915, -1795), (925, -2085), (1000, -2243), (760, -2360), (560, -2320), (440, -2345), (-40, -2560), (-330, -2690), (-420, -2650), (-600, -2385), (-573, -2323), (-463, -2273), (-524, -2221), (-474, -2186), (-427, -2058), (-370, -2031), (-397, -1968), (-249, -1860), (-246, -1788), (-364, -1733), (-367, -1669), (-453, -1633), (-466, -1559), (-611, -1485), (-617, -1407), (-547, -1273), (-501, -1236), (-245, -1338), (-209, -1295), (-117, -1385)])
# fourth part: from there north to 忠明路 and 進化北路, west to 西屯路 (健行國小, 國軍臺中總醫院中清院區, 省三國小, 臺中市監理站)
N4 = Polygon([(-600, -2385), (-420, -2650), (-330, -2690), (440, -2345), (560, -2320), (760, -2360), (1000, -2243), (1165, -2166), (1165, -2226), (1300, -2230), (1372, -2110), (1537, -1970), (1807, -2198), (1485, -2413), (1498, -2496), (1337, -2572), (1229, -2624), (1000, -2732), (817, -2823), (571, -2941), (408, -3019), (324, -3052), (159, -3095), (0, -3167), (-162, -3242), (-285, -3298), (-396, -3348), (-573, -3430), (-650, -3451), (-789, -3434), (-773, -3324), (-754, -3214), (-727, -3085), (-440, -2955), (-425, -2915), (-520, -2700), (-610, -2680), (-625, -2535)]).buffer(0)
# fifth part: from there north to 漢口路 (衛道新世界, 賴厝國小, 北區行政大樓, 洛克菲勒)
N5 = Polygon([(-789, -3434), (-650, -3451), (-573, -3430), (-396, -3348), (-285, -3298), (-162, -3242), (0, -3167), (159, -3095), (324, -3052), (408, -3019), (571, -2941), (817, -2823), (1000, -2732), (1229, -2624), (1337, -2572), (1498, -2496), (1485, -2413), (1493, -2427), (1512, -2445), (1525, -2514), (1517, -2522), (1532, -2549), (1627, -2613), (1615, -2795), (1670, -2818), (1712, -2868), (1628, -2923), (1380, -3034), (751, -3336), (273, -3535), (-421, -3837), (-642, -3668), (-937, -3494)]).buffer(0)
# sixth part: north of 漢口路 to the edge of the district at 文心路 (曉明女中, 立人國小, 立人國中, 長青公園, 北平黃昏市場, 洛克菲勒)
N6 = Polygon([(1380, -3034), (1455, -3174), (850, -3472), (944, -3543), (981, -3604), (1008, -3690), (1129, -3872), (613, -4245), (546, -4273), (-10, -4425), (-52, -4337), (-156, -4179), (-422, -3860), (-421, -3837), (273, -3535), (751, -3336)]).buffer(0)
# seventh part, the gaps between the older parts: along 西屯路 from 博館路 to 忠明路, south of 科博館 round 英才路, and the blocks east and north of 中教大實小. 科博館, 植物園 and 台中公園 were built with 西區 and 東區
N7 = [Polygon([(-742, -3118), (-789, -3434), (-832, -3440), (-832, -3492), (-937, -3494), (-951, -3457), (-935, -3318), (-911, -3283), (-858, -3255), (-835, -3212), (-855, -3150), (-810, -3118)]),
      Polygon([(-812, -2425), (-719, -2362), (-659, -2357), (-635, -2385), (-618, -2420), (-640, -2500), (-735, -2486), (-790, -2440)]),
      Polygon([(-826, -1406), (-757, -1428), (-717, -1445), (-700, -1441), (-637, -1403), (-614, -1397), (-547, -1272), (-571, -1221), (-669, -1181), (-690, -1235), (-742, -1337), (-835, -1332)])]
# eighth part, the large gap in the middle: from 英才路 and 公益路 over 民權路 and 梅川 to 臺灣大道 and 五權路. It lies in 西區, the older parts of the city enclose it
N8 = Polygon([(-1276, -1918), (-1265, -1889), (-1292, -1861), (-1283, -1836), (-1202, -1799), (-1167, -1805), (-1115, -1761), (-1086, -1766), (-1061, -1753), (-1055, -1713), (-1083, -1678), (-1080, -1648), (-1112, -1598), (-1119, -1571), (-1107, -1550), (-1121, -1515), (-1113, -1498), (-1086, -1494), (-1053, -1461), (-1024, -1467), (-988, -1454), (-949, -1482), (-908, -1483), (-887, -1501), (-812, -1528), (-800, -1500), (-786, -1491), (-743, -1504), (-713, -1486), (-682, -1504), (-669, -1479), (-675, -1441), (-633, -1425), (-616, -1440), (-622, -1475), (-612, -1496), (-638, -1560), (-602, -1539), (-565, -1534), (-540, -1560), (-533, -1587), (-540, -1607), (-580, -1630), (-595, -1686), (-557, -1694), (-526, -1607), (-489, -1576), (-463, -1591), (-454, -1634), (-397, -1661), (-397, -2040), (-428, -2058), (-468, -2144), (-474, -2183), (-525, -2221), (-512, -2248), (-490, -2262), (-489, -2284), (-574, -2322), (-589, -2356), (-618, -2381), (-638, -2378), (-651, -2355), (-719, -2361), (-840, -2426), (-904, -2375), (-924, -2393), (-944, -2390), (-955, -2372), (-991, -2353), (-997, -2336), (-924, -2197), (-977, -2172), (-997, -2172), (-1098, -2219), (-1118, -2215), (-1146, -2162), (-1172, -2152), (-1211, -2062), (-1230, -2048), (-1266, -1970)]).buffer(0)
# ninth part: the east side, from 興進路 and 東光路 on both sides of the elevated railway to the river road along 旱溪 (豬事圓滿公園 on the ground of the old meat market, 建成福德祠)
N9 = Polygon([(1578, -1174), (1889, -898), (1962, -888), (2009, -857), (2036, -824), (2150, -900), (2310, -996), (2436, -1078), (2553, -1184), (2645, -1296), (2724, -1428), (2754, -1500), (2363, -1811), (1989, -2068), (1946, -2083), (1929, -2141), (1893, -2123), (1865, -2142), (1854, -2129), (1792, -1692), (1569, -1193)])
# tenth part, the first of 北屯區: between 崇德路, 文心路 and 北屯路 (北屯國小, 一德洋樓, 北屯兒童公園, 荔枝老樹公園, 文昌國小, 四維國小, 東光市場)
N10 = Polygon([(1815, -2262), (1880, -2320), (1980, -2395), (2150, -2510), (2350, -2650), (2560, -2790), (2650, -2845), (2480, -3010), (2300, -3125), (2100, -3245), (1900, -3370), (1625, -3535), (1600, -3520), (1545, -3370), (1500, -3260), (1455, -3180), (1453, -3175), (1455, -3174), (1384, -3041), (1383, -3036), (1388, -3031), (1628, -2923), (1712, -2868), (1670, -2818), (1620, -2797), (1616, -2793), (1627, -2613), (1532, -2548), (1519, -2525), (1520, -2520), (1525, -2514), (1512, -2445), (1493, -2426), (1488, -2419), (1488, -2413), (1793, -2208)]).buffer(0)
# eleventh part: between 北屯路 and the elevated railway along 東光路 (臺中市眷村文物館, 北屯眷戀山光好宅, 三光國中, 九龍宮). 太原車站 belongs to the railway scene
N11 = Polygon([(1815, -2262), (1807, -2198), (1865, -2142), (1893, -2123), (1929, -2141), (1946, -2083), (1989, -2068), (2363, -1811), (2424, -1764), (2520, -1922), (2562, -1970), (2650, -2113), (2690, -2181), (2733, -2270), (2850, -2450), (2952, -2632), (2935, -2708), (2800, -2792), (2703, -2852), (2650, -2845), (2560, -2790), (2350, -2650), (2150, -2510), (1980, -2395), (1880, -2320)]).buffer(0)
# twelfth part: both sides of 崇德路 from 文心路四段 up to 崇德五路 and 崇德六路 (臺中民俗公園, 崇德國中, 文心國小, 三分埔公園) and the triangle south of 文心路 west of 崇德路. 捷運文心崇德站 belongs to the railway scene
N12 = Polygon([(861, -3467), (1446, -3178), (1456, -3182), (1500, -3260), (1545, -3370), (1600, -3520), (1625, -3535), (1655, -3548), (1836, -3421), (1952, -3609), (2058, -3781), (2115, -3879), (2197, -4022), (2244, -4106), (2298, -4205), (2298, -4212), (2088, -4327), (1870, -4441), (1828, -4322), (1784, -4344), (1641, -4419), (1610, -4346), (1568, -4285), (1494, -4194), (1474, -4151), (1521, -4104), (1416, -3922), (1320, -3758), (1149, -3868), (1129, -3872), (1008, -3690), (981, -3604), (944, -3543)]).buffer(0)
# thirteenth part: from 熱河路 east to 興安路, 文心路四段 up to 崇德六路 and 松竹國小 (昌平路, 柳川 between 柳陽東街 and 柳陽西街)
N13 = Polygon([(1837, -3420), (1845, -3405), (2101, -3246), (2301, -3126), (2386, -3071), (2413, -3078), (2446, -3138), (2604, -3408), (2742, -3650), (2800, -3746), (2868, -3886), (2916, -3991), (2952, -4060), (2866, -4116), (2822, -4141), (2604, -4274), (2611, -4330), (2560, -4334), (2400, -4305), (2415, -4197), (2301, -4211), (2299, -4204), (2198, -4021), (2059, -3780)]).buffer(0)
# fourteenth part: from 興安路 east to 北屯路, 文心路四段 up to 北新國中 (遼寧路, 柳川 up to its culvert at 北新路)
N14 = Polygon([(2453, -3036), (2552, -2977), (2610, -2935), (2672, -2866), (2696, -2853), (2739, -2887), (2781, -2924), (2799, -2946), (2822, -2992), (2861, -3084), (2886, -3137), (2904, -3162), (2932, -3192), (3091, -3347), (3405, -3644), (3365, -3689), (3285, -3785), (3310, -3843), (3270, -3899), (3225, -3885), (3207, -3888), (3162, -3884), (3119, -3878), (3071, -3866), (3029, -3847), (3074, -4003), (2953, -4059), (2917, -3990), (2869, -3885), (2801, -3745), (2743, -3649), (2605, -3407), (2447, -3137), (2414, -3077), (2394, -3067), (2429, -3044)]).buffer(0)
# fifteenth part: east side of 北屯路 to the elevated railway, up to 舊社公園
N15 = Polygon([(2955, -2691), (3115, -2925), (3270, -3172), (3449, -3463), (3678, -3830), (3640, -3856), (3594, -3862), (3490, -3944), (3440, -3950), (3300, -3960), (3260, -3905), (3265, -3899), (3271, -3900), (3311, -3843), (3287, -3785), (3406, -3643), (3092, -3346), (2933, -3191), (2905, -3161), (2887, -3136), (2862, -3083), (2823, -2992), (2800, -2945), (2782, -2923), (2740, -2886), (2699, -2854), (2704, -2853), (2936, -2709), (2938, -2702)]).buffer(0)
# sixteenth part: 慎齋堂, 水湳生態公園 and the blocks north of 文心路 to 中清路
N16 = Polygon([(448, -4311), (546, -4285), (613, -4257), (1129, -3875), (1149, -3868), (1320, -3758), (1416, -3922), (1521, -4104), (1474, -4151), (1494, -4194), (1568, -4285), (1610, -4346), (1641, -4419), (1400, -4543), (1465, -4682), (1345, -4722), (1254, -4752), (1206, -4650), (1180, -4680), (1047, -4673), (1032, -4625), (1030, -4560), (1040, -4500), (1066, -4447), (1005, -4443), (960, -4462), (908, -4490), (805, -4480), (660, -4463), (530, -4453), (445, -4451)]).buffer(0)
# seventeenth part: old 水湳, 中清路 to 永和巷, north to 大德國中 and 仁愛國小
N17 = Polygon([(445, -4451), (530, -4453), (660, -4463), (805, -4480), (908, -4490), (960, -4462), (1005, -4443), (1066, -4447), (1040, -4500), (1030, -4560), (1032, -4625), (1047, -4673), (1180, -4680), (1206, -4650), (1254, -4752), (1240, -4757), (1266, -4814), (1200, -4880), (1145, -5032), (1036, -5002), (974, -4988), (962, -4992), (926, -5054), (861, -5044), (854, -5125), (800, -5125), (709, -5086), (673, -5190), (632, -5177), (607, -5253), (564, -5223), (506, -5159), (417, -5104), (334, -5064), (389, -4770), (408, -4684)]).buffer(0)
# eighteenth part: 衛道中學, east side of 山西路, 水湳生態公園 east of 仁平街, 上景興市場, up to 松竹路
N18 = Polygon([(1145, -5032), (1200, -4880), (1262, -4814), (1268, -4747), (1345, -4722), (1460, -4684), (1462, -4512), (1641, -4419), (1784, -4344), (1828, -4322), (1870, -4441), (1884, -4437), (1905, -4597), (1770, -4667), (1672, -4737), (1617, -4812), (1590, -4880), (1550, -5050), (1498, -5281), (1443, -5531), (1318, -5505), (1144, -5464), (951, -5420), (917, -5435), (912, -5476), (827, -5470), (836, -5347), (850, -5226), (861, -5044), (926, -5054), (962, -4992), (974, -4988), (1036, -5002)]).buffer(0)
# nineteenth part: east side of 中清路, 雷中街, 陳平, up to 敦化路 with 敦化公園
N19 = Polygon([(334, -5064), (417, -5104), (506, -5159), (564, -5223), (607, -5250), (632, -5177), (673, -5190), (709, -5086), (800, -5125), (836, -5125), (838, -5347), (839, -5470), (912, -5476), (917, -5435), (951, -5420), (960, -5550), (980, -5560), (966, -5620), (950, -5750), (944, -5884), (806, -5872), (798, -5944), (716, -5948), (710, -6016), (503, -5988), (508, -5846), (400, -5836), (299, -5828), (302, -5770), (302, -5700), (313, -5570), (320, -5450), (321, -5250), (326, -5160)]).buffer(0)
# twentieth part: 后庄, north of 敦化路, 中清路 to 敦化三街, up to 后庄北路
N20 = Polygon([(299, -5828), (400, -5836), (508, -5846), (503, -5988), (710, -6016), (716, -5948), (798, -5944), (806, -5872), (944, -5884), (936, -5946), (931, -6039), (922, -6158), (914, -6268), (912, -6336), (844, -6337), (760, -6326), (674, -6312), (579, -6297), (522, -6288), (454, -6287), (338, -6285), (263, -6286), (269, -6170), (272, -6102), (279, -5990), (285, -5902), (293, -5850)]).buffer(0)
# twenty-first part: 14期重劃區, 敦化三街 to 松竹路, 榮德一路 up to 后庄路, and the park east of 松竹路
N21 = Polygon([(983, -5435), (1140, -5464), (1318, -5505), (1443, -5531), (1428, -5620), (1398, -5750), (1366, -5890), (1375, -5900), (1343, -6020), (1335, -6066), (1500, -6080), (1530, -6086), (1536, -6188), (1490, -6212), (1400, -6240), (1318, -6262), (1200, -6297), (1062, -6335), (922, -6338), (914, -6268), (922, -6158), (931, -6039), (936, -5946), (940, -5866), (951, -5750), (966, -5620), (983, -5560)]).buffer(0)
PART = unary_union([N1, N2, N3, N4, N5, N6, *N7, N8, N9, N10, N11, N12, N13, N14, N15, N16, N17, N18, N19, N20, N21]).buffer(8).buffer(-8)
if __name__ == '__main__':
    save = lambda d: (json.dump(d, open(OUT, 'w'), ensure_ascii=False, separators=(',', ':')), print('north.json', os.path.getsize(OUT) // 1000, 'K'))
    if sys.argv[1] == 'shops':
        d = json.load(open(OUT)); d['shops'] = [[*s[:2], s[2], s[3]] for s in json.load(gzip.open(os.path.join(ROOT, 'data/shops_north.json.gz'), 'rt'))['places']]; print(len(d['shops']), 'shops'); save(d); sys.exit()
    import pyarrow.parquet as pq
    L0, G0 = 24.136915, 120.68527; KE = 111320 * math.cos(math.radians(L0)); KN = 110900; TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
    def fr(p):
        E, N = (p[0] - G0) * KE, (p[1] - L0) * KN
        return (round(E * C + N * S, 1), round(E * S - N * C, 1))
    WIDTH = {'primary': 20, 'secondary': 14, 'tertiary': 10, 'unclassified': 7, 'residential': 7, 'living_street': 6, 'service': 4.5, 'pedestrian': 5}  # as in osm2world.py
    name = lambda r: (r['names'] or {}).get('primary') or ''; J = lambda f: json.load(open(os.path.join(ROOT, f)))
    ps = lambda g: [[round(x, 1), round(z, 1)] for x, z in g.exterior.coords][:-1]; big = lambda g: max(getattr(g, 'geoms', [g]), key=lambda q: q.area)
    def polys(f):
        for r in pq.read_table(f).to_pylist():
            g = wkb.loads(r['geometry'])
            for h in getattr(g, 'geoms', [g]):
                if h.geom_type == 'Polygon': yield r, Polygon([fr(q) for q in h.exterior.coords]).buffer(0)
    W = J('public/world.json'); WM = J('public/zones/west_map.json'); LU = list(polys(sys.argv[3]))
    # ---- streets, edge by edge, without the ones that are known
    old = [LineString(r['p']) for r in W['roads'] + WM['roads'] if len(r['p']) > 1 and r['t'] in WIDTH]; wide = prep(PART.buffer(80)); hb_ = [l.buffer(3) for l in old if wide.intersects(l)]; tree = STRtree(hb_); had = lambda e: unary_union([hb_[i] for i in tree.query(e, 'intersects')]); near = prep(PART.buffer(45)); inside = prep(PART); rim_ = unary_union([N10, N11, N12, N13, N14, N15, N16, N17, N18, N19, N20, N21]); roads = []
    for r in pq.read_table(sys.argv[1]).to_pylist():
        if r['subtype'] != 'road' or r['class'] not in WIDTH: continue
        p = [fr(q) for q in wkb.loads(r['geometry']).coords]; l = LineString(p); run, runs = [], []
        if not inside.intersects(l) and not (r['class'] in ('primary', 'secondary') and l.distance(rim_) < 45): continue  # 文心路, 北屯路, 東山路, 崇德路 and 中清路 run along the edge of the last twelve parts
        for a, b in zip(p, p[1:]):
            e = LineString([a, b])
            if e.length and near.intersects(e) and e.intersection(had(e)).length < .8 * e.length: run = run or [a]; run.append(b)
            elif run: runs.append(run); run = []
        if run: runs.append(run)
        one = any('is_oneway' in (f.get('values') or []) for f in r['road_flags'] or []) or r['class'] == 'primary'
        # a main road without a name is a slip lane for turning right at a large junction
        for q in runs: roads.append({'p': q, 't': r['class'], 'w': WIDTH[r['class']] if name(r) or r['class'] not in ('primary', 'secondary') else 7, 'n': name(r), 'o': int(one), 'l': ''})
    # 14期重劃區: kerb to kerb widths by eye from the aerial view of 2024. 榮德路 runs on both sides of an open channel, 敦化路 is drawn twice only 4.5 m apart: one road along the middle, its side streets moved onto it
    W21 = {'陳平路': 13, '榮德一路': 12, '榮德二路': 13, '榮德三路': 14, '后庄路': 13, '敦化一街': 10, '敦化二街': 10, '敦榮一街': 9, '敦榮二街': 9, '崇德八路二段': 12}
    for r in roads:
        x, z = r['p'][len(r['p']) // 2]
        if r['n'] == '榮德路' and max(q[1] for q in r['p']) < -5480: r.update(t='tertiary', w=10)
        elif r['n'] in W21 and min(q[0] for q in r['p']) > 930 and z < -5430: r['w'] = W21[r['n']]
    dh = [r for r in roads if r['n'] == '敦化路一段' and min(q[0] for q in r['p']) > 939 and max(q[0] for q in r['p']) < 1358]
    fw, bw = [sorted({tuple(q) for r in dh if (r['p'][-1][0] > r['p'][0][0]) == e for q in r['p']}) for e in (True, False)]
    at = lambda L, x: next((a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) for a, b in zip(L, L[1:]) if a[0] <= x <= b[0] and b[0] > a[0]), L[0][1] if x < L[0][0] else L[-1][1])
    mid = lambda x: (x, round((at(fw, x) + at(bw, x)) / 2, 1)); old_ = {q for q in fw + bw if q[0] > 941}; ends = {q for q in fw + bw if q[0] < 941}
    for r in roads:
        if r not in dh: r['p'] = [mid(q[0]) if tuple(q) in old_ and q[0] < 1356 else q for q in map(tuple, r['p'])]
        if r['n'] == '敦化三街' and set(map(tuple, r['p'])) == ends: r['p'] = [r['p'][0], (939.7, mid(939.7)[1]), r['p'][1]]
    roads = [r for r in roads if r not in dh and LineString(r['p']).length > 1.5] + [{'p': [(939.7, mid(939.7)[1])] + [mid(x) for x in sorted({q[0] for q in old_}) if 942 < x < 1356] + [max(old_)], 't': 'secondary', 'w': 20, 'n': '敦化路一段', 'o': 0, 'l': ''}]
    # the cut of the map carries no one-way flags: a main street drawn twice, side by side and in opposite directions, is a divided road with one direction on each side
    main = [(r, LineString(r['p'])) for r in roads if r['t'] in ('primary', 'secondary', 'tertiary') and len(r['p']) > 1]
    for r, l in main:
        m = l.interpolate(.5, normalized=True); d = min(2, l.length / 3); a, b = l.interpolate(l.length / 2 - d), l.interpolate(l.length / 2 + d); u = ((b.x - a.x) / (2 * d), (b.y - a.y) / (2 * d))
        for q, k in main:
            if q is r or q['n'] != r['n'] or k.distance(m) > 24: continue
            s = k.project(m); c, e = k.interpolate(max(0, s - 2)), k.interpolate(min(k.length, s + 2)); w = (e.x - c.x, e.y - c.y); g = k.interpolate(s)
            if u[0] * w[0] + u[1] * w[1] < -.85 * math.hypot(*w) and u[0] * (g.y - m.y) - u[1] * (g.x - m.x) < 0 and 0 < s < k.length: r['o'] = 1; break  # the other side lies on the left
    # ---- sites modelled by hand
    for r in roads:  # 后庄北路 is residential on the map: four lanes, 14 m between the kerbs, its middle 2.4 m further north (aerial view of 2024)
        if r['n'] == '后庄北路': r.update(t='tertiary', w=14, p=[[x, round(z - 2.4, 1)] for x, z in r['p']])
    street = unary_union([LineString(r['p']).buffer(r['w'] / 2 + 2.4, cap_style=2) for r in roads + W['roads'] if r['t'] in WIDTH and r['t'] != 'service' and len(r['p']) > 1 and LineString(r['p']).intersects(PART)])
    of = lambda n, c: [g for r, g in LU if name(r) == n and r['class'] == c and g.intersects(PART)]
    B = [(r, g) for r, g in polys(sys.argv[2]) if g.centroid.within(PART) and g.area > 12]
    bl = lambda n: next(g for r, g in B if name(r) == n)
    ke = sorted(of('國立臺中科技大學三民校區', 'university'), key=lambda g: -g.area)
    site = {'yi': of('臺中一中', 'school')[0], 'ke': ke[0], 'kez': ke[1], 'tai': of('太平國小', 'school')[0], 'chung': unary_union([bl(f'中友百貨{k}棟') for k in 'ABC']).buffer(14).buffer(-10), 'park': bl('中友百貨停車場').buffer(1.5)}
    for n, k in {'尊賢大樓': 'zun', '財神來來大樓': 'cai', '臺中女兒館': 'nv', '春水堂人文茶館': 'chun', '豪豐大樓': 'hao', '來來大樓': 'lai', '順天中來': 'shun'}.items(): site[k] = bl(n).buffer(.5)
    uni = sorted(of('國立臺灣體育運動大學', 'university'), key=lambda g: g.centroid.y); shs = of('雙十國中', 'school')[0]  # stadium, gymnasium with the ballpark, library
    site.update(sta=uni[0], gym=uni[1], lib=uni[2], shs=shs, fang=of('臺中放送局園地', 'park')[0], bao=of('寶覺禪寺', 'religious')[0], xin=of('新民高中', 'school')[0], lix=of('力行國小', 'school')[0], yur=of('天主教育仁小學', 'school')[0])
    site['kong'] = Polygon([(1246, -1617), (1291, -1581), (1316, -1606), (1345, -1580), (1357, -1570), (1398, -1531), (1385, -1500), (1200, -1340), (1085, -1445)]).difference(shs.buffer(.5))  # 孔廟, 忠烈祠 and the youth centre between them and 力行路, by eye from the aerial view
    site['shui'] = next(g for r, g in LU if r['class'] == 'construction' and g.centroid.distance(Point(959, -1163)) < 20)  # new covered reservoir at 水源地
    hos = lambda x, z: min(of('中國醫藥大學附設醫院', 'hospital'), key=lambda g: g.centroid.distance(Point(x, z)))
    site['cmu'] = unary_union([of('中國醫藥大學', 'university')[0], hos(488, -2191), bl('互助大樓').buffer(1)]).buffer(4).buffer(-4)  # campus and the main block of the hospital
    site.update(cma=hos(612, -1805), cmb=hos(566, -1883), cme=hos(369, -2264), cmf=hos(522, -2300), cmg=hos(658, -2306), wuq=of('五權國中', 'school')[0], dux=of('篤行國小', 'school')[0], gd=of('光大國宅', 'residential')[0])
    er = sorted(of('臺中二中', 'school'), key=lambda g: g.centroid.x); site.update(er=er[0], erz=er[1], zhe=of('中正公園', 'park')[0], zst=unary_union([of('中山堂園地', 'park')[0], bl('中山堂').buffer(2.5)]).buffer(12).buffer(-12), ydz=bl('北區國民運動中心').buffer(3), bsi=bl('寶善寺').buffer(1), shb=bl('聖保祿天主堂').buffer(1))
    yb = next(g for r, g in LU if r['class'] == 'religious' and g.centroid.distance(Point(334, -3008)) < 20)  # 元保宮, has no name in the data
    site.update(yb=yb, jx=of('健行國小', 'school')[0], ssg=of('省三國小', 'school')[0], jl=of('臺中市監理站', 'institutional')[0], tq=of('順天謙華', 'residential')[0])
    mde = next(g for r, g in LU if r['class'] == 'religious' and g.centroid.distance(Point(-271, -3459)) < 20)  # 明德宮天聖堂, has no name in the data either
    site.update(mde=mde, lcu=of('賴厝國小', 'school')[0], zhu=of('中華國小', 'school')[0], gyy=of('台中光音育幼院', 'school')[0], nqx=bl('臺中市北區行政大樓').buffer(1), pol=bl('臺中市政府警察局第二分局').buffer(1), ftc=next(g for r, g in LU if r['class'] == 'religious' and g.centroid.distance(Point(433, -3042)) < 20), dql=bl('大全聯').buffer(1), zdm=bl('中德市場').buffer(1), wdp=Polygon([(762.7, -3013), (808, -2991.5), (772.9, -2917), (731, -2936.5)]))  # wdp: garden and pool of 衛道新世界, by eye from the aerial view
    site.update(lsg=Polygon([(-711.4, -1362.8), (-691, -1371), (-687.2, -1356), (-702.6, -1349), (-704.4, -1348.4), (-706.8, -1347.4), (-716.2, -1357.4), (-716.3, -1360.4)]))
    site.update(qm=of('曉明女中', 'school')[0], lrs=of('立人國小', 'school')[0], lrj=of('立人國中', 'school')[0], cqp=of('長青公園', 'park')[0], csh=Polygon([(-80, -4077), (-66, -4082), (-41, -4070), (-56, -4037), (-80, -4048)]), lrp=bl('立人派出所').buffer(1), dfg=of('登峰21', 'residential')[0], hwh=bl('海灣藝術酒店').buffer(1), bpm=bl('北平黃昏市場').buffer(1), lmp=of('賴明公園', 'park')[0], lkf=bl('洛克菲勒').buffer(1), lkj=bl('洛克菲傑').buffer(1))
    # eighth part. Outlines by eye from the aerial view and the 3D building model: the towers lean in the aerial view, so their mapped outlines are shifted
    site.update(lbt=Polygon([(-808, -2224), (-815, -2211), (-803, -2195), (-792, -2192), (-779, -2192), (-770, -2206), (-780, -2231)]), lbb=Polygon([(-826, -2259), (-832, -2253), (-822, -2235), (-812, -2236), (-794, -2242), (-788, -2250), (-795.5, -2271), (-812, -2270.5)]), zgt=Polygon([(-733.5, -2132), (-772.5, -2116.5), (-773.6, -2111), (-758, -2106), (-750, -2100.5), (-741, -2089), (-734.5, -2076), (-729, -2071), (-718, -2071.5), (-713.5, -2077), (-713.8, -2086)]), gtb=bl('國泰大樓').buffer(6), gfc=Polygon([(-920, -1791.5), (-928, -1773.5), (-936.5, -1770), (-959, -1780.5), (-960.3, -1787), (-954, -1798), (-940.5, -1799)]),
                jst=Polygon([(-868, -1836.5), (-857, -1860), (-826, -1847.2), (-816, -1842.5), (-818, -1836), (-827, -1820.5), (-846.5, -1809), (-866, -1818)]), jdp=of('茄苳公園', 'park')[0].union(Polygon([(-776, -1790), (-771, -1792), (-737, -1802), (-712, -1759), (-712, -1740), (-760, -1735)])).buffer(3).buffer(-3), mlp=of('民龍公園', 'park')[0], twp=Polygon([(-570, -1697), (-599.5, -1685), (-598, -1656), (-589, -1637), (-583, -1628.5), (-539, -1613), (-536, -1620), (-552, -1662), (-551, -1677), (-562, -1682)]), mmk=Polygon([(-1050.8, -2116.8), (-1062, -2092.3), (-1090, -2105.4), (-1078.4, -2129.8)]))
    # ninth part. zsp: the park with the round auction hall of the old meat market; zsh: ground cleared for social housing, the market building that is still in the map data is gone (street view of December 2025)
    pig = unary_union([of('豬事圓滿公園', 'park')[0]] + [g for r, g in LU if name(r) == '小豬藝文基地']).buffer(3).buffer(-3)
    site.update(zsp=pig, zsh=unary_union([g for r, g in LU if name(r) == '北區豬事圓滿好宅'] + [bl('臺中市肉品市場直銷中心')]).buffer(2).buffer(-2).difference(pig.buffer(.5)), jcf=Polygon([(2640.5, -1344), (2643.5, -1338.5), (2655, -1326.8), (2676, -1347), (2663.5, -1359.5), (2657.5, -1358), (2648, -1353)]), gty=bl('國泰育仁通商大樓').buffer(1))
    # tenth part. ydl: garden of 一德洋樓 with the car park north of it, by eye from the aerial view. The southern third of 北屯兒童公園 is a building site (underground car park, to be opened in 2027)
    site.update(ydl=Polygon([(2049.7, -2689.8), (2064.3, -2690.5), (2096.4, -2651.5), (2113.2, -2631), (2118.3, -2611.4), (2096.2, -2575.1), (2075.9, -2562), (2065.8, -2551.7), (2060.1, -2539.3), (2029.4, -2536.3), (1986.2, -2556.4), (1982.7, -2584.3), (1975.1, -2602.8), (1990.5, -2636.2), (2012.8, -2658.9), (2038.3, -2681.5)]), bec=of('北屯兒童公園', 'park')[0], lzp=of('荔枝老樹公園', 'park')[0], bts=of('北屯國小', 'school')[0], wcs=of('文昌國小', 'school')[0], sws=of('四維國小', 'school')[0], pcf=bl('平昌里二分埔福德祠').buffer(1), dgm=bl('東光市場').buffer(1), lkt=next(g for r, g in LU if r['class'] == 'construction' and g.centroid.distance(Point(2323, -3035)) < 25), lkd=of('聯開大樓', 'construction')[0])
    # eleventh part. jcm: the three houses of the old village with their yards, jlg: 九龍宮 with its garden, both by eye from the aerial view; tyt, tyb: teaching hall and dormitory of 臺灣體大 under construction (street view of December 2025)
    site.update(jcm=Polygon([(2033.6, -2038.2), (2029.4, -2049.6), (2033, -2056.2), (2050.3, -2057.7), (2071.4, -2047), (2064.6, -2036.6), (2053.6, -2023.9)]), jlg=Polygon([(2359.7, -2478), (2392.9, -2463.4), (2391.7, -2459.4), (2405.5, -2453), (2408.9, -2443.9), (2391.7, -2430.4), (2368.9, -2435), (2374.4, -2447), (2350.3, -2457.5)]), stg=Polygon([(2509.3, -2358.6), (2520.2, -2357.5), (2519.4, -2351.9), (2514.1, -2333.5), (2503.3, -2335.7), (2506.5, -2350.2)]), sgj=of('三光國中', 'school')[0], sgp=of('三光童玩公園', 'park')[0], szp=of('三十張犁公園', 'park')[0], bjp=of('北京里風車公園', 'park')[0], sht=of('北屯眷戀山光好宅', 'residential')[0], tyb=of('臺灣體大長安學區宿舍BOT案', 'construction')[0], tyt=of('臺灣體大長安學區教學館新建工程', 'construction')[0])
    # twelfth part. byt: 本源堂 has no name in the data, olv: tower 文心O'LIVE under construction, gdz: 冠德崇德綻 (finished in 2026). The running track of 明道普霖斯頓 is missing in the data, its line is by eye from the aerial view
    pl = lambda n, c, x, z: min((g for r, g in LU if r['class'] == c and (n is None or name(r) == n)), key=lambda g: g.centroid.distance(Point(x, z)))
    site.update(mzp=of('民俗公園', 'park')[0], sfb=of('三分埔公園', 'park')[0], cdp=of('崇德公園', 'park')[0], cdj=of('崇德國中', 'school')[0], wxe=of('文心國小', 'school')[0], pls=of('明道普霖斯頓雙語小學', 'school')[0], byt=pl(None, 'religious', 1693, -4125), fhd=bl('文昌分隊').buffer(1.5), zzl=bl('中正地政事務所').buffer(1.5), xtd=bl('新天地').buffer(2), olv=pl(None, 'construction', 1516, -3670), gdz=pl('冠德崇德綻', 'construction', 1990, -4080))
    LU.append(({'names': None, 'class': 'track'}, LineString([(1821.5, -4088.0), (1805.8, -4056.9)]).buffer(13.5)))
    # thirteenth part. lcy: 柳川之櫻 (finished in 2026). The running track of 松竹國小 is missing in the data, its line is by eye from the aerial view
    site.update(szx=of('松竹國小', 'school')[0], shp=of('松和公園', 'park')[0], lsp=of('旅順公園', 'park')[0], efp=of('二份埔福德祠', 'village_green')[0], lcy=pl(None, 'construction', 2296, -3330))
    LU.append(({'names': None, 'class': 'track'}, LineString([(2526.0, -4228.2), (2515.1, -4207.0)]).buffer(22)))
    # fourteenth part. gtg: 臺中廣天宮 with its forecourt, wat: 台中給水廠 with the round tank, tlw: 特力屋 with the plaza on 北屯路, djx: 鼎佳興境 (finished in 2026), nmk: 新一點利黃昏市場
    hl = lambda ns, d: unary_union([bl(n) for n in ns]).convex_hull.buffer(d, join_style=2)
    site.update(gtg=Polygon([(2539, -3106), (2545, -3073), (2576, -3066), (2582, -3104)]), wat=hl(['台中給水廠', '自來水公司中區工程處', '自來水公司台中給水廠'], 4), tlw=unary_union([hl(['特力屋', 'CASA'], 2), Polygon([(2846, -3238), (2898, -3196), (2862, -3126), (2830, -3112)])]).convex_hull, djx=pl(None, 'construction', 2784, -3636), nmk=bl('新一點利黃昏市場').buffer(1.2), qxe=of('僑孝國小', 'school')[0], bxj=of('北新國中', 'school')[0], ftp=of('豐田公園', 'park')[0], pxp=of('平興公園', 'park')[0])
    # fifteenth part. dmj: 大買家 with its forecourt, dgt: 帝國大樓, abl: 阿波羅企業廣場, hys: building site of 鴻邑松崨境 (due 2030), bnl: fenced empty lot, jsp: 舊社公園 with its car park, dgp: 東光公園
    site.update(dmj=unary_union([bl('大買家').buffer(.5), Polygon([(3208, -3426), (3098, -3324), (3143, -3283), (3161, -3279), (3182, -3284), (3213, -3306), (3239, -3341), (3266, -3365)])]), dgt=unary_union([bl('帝國大樓').buffer(.5), Polygon([(3076, -3283), (3096, -3298), (3088, -3307), (3069, -3290)])]).buffer(1).buffer(-1), abl=bl('阿波羅企業廣場').buffer(1.2), hys=pl(None, 'construction', 3406, -3564), bnl=pl(None, 'brownfield', 2901, -3016), dgp=of('東光公園', 'park')[0],
        jsp=unary_union([of('舊社公園', 'park')[0], Polygon([(3404.5, -3952.7), (3437.7, -3932.3), (3447.6, -3931.3), (3468.5, -3924.6), (3452.2, -3909), (3412.6, -3863.3), (3372.2, -3889.6)])]).buffer(1).buffer(-1))
    # sixteenth part. szt: 慎齋堂, sze: 慎齋小學, smp: 水湳生態公園, efs: 二分埔生態公園, yhx: 永和巷公園, spp: 水湳公園, dxp: 東新公園, phz: 中興網球場 with 普將中興水世界 and the ball courts, qlm: 全聯, smy: building site of 惠宇 MY PARK, hom: 豐謙HOME+, sxy: plot of 雙橡園2658, tow: tower finished in 2025, tgr and tsr: buildings under construction. The last ones are by eye from the aerial view
    site.update(szt=of('慎齋堂', 'religious')[0], sze=of('慎齋小學', 'school')[0], smp=of('水湳生態公園', 'park')[0], efs=of('二分埔生態公園', 'park')[0], yhx=of('永和巷公園', 'park')[0], spp=of('水湳公園', 'park')[0], dxp=of('東新公園', 'park')[0], phz=Polygon([(768, -4289), (785.2, -4320), (798.3, -4334), (837.1, -4351), (874.9, -4364), (914, -4372), (943.9, -4373), (973.3, -4376), (1010, -4383), (1024, -4376), (992.6, -4328), (946.9, -4246.6), (902.5, -4194.3), (811.1, -4230.5), (767.1, -4276.7)]),
        qlm=Polygon([(1487, -4217), (1519, -4253), (1546, -4290), (1494, -4321), (1472, -4283), (1463, -4288), (1439, -4249)]), smy=of('惠宇 My Park', 'construction')[0], hom=of('豐謙HOME+', 'construction')[0], sxy=of('雙橡園2658', 'construction')[0], tow=Polygon([(1254, -4742), (1210, -4648), (1280, -4614), (1329, -4712)]), tgr=Polygon([(1435.7, -4354), (1492, -4319), (1470, -4286), (1417.2, -4320.7)]), tsr=Polygon([(1288.8, -4331), (1310.9, -4314.4), (1378, -4276), (1385, -4270.5), (1371, -4236), (1354, -4224), (1311, -4250), (1301, -4256), (1282, -4268), (1279, -4290)]))
    # seventeenth part. ddj: 大德國中, ral: 仁愛國小, tdp: store yard of 台電, tdn: second store yard north of it, snc: 水湳營區 (military, hidden in the official aerial view: only its wall and trees are built), qpp: 清平公園, syp: 瀋陽公園, ddp: 大德公園, rap: 仁愛公園, fyf: 富宇飛翔, snl: 水湳聖教會, pka, pkb, pkc: car parks with blue roofs, pkd: car park beside the camp, pdf: factory at 平德路, ysc: 永尚承真 and qyx: 青園與溪行 (under construction), yrd: cleared ground. tdn, pkb, pkd and pdf are by eye from the aerial view
    site.update(ddj=of('大德國中', 'school')[0], ral=of('仁愛國小', 'school')[0], tdp=of('台電配線中心', 'industrial')[0], snc=of('水湳營區', 'recreation_ground')[0], qpp=of('清平公園', 'park')[0], syp=of('瀋陽公園', 'park')[0], ddp=of('大德公園', 'park')[0], rap=of('仁愛公園', 'park')[0], fyf=of('富宇飛翔', 'residential')[0], snl=Polygon([(655, -4770), (671, -4781), (681, -4767), (664, -4756)]), ysc=of('永尚承真', 'construction')[0], qyx=of('青園與溪行', 'construction')[0], yrd=pl(None, 'construction', 1020, -4752),
        pka=pl(None, 'brownfield', 475, -4703), pkc=Polygon([(618, -4788), (574, -4764), (597, -4725), (652, -4750)]), pkb=Polygon([(563.9, -4763.7), (573.5, -4763.4), (596, -4724.5), (586.6, -4718.4), (553.2, -4704.5), (535.9, -4728.8), (518.3, -4762.4), (542.1, -4770.2)]), pkd=Polygon([(750.6, -4800.1), (762, -4803.5), (798, -4752), (786.9, -4744), (758, -4734), (700, -4712), (667, -4747), (727, -4782)]),
        tdn=Polygon([(1004, -4950.5), (1045.9, -4974.8), (1102.8, -5000.6), (1138.3, -5000.2), (1187.7, -4931.7), (1186.2, -4895.6), (1139, -4845.8), (1109.1, -4825.7), (1070.9, -4803.7), (1050.8, -4854.2)]), pdf=Polygon([(854.3, -5056.9), (916, -5052.3), (953.6, -5001.3), (880.8, -4975.3), (866.7, -4992.2)]))
    # eighteenth part. wdz: 衛道中學, mst: 國泰MOST+, yjz: 元鈞坐忘山 and pxk: 磐興寬境 (under construction), hyz: reception building of 惠宇建設, rhp: 仁和福德公園 with the shrine, kgd: school building with a blue court, spa, spb: 水湳生態公園 on both sides of 榮德路, sjx: 上景興市場, szk: 松竹停車場, gwy: store yard at 四平路, cna to cnf: building sites. hyz, kgd and gwy are by eye from the aerial view
    rh = of('仁和福德公園', 'park')[0]
    site.update(wdz=of('衛道中學', 'school')[0], mst=of('國泰MOST+', 'residential')[0], yjz=of('元鈞坐忘山', 'construction')[0], pxk=of('磐興寬境', 'construction')[0], rhp=unary_union([rh, Polygon([(1440, -4870), (1450, -4890), (1468, -4893), (1492, -4848), (1507, -4776), (1475, -4850)])]).buffer(2).buffer(-2), spa=pl(None, 'park', 1507, -4615), spb=pl(None, 'park', 1626, -4539), sjx=bl('上景興市場').buffer(3), hyz=Polygon([(1408, -4709), (1446, -4790), (1451, -4787), (1489, -4770), (1487, -4757), (1456, -4699), (1436, -4704)]), kgd=Polygon([(1356, -4849), (1376, -4884), (1404, -4866), (1394, -4833), (1386, -4830)]),
        szk=Polygon([(1719, -4511), (1713, -4509), (1667, -4418), (1668, -4413), (1756, -4367), (1806, -4463)]), gwy=Polygon([(1206, -5048), (1338, -5135), (1356, -5131), (1370, -5097), (1347, -5087), (1322, -5060), (1290, -5021), (1252, -4997), (1243, -4998), (1232, -5012), (1216, -5021), (1208, -5033)]), cna=pl(None, 'construction', 1307, -5420), cnb=pl(None, 'construction', 1123, -5396), cnc=pl(None, 'construction', 1479, -4996), cnd=pl(None, 'construction', 1449, -5087), cne=pl(None, 'construction', 1743, -4541), cnf=pl(None, 'construction', 1493, -4956))
    # nineteenth part. cpe: 陳平國小 (no outline on the map, by its streets), cpp: 陳平公園, lhp: 雷虎公園, zwg: 陳平庄紫微宮, dhp: 敦化公園 with the underground car park of 2026
    site.update(cpe=Polygon([(540, -5625), (658, -5640), (667, -5560), (677, -5482), (620, -5474), (555, -5468), (550, -5530)]), cpp=of('陳平公園', 'park')[0], lhp=of('雷虎公園', 'park')[0], zwg=of('陳平庄紫微宮', 'religious')[0], dhp=of('敦化公園', 'park')[0])
    # twentieth part, all outlines by eye from the aerial view and the official 3D buildings. hzc: 后庄社區活動中心 with 后庄里福德祠, gth: 台中仲信金鬱金香酒店 (兆品酒店 before), bxl: white tower with coloured boxes at 庄內巷, mcd: 麥當勞 at 中清路, gfh: old farm houses at 庄內巷, lgt: tower under construction, wod: old wood at 庄內巷, dud and cpl: car parks
    site.update(hzc=Polygon([(540.5, -6030.5), (549.5, -6012.5), (566, -6016), (590, -6021), (587.5, -6037), (563, -6033), (556.5, -6031), (549, -6032)]), gth=Polygon([(809, -6248.5), (829, -6252), (862, -6257.5), (874, -6257), (878, -6252.5), (884.5, -6221), (862, -6216), (838, -6214), (814.5, -6214.5)]),
        bxl=Polygon([(431.5, -6037), (432.5, -6016), (430, -6003), (437, -6001), (478, -6003.5), (479, -6019), (475, -6043), (437, -6038)]), mcd=Polygon([(286.5, -6073), (288.5, -6050), (309, -6051), (307, -6073)]), gfh=Polygon([(842, -6130), (846, -6099), (850, -6090), (873, -6093), (880, -6103), (876, -6115), (868, -6135), (848, -6138)]),
        lgt=Polygon([(486, -6054), (493, -6022), (516, -6012), (524, -6000), (549, -6000), (553, -6006), (550, -6012), (541, -6027), (541, -6031), (548, -6032), (544, -6058), (520, -6060), (502, -6057)]), wod=Polygon([(378, -5985), (392, -5996), (402, -6004), (420, -6002), (437, -5999), (452, -5999), (462, -5985), (455, -5950), (440, -5945), (430, -5935), (408, -5935), (398, -5958), (384, -5972)]),
        dud=Polygon([(723, -5963), (747, -5994), (776, -5997), (749, -5957), (733, -5959)]), cpl=Polygon([(586, -6021), (591, -6037), (622, -6039), (624, -6008), (606, -6001), (590, -6001)]))
    # twenty-first part, outlines by eye from the aerial view. rdt: 仁德土地公廟, sjy: restaurant with timber slats, pxq: 全聯 with its car park, qiu: large mown sports ground, yad: 雅敦崇德序3, nts and fgs: building sites, bht: white row of houses, xsg: 兒四公園, slq: park east of 松竹路 (no name found)
    site.update(rdt=Polygon([(1270, -5746), (1304, -5750), (1308, -5745), (1309, -5700), (1270, -5700)]), sjy=Polygon([(1135, -5880), (1167, -5880), (1171, -5841), (1155, -5832), (1140, -5836)]), pxq=Polygon([(1298, -5895), (1362, -5895), (1366, -5842), (1310, -5831), (1306, -5834), (1303, -5850), (1297, -5852)]),
        qiu=Polygon([(1090, -6060), (1100, -6030), (1124, -5962), (1340, -5962), (1325, -6080), (1200, -6075), (1100, -6060)]), yad=Polygon([(1160, -5690), (1180, -5749), (1225, -5756), (1229, -5745), (1229, -5690)]), nts=Polygon([(1067, -5851), (1115, -5860), (1137, -5776), (1072, -5784)]), fgs=Polygon([(995, -6175), (1050, -6175), (1080, -6060), (996, -6050)]),
        bht=Polygon([(945, -5783), (993, -5783), (997, -5711), (952, -5711)]), xsg=Polygon([(926, -6045), (974, -6045), (984.5, -5992), (981, -5950), (930, -5950)]), slq=pl(None, 'park', 1411, -6158))
    site = {k: big(big(g.difference(street)).buffer(-.6).buffer(.6)).simplify(.3) for k, g in site.items()}
    wide_ = {k: prep(s.buffer(1.5)) for k, s in site.items()}
    hb = [{'k': k, 'n': name(r), 'lv': r['num_floors'] or 0, 'c': r['class'] or '', 'p': ps(g.simplify(.15))} for r, g, c in [(r, g, g.centroid) for r, g in B] for k, s in wide_.items() if s.contains(c)]
    drive = unary_union([site[k] for k in ('yi', 'ke', 'kez', 'tai', 'chung', 'sta', 'gym', 'lib', 'shs', 'fang', 'bao', 'xin', 'lix', 'yur', 'kong', 'shui', 'cmu', 'cma', 'cmb', 'cme', 'cmf', 'wuq', 'dux', 'gd', 'er', 'erz', 'zhe', 'zst', 'ydz', 'yb', 'jx', 'ssg', 'jl', 'tq', 'mde', 'lcu', 'zhu', 'gyy', 'nqx', 'pol', 'ftc', 'dql', 'zdm', 'wdp', 'qm', 'lrs', 'lrj', 'cqp', 'csh', 'lrp', 'dfg', 'hwh', 'bpm', 'lmp', 'lkf', 'lkj', 'lbt', 'lbb', 'zgt', 'gtb', 'gfc', 'jst', 'jdp', 'mlp', 'twp', 'mmk', 'zsp', 'zsh', 'jcf', 'gty', 'ydl', 'bec', 'lzp', 'bts', 'wcs', 'sws', 'pcf', 'dgm', 'lkt', 'lkd', 'jcm', 'jlg', 'stg', 'sgj', 'sgp', 'szp', 'bjp', 'sht', 'tyb', 'tyt', 'mzp', 'sfb', 'cdp', 'cdj', 'wxe', 'pls', 'byt', 'fhd', 'zzl', 'xtd', 'olv', 'gdz', 'szx', 'shp', 'lsp', 'efp', 'lcy', 'gtg', 'wat', 'tlw', 'djx', 'nmk', 'qxe', 'bxj', 'ftp', 'pxp', 'dmj', 'dgt', 'abl', 'hys', 'bnl', 'jsp', 'dgp', 'szt', 'sze', 'smp', 'efs', 'yhx', 'spp', 'dxp', 'phz', 'qlm', 'smy', 'hom', 'sxy', 'tow', 'tgr', 'tsr', 'ddj', 'ral', 'tdp', 'tdn', 'snc', 'qpp', 'syp', 'ddp', 'rap', 'fyf', 'snl', 'ysc', 'qyx', 'yrd', 'pka', 'pkb', 'pkc', 'pkd', 'pdf', 'wdz', 'mst', 'yjz', 'pxk', 'rhp', 'spa', 'spb', 'sjx', 'hyz', 'kgd', 'szk', 'gwy', 'cna', 'cnb', 'cnc', 'cnd', 'cne', 'cnf', 'cpe', 'cpp', 'lhp', 'zwg', 'dhp', 'hzc', 'gth', 'bxl', 'mcd', 'gfh', 'lgt', 'wod', 'dud', 'cpl', 'rdt', 'sjy', 'pxq', 'qiu', 'yad', 'nts', 'fgs', 'bht', 'xsg', 'slq')]).buffer(-1); roads = [r for r in roads if not (r['t'] in ('service', 'pedestrian') and LineString(r['p']).intersection(drive).length > .6 * LineString(r['p']).length)]  # drives on a campus are laid by hand
    # ---- 北屯圳: open concrete channel between 東成二街 and 東成三街, middle line by eye from the aerial view, open between the bridges. South of 東光五街 the channel is in public/world.json already. The ground is cut round it (core/materials.js)
    CANAL = [(7, [(2616, -1587), (2589, -1553), (2545.7, -1499.5), (2447, -1378), (2434, -1361)]), (8, [(2416, -1346), (2389, -1307), (2288.5, -1185), (2253, -1142)])]
    CH = unary_union([LineString(l).buffer(w / 2, cap_style=2, join_style=2) for w, l in CANAL]).difference(unary_union([LineString(r['p']).buffer(r['w'] / 2 + (1 if r['t'] == 'service' else 2.6)) for r in roads + W['roads'] if r['t'] in WIDTH and len(r['p']) > 1] + [g.buffer(1.2) for r, g in B if name(r)] + [Polygon(p).buffer(.6) for p in W['riv']['chan']]))
    # 柳川 above 三民路: open channel between 柳陽東街 and 柳陽西街 with sloping stone banks, line of the map (zones/beitun/liuchuan_up.js)
    LIU = [(1645, -2812), (1663, -2821), (1682, -2834), (1696, -2847), (1704, -2855), (1720, -2878), (1734, -2898), (1755, -2926), (1789, -2965), (1823, -3004), (1848, -3036), (1861, -3048), (1880, -3059), (1918, -3079), (1946, -3100), (1960, -3109), (1982, -3128), (2002, -3146), (2039, -3197), (2049, -3211), (2067, -3237), (2078, -3252), (2101, -3259), (2120, -3271), (2151, -3289), (2254, -3347), (2303, -3369), (2390, -3411), (2433, -3432), (2466, -3460), (2480, -3475), (2526, -3552), (2573, -3617), (2598, -3628), (2647, -3673), (2676, -3689), (2707, -3703), (2785, -3729), (2848, -3743), (2897, -3765), (2958, -3797), (2987, -3816), (3085, -3862), (3133, -3872), (3207, -3880), (3224, -3878), (3251, -3884)]
    # 麻園頭溪 north of 文心路 and 梅川 between 梅川東路 and 梅川西路: open channels of the same kind
    MAY = [(660, -4211), (675, -4224), (684, -4233), (699, -4252), (750, -4319), (766, -4339), (774, -4346), (794, -4362), (832, -4381), (871, -4392), (920, -4400), (1040, -4398)]
    MEI = [(1441, -4140), (1359, -4110), (1304, -4082), (1280, -4065), (1245, -4033), (1214, -3996), (1193, -3965), (1150, -3900)]
    # channel between the two carriageways of 榮德路, one stretch per block, by eye from the aerial view; a paved court at each crossing
    RONG = [[(1210, -5510), (1196, -5563)], [(1183, -5614), (1174, -5658)], [(1163, -5709), (1130.5, -5843)], [(1117.5, -5915), (1095, -6028)], [(1082.5, -6086), (1063, -6167), (1054, -6225), (1051.5, -6264)]]
    LCH = unary_union([LineString(MAY).buffer(5, cap_style=2, join_style=2), LineString(MEI).buffer(4.6, cap_style=2, join_style=2)] + [LineString(l).buffer(2.7, cap_style=2, join_style=2) for l in RONG]).union(LineString(LIU).buffer(5.2, cap_style=2, join_style=2)).difference(unary_union([LineString(r['p']).buffer(r['w'] / 2 + 1.6) for r in roads + W['roads'] if r['t'] in WIDTH and len(r['p']) > 1]))
    LCH = LCH.buffer(-1.4).buffer(1.4, join_style=2); lch = [q.simplify(.3) for q in getattr(LCH, 'geoms', [LCH]) if q.area > 90]
    # (buildings without a name there are crowns of trees taken for roofs)
    # the older stretch below 東光五街 lay under the new streets in one piece: it stops on both sides of each bridge now, with ground under the bridge
    o_ = next(p for p in W['riv']['chan'] if Polygon(p).buffer(0).contains(Point(2140, -987))); OC = Polygon(o_).buffer(0); br = OC.intersection(unary_union([LineString(r['p']).buffer(r['w'] / 2 + 1.6, cap_style=2) for r in roads if len(r['p']) > 1 and LineString(r['p']).intersects(OC)]))
    old_ch = {'n': len(o_), 'key': o_[0], 'chan': [ps(q) for q in simple(OC.difference(br)) if q.area > 12]}
    chan = [q.simplify(.3) for q in getattr(CH, 'geoms', [CH]) if q.area > 60]; CH = unary_union(chan + lch); G_ = {**W['riv']['gnd'], **WM['liu']['gnd']}; gnd = {}
    for i in range(14, 29):
        for j in range(-12, 12):
            k = f'{i},{j}'; c = box(-3500 + i * 250, -3500 + j * 250, -3250 + i * 250, -3250 + j * 250)
            if c.intersects(CH) or c.intersects(br): gnd[k] = [ps(q) for q in simple((unary_union([Polygon(p).buffer(0) for p in G_[k]] + [br.intersection(c)]) if k in G_ else c).difference(CH))]
    print('channel', [round(q.area) for q in chan], [round(q.area) for q in lch], 'cells', list(gnd))
    # ---- sports grounds, parks, car parks
    tracks, TS, courts = [], [], []
    for r, g in LU:
        if r['class'] == 'track' and g.centroid.within(PART) and g.area > 900: o, st = oval(g); tracks.append(o); TS.append(st)
    for r, g in LU:
        if r['class'] == 'pitch' and any(g.centroid.within(site[k]) for k in ('yi', 'shs', 'xin', 'lix', 'yur', 'wuq', 'dux', 'er', 'erz', 'cmu', 'jx', 'ssg', 'lcu', 'zhu', 'gyy', 'qm', 'lrs', 'lrj', 'bts', 'wcs', 'sws', 'sgj', 'cdj', 'wxe', 'qxe', 'bxj', 'wdz', 'cpe')) and 90 < g.area < 5000: courts.append(court(g))
    P0 = unary_union([Polygon(p).buffer(0) for p in W['parks'] + [q['p'] for q in WM['parks']] if len(p) > 2]); body = unary_union([g for r, g in B] + list(site.values()))
    parks = [{'n': name(r), 'p': ps(q.simplify(.3))} for r, g in LU if r['class'] in ('park', 'garden', 'grass', 'village_green') and g.centroid.within(PART) and g.area > 40 and not any(s.contains(g.centroid) for s in site.values()) and g.intersection(P0).area < .3 * g.area for q in (simple(big(g).difference(CH)) if g.intersects(CH) else [big(g)]) if q.area > 40]
    L0_ = unary_union([Polygon(q['p']).buffer(0) for f in ('central', 'west') for q in J(f'public/zones/{f}.json')['lots']] + [Polygon(q['p']).buffer(0) for q in W['lots'] if isinstance(q, dict) and 'p' in q]); lots = []
    taken = unary_union([body, L0_, street])
    for r, g in polys(sys.argv[4]):
        if r['class'] not in ('parking', 'motorcycle_parking') or not g.centroid.within(PART) or g.area < 150: continue
        g = g.difference(taken).buffer(-1).buffer(1)
        for q in getattr(g, 'geoms', [g]):
            if q.area > 60: lots.append({'t': 'parking', 'p': ps(q.simplify(.4))})
    save({'district': ps(PART), 'site': {k: ps(g) for k, g in site.items()}, 'hb': hb, 'roads': roads, 'parks': parks, 'lots': lots, 'tracks': tracks, 'courts': courts, 'chan': [ps(q) for q in chan], 'lch': [ps(q) for q in lch], 'gnd': gnd, 'och': old_ch, 'shops': [], 'b': []})
    print(len(roads), 'streets', len(parks), 'parks', len(lots), 'lots', len(tracks), 'tracks', len(courts), 'courts', {k: round(g.area) for k, g in site.items()}, len(hb), 'buildings by hand')
