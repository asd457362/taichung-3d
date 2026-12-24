"""Built part of 西區 so far, in scene coordinates; shared by the zone_west_map.py and zone_central.py scripts."""
from shapely.geometry import Polygon
# first part: 民權路 side, 柳川, 林森路 and 公館路, railway. Second part: north of 柳川 between 民生路, 五權路 and 林森路 (28 m past the last two, so that both sides of them are built).
# Third part: 臺中教育大學 and its primary school up to 五權路, and west from 林森路 to 五權路, south to 三民路
# Fourth part: south of 三民路 and west of 貴和街 to 五權路 and the railway, round 公館公園
# Fifth part: 國立臺灣美術館 and its park up to 民生路, and 美術園道 between 五權路, 美村路 and 柳川
# Sixth part: south of 柳川 between 五權路, 美村路 and the south side of the railway, round 五權車站
# Seventh part: between 民生路 and 向上路 from 美村路 to 民生北路 (審計新村, 草悟道), and the blocks round 梅川 north of 五權路
# Eighth part: 草悟道 from 向上路 to 館前路 between 美村路 and 英才路 (市民廣場, 勤美誠品綠園道, PARK2, 勤美術館), and 中正國小
PART = Polygon([(-300, 60), (-300, -200), (-640, -1080), (-640, -1190), (-765, -1534), (-1082, -1414), (-1117, -1482), (-1157, -1572), (-1075, -1732), (-1348, -1842), (-1256, -2051), (-1184, -2212), (-990, -2163), (-920, -2193), (-1002, -2368), (-968, -2424), (-1020, -2518), (-1074, -2692), (-1120, -2748), (-1185, -2738), (-1290, -2655), (-1419, -2745), (-1757, -2000), (-1765, -2005), (-1890, -1772), (-2074, -1333), (-2440, -537), (-2465, -430), (-2500, -290), (-2550, -160), (-2566, 0), (-2575, 96), (-1927, 96), (-1927, 60)])
# this corner belongs to 南區, but is built with 西區 because it surrounds 五權車站
SOUTH = Polygon([(-2700, -480), (-1927, -480), (-1927, 96), (-2700, 96)])
