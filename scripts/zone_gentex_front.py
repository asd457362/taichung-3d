# Flat roofs for the street-house generator: roof_*.jpg = weathered waterproofed roof, neutral so every building can tint it (8 m tile). Run: python3 scripts/zone_gentex_front.py
# The street fronts that used to be drawn here are photographed from their models now: scripts/zone_front_render.mjs
import os
import numpy as np
from PIL import Image
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'tex')
rng = np.random.default_rng(23)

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
