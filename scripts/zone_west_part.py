"""Built part of 西區 so far, in scene coordinates; shared by the zone_west_map.py and zone_central.py scripts."""
from shapely.geometry import Polygon
# first part: 民權路 side, 柳川, 林森路 and 公館路, railway. Second part: north of 柳川 between 民生路, 五權路 and 林森路 (28 m past the last two, so that both sides of them are built).
# Third part: 臺中教育大學 and its primary school up to 五權路, and west from 林森路 to 五權路, south to 三民路
# Fourth part: south of 三民路 and west of 貴和街 to 五權路 and the railway, round 公館公園
PART = Polygon([(-300, 60), (-300, -200), (-640, -1080), (-640, -1190), (-765, -1534), (-1122, -1398), (-1552, -1234), (-1660, -1195), (-1702, -1150), (-1927, -668), (-1927, 60)])
