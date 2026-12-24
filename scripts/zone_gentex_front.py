# Street-front atlas for the street-house generator (src/gen/streethouse.js, material 'zfront').
# 8 x 2 cells, each 4 m wide x 3.6 m high. Top row = shops, bottom row = homes and workshops. Drawn, not photographed; no shop names.
#   shops : roller shutter, half-open shutter, grocery, eatery, clinic / chemist, scooter repair, hair salon, hardware store
#   homes : stainless door + window, roller garage, aluminium sliding doors, red iron gate, old shutter, tiled wall with door, workshop shutter, open workshop
# zone_front_e.webp = what glows after dark. roof_*.jpg = flat waterproofed roof, neutral so every building can tint it (8 m tile). Run: python3 scripts/zone_gentex_front.py
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tex')
rng = np.random.default_rng(23); K = 1024; PX = K / 4.0; PY = K / 3.6     # working size of a cell, px per metre
X = lambda m: m * PX
Y = lambda m: K - m * PY                                                  # height above ground -> pixel row

def cloud(n, lo, hi):
    a = Image.fromarray((rng.random((n, n)) * 255).astype(np.uint8)).resize((K, K), Image.BICUBIC)
    return lo + (hi - lo) * np.asarray(a, np.float32) / 255

def grad(im, box, top, bot):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    if x1 <= x0 or y1 <= y0: return
    t = np.linspace(0, 1, y1 - y0)[:, None, None]
    a = (np.array(top) * (1 - t) + np.array(bot) * t) * np.ones((1, x1 - x0, 1))
    im.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)), (x0, y0))

def rect(d, x0, x1, y0, y1, c, **k): d.rectangle([X(x0), Y(y1), X(x1), Y(y0)], fill=c, **k)

def wall(c):
    im = Image.new('RGB', (K, K), c); return im

def shutter(im, x0, x1, y0, y1, c, pitch=.075, rust=0):
    a = np.asarray(im, np.float32).copy(); r0, r1, c0, c1 = int(Y(y1)), int(Y(y0)), int(X(x0)), int(X(x1))
    yy = np.arange(r0, r1)[:, None]; ph = ((K - yy) / PY / pitch) % 1
    sh = .82 + .26 * np.sin(ph * np.pi) - .3 * (ph < .1)
    v = np.array(c)[None, None] * sh[..., None] * np.ones((1, c1 - c0, 1))
    v *= cloud(7, .93, 1.05)[r0:r1, c0:c1, None]
    streak = np.asarray(Image.fromarray((rng.random((2, 90)) * 255).astype(np.uint8)).resize((K, K), Image.BICUBIC), np.float32) / 255
    v *= (1 - .13 * np.clip(streak * 2 - 1, 0, 1))[r0:r1, c0:c1, None]
    if rust:
        m = np.clip(cloud(24, 0, 1) * 1.8 - 1.25, 0, 1)[r0:r1, c0:c1] * np.clip((yy - r0) / (r1 - r0) * 1.6 - .5, 0, 1)
        v = v * (1 - m[..., None] * rust) + np.array([122, 78, 52]) * m[..., None] * rust
    a[r0:r1, c0:c1] = v; im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im)
    rect(d, x0, x1, y0, y0 + .09, tuple(int(q * .62) for q in c)); rect(d, x0, x0 + .06, y0, y1, (150, 152, 150)); rect(d, x1 - .06, x1, y0, y1, (128, 130, 128))
    return im

def room(im, x0, x1, y0, y1, back, floor, ceil, lamp=True):
    """an interior seen through the opening: back wall, side walls, floor and ceiling in one-point perspective"""
    d = ImageDraw.Draw(im); w, h = x1 - x0, y1 - y0; bx0, bx1, by0, by1 = x0 + w * .2, x1 - w * .2, y0 + h * .26, y1 - h * .2
    P = lambda x, y: (X(x), Y(y)); dk = lambda c, k: tuple(int(v * k) for v in c)
    d.polygon([P(x0, y0), P(x1, y0), P(bx1, by0), P(bx0, by0)], fill=floor); d.polygon([P(x0, y1), P(x1, y1), P(bx1, by1), P(bx0, by1)], fill=ceil)
    d.polygon([P(x0, y0), P(bx0, by0), P(bx0, by1), P(x0, y1)], fill=dk(back, .72)); d.polygon([P(x1, y0), P(bx1, by0), P(bx1, by1), P(x1, y1)], fill=dk(back, .8))
    d.rectangle([*P(bx0, by1), *P(bx1, by0)], fill=back)
    for i in range(1, 5):                                                  # floor joints
        t = i / 5; d.line([P(x0 + w * t, y0), P(bx0 + (bx1 - bx0) * t, by0)], fill=dk(floor, .86), width=2)
    if lamp:
        for t in (.3, .62): c = x0 + w * t; d.polygon([P(c, y1 - .02), P(c + .34, y1 - .02), P(c + .3, by1 + .1), P(c + .04, by1 + .1)], fill=(255, 253, 240))
    return (bx0, bx1, by0, by1)

def shelf(d, x0, x1, y0, y1, rows, pal, wmin=.05, wmax=.16, frame=(196, 198, 196)):
    rect(d, x0, x1, y0, y1, (74, 72, 70)); h = (y1 - y0) / rows
    for r in range(rows):
        x = x0 + .03; b = y0 + r * h + .05
        while x < x1 - .06:
            w = rng.uniform(wmin, wmax); c = pal[rng.integers(len(pal))]; k = rng.uniform(.72, 1.05); t = b + h * rng.uniform(.5, .82); x2 = min(x + w, x1 - .03)
            rect(d, x, x2 - .008, b, t, tuple(int(min(255, v * k)) for v in c)); rect(d, x, x2 - .008, b + (t - b) * .35, b + (t - b) * .6, tuple(int(min(255, v * k * .55 + 105)) for v in c)); x = x2
        rect(d, x0, x1, b - .05, b, frame)
    rect(d, x0 - .02, x0 + .02, y0, y1, frame); rect(d, x1 - .02, x1 + .02, y0, y1, frame)

def frame(d, xs, y0, y1, c=(176, 180, 182), t=.045):
    for x in xs: rect(d, x - t / 2, x + t / 2, y0, y1, c); d.line([X(x + t / 2), Y(y1), X(x + t / 2), Y(y0)], fill=tuple(int(v * .6) for v in c), width=3)
    rect(d, xs[0], xs[-1], y1 - t, y1, c); rect(d, xs[0], xs[-1], y0, y0 + t * 1.6, c)

def glass(im, x0, x1, y0, y1, k=.2):
    """sky reflection on glass: lighter toward the top, one slanted band"""
    a = np.asarray(im, np.float32).copy(); r0, r1, c0, c1 = int(Y(y1)), int(Y(y0)), int(X(x0)), int(X(x1)); yy, xx = np.mgrid[r0:r1, c0:c1]
    t = 1 - (yy - r0) / max(1, r1 - r0); band = (((xx + yy * .55) / PX * .8) % 1.7 < .32) * .5; m = (k * (.35 + .65 * t) + k * .5 * band)[..., None]
    a[r0:r1, c0:c1] = a[r0:r1, c0:c1] * (1 - m) + np.array([176, 200, 216]) * m; return Image.fromarray(a.astype(np.uint8))

def cage(d, x0, x1, y0, y1, c=(206, 210, 210)):
    n = max(3, int((x1 - x0) / .11))
    for i in range(n + 1): x = x0 + (x1 - x0) * i / n; d.line([X(x) + 3, Y(y1), X(x) + 3, Y(y0)], fill=(62, 64, 66), width=3); d.line([X(x), Y(y1), X(x), Y(y0)], fill=c, width=4)
    for t in (0, .33, .66, 1): y = y0 + (y1 - y0) * t; d.line([X(x0), Y(y), X(x1), Y(y)], fill=c, width=5)

def tiles(im, x0, x1, y0, y1, c, w, h, joint=.8):
    a = np.asarray(im, np.float32).copy(); r0, r1, c0, c1 = int(Y(y1)), int(Y(y0)), int(X(x0)), int(X(x1)); yy, xx = np.mgrid[r0:r1, c0:c1]; u, v = xx / PX / w, (K - yy) / PY / h; u = u + .5 * (np.floor(v) % 2)
    j = (u % 1 < .008 / w) | (v % 1 < .008 / h); tone = .93 + .12 * ((np.floor(u) * 37 + np.floor(v) * 61) % 11) / 11
    a[r0:r1, c0:c1] = np.array(c) * np.where(j, joint, tone)[..., None]; return Image.fromarray(a.clip(0, 255).astype(np.uint8))

def door(d, x0, x1, y1, c, pan=3, dark=.75):
    rect(d, x0 - .06, x1 + .06, 0, y1 + .06, tuple(int(v * .8) for v in c)); rect(d, x0, x1, .02, y1, c)
    for i in range(pan):
        a, b = .16 + (y1 - .3) * i / pan, .1 + (y1 - .3) * (i + 1) / pan
        rect(d, x0 + .1, x1 - .1, a, b, tuple(int(v * dark) for v in c)); rect(d, x0 + .12, x1 - .12, a + .02, b - .02, tuple(int(min(255, v * (dark + .16))) for v in c))
    rect(d, x1 - .1, x1 - .05, .95, 1.12, (232, 220, 170))

def mailbox(d, x, y=1.35): rect(d, x, x + .26, y, y + .32, (158, 36, 32)); rect(d, x + .03, x + .23, y + .22, y + .26, (40, 20, 20)); rect(d, x, x + .26, y + .42, y + .56, (28, 78, 150)); rect(d, x + .05, x + .21, y + .46, y + .52, (238, 240, 240))

GOODS = [(206, 62, 50), (232, 180, 60), (60, 122, 186), (236, 236, 228), (88, 156, 92), (214, 120, 56), (150, 84, 140), (70, 70, 78)]
CELL, GLOW = [], []
def add(im, glow=()):
    im = im.filter(ImageFilter.GaussianBlur(.7)); CELL.append(im)
    e = Image.new('RGB', (K, K)); m = Image.new('L', (K, K)); dm = ImageDraw.Draw(m)
    for x0, x1, y0, y1, k in glow: dm.rectangle([X(x0), Y(y1), X(x1), Y(y0)], fill=int(255 * k))
    e.paste(im, (0, 0), m.filter(ImageFilter.GaussianBlur(5))); GLOW.append(e)

# ---- shops ----
add(shutter(wall((168, 164, 156)), .1, 3.9, .03, 3.15, (188, 191, 190), rust=.35))
im = wall((172, 168, 160)); room(im, .12, 3.88, .03, 3.12, (150, 146, 138), (124, 120, 114), (110, 108, 104)); d = ImageDraw.Draw(im); shelf(d, .95, 1.9, .82, 2.3, 4, GOODS); rect(d, 2.2, 2.95, .8, 1.5, (126, 98, 70)); rect(d, 2.2, 2.95, 1.46, 1.54, (160, 128, 92)); add(shutter(im, .1, 3.9, 1.95, 3.15, (176, 182, 186)), [(.2, 3.8, .1, 1.9, .55)])
im = wall((198, 198, 194)); room(im, .1, 3.9, .03, 3.1, (226, 226, 218), (188, 186, 178), (232, 232, 228)); d = ImageDraw.Draw(im); shelf(d, .2, 1.05, .12, 2.1, 6, GOODS); shelf(d, 1.2, 2.5, .78, 2.35, 5, GOODS, .04, .1); shelf(d, 2.75, 3.8, .12, 1.45, 4, GOODS); rect(d, 2.75, 3.8, 1.6, 2.5, (214, 230, 238)); shelf(d, 2.8, 3.75, 1.62, 2.45, 3, [(90, 170, 210), (236, 236, 236), (200, 70, 60), (120, 180, 90)], .05, .08); frame(d, [.1, 1.36, 2.62, 3.9], .03, 3.1); add(glass(im, .12, 3.88, .1, 3.05, .17), [(.12, 3.88, .08, 3.08, .9)])
im = wall((186, 178, 164)); room(im, .06, 3.94, .02, 3.12, (222, 212, 190), (150, 118, 100), (208, 204, 194)); d = ImageDraw.Draw(im)
rect(d, .2, 1.95, .12, .95, (186, 190, 192)); rect(d, .2, 1.95, .9, .97, (222, 226, 228)); rect(d, .25, 1.9, 1.05, 1.6, (150, 176, 186)); [rect(d, .32 + i * .31, .56 + i * .31, .97, 1.2, c) for i, c in enumerate([(170, 96, 50), (196, 150, 70), (110, 130, 70), (150, 60, 46), (214, 190, 140)])]; rect(d, .2, 1.95, 1.6, 1.66, (200, 204, 206))
for x, y, s in ((2.35, .3, 1.), (3.1, .22, 1.1), (2.75, .74, .7)):
    rect(d, x, x + .62 * s, y + .42 * s, y + .47 * s, (206, 196, 176)); rect(d, x + .28 * s, x + .34 * s, y, y + .42 * s, (92, 94, 96)); [rect(d, x + a * s, x + (a + .17) * s, y + .2 * s, y + .24 * s, (172, 44, 38)) for a in (-.14, .6)]; [rect(d, x + (a + .03) * s, x + (a + .06) * s, y - .02, y + .2 * s, (120, 34, 30)) for a in (-.14, .0, .6, .7)]
[rect(d, 1.15 + i * .28, 1.38 + i * .28, 1.95, 2.42, c) for i, c in enumerate([(240, 232, 206), (238, 226, 190), (240, 232, 206), (236, 222, 184), (240, 232, 206), (240, 230, 200)])]; [rect(d, 1.17 + i * .28, 1.36 + i * .28, 2.0 + j * .1, 2.03 + j * .1, (150, 40, 34)) for i in range(6) for j in range(4)]; add(im, [(.08, 3.92, .06, 3.1, .95)])
im = wall((206, 210, 208)); room(im, .1, 3.9, .03, 3.1, (238, 242, 240), (206, 210, 208), (244, 246, 244)); d = ImageDraw.Draw(im); rect(d, 1.3, 3.0, .78, 1.35, (236, 238, 236)); rect(d, 1.3, 3.0, 1.32, 1.4, (110, 164, 148)); shelf(d, 1.1, 2.9, 1.55, 2.4, 4, [(236, 238, 238), (200, 224, 216), (120, 180, 200), (226, 208, 160), (90, 150, 130)], .04, .08, (238, 240, 240)); rect(d, .25, .95, .3, .72, (92, 142, 150)); rect(d, .25, .95, .68, .98, (78, 126, 134)); frame(d, [.1, 1.05, 2.0, 2.95, 3.9], .03, 3.1, (226, 230, 230)); rect(d, .1, 3.9, .95, 1.12, (206, 226, 220)); add(glass(im, .12, 3.88, .1, 3.05, .2), [(.12, 3.88, .08, 3.08, 1)])
im = wall((160, 156, 148)); room(im, .08, 3.92, .02, 3.12, (132, 130, 124), (92, 90, 86), (112, 110, 106)); d = ImageDraw.Draw(im)
for i in range(6):
    for j in range(2): cx, cy = 1.05 + i * .36, 1.72 + j * .42; d.ellipse([X(cx - .18), Y(cy + .18), X(cx + .18), Y(cy - .18)], fill=(30, 30, 32)); d.ellipse([X(cx - .1), Y(cy + .1), X(cx + .1), Y(cy - .1)], fill=(104, 104, 102))
shelf(d, .16, .85, .1, 2.2, 6, [(200, 60, 44), (60, 90, 150), (226, 180, 60), (90, 92, 96), (40, 42, 46)], .06, .16); rect(d, 2.7, 3.75, .1, .9, (176, 40, 36)); [rect(d, 2.75, 3.7, .16 + i * .15, .27 + i * .15, (204, 62, 54)) for i in range(5)]
for x, c in ((1.15, (54, 92, 150)), (1.95, (196, 200, 202))):
    [d.ellipse([X(x + a - .2), Y(.44), X(x + a + .2), Y(.04)], fill=(28, 28, 30)) for a in (0, .52)]; d.polygon([(X(x - .08), Y(.38)), (X(x + .16), Y(.42)), (X(x + .3), Y(.36)), (X(x + .62), Y(.42)), (X(x + .66), Y(.72)), (X(x + .24), Y(.7)), (X(x + .06), Y(1.0)), (X(x - .02), Y(1.0))], fill=c); rect(d, x + .24, x + .68, .7, .78, (30, 30, 32))
add(im, [(.1, 3.9, .06, 3.1, .7)])
im = wall((210, 202, 194)); room(im, .1, 3.9, .03, 3.1, (232, 224, 214), (170, 146, 122), (240, 236, 230)); d = ImageDraw.Draw(im); [(rect(d, x, x + .52, 1.1, 2.3, (196, 214, 222)), rect(d, x + .04, x + .48, 1.14, 2.26, (214, 228, 234)), rect(d, x - .02, x + .54, .98, 1.08, (112, 84, 62)), rect(d, x + .06, x + .46, .42, .56, (40, 38, 40)), rect(d, x + .06, x + .46, .56, 1.0, (52, 48, 52)), rect(d, x + .22, x + .3, .12, .42, (150, 152, 154))) for x in (1.0, 1.75, 2.5)]; frame(d, [.1, 1.36, 2.62, 3.9], .03, 3.1, (62, 58, 56)); add(glass(im, .12, 3.88, .1, 3.05, .18), [(.12, 3.88, .08, 3.08, .95)])
im = wall((176, 172, 164)); room(im, .06, 3.94, .02, 3.12, (176, 172, 162), (132, 126, 118), (150, 148, 142)); d = ImageDraw.Draw(im); shelf(d, .14, 1.1, .1, 2.5, 7, [(150, 152, 150), (200, 120, 50), (70, 110, 150), (190, 60, 46), (214, 190, 90)], .05, .14); shelf(d, 1.25, 2.6, .8, 2.45, 6, [(170, 172, 172), (110, 112, 114), (200, 150, 60), (60, 100, 90)], .04, .1); shelf(d, 2.8, 3.86, .1, 2.3, 6, GOODS, .08, .2); [rect(d, 1.35 + i * .2, 1.48 + i * .2, .1, .62, c) for i, c in enumerate([(66, 120, 170), (66, 120, 170), (206, 60, 50), (228, 200, 80), (120, 124, 126), (206, 206, 200)])]; add(im, [(.1, 3.9, .06, 3.1, .85)])

# ---- homes and workshops ----
im = tiles(wall((226, 220, 208)), 0, 4, 0, 1.0, (196, 178, 156), .24, .07); d = ImageDraw.Draw(im); door(d, .45, 1.45, 2.3, (186, 190, 192), 3, .82); rect(d, 1.95, 3.6, 1.0, 2.35, (60, 72, 80)); rect(d, 2.0, 2.72, 1.05, 2.3, (120, 128, 124)); frame(d, [1.95, 2.77, 3.6], 1.0, 2.35, (206, 208, 206), .05); im = glass(im, 2, 3.55, 1.05, 2.3, .22); d = ImageDraw.Draw(im); cage(d, 1.9, 3.65, .95, 2.4); mailbox(d, 1.58); add(im, [(2.0, 3.55, 1.08, 2.28, .5)])
im = wall((222, 216, 206)); im = shutter(im, .35, 3.65, .03, 2.75, (206, 210, 211), .09); d = ImageDraw.Draw(im); rect(d, .28, 3.72, 2.75, 3.05, (176, 180, 181)); rect(d, .28, 3.72, 2.73, 2.77, (120, 122, 122)); mailbox(d, .04); add(im)
im = tiles(wall((222, 214, 202)), 0, 4, 0, 3.6, (214, 204, 188), .1, .1, .86); d = ImageDraw.Draw(im); rect(d, .4, 3.6, .05, 2.5, (178, 190, 194)); [rect(d, .48 + i * .8, 1.12 + i * .8, .95, 2.4, (164, 186, 192)) for i in range(4)]; [rect(d, .48 + i * .8, 1.12 + i * .8, .18, .8, (190, 194, 194)) for i in range(4)]; frame(d, [.4, 1.2, 2.0, 2.8, 3.6], .05, 2.5, (196, 200, 201), .06); rect(d, .4, 3.6, .84, .92, (196, 200, 201)); add(glass(im, .45, 3.55, .95, 2.42, .18), [(.48, 3.55, .95, 2.4, .55)])
im = tiles(wall((206, 200, 190)), 0, 4, 0, 3.6, (176, 128, 104), .24, .07); d = ImageDraw.Draw(im); [door(d, x, x + .95, 2.35, (142, 38, 34), 2, .8) for x in (1.0, 2.0)]; rect(d, .9, 3.05, 2.42, 2.55, (196, 190, 180)); mailbox(d, .5); [rect(d, 3.2 + i * .24, 3.4 + i * .24, 0, .24, (150, 92, 66)) for i in range(3)]; [d.ellipse([X(3.14 + i * .24), Y(.75 - .1 * (i % 2)), X(3.46 + i * .24), Y(.2)], fill=(64 + 8 * i, 104, 56)) for i in range(3)]; add(im)
add(shutter(wall((206, 198, 184)), .25, 3.75, .03, 2.85, (190, 178, 150), .075, rust=.75))
im = tiles(wall((230, 226, 216)), 0, 4, 0, 3.6, (222, 214, 198), .05, .05, .88); d = ImageDraw.Draw(im); door(d, 2.55, 3.5, 2.3, (112, 78, 54), 3, .82); rect(d, .5, 2.0, 1.05, 2.3, (66, 80, 88)); rect(d, .56, 1.22, 1.1, 2.25, (196, 186, 168)); frame(d, [.5, 1.25, 2.0], 1.05, 2.3, (222, 224, 222), .05); im = glass(im, .55, 1.95, 1.1, 2.25, .2); d = ImageDraw.Draw(im); mailbox(d, 2.15); rect(d, .3, 2.1, .0, .3, (168, 122, 96)); [d.ellipse([X(.28 + i * .28), Y(.72 - .12 * (i % 2)), X(.66 + i * .28), Y(.2)], fill=(58 + 7 * (i % 3), 98 + 6 * (i % 2), 50)) for i in range(6)]; add(im, [(.56, 1.95, 1.1, 2.25, .5)])
add(shutter(wall((166, 172, 174)), .08, 3.92, .02, 3.3, (150, 170, 180), .11, rust=.3))
im = wall((160, 164, 164)); room(im, .06, 3.94, .02, 3.35, (112, 114, 112), (104, 102, 98), (92, 94, 94)); d = ImageDraw.Draw(im); rect(d, 1.1, 1.9, .85, 1.75, (70, 112, 90)); rect(d, 1.18, 1.6, 1.3, 1.65, (180, 190, 186)); [rect(d, 2.25 + (i % 3) * .34, 2.55 + (i % 3) * .34, .5 + (i // 3) * .32, .78 + (i // 3) * .32, (178 - 8 * i, 142 - 6 * i, 98)) for i in range(8)]; rect(d, .2, .75, .1, 1.4, (196, 160, 60)); [rect(d, 3.2 + i * .12, 3.27 + i * .12, .1, 2.4, (124, 126, 126)) for i in range(5)]; add(im, [(.1, 3.9, .06, 3.3, .6)])

S = 512; W, E = Image.new('RGB', (8 * S, 2 * S)), Image.new('RGB', (4 * S, S))
for i, (c, e) in enumerate(zip(CELL, GLOW)):
    a = np.asarray(c, np.float32) * (cloud(5, .96, 1.04) * (1 - .1 * np.clip(np.linspace(-6, 1, K), 0, 1)[:, None]))[..., None]
    W.paste(Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((S, S), Image.LANCZOS), ((i % 8) * S, (i // 8) * S)); E.paste(e.resize((S // 2, S // 2), Image.LANCZOS), ((i % 8) * S // 2, (i // 8) * S // 2))
W.save(f'{OUT}/zone_front.webp', quality=86, method=6); E.save(f'{OUT}/zone_front_e.webp', quality=78, method=6)

# ---- flat roof: weathered paint, faint 4 m joints, water stains; no large blotches, they repeat visibly on big roofs
N = 1024
def tile_noise(n):
    g = rng.random((n, n)); g = np.pad(g, 3, mode='wrap'); k = N // n
    a = np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize(((n + 6) * k, (n + 6) * k), Image.BICUBIC), np.float32) / 255
    return a[3 * k:3 * k + N, 3 * k:3 * k + N] - .5
soft, mid, fine = tile_noise(8), tile_noise(32), tile_noise(256); grain = rng.random((N, N)) - .5
a = .86 + .05 * soft + .06 * mid + .07 * fine + .05 * grain; h = .3 * fine + .25 * mid
ring = np.abs(tile_noise(16)) < .018; a -= .035 * ring * (soft > 0)                      # tide marks of dried puddles
for x in (0, 512): a[:, x:x + 4] *= .8; a[x:x + 4, :] *= .8; h[:, x:x + 4] -= .8; h[x:x + 4, :] -= .8
a *= 1 - .1 * np.exp(-((np.arange(N) % 512 - 2) / 14.) ** 2)[None] ; c = np.dstack([a, a * .995, a * .98])
Image.fromarray((c.clip(0, 1) * 255).astype(np.uint8)).save(f'{OUT}/roof_c.jpg', quality=88)
gx, gy = np.roll(h, -1, 1) - np.roll(h, 1, 1), np.roll(h, -1, 0) - np.roll(h, 1, 0); n = np.dstack([-gx * .7, gy * .7, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
Image.fromarray(((n * .5 + .5) * 255).astype(np.uint8)).save(f'{OUT}/roof_n.jpg', quality=90)
r = (.86 + .1 * mid - .12 * ring).clip(0, 1); Image.fromarray((np.dstack([r * 0, r, r * 0]) * 255).astype(np.uint8)).save(f'{OUT}/roof_r.jpg', quality=88)
