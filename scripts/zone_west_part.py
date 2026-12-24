"""Built part of 西區 so far, in scene coordinates; shared by the zone_west_map.py and zone_central.py scripts."""
from shapely.geometry import Polygon
# first part: 民權路 side, 柳川, 林森路 and 公館路, railway. Second part: north of 柳川 between 民生路, 五權路 and 林森路 (28 m past the last two, so that both sides of them are built)
PART = Polygon([(-300, 60), (-300, -200), (-660, -1010), (-967, -1010), (-1122, -1398), (-1552, -1234), (-1412, -875), (-1235, -424), (-1190, -400), (-1262, -230), (-1185, 60)])
