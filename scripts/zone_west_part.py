"""Built part of 西區 so far, in scene coordinates; shared by the zone_west_map.py and zone_central.py scripts."""
from shapely.geometry import Polygon
# first part: 民權路 side, 柳川, 林森路 and 公館路, railway. Second part: north of 柳川 between 民生路, 五權路 and 林森路 (28 m past the last two, so that both sides of them are built).
# Third part: 臺中教育大學 and its primary school up to 五權路, and west from 林森路 to 五權路, south to 三民路
# Fourth part: south of 三民路 and west of 貴和街 to 五權路 and the railway, round 公館公園
# Fifth part: 國立臺灣美術館 and its park up to 民生路, and 美術園道 between 五權路, 美村路 and 柳川
# Sixth part: south of 柳川 between 五權路, 美村路 and the south side of the railway, round 五權車站
PART = Polygon([(-300, 60), (-300, -200), (-640, -1080), (-640, -1190), (-765, -1534), (-1122, -1398), (-1470, -1266), (-1508, -1400), (-1440, -1565), (-1480, -1632), (-1840, -1795), (-1890, -1772), (-2074, -1333), (-2440, -537), (-2465, -430), (-2500, -290), (-2550, -160), (-2566, 0), (-2575, 96), (-1927, 96), (-1927, 60)])
# this corner belongs to 南區, but is built with 西區 because it surrounds 五權車站
SOUTH = Polygon([(-2700, -480), (-1927, -480), (-1927, 96), (-2700, 96)])
