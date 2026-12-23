#!/usr/bin/env python3
"""Rasterise what really stands on every plot of 東區 -> data/landuse_east.png, data/cover_east.png

Inputs are screen captures (1920x911 CSS px) of two public WMTS layers of 內政部國土測繪中心 (NLSC):
  LUIMAP  國土利用現況調查 (survey 2023, edition 2025), zoom 17: one flat colour per land-use class
  PHOTO2  正射影像 2024, zoom 18
Colours were matched to class codes with NLSC's LandUsePointQuery service. Only the derived class
and ground-cover rasters are kept in the repo, not the imagery. Grid: 1 m, scene coordinates,
origin (-700, -1300), 3500 x 3300. Read by scripts/zone_infill.py.

  python3 scripts/zone_landuse.py captures.json
  captures.json: {"LUIMAP": [[file, lat, lon], ...], "PHOTO2": [...]}  lat/lon = top-left corner
"""
import json, math, os, sys
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
L0, G0 = 24.136915, 120.68527
KE = 111320 * math.cos(math.radians(L0)); KN = 110900
TH = math.radians(24.6); C, S = math.cos(TH), math.sin(TH)
X0, Z0, GW, GH = -700, -1300, 3500, 3300
# index in the raster = position in this list; colour on the map, NLSC class
CLASSES = [('fcf028', '純住宅'), ('e4b418', '兼商業使用住宅'), ('fcc03c', '製造業'), ('d08808', '興建中'), ('c8b018', '兼工業使用住宅'), ('e8c050', '兼其他使用住宅'),
  ('d8043c', '零售批發'), ('e43c68', '服務業'), ('f4a8a8', '遊樂場所'), ('5c4c74', '停車場及道路設施'), ('90fc30', '公園綠地廣場'), ('bcac54', '未使用地'), ('a48040', '倉儲'),
  ('bc903c', '人工改變中土地'), ('b86848', '其他建築'), ('cccc5c', '法定文化資產'), ('c4e494', '旱田'), ('acd860', '水田'), ('60c038', '果園'), ('38a400', '闊葉林'), ('fc9c28', '政府機關'),
  ('d88c68', '環保設施'), ('c400fc', '宗教'), ('ecb8fc', '幼兒園'), ('a088f4', '醫療保健'), ('acacf4', '體育場所'), ('94a0e8', '電力'), ('789894', '加油站'), ('94acb0', '氣象'),
  ('f8e0a4', '社會福利設施'), ('e8e880', '一般文化設施'), ('d880fc', '中學'), ('e49cfc', '小學'), ('d064ec', '大專院校'), ('b0549c', '鐵路設施'), ('e494a0', '道路'), ('fc7478', '省道'),
  ('e890ac', '道路'), ('a4d4f4', '河道'), ('9c9c9c', '堤防'), ('fc14a4', '國道'), ('b0d024', '草生地'), ('e87cd4', '鐵路'), ('fcfcfc', '')]
COVER = ['', 'green', 'dry', 'paved', 'roof']

def px(x, z, zoom):
    la, lo = L0 + (x * S - z * C) / KN, G0 + (x * C + z * S) / KE
    n = 256 * 2 ** zoom; r = np.radians(la)
    return (lo + 180) / 360 * n, (1 - np.log(np.tan(r) + 1 / np.cos(r)) / np.pi) / 2 * n
def corner(la, lo, zoom):
    n = 256 * 2 ** zoom; r = math.radians(la)
    return (lo + 180) / 360 * n, (1 - math.log(math.tan(r) + 1 / math.cos(r)) / math.pi) / 2 * n
def sample(tiles, zoom):
    out = np.zeros((GH, GW, 3), np.uint8)
    T = [(np.asarray(Image.open(f).convert('RGB')), *corner(a, b, zoom)) for f, a, b in tiles]
    for j in range(0, GH, 300):
        x, z = np.meshgrid(np.arange(X0, X0 + GW) + .5, np.arange(Z0 + j, Z0 + min(j + 300, GH)) + .5); X, Y = px(x, z, zoom); o = out[j:j + 300]
        for a, ax, ay in T:
            k = a.shape[1] / 1920; u, v = ((X - ax) * k).astype(int), ((Y - ay) * k).astype(int)
            m = (X >= ax) & (Y >= ay) & (u < a.shape[1]) & (v < a.shape[0]); o[m] = a[v[m], u[m]]
    return out

if __name__ == '__main__':
    cap = json.load(open(sys.argv[1]))
    rgb = sample(cap['LUIMAP'], 17).astype(np.int16)
    pal = np.array([[int(c[i:i + 2], 16) + 2 for i in (0, 2, 4)] for c, _ in CLASSES], np.int16)
    lu = np.concatenate([np.abs(q[:, :, None] - pal[None, None]).sum(3).argmin(2) for q in np.array_split(rgb, 40)]).astype(np.uint8)
    # antialiased edges and the watermark read as wrong classes: drop slivers and specks, fill from the nearest plot
    bad = lu == len(CLASSES) - 1
    for k in range(len(CLASSES)):
        q = (lu == k).astype(np.uint8); op = cv2.morphologyEx(q, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
        _, l, s, _ = cv2.connectedComponentsWithStats(op, connectivity=4)
        bad |= (q > 0) & ((op == 0) | np.isin(l, np.where(s[:, 4] < 25)[0]))
    i = nd.distance_transform_edt(bad, return_distances=False, return_indices=True); lu = lu[i[0], i[1]]
    ph = cv2.medianBlur(sample(cap['PHOTO2'], 18), 5).astype(np.int16); r, g, b = ph[..., 0], ph[..., 1], ph[..., 2]; br = ph.mean(2)
    cov = np.full(lu.shape, 3, np.uint8)
    cov[(br > 165) | ((r - b > 25) & (r - g > 22))] = 4
    cov[(r - b > -4) & (br > 95) & (br <= 190) & (r - g <= 22)] = 2
    cov[(br < 128) & (g >= r + 6) & (g >= b - 14)] = 1
    cov[br < 2] = 0
    # secured sites are pixelated in the public imagery: big flat squares say nothing
    flat = (cv2.blur(np.abs(cv2.Laplacian(ph.mean(2).astype(np.float32), cv2.CV_32F)), (25, 25)) < .35); cov[cv2.morphologyEx(flat.astype(np.uint8), cv2.MORPH_OPEN, np.ones((9, 9))) > 0] = 0
    # keep 東區 and a margin only
    import gzip
    d = np.zeros(lu.shape, np.uint8); [cv2.fillPoly(d, [np.int32(np.array(p) - [X0, Z0])], 1) for p in json.load(gzip.open(os.path.join(ROOT, 'data/overture_east.json.gz'), 'rt'))['district']]
    d = cv2.dilate(d, np.ones((61, 61), np.uint8)); cov = cv2.medianBlur(cov, 7); cov[d == 0] = 0; lu[d == 0] = len(CLASSES) - 1
    for a, n in ((lu, 'landuse_east'), (cov, 'cover_east')):
        im = Image.fromarray(a, 'P'); im.putpalette([v for c, _ in CLASSES for v in bytes.fromhex(c)] if n[0] == 'l' else [0, 0, 0, 60, 120, 50, 200, 180, 130, 130, 130, 135, 235, 235, 235]); f = os.path.join(ROOT, 'data', n + '.png'); im.save(f); print(n, os.path.getsize(f))
