# Procedural PBR textures for the street-house generator (src/gen/streethouse*.js). Tileable, light neutral
# base colours: the generator tints them per building / per unit with vertex colours.
#   zone_tile   二丁掛 (227 x 60 mm, 10 mm grout, stack-ish running bond), 2.4 m tile
#   zone_mosaic 馬賽克 45 mm square tiles, per-tile tone jitter, 1.2 m tile
#   zone_paint  painted render / concrete with rain streaks, 4 m tile
#   zone_metal  corrugated sheet (鐵皮加蓋), 76 mm pitch, 2 m tile
#   zone_win    RGBA window atlas: 4 rows (styles) x 4 bays; alpha 0 = wall shows through
#   zone_cage   RGBA 鐵窗 bars (alpha-tested), 1 x 1 cage face
# Run: python3 scripts/zone_gentex.py
import numpy as np, cv2, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'tex'); rng = np.random.default_rng(11)
def noise(N, octs):
    a = np.zeros((N, N), np.float32)
    for f, w in octs:
        s = rng.random((f, f)).astype(np.float32); s = np.tile(s, (3, 3))
        a += w * cv2.resize(s, (N * 3, N * 3), interpolation=cv2.INTER_CUBIC)[N:2 * N, N:2 * N]
    a -= a.min(); return a / a.max()
def nrm(h, k):
    h = h.astype(np.float32); gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * k; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * k
    n = np.dstack([-gx, gy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return ((n * .5 + .5) * 255).astype(np.uint8)
def save(name, col, h, k, rough):
    cv2.imwrite(f'{OUT}/{name}_c.jpg', cv2.cvtColor((np.clip(col, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 86])
    cv2.imwrite(f'{OUT}/{name}_n.jpg', cv2.cvtColor(nrm(h, k), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
    r = (np.clip(rough, 0, 1) * 255).astype(np.uint8); cv2.imwrite(f'{OUT}/{name}_r.jpg', np.dstack([r, r, r]), [cv2.IMWRITE_JPEG_QUALITY, 88])
grime = lambda N, yy: cv2.GaussianBlur((rng.random((1, N)) > .93).astype(np.float32) * np.ones((N, 1), np.float32), (0, 0), 2.5) * (.4 + .6 * noise(N, ((3, 1),)))

# --- 二丁掛: 1024 px = 2.4 m → 427 px/m; tile 227 x 60 mm + 10 mm joint (237 x 70 module)
N = 1024; px = N / 2.4; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32)
mh, mw = .07 * px, .237 * px
row = (yy / mh).astype(int); off = (row % 2) * .5; cx = (xx / mw + off).astype(int)
jy = (yy % mh) < .01 * px; jx = ((xx / mw + off) % 1) * mw < .01 * px
gu = jx | jy; tid = ((row * 37 + cx * 23) % 101) / 101.
n1 = noise(N, ((16, 1), (64, .5), (256, .3))); st = noise(N, ((3, 1), (9, .5)))
tone = .93 + .1 * tid + .04 * (n1 - .5)
col = np.ones((N, N, 3), np.float32) * np.array([.93, .9, .85])[None, None] * tone[..., None]
col *= (1 - .07 * st[..., None] - .1 * grime(N, yy)[..., None])
col[gu] = np.array([.72, .7, .66]) * (1 - .1 * st[gu][..., None])
h = .5 + .05 * n1 - .7 * cv2.GaussianBlur(gu.astype(np.float32), (0, 0), .8)
save('zone_tile', col, h, 3, .55 + .25 * gu + .1 * st)

# --- 馬賽克: 1024 = 1.2 m → 853 px/m; 45 mm tile, 3 mm joint
px = N / 1.2; m = .048 * px
r_, c_ = (yy / m).astype(int), (xx / m).astype(int)
gu = ((yy % m) < .004 * px) | ((xx % m) < .004 * px)
tid = rng.random((r_.max() + 2, c_.max() + 2)).astype(np.float32)[r_, c_]
col = np.array([.94, .93, .9])[None, None] * (.9 + .14 * tid[..., None]) * (1 - .1 * noise(N, ((4, 1),))[..., None] - .12 * grime(N, yy)[..., None])
col[gu] = [.68, .67, .64]
h = .5 - .8 * cv2.GaussianBlur(gu.astype(np.float32), (0, 0), .7) + .06 * tid
save('zone_mosaic', col, h, 2.5, .35 + .45 * gu + .1 * tid)

# --- painted render: 1024 = 4 m
n1 = noise(N, ((8, 1), (32, .5), (128, .3), (512, .2))); st = noise(N, ((2, 1), (6, .6)))
col = np.array([.92, .91, .88])[None, None] * (.96 + .05 * n1[..., None] - .05 * st[..., None] - .1 * grime(N, yy)[..., None])
cr = cv2.GaussianBlur((rng.random((N, N)) > .9995).astype(np.float32), (0, 0), 1)
save('zone_paint', col, .3 * n1 - 2 * cr, 1.5, .85 + .1 * n1)

# --- corrugated sheet: 512 px = 2 m, ribs along v (image y) → pitch across x
N = 512; yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); pitch = N / 2 * .076
h = .5 + .5 * np.sin(xx / pitch * 2 * np.pi)
rust = noise(N, ((4, 1), (16, .5), (64, .3))); rs = np.clip((rust - .74) * 3, 0, 1) * .8
col = np.array([.88, .89, .9])[None, None] * (.9 + .1 * h[..., None])
col = col * (1 - rs[..., None]) + np.array([.55, .36, .25])[None, None] * rs[..., None]
col *= 1 - .15 * grime(N, yy)[..., None]
save('zone_metal', col, h, 5, .45 + .4 * rs)

# --- window atlas (RGBA PNG). 2048 x 1024: 4 bays wide x 4 style rows; one row = one storey (3.2 m), one bay = ~3.6 m
W, Hh = 2048, 1024; bw, rh = W // 4, Hh // 4
atlas = np.zeros((Hh, W, 4), np.float32); GL = []   # glass rects for the night (emissive) atlas
grng = np.random.default_rng(23)   # own sequence, so the wall textures above keep their looks
def glass(h, w, k, lit, panes=1, mir=.55):
    # what a window shows by day: a dim room low down, the pale sky mirrored higher up behind the roofline of the houses across the street, slightly different in every sliding pane
    g = np.zeros((h, w, 3), np.float32); y = np.linspace(0, 1, h)[:, None]; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    room = np.array([.13, .15, .16]) + .05 * (1 - y)[..., None] * np.array([.9, 1, 1.05])
    sky = np.array([.50, .60, .68]) - .12 * y[..., None]
    roof = np.zeros(w, np.float32); x = 0; lvl = .34 + .2 * grng.random()
    while x < w:
        d = int(w * (.08 + .16 * grng.random())) + 1; roof[x:x + d] = np.clip(lvl + (grng.random() - .5) * .3, .16, .72); x += d
    m = cv2.GaussianBlur((roof[None] * h > yy).astype(np.float32), (0, 0), h * .055)       # soft: old float glass, and it is mirrored out of focus
    g[:] = room; g += (sky - g) * (m * mir)[..., None]
    cur = [(.80, .76, .66), (.86, .86, .83), (.60, .66, .71), (.70, .56, .47), (.88, .84, .72), (.42, .44, .46)][k % 6]
    t = k % 5
    if t in (0, 2):                                                                          # curtains drawn to one side, folds of uneven width
        cw = int(w * (.22 + .4 * ((k * 7) % 5) / 5)); xs = slice(0, cw) if k % 2 else slice(w - cw, w); u = np.arange(cw)
        fold = (.80 + .13 * np.sin(u / 6. + 1.7 * np.sin(u / 23.)) + .07 * np.sin(u / 2.6))[None, :, None]
        g[:, xs] = g[:, xs] * .5 + np.array(cur) * .5 * fold
    elif t == 1:                                                                             # venetian blind let down part of the way
        bh = int(h * (.35 + .4 * ((k * 3) % 4) / 4)); sl = .72 + .28 * (np.arange(bh) % 7 > 1)[:, None, None]; g[:bh] = g[:bh] * .35 + np.array((.80, .80, .76)) * .55 * sl; g[bh:bh + 3] = .5
    elif t == 3:                                                                             # frosted lower panes / sheer curtain
        g = g * .55 + np.array(cur) * .33
    for i in range(panes):                                                                   # sliding panes sit in two planes: one a little lighter, with the shadow of the other at its edge
        a, b = w * i // panes, w * (i + 1) // panes
        g[:, a:b] *= 1.08 if i % 2 else .94
        if i % 2: g[:, a:a + 4] *= .7
    dg = np.clip(1 - np.abs((xx + yy * .55) / w - (.3 + .4 * grng.random())) / .07, 0, 1); g += dg[..., None] * .045   # one oblique glare streak
    g[:max(3, h // 22)] *= .6; g[:, :3] *= .75                                              # shadow of the head and the jamb
    if lit: g = g * .7 + np.array([1, .86, .6]) * .22
    return g
def frame(img, a, x0, y0, x1, y1, t, c, mull=()):
    img[y0:y1, x0:x1, :3] = c; a[y0:y1, x0:x1] = 1
    for m in mull: img[y0:y1, m - t // 2:m + t // 2, :3] = np.array(c) * .9
def put(r, b, x0, y0, x1, y1, panes, fc, t, k):
    oy, ox = r * rh, b * bw; img = atlas[oy:oy + rh, ox:ox + bw]
    al = img[..., 3]; rgb = img[..., :3]
    frame(rgb, al, x0, y0, x1, y1, t, fc)
    gx0, gy0, gx1, gy1 = x0 + t, y0 + t, x1 - t, y1 - t
    rgb[gy0:gy1, gx0:gx1] = glass(gy1 - gy0, gx1 - gx0, k, (k * 5) % 7 == 3, panes); GL.append((oy + gy0, ox + gx0, oy + gy1, ox + gx1, k))
    for i in range(1, panes):
        m = gx0 + (gx1 - gx0) * i // panes; rgb[gy0:gy1, m - t // 3:m + t // 3] = fc
    rgb[y1 - 2:y1 + int(.02 * rh), x0 - 4:x1 + 4] = np.array(fc) * .8; al[y1 - 2:y1 + int(.02 * rh), x0 - 4:x1 + 4] = 1  # sill lip
fl = rh / 3.2   # px per metre vertically (one storey = 3.2 m)
for b in range(4):
    k = b + 1
    # 0: apartment aluminium sliding window, 1.8 x 1.35 m, sill at 0.95 m
    put(0, b, int(bw * .25), int(rh - 2.3 * fl), int(bw * .75), int(rh - .95 * fl), 2, (.82, .83, .82), 7, k)
    # 1: shop-house upper floor, 2.6 x 1.6 m, 3 panes + transom
    put(1, b, int(bw * .14), int(rh - 2.55 * fl), int(bw * .86), int(rh - .9 * fl), 3, (.6, .62, .6) if b % 2 else (.85, .85, .83), 8, k + 4)
    # 2: tower ribbon window 3.3 x 1.5 m (continuous band, small piers)
    put(2, b, int(bw * .04), int(rh - 2.45 * fl), int(bw * .96), int(rh - .95 * fl), 3, (.7, .72, .74), 6, k + 8)
    # 3: office curtain wall: full storey glass, mullions every 1.2 m, spandrel at floor line
    oy, ox = 3 * rh, b * bw; img = atlas[oy:oy + rh, ox:ox + bw]
    img[..., 3] = 1; g = glass(rh, bw, b * 5 + 4, False, 3, .3) * .85 + np.array([.09, .13, .155]); img[..., :3] = g
    img[int(rh - .7 * fl):, :, :3] = np.array([.38, .42, .45]); img[int(rh - .72 * fl):int(rh - .68 * fl), :, :3] = .7
    for m in range(0, bw, bw // 3): img[:, m:m + 5, :3] = .72
    GL.append((oy, ox, oy + int(rh - .7 * fl), ox + bw, b + 20))
atlas[..., 3] = cv2.GaussianBlur(atlas[..., 3], (0, 0), .6) > .5
o = (np.clip(atlas, 0, 1) * 255).astype(np.uint8)
cv2.imwrite(f'{OUT}/zone_win.png', cv2.cvtColor(o, cv2.COLOR_RGBA2BGRA))
# night: about half the rooms lit (warm, curtain-filtered), the rest faint; frames and walls dark
em = np.zeros((Hh, W, 3), np.float32)
for (y0, x0, y1, x1, k) in GL:
    r = (k * 7919 % 13) / 13.
    if r < .5: c = np.array([1, .82, .55]) if r < .35 else np.array([.85, .9, 1.])
    else: c = np.array([.08, .08, .1])
    yy2 = np.linspace(0, 1, y1 - y0)[:, None, None]; em[y0:y1, x0:x1] = c * (.75 + .25 * yy2)
cv2.imwrite(f'{OUT}/zone_win_e.jpg', cv2.cvtColor((np.clip(em, 0, 1) * 255).astype(np.uint8), cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 85])

# --- 鐵窗 bars: 256 px square, vertical bars every 11 cm + 2 rails + border, alpha-tested
N = 256; c = np.zeros((N, N, 4), np.float32)
def bar(x0, x1, y0, y1): c[y0:y1, x0:x1] = [.9, .9, .88, 1]
for x in range(0, N, 22): bar(x, x + 5, 0, N)
for y in (0, N // 2 - 3, N - 7): bar(0, N, y, y + 7)
for x in (0, N - 7): bar(x, x + 7, 0, N)
cv2.imwrite(f'{OUT}/zone_cage.png', cv2.cvtColor((c * 255).astype(np.uint8), cv2.COLOR_RGBA2BGRA))
print('ok')
