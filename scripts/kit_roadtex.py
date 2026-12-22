#!/usr/bin/env python3
"""工作線 A（kit）路面貼圖：柏油、人行道地磚、騎樓地坪、人孔蓋、排水溝蓋。

輸出 public/tex/kit_<name>_{c,n,r}.jpg
  c = 顏色（已烘 AO）、n = OpenGL 切線空間法線、r = G 粗糙度 / B 金屬度（與 scripts/gentex.py 同規格）
參考照片：refs/kit_road_taiwanblvd.jpg、refs/kit_road_ziyou.jpg、refs/kit_road_veranda.jpg
執行：python3 scripts/kit_roadtex.py
"""
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom

OUT = os.path.join(os.path.dirname(__file__), '..', 'public', 'tex')
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(20261217)


def noise(h, w, cell, octaves=4):
    """可無縫拼接的 fBm 值雜訊，0..1"""
    out = np.zeros((h, w)); amp = 1.; tot = 0.
    for o in range(octaves):
        c = max(1, cell / 2 ** o)
        gh, gw = max(2, int(round(h / c))), max(2, int(round(w / c)))
        g = np.pad(rng.random((gh, gw)), ((0, 3), (0, 3)), mode='wrap')
        z = zoom(g, (h / gh, w / gw), order=3, mode='grid-wrap')[:h, :w]
        if z.shape != (h, w): z = np.pad(z, ((0, h - z.shape[0]), (0, w - z.shape[1])), mode='edge')
        out += z * amp; tot += amp; amp *= .5
    out /= tot
    return (out - out.min()) / (np.ptp(out) + 1e-9)


def hexc(s):
    s = s.lstrip('#'); return np.array([int(s[i:i + 2], 16) / 255 for i in (0, 2, 4)])


def wrap_mask(N, x0, y0, x1, y1):
    """可跨越邊界（無縫）的矩形遮罩"""
    m = np.zeros((N, N))
    xs = np.arange(int(x0), int(x1)) % N; ys = np.arange(int(y0), int(y1)) % N
    m[np.ix_(ys, xs)] = 1
    return m


class Tex:
    def __init__(s, n, pxm):
        s.n, s.pxm = n, pxm
        s.A = np.zeros((n, n, 3)); s.H = np.zeros((n, n)); s.R = np.full((n, n), .85); s.M = np.zeros((n, n))

    def finish(s, name, nstrength=1., ao=1., blurH=.8, half=False):
        H = gaussian_filter(s.H, blurH, mode='wrap')
        gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / (2 * s.pxm)
        gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / (2 * s.pxm)
        nm = np.dstack([-gx * nstrength, gy * nstrength, np.ones_like(H)])
        nm /= np.linalg.norm(nm, axis=2, keepdims=True)
        cav = gaussian_filter(H, 5, mode='wrap') - H
        occ = np.clip(1 - np.clip(cav / .03, 0, 1) * .5 * ao, .35, 1)
        A = np.clip(s.A * occ[..., None], 0, 1)
        maps = {'c': A, 'n': nm * .5 + .5, 'r': np.dstack([np.zeros_like(H), np.clip(s.R, .03, 1), np.clip(s.M, 0, 1)])}
        for k, v in maps.items():
            im = Image.fromarray((v * 255 + .5).astype(np.uint8))
            if half: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
            im.save(os.path.join(OUT, f'kit_{name}_{k}.jpg'), quality=86 if k == 'c' else 84)
        print('kit_' + name, s.n)


N = 1024

# ------------------------------------------------ 柏油：16 m 一張（貼圖 repeat 0.5 套在 8 m 的路面 UV 上）
# 參考 kit_road_taiwanblvd：中灰偏暖、骨材亮點、網狀與縱向裂縫、切割修補塊、管線回填長條、油漬
a = Tex(N, 16 / N)
big, mid, fine = noise(N, N, 420), noise(N, N, 55), rng.random((N, N))
base = hexc('#5d5c59')
a.A[:] = base * (.86 + big[..., None] * .18 + mid[..., None] * .07 + (fine[..., None] - .5) * .08)
agg = fine > .955
a.A[agg] = a.A[agg] * .55 + hexc('#a39f97') * .45
dark = fine < .03
a.A[dark] *= .7
a.H = gaussian_filter(fine, .6, mode='wrap') * .004 + mid * .003
a.R[:] = .9 - mid * .06
# 修補塊：較新、較黑、較平滑，邊緣是鋸切直線，周圍有封縫黑線
for k in range(6):
    if k < 3:   # 管線回填長條（窄而長）
        w, h = (rng.integers(30, 45), rng.integers(260, 520)) if rng.random() < .5 else (rng.integers(260, 520), rng.integers(30, 45))
    else:
        w, h = rng.integers(70, 220), rng.integers(50, 170)
    x, y = rng.integers(0, N), rng.integers(0, N)
    m = wrap_mask(N, x, y, x + w, y + h)
    edge = np.clip(gaussian_filter(m, 1.2, mode='wrap') * (1 - m) * 4 + gaussian_filter(1 - m, 1.2, mode='wrap') * m * 4, 0, 1)
    tone = rng.uniform(.9, .97)
    newA = hexc('#4b4b4a') * (.9 + noise(N, N, 30, 2)[..., None] * .12) * tone / .78
    a.A = a.A * (1 - m[..., None]) + newA * m[..., None]
    a.A *= (1 - edge[..., None] * .22)
    a.R = a.R * (1 - m) + .8 * m
    a.H += m * .0015 - edge * .002
# 裂縫：細網狀 + 少數長縱縫（有些被灌了瀝青封縫，較寬較黑）
crack = np.zeros((N, N)); seal = np.zeros((N, N))
for k in range(16):
    x, y = rng.uniform(0, N), rng.uniform(0, N)
    ang = rng.choice([0, np.pi / 2, np.pi, -np.pi / 2]) + rng.normal(0, .25) if k < 8 else rng.uniform(0, 6.28)
    tgt = seal if k < 5 else crack
    for _ in range(int(rng.uniform(60, 420 if k < 8 else 160))):
        ang += rng.normal(0, .12); x = (x + np.cos(ang)) % N; y = (y + np.sin(ang)) % N; tgt[int(y), int(x)] = 1
        if k >= 8 and rng.random() < .02: ang += rng.choice([-1, 1]) * 1.2
cr = gaussian_filter(crack, .45, mode='wrap'); sl = gaussian_filter(seal, 1.3, mode='wrap')
a.A *= (1 - np.clip(cr * 1.1, 0, .35)[..., None]); a.H -= cr * .006
a.A *= (1 - np.clip(sl * 1.6, 0, .4)[..., None]); a.R -= np.clip(sl * 2, 0, .35); a.H += sl * .002
oil = np.clip(noise(N, N, 140) - .66, 0, 1) * 2.8
a.A *= (1 - oil[..., None] * .32); a.R -= oil * .35
dust = np.clip(noise(N, N, 260) - .55, 0, 1) * 1.5
a.A = a.A * (1 - dust[..., None] * .25) + hexc('#8a8478') * dust[..., None] * .25
a.finish('asph', 1.1, ao=.5)

# ------------------------------------------------ 人行道：灰紅交錯連鎖磚（20×10 cm 人字/丁字混排），4 m 一張
# 參考 kit_road_taiwanblvd（紅磚丁字砌）、kit_road_ziyou（灰色方磚）：台中常見灰紅混色 20×10 磚，接縫灰白
b = Tex(N, 4 / N)
bw, bh = N / 20, N / 40          # 20 cm × 10 cm
reds = [hexc(c) for c in ('#8a4a3e', '#955345', '#7f4438', '#9a5c4c', '#8c5042')]
greys = [hexc(c) for c in ('#8d8983', '#807d78', '#97928b', '#77746f', '#9b968e')]
joint = hexc('#7d786f')
b.A[:] = joint; b.H[:] = -.006; b.R[:] = .95
for r in range(40):
    band = (r // 2) % 4            # 每 2 排一組：灰、灰、紅、灰 → 遠看是灰底紅條紋，近看灰紅交錯
    for c in range(-1, 21):
        x = c * bw + (r % 2) * bw / 2; y = r * bh
        red = (band == 2) or (rng.random() < .12)
        col = (reds if red else greys)[rng.integers(5)] * rng.uniform(.9, 1.07)
        x0, x1, y0, y1 = int(x + 2), int(x + bw - 2), int(y + 2), int(y + bh - 2)
        xs = np.arange(x0, x1) % N
        b.A[y0:y1][:, xs] = col
        b.H[y0:y1][:, xs] = 0
        b.R[y0:y1][:, xs] = .82 + rng.random() * .1
        b.A[y0:y0 + 2][:, xs] *= 1.08; b.A[y1 - 2:y1][:, xs] *= .88   # 倒角高光／陰影
b.H += noise(N, N, 10, 2) * .0015
stain = noise(N, N, 260); b.A *= (.86 + stain[..., None] * .18)
gum = gaussian_filter((rng.random((N, N)) > .99993).astype(float), 2.2, mode='wrap') > .02
b.A[gum] *= .55
b.finish('side', 1.0, ao=.8)

# ------------------------------------------------ 騎樓地坪：灰白磨石子 + 40 cm 抿石分隔條（參考 kit_road_veranda），2.4 m 一張
q = Tex(N, 2.4 / N)
chips = rng.random((N, N))
q.A[:] = hexc('#bdb8ae') * (.92 + noise(N, N, 200)[..., None] * .1)
for thr, c in ((.93, '#6d6a66'), (.965, '#e8e4dc'), (.985, '#3d3c3a'), (.993, '#9a7f66')):
    m = gaussian_filter((chips > thr).astype(float), .6, mode='wrap') > .3
    q.A[m] = hexc(c) * rng.uniform(.9, 1.1)
q.R[:] = .45; q.H = gaussian_filter(chips, .5) * .0008
step = N / 6   # 40 cm 一格
for i in range(6):
    p = int(i * step)
    for sl in (np.s_[:, p:p + 3], np.s_[p:p + 3, :]):
        q.A[sl] = hexc('#8c877e'); q.H[sl] = -.002; q.R[sl] = .8
wear = noise(N, N, 300); q.A *= (.9 + wear[..., None] * .12); q.R += (1 - wear) * .15
q.finish('qilou', .8, ao=.6, half=True)

# ------------------------------------------------ 人孔蓋（圓形鑄鐵、同心＋放射紋、外圈混凝土框）256 px = 0.8 m
M = 256; mh = Tex(M, .8 / M)
yy, xx = np.mgrid[0:M, 0:M]; rr = np.hypot(xx - M / 2 + .5, yy - M / 2 + .5) / (M / 2); th = np.arctan2(yy - M / 2, xx - M / 2)
mh.A[:] = hexc('#77746e') * (.85 + noise(M, M, 20, 2)[..., None] * .2); mh.R[:] = .9
lid = rr < .78
iron = hexc('#3f3d3a') * (.9 + noise(M, M, 12, 2)[..., None] * .15)
mh.A[lid] = iron[lid]; mh.R[lid] = .55; mh.M[lid] = .55
pat = ((np.sin(th * 24) > .3) & (rr > .2) & (rr < .7)) | ((np.abs(rr - .45) < .03)) | (np.abs(rr - .72) < .025)
mh.H[lid] = .004; mh.H[pat & lid] = .008; mh.A[pat & lid] *= 1.35; mh.R[pat & lid] = .35   # 凸紋被磨亮
gap = np.abs(rr - .785) < .012; mh.A[gap] = hexc('#1e1d1c'); mh.H[gap] = -.01
rust = np.clip(noise(M, M, 40) - .6, 0, 1) * 2; mh.A[lid] = mh.A[lid] * (1 - rust[lid, None] * .5) + hexc('#7a4a2a') * rust[lid, None] * .5
mh.finish('manh', 1.4, ao=.7)

# ------------------------------------------------ 排水溝蓋（鑄鐵格柵 40×100 cm，含混凝土框）256×256 = 1 m
g = Tex(M, 1 / M)
g.A[:] = hexc('#8a8780') * (.85 + noise(M, M, 30, 2)[..., None] * .2); g.R[:] = .92; g.H[:] = .0
gx0, gx1, gy0, gy1 = 70, 186, 10, 246      # 0.45 m × 0.92 m 的格柵
g.A[gy0:gy1, gx0:gx1] = hexc('#3a3836'); g.R[gy0:gy1, gx0:gx1] = .5; g.M[gy0:gy1, gx0:gx1] = .6
for y in range(gy0 + 8, gy1 - 8, 12):          # 橫向格柵縫
    g.A[y:y + 6, gx0 + 8:gx1 - 8] = hexc('#0c0c0c'); g.H[y:y + 6, gx0 + 8:gx1 - 8] = -.03; g.R[y:y + 6, gx0 + 8:gx1 - 8] = .95; g.M[y:y + 6, gx0 + 8:gx1 - 8] = 0
g.A[gy0:gy1, 126:130] = hexc('#4a4744')
rust = np.clip(noise(M, M, 30) - .55, 0, 1) * 2.2
g.A = g.A * (1 - rust[..., None] * .4) + hexc('#6e4529') * rust[..., None] * .4
g.finish('grate', 1.5, ao=.8)


# ---------- 人行道紅磚（人字形，10×20 cm）與建物前的水泥地坪 ----------
def paver(N=1024, m=4.):
    """紅磚人字鋪；圖案週期 0.4 m，所以 4 m 一張可無縫拼接"""
    u = N / (m * 10)                                    # 10 cm 的像素數
    yy, xx = np.mgrid[0:N, 0:N]; gx = np.floor(xx / u).astype(int); gy = np.floor(yy / u).astype(int)
    fx, fy = xx / u - gx, yy / u - gy; k = (gx - gy) % 4  # 0,1 = 橫磚左右半；2,3 = 直磚
    horiz = k < 2; ox = np.where(k == 0, gx, np.where(k == 1, gx - 1, gx)) % 40; oy = np.where(k == 3, gy, np.where(k == 2, gy - 1, gy)) % 40
    lx = np.where(horiz, np.where(k == 0, fx, fx + 1), fx); ly = np.where(horiz, fy, np.where(k == 3, fy, fy + 1))
    W = np.where(horiz, 2., 1.); Hh = np.where(horiz, 1., 2.); e = np.minimum(np.minimum(lx, W - lx), np.minimum(ly, Hh - ly)) * u
    r2 = np.random.default_rng(77); a = r2.random((40, 40))[oy, ox]; b = r2.random((40, 40))[oy, ox]
    base = np.array([.50, .315, .255])[None, None] * (.84 + a[..., None] * .3); base = base + (b[..., None] - .5) * np.array([.05, .02, .0])
    dk = b > .93; base[dk] *= .74
    n1, n2 = noise(N, N, 300), noise(N, N, 6, 3); g = np.clip(e / 1.6 - .35, 0, 1)[..., None]
    col = base * (.86 + n2[..., None] * .22) * g + np.array([.33, .30, .27]) * (1 - g)
    dirt = np.clip(n1 - .45, 0, 1)[..., None] * .5; col = col * (1 - dirt) + np.array([.36, .32, .28]) * dirt
    t = Tex(N, N / m); t.A = np.clip(col, 0, 1); t.H = np.clip(e / 4, 0, 1) * .004 + (a - .5) * .0015; t.R = .8 + n2 * .15; return t


def lot(N=1024, m=12.):
    """水泥地坪：3 m 伸縮縫、修補塊、油漬與水痕"""
    yy, xx = np.mgrid[0:N, 0:N]; s = N / 4; n1, n2, n3 = noise(N, N, 340), noise(N, N, 60), noise(N, N, 4, 2)
    r2 = np.random.default_rng(5); cell = r2.random((4, 4))[(yy // s).astype(int), (xx // s).astype(int)]
    v = .53 + (cell - .5) * .06 + (n1 - .5) * .13 + (n2 - .5) * .07 + (n3 - .5) * .05
    d = np.minimum(np.minimum(xx % s, s - xx % s), np.minimum(yy % s, s - yy % s)); v = v * (1 - .33 * np.clip(1.6 - d, 0, 1)) * (1 - .06 * np.exp(-d / 9))
    v = v * (1 - .22 * np.clip((n2 * n1 - .42) * 5, 0, 1)); t = Tex(N, N / m); t.A = np.clip(v[..., None] * np.array([1., .985, .95]), 0, 1); return t


if __name__ == '__main__':
    paver().finish('paver', 1.0, ao=.5); lot().finish('lot', 1.0, ao=0)
    os.remove(os.path.join(OUT, 'kit_lot_n.jpg')); os.remove(os.path.join(OUT, 'kit_lot_r.jpg'))
