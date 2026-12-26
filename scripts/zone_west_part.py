"""Built part of 西區 so far, in scene coordinates; shared by the zone_west_map.py and zone_central.py scripts."""
from shapely.geometry import Polygon
# first part: 民權路 side, 柳川, 林森路 and 公館路, railway. Second part: north of 柳川 between 民生路, 五權路 and 林森路 (28 m past the last two, so that both sides of them are built).
# Third part: 臺中教育大學 and its primary school up to 五權路, and west from 林森路 to 五權路, south to 三民路
# Fourth part: south of 三民路 and west of 貴和街 to 五權路 and the railway, round 公館公園
# Fifth part: 國立臺灣美術館 and its park up to 民生路, and 美術園道 between 五權路, 美村路 and 柳川
# Sixth part: south of 柳川 between 五權路, 美村路 and the south side of the railway, round 五權車站
# Seventh part: between 民生路 and 向上路 from 美村路 to 民生北路 (審計新村, 草悟道), and the blocks round 梅川 north of 五權路
# Eighth part: 草悟道 from 向上路 to 館前路 between 美村路 and 英才路 (市民廣場, 勤美誠品綠園道, PARK2, 勤美術館), and 中正國小
# Ninth part: across 臺灣大道 to 健行路 (廣三SOGO, 金典酒店, 國立自然科學博物館 and its botanical garden, 北區), east to 西屯路 and 博館路, and the blocks of 博館東街 up to 英才路
# Tenth part: west of 美村路 to 忠明南路, 麻園頭溪 and 大忠街 (both banks), between 臺灣大道 and 民生路 (向上市場, 公益公園, 忠明公園)
# Eleventh part: 民生路 to 五權一街 west of 美村路, both banks of 麻園頭溪 down to 五權西路 (美村綜合服務園區, 富邦天空樹, the car parks and parks along 存中街)
# Twelfth part: 五權一街 to 南屯路 between 美村路 and 麻園頭溪 (大勇國小, 土庫公園, 靜和醫院), and across 南屯路 半平厝公園 down to 柳川 (南區)
# Sixteenth part (南區): south from 南平路/建成路 to 忠明南路 between 美村南路 and 國光路 (國立中興大學, 健康公園, 信義國小, 綠川 along 興大路)
# Fifteenth part (南區): 學府路 to 台中路 between the railway and 建成路 (文化部文化資產園區, 林氏宗祠, 醒修宮, 城隍廟, 忠孝夜市). world.json knows this quarter, but most of its blocks as one single outline each: EAST takes its buildings over
# Fourteenth part (南區): east from 福平街 to 學府路 between the railway and 南平路/建成路 (國立公共資訊圖書館, 建成營區公園, 臺中司法新廈, 復興園路公園)
# Thirteenth part (南區): 南屯路 to 復興路二段, west to 忠明南路 (崇倫國中, 柳川 down to the railway and beyond, 崇倫綠園道, 四育國中, the twin towers of 大安建設)
PART = Polygon([(-300, 60), (-300, -200), (-640, -1080), (-640, -1190), (-765, -1534), (-1082, -1414), (-1117, -1482), (-1157, -1572), (-1075, -1732), (-1348, -1842), (-1256, -2051), (-1184, -2212), (-990, -2163), (-920, -2193), (-1002, -2368), (-905, -2395), (-640, -2505), (-625, -2535), (-610, -2680), (-520, -2700), (-425, -2915), (-440, -2955), (-720, -3088), (-835, -3104), (-1010, -3030), (-1065, -2990), (-1230, -2885), (-1290, -2935), (-1345, -3012), (-1432, -3142), (-1475, -3142), (-1633, -3021), (-1721, -2960), (-1806, -2899), (-1861, -2828), (-1891, -2770), (-1969, -2601), (-2015, -2622), (-2072, -2496), (-2157, -2312), (-2260, -2086), (-2340, -1950), (-2420, -1916), (-2470, -1880), (-2535, -1822), (-2585, -1783), (-2684, -1676), (-2716, -1612), (-2775, -1505), (-2825, -1395), (-2878, -1277), (-2945, -1130), (-2955, -1090), (-2915, -1045), (-2835, -940), (-2772, -855), (-2840, -712), (-2945, -498), (-2948, -20), (-2950, 270), (-3002, 270), (-3002, 338), (-2950, 338), (-2950, 575), (-2885, 575), (-2740, 485), (-2505, 345), (-2478, 350), (-2450, 470), (-2392, 690), (-2522, 978), (-2497, 1017), (-2262, 1125), (-1383, 1518), (-1356, 1506), (-1167, 1080), (-1037, 733), (-392, 745), (-392, 738), (-338, 640), (-338, 60)])
# these blocks belong to 南區, but is built with 西區 because it surrounds 五權車站
SOUTH = Polygon([(-2990, -760), (-2700, -760), (-2700, -480), (-1927, -480), (-1927, 45), (-330, 45), (-330, 760), (-1000, 760), (-1000, 1560), (-1300, 1560), (-1300, 1880), (-2990, 1880), (-2990, 340), (-3005, 340), (-3005, 265), (-2990, 265)])
# north of 臺灣大道 is 北區; built with 西區 because 草悟道 ends at the museum there
NORTH = Polygon([(-1500, -3150), (-1500, -2640), (-1080, -2560), (-950, -2380), (-400, -2380), (-400, -3150)])
EAST = Polygon([(-1397, 60), (-338, 60), (-338, 640), (-392, 738), (-392, 745), (-1037, 733), (-1310, 674), (-1397, 640)])
# Seventeenth part (南區, 大里): across 忠明南路 the south of 國立中興大學, 興大康橋水岸公園 on the old 旱溪, 國光公園, and the first row of blocks behind 環河路 and 興大南街
S5 = Polygon([(-2130, 1182), (-1383, 1516), (-1357, 1504), (-1322, 1545), (-1415, 1745), (-1455, 1835), (-1505, 1838), (-1560, 1812), (-1650, 1768), (-1790, 1712), (-1900, 1675), (-2000, 1662), (-2110, 1646), (-2200, 1715), (-2262, 1690), (-2290, 1650), (-2255, 1560), (-2235, 1480), (-2140, 1290), (-2150, 1230)])
PARTN = PART; PART = PART.union(S5.buffer(.5)); PART = max(getattr(PART, 'geoms', [PART]), key=lambda q: q.area); PART = Polygon(PART.exterior)
# Eighteenth part (南區, 南屯區): west from 忠明南路 along the railway to 大慶車站, between 麻園頭溪 (with 精誠南路 on its far bank) and 復興北路 (西川橋, 西川公園, 中山醫學大學 and its hospital, the metro stop 大慶). Much of the land north of the railway is still empty
S6 = Polygon([(-2945, -410), (-3130, -400), (-3165, -455), (-3235, -480), (-3300, -432), (-3390, -420), (-3563, -373), (-3641, -352), (-3846, -293), (-3979, -255), (-4068, -228), (-4142, -207), (-4246, -178), (-4440, -122), (-4425, -20), (-4402, 90), (-4440, 200), (-4440, 312), (-4175, 268), (-4022, 240), (-3932, 513), (-3915, 560), (-3860, 566), (-3754, 533), (-3700, 505), (-3560, 458), (-3480, 446), (-3370, 455), (-3154, 516), (-2949, 505)])
PART = PART.union(S6.buffer(.5)); PART = Polygon(PART.exterior); SOUTH = SOUTH.union(S6.buffer(1))
# Nineteenth part (南區): 國光路 to 台中路 south of 建成路, across 大智排水 and down to the old 旱溪 (國光國小, 明德高中, 慈明寺, the women's dormitories and staff housing of 國立中興大學). The north of it is drawn in world.json as one outline per block, as in EAST
S7 = Polygon([(-1037, 733), (-392, 745), (-392, 790), (-440, 855), (-562, 1012), (-657, 1120), (-718, 1190), (-726, 1290), (-735, 1450), (-690, 1512), (-600, 1410), (-515, 1383), (-500, 1400), (-560, 1445), (-625, 1540), (-600, 1580), (-672, 1650), (-765, 1725), (-860, 1800), (-930, 1868), (-960, 1905), (-1260, 1905), (-1470, 1850), (-1455, 1835), (-1415, 1745), (-1322, 1545), (-1357, 1504), (-1383, 1516), (-1300, 1330)])
PART = PART.union(S7.buffer(.5)); PART = Polygon(max(getattr(PART, 'geoms', [PART]), key=lambda q: q.area).exterior); SOUTH = SOUTH.union(S7.buffer(1))
# and the corner of 南區 west of 忠明南路, above 三民西路, with 麻園頭溪 and 精誠南路 on its far bank
S8 = Polygon([(-2950, -1095), (-2985, -1022), (-3090, -795), (-3205, -540), (-3240, -480), (-3165, -450), (-3130, -395), (-2940, -405), (-2940, -500), (-2700, -480), (-2765, -855), (-2835, -940), (-2915, -1045)])
PART = PART.union(S8.buffer(.5)); PART = Polygon(PART.exterior); SOUTH = SOUTH.union(S8.buffer(1)); TAKE = [EAST, S7]
# Twentieth part (南區): from 復興路 down to 工學路 and 大慶街, between 文心南路 and 忠明南路 (和平國小, the former 宜寧中學, 柳川 down to 光義橋, 樹德公園, 工學園道, 工學市場)
S9 = Polygon([(-2497, 1017), (-2522, 978), (-2392, 690), (-2450, 470), (-2478, 350), (-2505, 345), (-2740, 485), (-2885, 570), (-2950, 570), (-2950, 500), (-3154, 511), (-3370, 450), (-3480, 441), (-3560, 453), (-3700, 500), (-3754, 528), (-3860, 561), (-3905, 555), (-3868, 700), (-3805, 925), (-3748, 1112), (-3735, 1142), (-3571, 1180), (-3478, 1232), (-3424, 1212), (-3420, 1110), (-3445, 1000), (-3380, 925), (-3310, 958), (-3220, 1002), (-2905, 1146), (-2740, 1222), (-2625, 1272), (-2560, 1135)])
PART = PART.union(S9.buffer(.5)); PART = Polygon(PART.exterior); SOUTH = SOUTH.union(S9.buffer(1))
# Twenty-first part (南區): from 工學路 and 大慶街 down to 綠川, between 文心南路 and 美村南路 (臺中高工, 永興宮, the towers along 文心南路)
S10 = Polygon([(-3571, 1180), (-3478, 1232), (-3424, 1212), (-3420, 1110), (-3445, 1000), (-3380, 925), (-3310, 958), (-3220, 1002), (-2905, 1146), (-2740, 1222), (-2625, 1272), (-2640, 1330), (-2720, 1450), (-2790, 1560), (-2830, 1630), (-2862, 1687), (-2888, 1666), (-2945, 1636), (-3000, 1613), (-3123, 1595), (-3147, 1597), (-3200, 1605), (-3283, 1638), (-3350, 1667), (-3417, 1722), (-3428, 1745), (-3428, 1790), (-3450, 1825), (-3540, 1830), (-3560, 1700), (-3640, 1400), (-3735, 1142)])
PART = PART.union(S10.buffer(.5)); PART = Polygon(PART.exterior); SOUTH = SOUTH.union(S10.buffer(1))
# Twenty-second part (南區, 大里): from 美村南路 east to 五權南路 and across the 旱溪排水, 忠明南路 down to 雲橋 (南和園道, 永和國宅, 健康黃昏市場, 積善公園, the riverside park 藍花楹公園, 僑泰高中 on the south side of 五權南一路), and the first row of blocks behind 環河路
S11 = Polygon([(-2497, 1017), (-2262, 1125), (-2131, 1183), (-2150, 1230), (-2141, 1290), (-2235, 1480), (-2255, 1560), (-2290, 1650), (-2262, 1690), (-2200, 1715), (-2185, 1735), (-2205, 1790), (-2222, 1850), (-2245, 1905), (-2224, 1930), (-2262, 2022), (-2285, 2050), (-2310, 2064), (-2430, 2064), (-2510, 2030), (-2575, 1985), (-2592, 1952), (-2650, 1950), (-2657, 1912), (-2713, 1888), (-2754, 1938), (-2816, 1898), (-2856, 1914), (-2902, 1905), (-2898, 1850), (-2925, 1815), (-2903, 1780), (-2887, 1745), (-2882, 1730), (-2862, 1687), (-2830, 1630), (-2790, 1560), (-2720, 1450), (-2640, 1330), (-2625, 1272), (-2560, 1135)])
PART = PART.union(S11.buffer(.5)); PART = Polygon(PART.exterior); SOUTH = SOUTH.union(S11.buffer(1))
