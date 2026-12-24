#!/usr/bin/env python3
"""Procedural, photo-like PBR textures for the Taichung scene.

Writes public/tex/*.jpg: <name>_c (colour, AO baked in), <name>_n (OpenGL tangent normal),
<name>_r (G = roughness, B = metalness), <name>_e (night emissive).  Run: python3 scripts/gentex.py
"""
import os, numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy.ndimage import gaussian_filter, zoom

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'tex')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20261215)


def noise(h, w, cell, octaves=4, seamless=True):
    """fBm value noise in 0..1, tileable."""
    out = np.zeros((h, w)); amp = 1.; tot = 0.
    for o in range(octaves):
        c = max(1, cell / 2 ** o)
        gh, gw = max(2, int(round(h / c))), max(2, int(round(w / c)))
        g = rng.random((gh, gw))
        if seamless: g = np.pad(g, ((0, 3), (0, 3)), mode='wrap')
        z = zoom(g, (h / gh, w / gw), order=3, mode='grid-wrap' if seamless else 'reflect')[:h, :w]
        if z.shape != (h, w): z = np.pad(z, ((0, h - z.shape[0]), (0, w - z.shape[1])), mode='edge')
        out += z * amp; tot += amp; amp *= .5
    out /= tot
    return (out - out.min()) / (np.ptp(out) + 1e-9)


def hexc(s):
    s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)])


class Tex:
    def __init__(s, h, w, pxm):
        s.h, s.w, s.pxm = h, w, pxm  # pxm = metres per pixel
        s.A = np.zeros((h, w, 3)); s.H = np.zeros((h, w)); s.R = np.full((h, w), .85); s.M = np.zeros((h, w)); s.E = np.zeros((h, w, 3))

    def rect(s, x0, y0, x1, y1, A=None, H=None, R=None, M=None, E=None, mode='set'):
        x0, y0, x1, y1 = [int(round(v)) for v in (x0, y0, x1, y1)]
        x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(s.w, x1), min(s.h, y1)
        if x1 <= x0 or y1 <= y0: return
        sl = (slice(y0, y1), slice(x0, x1))
        if A is not None: s.A[sl] = A
        if H is not None: s.H[sl] = H if mode == 'set' else s.H[sl] + H
        if R is not None: s.R[sl] = R
        if M is not None: s.M[sl] = M
        if E is not None: s.E[sl] = E

    def finish(s, name, nstrength=1., ao=1., size=None, blurH=.8, emissive=False):
        H = gaussian_filter(s.H, blurH, mode='wrap')
        gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * s.pxm)
        gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * s.pxm)  # +row = down = -v
        n = np.dstack([-gx * nstrength, gy * nstrength, np.ones_like(H)])
        n /= np.linalg.norm(n, axis=2, keepdims=True)
        cav = gaussian_filter(H, 6, mode='wrap') - H  # >0 in recesses
        occ = np.clip(1 - np.clip(cav / (.04), 0, 1) * .55 * ao, .3, 1)
        A = np.clip(s.A * occ[..., None], 0, 1)
        maps = {'c': A, 'n': n * .5 + .5, 'r': np.dstack([np.zeros_like(H), np.clip(s.R, .02, 1), np.clip(s.M, 0, 1)])}
        if emissive: maps['e'] = np.clip(s.E, 0, 1)
        for k, v in maps.items():
            im = Image.fromarray((v * 255 + .5).astype(np.uint8))
            im.save(os.path.join(OUT, f'{name}_{k}.jpg'), quality=86 if k == 'c' else 82)
            if size:
                im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(os.path.join(OUT, f'{name}_{k}_s.jpg'), quality=84)
        print(name, s.w, s.h)


# ---------------------------------------------------------------- facades
# atlas: 4 styles stacked (style 0 at the bottom because textures are flipped),
# each row = one 3.2 m storey x 12 m (4 bays of 3 m).  2048 x 2048.
W, RH = 2048, 512
PXU, PXV = 12 / W, 3.2 / RH
fac = Tex(4 * RH, W, (PXU + PXV) / 2)


def tiles(t, y0, y1, tw, th, grout, cols, jit=.06, bond=.5, hg=-.004):
    """running-bond tiles in px; cols: list of base colours"""
    for r, y in enumerate(np.arange(y0, y1, th)):
        off = (r % 2) * bond * tw
        for x in np.arange(-tw + off, t.w, tw):
            c = cols[rng.integers(len(cols))] * (1 + rng.normal(0, jit))
            t.rect(x, y, x + tw - grout, y + th - grout, A=c, H=0, R=.55 + rng.random() * .15)
            t.rect(x + tw - grout, y, x + tw, y + th, A=hexc('#b9b4aa'), H=hg, R=.95)
            t.rect(x, y + th - grout, x + tw, y + th, A=hexc('#b9b4aa'), H=hg, R=.95)


def glass(t, x0, y0, x1, y1, kind, rcol=None):
    """window glass with interior hint; kind: curtain/blind/dark/lit"""
    h = y1 - y0; grad = np.linspace(.75, 1.15, int(round(h)))[:, None, None]
    base = hexc('#1d2a33') if rcol is None else rcol
    yy0, yy1, xx0, xx1 = int(y0), int(y0) + len(grad), int(x0), int(x1)
    t.rect(x0, y0, x1, y1, H=-.12, R=.07, M=.3)
    t.A[yy0:yy1, xx0:xx1] = base * grad
    if kind == 'curtain':
        cc = hexc(['#d9cbb0', '#b7c4cf', '#e3d3c9', '#c9b38a', '#aeb9a4', '#e8e2d6'][rng.integers(6)])
        cx0 = x0 + (x1 - x0) * rng.uniform(0, .35)
        cx1 = x1 - (x1 - x0) * rng.uniform(0, .35)
        folds = (np.sin(np.arange(int(cx1) - int(cx0)) / 4.5) * .07 + .93)[None, :, None]
        t.A[yy0 + 4:yy1, int(cx0):int(cx1)] = cc * .55 * folds
        t.R[yy0 + 4:yy1, int(cx0):int(cx1)] = .35; t.M[yy0 + 4:yy1, int(cx0):int(cx1)] = .15
    elif kind == 'blind':
        for y in range(yy0 + 2, yy1, 7):
            t.A[y:y + 4, xx0:xx1] = hexc('#cfcac0') * .55; t.R[y:y + 4, xx0:xx1] = .4; t.M[y:y + 4, xx0:xx1] = .2


def lit(t, x0, y0, x1, y1, on):
    if not on: return
    c = [hexc('#ffd59a'), hexc('#fff0d0'), hexc('#ffc37a'), hexc('#dbe8ff')][rng.integers(4)] * rng.uniform(.65, 1)
    t.E[int(y0):int(y1), int(x0):int(x1)] = c


def frame(t, x0, y0, x1, y1, col, fw=6, sliding=True):
    t.rect(x0 - fw, y0 - fw, x1 + fw, y0, A=col, H=-.02, R=.35, M=.8)
    t.rect(x0 - fw, y1, x1 + fw, y1 + fw, A=col * .9, H=-.02, R=.35, M=.8)
    t.rect(x0 - fw, y0, x0, y1, A=col, H=-.02, R=.35, M=.8)
    t.rect(x1, y0, x1 + fw, y1, A=col, H=-.02, R=.35, M=.8)
    if sliding:
        m = (x0 + x1) / 2
        t.rect(m - fw, y0, m + fw * .6, y1, A=col, H=-.06, R=.35, M=.8)
        t.E[int(y0):int(y1), int(m - fw):int(m + fw)] *= .2


def cage(t, x0, y0, x1, y1, col, rust=False, roof=True):
    """鐵窗: protruding steel cage drawn with bars + baked shadow"""
    bar = 3; d = .28
    sh = hexc('#000000')
    # shadow of bars on glass/wall (offset down-right)
    for x in np.arange(x0, x1, 21):
        t.A[int(y0) + 6:int(y1), int(x) + 5:int(x) + 5 + bar] *= .55
    for x in np.arange(x0, x1, 21):
        t.rect(x, y0, x + bar, y1, A=col * rng.uniform(.9, 1.05), H=d, R=.6, M=.35)
        t.E[int(y0):int(y1), int(x):int(x) + bar] = 0
    for y in (y0, (y0 + y1) / 2, y1 - bar):
        t.rect(x0 - 4, y, x1 + 4, y + bar + 1, A=col, H=d, R=.6, M=.35)
        t.E[int(y):int(y) + bar + 1, int(x0):int(x1)] = 0
    t.rect(x0 - 6, y0, x0, y1, A=col * .85, H=d * .5, R=.6, M=.35)
    t.rect(x1, y0, x1 + 6, y1, A=col * .85, H=d * .5, R=.6, M=.35)
    if roof:  # sloped sheet-metal cap
        t.rect(x0 - 12, y0 - 22, x1 + 12, y0 - 2, A=col * .95, H=d + .05, R=.5, M=.5)
        t.A[int(y0) - 2:int(y0) + 18, int(x0) - 10:int(x1) + 10] *= .6
    if rust:
        for x in np.arange(x0, x1, 21):
            L = int(rng.uniform(20, 90))
            streak = np.linspace(.75, 1, L)[:, None, None]
            t.A[int(y1):int(y1) + L, int(x):int(x) + 3] *= streak * np.array([1, .9, .8])


def streaks(t, x, y, n=1, strength=.35, length=None, width=10):
    """dirty rain streaks below sills"""
    for _ in range(n):
        L = int(length or rng.uniform(60, 220)); w = int(rng.uniform(width * .5, width * 1.4)); xx = int(x + rng.uniform(-8, 8))
        prof = np.linspace(1, 0, L) ** 1.5 * strength
        wob = np.exp(-((np.arange(w) - w / 2) / (w / 3)) ** 2)
        mask = prof[:, None] * wob[None, :] * (.6 + .4 * rng.random((L, w)))
        y0 = int(y); y1 = min(t.h, y0 + L); mask = mask[:y1 - y0]
        x1 = min(t.w, xx + w); mask = mask[:, :x1 - xx]
        t.A[y0:y1, xx:x1] *= (1 - mask[..., None] * np.array([1, 1, .95]))


def ac_window(t, x0, y0, w=110, h=78):
    """窗型冷氣 in a wall opening"""
    t.rect(x0 - 4, y0 - 4, x0 + w + 4, y0 + h + 4, A=hexc('#6b6b68'), H=-.01, R=.8)
    t.rect(x0, y0, x0 + w, y0 + h, A=hexc('#e6e0d2'), H=.18, R=.55, M=.1)
    for y in range(int(y0) + 8, int(y0 + h) - 8, 6):
        t.rect(x0 + 8, y, x0 + w - 8, y + 3, A=hexc('#9f9a8e'), H=.15)
    streaks(t, x0 + w * .3, y0 + h + 4, 2, .5, rng.uniform(80, 200), 12)


def floor_band(t, y0, col, h=26, prot=.05):
    t.rect(0, y0 - h, t.w, y0, A=col, H=prot, R=.8)
    t.A[0:12] *= np.linspace(.7, 1, 12)[:, None, None]  # shadow under the slab edge (wraps to the storey below)


def style(t, s, y_top):
    """draw one storey (rows y_top..y_top+RH) for style s"""
    yb = y_top + RH  # floor level of the storey below the image row
    v = lambda m: yb - m / PXV  # height above floor (m) -> row
    u = lambda m: m / PXU
    sub = Tex(RH, W, t.pxm)
    if s == 0:  # 二丁掛 tiles (brown), aluminium windows, white cages, window ACs
        cols = [hexc(c) for c in ('#a9876a', '#b6967a', '#9c7b60', '#b08c6c', '#a48166')]
        tiles(sub, 0, RH, u(.235), .062 / PXV, 2, cols, .07)
        dirt = noise(RH, W, 180) * .25 + noise(RH, W, 30) * .08
        sub.A *= (1 - dirt[..., None] * .5)
        floor_band(sub, RH, hexc('#c9bfb2'), 30, .06)
        for b in range(4):
            cx = u(1.5 + 3 * b); x0, x1 = cx - u(.95), cx + u(.95); y0, y1 = v(2.35) - (RH - RH), v(.95) - (RH - RH)
            y0, y1 = RH - (2.35 / PXV), RH - (.95 / PXV)
            sub.rect(x0 - 10, y1, x1 + 10, y1 + 12, A=hexc('#d8d2c6'), H=.05, R=.7)  # sill
            glass(sub, x0, y0, x1, y1, ['curtain', 'blind', 'curtain', 'dark'][b])
            lit(sub, x0, y0, x1, y1, b != 3)
            frame(sub, x0, y0, x1, y1, hexc('#c8cccf'))
            if b != 2: cage(sub, x0 - 14, y0 - 8, x1 + 14, y1 + 6, hexc('#e9e9e4'), rust=rng.random() < .5)
            else: ac_window(sub, x1 + 30, y1 - 70)
            streaks(sub, x0, y1 + 12, 1, .3); streaks(sub, x1 - 10, y1 + 12, 1, .3)
    elif s == 1:  # mosaic tiles (mixed pale), bronze windows, concrete canopies, rusty cages
        cols = [hexc(c) for c in ('#e9e6df', '#dcd9d2', '#e8ddd8', '#d5dde0', '#e3e1d4', '#cfd3d2')]
        tw = .025 / PXU
        for y in np.arange(0, RH, .025 / PXV):
            for x in np.arange(0, W, tw):
                sub.rect(x, y, x + tw - 1.2, y + .025 / PXV - 1.2, A=cols[rng.integers(len(cols))] * rng.uniform(.95, 1.03), R=.45)
        grout = (sub.A.sum(2) == 0)
        sub.A[grout] = hexc('#a9a69e'); sub.H[grout] = -.002; sub.R[grout] = .95
        grime = noise(RH, W, 300) * .3 + noise(RH, W, 40) * .1
        sub.A *= (1 - grime[..., None] * .45)
        floor_band(sub, RH, hexc('#9a9a94'), 22, .04)
        for b in range(4):
            cx = u(1.5 + 3 * b); x0, x1 = cx - u(1.05), cx + u(1.05)
            y0, y1 = RH - 2.3 / PXV, RH - .9 / PXV
            sub.rect(x0 - 30, y0 - 46, x1 + 30, y0 - 20, A=hexc('#b9b6ad'), H=.32, R=.85)  # 雨遮
            sub.A[int(y0) - 20:int(y0) + 30, int(x0) - 26:int(x1) + 26] *= np.linspace(.55, 1, 50)[:, None, None]
            glass(sub, x0, y0, x1, y1, ['blind', 'curtain', 'dark', 'curtain'][b], hexc('#22302c'))
            lit(sub, x0, y0, x1, y1, b in (0, 1, 3))
            frame(sub, x0, y0, x1, y1, hexc('#6e5a44'))
            if b in (1, 2): cage(sub, x0 - 12, y0 - 6, x1 + 12, y1 + 4, hexc('#4c4a47'), rust=True, roof=False)
            for k in range(3): streaks(sub, x0 + (x1 - x0) * k / 2, y1 + 4, 1, .45, rng.uniform(120, 300), 14)
            streaks(sub, x0 - 25, y0 - 20, 1, .3, 260, 10); streaks(sub, x1 + 20, y0 - 20, 1, .3, 260, 10)
    elif s == 2:  # painted concrete (cream), green-painted cages, louvres, bathroom window
        base = hexc('#e7dcc0')
        n1, n2, n3 = noise(RH, W, 220), noise(RH, W, 40), noise(RH, W, 6, 2)
        sub.A[:] = base * (.9 + n1[..., None] * .1 - n3[..., None] * .05)
        mildew = np.clip(noise(RH, W, 120) - .55, 0, 1) * 2.2
        sub.A *= (1 - mildew[..., None] * np.array([.35, .3, .35]))
        sub.H = n2 * .004; sub.R[:] = .9
        floor_band(sub, RH, hexc('#d2c7ad'), 20, .03)
        for b in range(4):
            cx = u(1.5 + 3 * b)
            if b == 3:  # small frosted bathroom window + exhaust
                x0, x1, y0, y1 = cx - u(.35), cx + u(.35), RH - 2.3 / PXV, RH - 1.6 / PXV
                sub.rect(x0, y0, x1, y1, A=hexc('#c7cfd1'), H=-.08, R=.5, M=.1); frame(sub, x0, y0, x1, y1, hexc('#bfc3c4'), 5, False)
                lit(sub, x0, y0, x1, y1, True)
                sub.rect(cx - 30, y0 - 70, cx + 30, y0 - 20, A=hexc('#8c8f8e'), H=.06, R=.6, M=.4)
                streaks(sub, cx, y1 + 4, 2, .45)
                continue
            x0, x1 = cx - u(.85), cx + u(.85); y0, y1 = RH - 2.3 / PXV, RH - .9 / PXV
            glass(sub, x0, y0, x1, y1, ['curtain', 'curtain', 'blind'][b])
            lit(sub, x0, y0, x1, y1, b != 1)
            frame(sub, x0, y0, x1, y1, hexc('#d0d3d4'))
            cage(sub, x0 - 14, y0 - 10, x1 + 14, y1 + 6, hexc(['#6f9a87', '#8aa7b5', '#6f9a87'][b]), rust=True)
            streaks(sub, x0 + 10, y1 + 8, 2, .4); streaks(sub, x1 - 10, y1 + 8, 1, .4)
        crack = np.zeros((RH, W))
        for _ in range(4):
            x, y = rng.uniform(0, W), rng.uniform(0, RH)
            for k in range(160):
                x += rng.normal(0, 1.2); y += 1
                if 0 <= int(y) < RH and 0 <= int(x) < W: crack[int(y), int(x)] = 1
        sub.A *= (1 - gaussian_filter(crack, .6)[..., None] * .6)
    else:  # modern condo: stone panels, big dark windows, glass balustrade band
        cols = [hexc(c) for c in ('#cbbfae', '#c4b8a6', '#d1c6b6')]
        pw, ph = 1.2 / PXU, .8 / PXV
        speck = noise(RH, W, 3, 2)
        for r, y in enumerate(np.arange(0, RH, ph)):
            for x in np.arange(0, W, pw):
                sub.rect(x, y, x + pw - 3, y + ph - 3, A=cols[rng.integers(3)], R=.5)
                sub.rect(x + pw - 3, y, x + pw, y + ph, A=hexc('#6b665e'), H=-.006, R=.9)
                sub.rect(x, y + ph - 3, x + pw, y + ph, A=hexc('#6b665e'), H=-.006, R=.9)
        sub.A *= (.92 + speck[..., None] * .12)
        for b in range(4):
            cx = u(1.5 + 3 * b); x0, x1 = cx - u(1.3), cx + u(1.3); y0, y1 = RH - 2.75 / PXV, RH - .15 / PXV
            glass(sub, x0, y0, x1, y1, ['curtain', 'blind', 'curtain', 'dark'][b], hexc('#141c22'))
            lit(sub, x0, y0, x1, y1, b != 3)
            frame(sub, x0, y0, x1, y1, hexc('#3d4042'), 7)
            for k in (1, 2): sub.rect(x0 + (x1 - x0) * k / 3 - 4, y0, x0 + (x1 - x0) * k / 3 + 4, y1, A=hexc('#3d4042'), H=-.05, R=.35, M=.8)
            yb0 = RH - 1.1 / PXV  # balustrade: frosted glass + steel rail
            sub.A[int(yb0):int(y1), int(x0):int(x1)] = sub.A[int(yb0):int(y1), int(x0):int(x1)] * .55 + hexc('#a9b7bc') * .45
            sub.R[int(yb0):int(y1), int(x0):int(x1)] = .2; sub.H[int(yb0):int(y1), int(x0):int(x1)] = .05
            sub.E[int(yb0):int(y1), int(x0):int(x1)] *= .45
            sub.rect(x0 - 4, yb0 - 8, x1 + 4, yb0, A=hexc('#9ea3a6'), H=.09, R=.3, M=.9)
        sub.rect(0, RH - 18, W, RH, A=hexc('#8f877b'), H=.04, R=.7)
    # paste the storey into the atlas
    for k in ('A', 'H', 'R', 'M', 'E'):
        getattr(t, k)[y_top:y_top + RH] = getattr(sub, k)


for s in range(4):
    style(fac, s, (3 - s) * RH)  # style 0 at the bottom of the image (v = 0..0.25)
fac.finish('fac', 1.0, size=True, emissive=True)

# ---------------------------------------------------------------- storefronts (騎樓 ground floor)
# 4 shops x 4 m, 3.2 m tall.  2048 x 512
SW = 2048; sh = Tex(512, SW, 4 / 512)
py = lambda m: 512 - m / (3.2 / 512); px = lambda m: m * 128
FONT = None
for f in ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'):
    if os.path.exists(f): FONT = f; break
for i in range(4):
    x0 = i * 512
    sh.rect(x0, 0, x0 + 512, 512, A=hexc('#6f6a63'), R=.85)
    sh.rect(x0, py(.15), x0 + 512, 512, A=hexc('#8a857c'), H=.02, R=.8)  # threshold
    sh.rect(x0, 0, x0 + 512, py(2.75), A=hexc('#3b3a38'), H=.04, R=.7)  # beam above the opening
    ox0, ox1, oy0, oy1 = x0 + 14, x0 + 498, py(2.75), py(.15)
    if i == 0:  # rolling shutter down
        for y in np.arange(oy0, oy1, 9):
            sh.rect(ox0, y, ox1, y + 7, A=hexc('#a7aaab') * rng.uniform(.93, 1.03), H=.01, R=.45, M=.75)
            sh.rect(ox0, y + 7, ox1, y + 9, A=hexc('#6c6f70'), H=-.005, R=.6, M=.6)
        d = noise(512, 512, 60)[:int(oy1 - oy0), :int(ox1 - ox0)]
        sh.A[int(oy0):int(oy1), int(ox0):int(ox1)] *= (1 - np.clip(d - .55, 0, 1)[..., None] * .35)
        sh.rect(ox0, oy1 - 10, ox1, oy1, A=hexc('#55585a'), H=.02, M=.7)
    else:
        bright = hexc(['#f4efe4', '#f6e6c8', '#e9e2d4'][i - 1])
        sh.rect(ox0, oy0, ox1, oy1, A=bright * .85, H=-.25, R=.7, E=bright * .9)
        sh.rect(ox0, oy0, ox1, oy0 + 14, A=hexc('#fffdf5'), E=hexc('#ffffff'))  # ceiling lights strip
        img = Image.new('RGB', (int(ox1 - ox0), int(oy1 - oy0)), tuple(int(c * 255) for c in bright * .85)); d = ImageDraw.Draw(img)
        W2, H2 = img.size
        if i == 1:  # 超商-like shelves
            for r in range(5):
                yy = 40 + r * 42
                d.rectangle([20, yy, W2 - 20, yy + 6], fill=(180, 180, 182))
                for x in range(22, W2 - 22, 9):
                    c = tuple(int(v) for v in rng.integers(40, 235, 3)); hh = int(rng.uniform(16, 34))
                    d.rectangle([x, yy - hh, x + 7, yy], fill=c)
            d.rectangle([W2 - 150, 30, W2 - 20, H2 - 10], fill=(210, 225, 232)); d.rectangle([W2 - 146, 34, W2 - 24, H2 - 14], outline=(140, 150, 156), width=3)
            for r in range(6): d.line([W2 - 146, 40 + r * 38, W2 - 24, 40 + r * 38], fill=(150, 160, 166), width=2)
        elif i == 2:  # 小吃店: counter, steam pot, tables, menu boards
            d.rectangle([0, 0, W2, 70], fill=(150, 40, 35))
            if FONT:
                fnt = ImageFont.truetype(FONT, 22)
                for k, t in enumerate(['魯肉飯 35', '貢丸湯 30', '燙青菜 40', '排骨飯 90']):
                    d.text((10 + k * 120, 20), t, font=fnt, fill=(255, 236, 200))
            d.rectangle([10, 150, 190, H2], fill=(186, 188, 190)); d.ellipse([40, 110, 120, 160], fill=(205, 205, 208)); d.ellipse([130, 120, 180, 160], fill=(198, 198, 200))
            for k in range(3):
                tx = 230 + k * 85; d.rectangle([tx, 190, tx + 60, 200], fill=(205, 90, 60)); d.rectangle([tx + 27, 200, tx + 33, H2], fill=(120, 120, 120))
                d.ellipse([tx - 12, 215, tx + 8, 228], fill=(40, 110, 200)); d.ellipse([tx + 52, 215, tx + 72, 228], fill=(40, 110, 200))
        else:  # 機車行 / hardware: dark interior, tyres, tools board
            d.rectangle([0, 0, W2, H2], fill=(78, 74, 68))
            for k in range(6): d.ellipse([20 + k * 34, 20, 50 + k * 34, 90], outline=(25, 25, 25), width=9)
            d.rectangle([260, 30, W2 - 20, 140], fill=(120, 110, 96))
            for k in range(30):
                x = 270 + (k % 10) * 20; y = 40 + (k // 10) * 32; d.rectangle([x, y, x + 6, y + 22], fill=tuple(int(v) for v in rng.integers(60, 200, 3)))
            d.rectangle([60, 190, 250, 260], fill=(200, 40, 40)); d.ellipse([60, 240, 110, 290], fill=(20, 20, 20)); d.ellipse([200, 240, 250, 290], fill=(20, 20, 20))
        arr = np.asarray(img) / 255.
        sl = (slice(int(oy0), int(oy0) + arr.shape[0]), slice(int(ox0), int(ox0) + arr.shape[1]))
        sh.A[sl] = arr * .9; sh.E[sl] = arr * (1.1 if i != 3 else .6)
        if i in (1, 3):  # glass storefront with door
            sh.A[sl] = sh.A[sl] * .8 + hexc('#9fb3bd') * .12; sh.R[sl] = .1; sh.M[sl] = .3
            for xx in (ox0 + 160, ox0 + 330):
                sh.rect(xx - 4, oy0, xx + 4, oy1, A=hexc('#8e9193'), H=-.15, M=.8, R=.3, E=0)
        if i == 3:  # half-open shutter on top part
            for y in np.arange(oy0, oy0 + 120, 9):
                sh.rect(ox0, y, ox1, y + 7, A=hexc('#9ea1a2'), H=-.2, R=.45, M=.75, E=0)
    sh.rect(x0, 0, x0 + 14, 512, A=hexc('#c9c1b4'), H=.05, R=.8)   # pilaster tiles
    sh.rect(x0 + 498, 0, x0 + 512, 512, A=hexc('#c9c1b4'), H=.05, R=.8)
sh.finish('shop', 1., emissive=True)

# ---------------------------------------------------------------- asphalt (8 m tile, 1024 px)
N = 1024; a = Tex(N, N, 8 / N)
big, mid, fine = noise(N, N, 300), noise(N, N, 40), rng.random((N, N))
a.A[:] = hexc('#4a4b4d')[None, None] * (.82 + big[..., None] * .22 + mid[..., None] * .08)
agg = (fine > .965)
a.A[agg] = a.A[agg] * 1.0 + hexc('#8e8b86') * .35
a.H = gaussian_filter(fine, .7) * .006 + mid * .004; a.R[:] = .88 - mid * .1
for _ in range(5):  # patch repairs
    x, y, w, h = rng.integers(0, N - 200), rng.integers(0, N - 120), rng.integers(80, 260), rng.integers(50, 140)
    m = np.zeros((N, N)); m[y:y + h, x:x + w] = 1; m = gaussian_filter(m, 3, mode='wrap')
    a.A *= (1 - m[..., None] * rng.uniform(.06, .14)); a.H += m * .002
crack = np.zeros((N, N))
for _ in range(6):
    x, y, ang = rng.uniform(0, N), rng.uniform(0, N), rng.uniform(0, 6.28)
    for k in range(int(rng.uniform(80, 260))):
        ang += rng.normal(0, .08); x = (x + np.cos(ang)) % N; y = (y + np.sin(ang)) % N; crack[int(y), int(x)] = 1
cr = gaussian_filter(crack, .7, mode='wrap'); a.A *= (1 - np.clip(cr * 1.2, 0, .45)[..., None]); a.H -= cr * .01
oil = np.clip(noise(N, N, 160) - .62, 0, 1) * 2.5; a.A *= (1 - oil[..., None] * .35); a.R -= oil * .4
a.finish('asph', 1.2, ao=.6)

# ---------------------------------------------------------------- red brick sidewalk (2 m tile, 1024 px)
b = Tex(N, N, 2 / N); bw, bh = 102.4, 51.2
cols = [hexc(c) for c in ('#9c4a3a', '#a85642', '#8f4132', '#b0624b', '#93503f', '#a14d3b')]
for r in range(20):
    for c in range(-1, 11):
        x = c * bw + (r % 2) * bw / 2; y = r * bh
        col = cols[rng.integers(len(cols))] * rng.uniform(.9, 1.06)
        b.rect(x + 2, y + 2, x + bw - 2, y + bh - 2, A=col, H=.0, R=.8)
        b.rect(x + 1, y + 1, x + bw - 1, y + 3, A=col * .85, H=-.002)
b.A[b.A.sum(2) == 0] = hexc('#8d8478'); b.H[b.A.sum(2) == 0] = -.006
b.H += noise(N, N, 12, 2) * .002
stain = noise(N, N, 200); b.A *= (.85 + stain[..., None] * .2)
gum = rng.random((N, N)) > .99997; b.A[gaussian_filter(gum.astype(float), 2) > .02] *= .55
b.finish('side', 1.2)

# ---------------------------------------------------------------- rooftop (8 m tile): green PU paint + concrete patches + drain
rf = Tex(N, N, 8 / N)
paint = np.clip(noise(N, N, 260) * 1.4 - .15, 0, 1)
conc = hexc('#9a968e') * (.85 + noise(N, N, 30)[..., None] * .2)
green = hexc('#5f7f6a') * (.9 + noise(N, N, 50)[..., None] * .12)
rf.A[:] = conc * (1 - paint[..., None]) + green * paint[..., None]
rf.R[:] = .9 - paint * .35; rf.H = noise(N, N, 8, 2) * .004
for x in range(0, N, 256): rf.rect(x, 0, x + 3, N, A=hexc('#6d6a64'), H=-.004)
for y in range(0, N, 256): rf.rect(0, y, N, y + 3, A=hexc('#6d6a64'), H=-.004)
puddle = np.clip(noise(N, N, 180) - .7, 0, 1) * 3; rf.A *= (1 - puddle[..., None] * .3); rf.R -= puddle * .5
# not written any more: roof_* comes from scripts/zone_gentex_front.py (neutral, tinted per building); the draws above stay so the textures below do not change

# ---------------------------------------------------------------- office curtain wall (4 m x 3.6 m, 1024 px)
of = Tex(N, N, 4 / N)
grad = np.linspace(1.15, .8, N)[:, None, None]
of.A[:] = hexc('#3a5568') * grad; of.R[:] = .05; of.M[:] = .8
spandrel = int(N * .78)
of.rect(0, spandrel, N, N, A=hexc('#5e6a72'), R=.35, M=.7, H=.02)
for x in (0, N // 2): of.rect(x, 0, x + 14, N, A=hexc('#a7adb1'), H=.06, R=.3, M=.9)
of.rect(0, spandrel - 8, N, spandrel + 6, A=hexc('#a7adb1'), H=.06, R=.3, M=.9)
for k, x in enumerate((14, N // 2 + 14)):
    if rng.random() < .7: of.E[0:spandrel - 8, x:x + N // 2 - 14] = hexc('#dfe9ff') * rng.uniform(.5, .9)
    if rng.random() < .5:
        for y in range(10, spandrel - 10, 10): of.A[y:y + 5, x:x + N // 2 - 14] = hexc('#c9ccc8') * .5; of.R[y:y + 5, x:x + N // 2 - 14] = .4
of.finish('office', 1., emissive=True)
print('done ->', os.path.abspath(OUT))
