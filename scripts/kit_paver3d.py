#!/usr/bin/env python3
"""人行道紅磚與路緣石的立體貼圖（kit/sidewalks.js 用）。

輸出 public/tex/
  kit_paver_c.jpg   顏色，2 m 一張（1024 px，2 mm 一格）
  kit_paver_h.jpg   R、G = 法線的 x、z 分量，B = 高度（1 = 磚面最高處，0 = 縫底，整段 14 mm）
  kit_curb_c.jpg    路緣石：長 2 m（兩塊，每塊 1 m）× 斷面展開 0.5 m
  kit_curb_n.jpg    同上的法線
執行：python3 scripts/kit_paver3d.py
"""
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'tex')
rng = np.random.default_rng(20261224)


def noise(h, w, cell, octaves=4):
    """可無縫拼接的雜訊，0..1"""
    out = np.zeros((h, w)); amp = 1.
    for o in range(octaves):
        c = max(1, cell / 2 ** o); gh, gw = max(2, round(h / c)), max(2, round(w / c))
        out += zoom(rng.random((gh, gw)), (h / gh, w / gw), order=3, mode='grid-wrap', grid_mode=True)[:h, :w] * amp; amp *= .5
    return (out - out.min()) / (np.ptp(out) + 1e-9)


def save(name, A, H, px, depth, height=True):
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * px); gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * px)
    n = np.dstack([-gx, gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    h = np.clip((H - H.max() + depth) / depth, 0, 1)
    ao = np.clip(1 - np.clip(gaussian_filter(H, 5, mode='wrap') - H, 0, None) / depth * 1.3, .3, 1)
    for k, im in (('c', A * ao[..., None]), ('h' if height else 'n', np.dstack([n[..., 0] * .5 + .5, n[..., 1] * .5 + .5, h if height else n[..., 2] * .5 + .5]))):
        Image.fromarray((np.clip(im, 0, 1) * 255 + .5).astype(np.uint8)).save(os.path.join(OUT, f'kit_{name}_{k}.jpg'), quality=88, subsampling=0 if k != 'c' else 2)


def paver(N=1024, m=2.):
    """10×20 cm 紅磚人字鋪：每塊有倒角、高低差和一點傾斜，縫裡是沙和青苔"""
    u = N / (m * 10); yy, xx = np.mgrid[0:N, 0:N]; cx, cy = xx / u, yy / u; gx, gy = cx.astype(int), cy.astype(int)
    d = (gx - gy) % 4                                     # 人字形：0、1 = 橫磚的左右半，2、3 = 直磚的上下半
    n10 = round(m * 10)
    horiz = d < 2; x0 = np.where(horiz, gx - d, gx); y0 = np.where(horiz, gy, gy - (3 - d))
    w = np.where(horiz, 2, 1); h = np.where(horiz, 1, 2); lx, ly = cx - x0, cy - y0
    edge = np.minimum(np.minimum(lx, w - lx), np.minimum(ly, h - ly)) * .1   # 到磚邊的距離（公尺）
    edge += (noise(N, N, 14, 3) - .5) * .0022
    idx = (y0 % n10) * n10 + x0 % n10; R = rng.random((n10 * n10, 6))[idx]
    joint = np.clip((.0035 - edge) / .0015, 0, 1)
    bevel = np.clip((edge - .0035) / .0065, 0, 1); prof = np.sqrt(1 - (1 - bevel) ** 2)
    H = -.011 + .011 * prof + (R[..., 0] - .5) * .005 + ((lx / w - .5) * (R[..., 1] - .5) + (ly / h - .5) * (R[..., 2] - .5)) * .004
    H = np.where(joint > .5, -.0115 + noise(N, N, 6, 2) * .003, H)
    pits = gaussian_filter((rng.random((N, N)) > .9965).astype(float), 1.1, mode='wrap'); H -= np.clip(pits * 6, 0, 1) * .0012 * (joint < .5)
    H += gaussian_filter(rng.random((N, N)) - .5, .8, mode='wrap') * .0012
    pal = np.array([[.60, .36, .29], [.55, .32, .26], [.64, .41, .33], [.51, .30, .25], [.59, .38, .32], [.47, .31, .27]])
    A = pal[(R[..., 3] * 5.99).astype(int)] * (.88 + R[..., 4:5] * .24)
    A = A * (.86 + noise(N, N, 22, 4)[..., None] * .26) * (1 + (gaussian_filter(rng.random((N, N)), .6, mode='wrap')[..., None] - .5) * .5)
    A += np.clip(1 - np.abs(edge - .006) / .003, 0, 1)[..., None] * .05    # 磨白的稜角
    sand = np.array([.40, .36, .30]) * (.7 + noise(N, N, 5, 2)[..., None] * .5); moss = np.array([.20, .25, .12]) * (.7 + noise(N, N, 7, 2)[..., None] * .7)
    mk = np.clip((noise(N, N, 300, 3) - .55) * 6, 0, 1)[..., None]; A = np.where(joint[..., None] > .5, sand * (1 - mk) + moss * mk, A)
    save('paver', A, gaussian_filter(H, .6, mode='wrap'), m / N, .014)


def curb(W=1024, Hh=256):
    """預鑄混凝土／洗石子路緣石：u 是長度（2 m，每 1 m 一道縫），v 由下往上是立面、圓角、頂面"""
    px = 2. / W; yy, xx = np.mgrid[0:Hh, 0:W]; s = np.minimum(xx % (W // 2), W // 2 - 1 - xx % (W // 2)) * px
    g = gaussian_filter(rng.random((Hh, W)), .7, mode='wrap'); sp = (g - g.mean()) / g.std()
    A = np.array([.79, .775, .74]) * (.86 + noise(Hh, W, 60)[..., None] * .22); A[(xx // (W // 2)) == 1] *= .955
    A = np.where(sp[..., None] > 1.5, A * 1.16, np.where(sp[..., None] < -1.35, A * .7, A))
    ed = s + (noise(Hh, W, 18, 3) - .5) * .004; jt = ed < .004; ro = np.sqrt(1 - (1 - np.clip((ed - .004) / .012, 0, 1)) ** 2)
    H = -.012 * (1 - ro) + sp * .00035; chip = np.clip((noise(Hh, W, 26, 3) - .82) * 9, 0, 1); H -= chip * .004; A *= 1 - chip[..., None] * .16
    A = np.where(jt[..., None], A * .42, A); H[jt] = -.013
    v = 1 - yy / Hh; A *= 1 - (np.clip(.28 - v, 0, 1) * 1.3 * (.5 + noise(Hh, W, 40)))[..., None]     # 靠路面的一側有髒污
    save('curb', A, gaussian_filter(H, .6, mode='wrap'), px, .014, False)


paver(); curb()
