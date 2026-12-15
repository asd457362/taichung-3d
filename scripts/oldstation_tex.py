#!/usr/bin/env python3
"""Turn the GPT reference elevations in refs/ into textures for the old station model.
Writes public/tex/os_*.webp (colour, RGBA where the background is cut out) and os_*_n.webp (normal maps)."""
import os, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter
R = os.path.join(os.path.dirname(__file__), '..', 'refs'); O = os.path.join(os.path.dirname(__file__), '..', 'public', 'tex')
def load(n): return np.asarray(Image.open(os.path.join(R, f'old_station_{n}.jpg')).convert('RGB')).astype(np.float32) / 255
def alpha_white(a, thr=.09):
    d = np.abs(1 - a).sum(2)
    al = np.clip((d - thr) / .08, 0, 1)
    return gaussian_filter(al, .6)
def normal(a, strength=2.5, sigma=1.):
    L = a @ np.array([.3, .59, .11]); H = L - gaussian_filter(L, 12, mode='wrap'); H = gaussian_filter(H, sigma, mode='wrap')
    gx = (np.roll(H, -1, 1) - np.roll(H, 1, 1)) / 2 * strength * 10; gy = (np.roll(H, -1, 0) - np.roll(H, 1, 0)) / 2 * strength * 10
    n = np.dstack([-gx, gy, np.ones_like(H)]); n /= np.linalg.norm(n, axis=2, keepdims=True); return n * .5 + .5
def save(arr, name, q=88, rgba=False):
    im = Image.fromarray((np.clip(arr, 0, 1) * 255 + .5).astype(np.uint8), 'RGBA' if rgba else 'RGB')
    im.save(os.path.join(O, name + '.webp'), quality=q, method=6); print(name, im.size)
for n in ('front', 'back', 'side'):
    a = load(n); al = alpha_white(a)
    if n != 'side':  # cut the slate roof out of the gable band (roof is real geometry) but keep stone/brick
        from scipy.ndimage import binary_opening, binary_closing, label
        sat = a.max(2) - a.min(2); v = a.max(2)
        stone = (v > .55) & (sat < .22); brick = (a[..., 0] - a[..., 1] > .15)
        keep = binary_closing(binary_opening(stone | brick, iterations=2), iterations=2)
        lab, nl = label(keep[150:300, 806:1356]); touch = np.unique(lab[-3:][lab[-3:] > 0]); sizes = np.bincount(lab.ravel()); big = np.isin(lab, [l for l in touch if sizes[l] > 1500])
        sub = al[150:300, 806:1356]; al[150:300, 806:1356] = np.where(big, sub, 0) * 1.0
        al[150:300, 806:1356] = gaussian_filter(al[150:300, 806:1356], .7)
    save(np.dstack([a, al]), f'os_{n}', rgba=True); save(normal(a, 2), f'os_{n}_n', 80)
t = load('tower')[330:770, 313:713]; save(t, 'os_tower', 88)
for n, sz in (('brick', 1024), ('roof', 1024)):
    a = np.asarray(Image.open(os.path.join(R, f'old_station_{n}.jpg')).convert('RGB').resize((sz, sz), Image.LANCZOS)).astype(np.float32) / 255
    save(a, f'os_{n}', 86); save(normal(a, 3), f'os_{n}_n', 80)
# copper canopy: sampled colours from the front elevation's canopy band, turned into a tileable sheet-metal texture
f = load('front'); band = f[556:580, 100:2100].reshape(-1, 3); band = band[(band[:, 1] > band[:, 0])]
base = np.median(band, 0); N = 512; rng = np.random.default_rng(3)
noise = gaussian_filter(rng.random((N, N)), 6, mode='wrap'); noise = (noise - noise.min()) / np.ptp(noise)
c = base[None, None] * (.85 + noise[..., None] * .3)
for x in range(0, N, 64): c[:, x:x + 3] *= .75  # standing seams
save(c, 'os_copper', 86)

# ---------- new station (2016): lower facade strips + tileable roof metal / concrete / ceiling ----------
def loadn(n): return np.asarray(Image.open(os.path.join(R, f'new_station_{n}.jpg')).convert('RGB')).astype(np.float32) / 255
for n, (x0, x1) in (('front', (14, 2160)), ('side', (330, 1840))):
    a = loadn(n)[358:698, x0:x1]
    save(a, f'ns_{n}', 88); save(normal(a, 1.5), f'ns_{n}_n', 80)
for n in ('metal', 'concrete', 'ceiling'):
    a = np.asarray(Image.open(os.path.join(R, f'new_station_{n}.jpg')).convert('RGB').resize((1024, 1024), Image.LANCZOS)).astype(np.float32) / 255
    save(a, f'ns_{n}', 86)
    if n != 'ceiling': save(normal(a, 2.5), f'ns_{n}_n', 80)

# ---------- 臺中轉運中心: one long elevation wrapped around the footprint, roof silhouette cut out ----------
a = np.asarray(Image.open(os.path.join(R, 'transfer_front.jpg')).convert('RGB')).astype(np.float32)[230:500] / 255
save(np.dstack([a, alpha_white(a)]), 'tc_front', rgba=True); save(normal(a, 1.5), 'tc_front_n', 80)
