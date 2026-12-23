#!/usr/bin/env python3
"""Lawn texture → public/tex/kit_grass_c.webp (1024 px = 2.4 m, seamless): bare soil, old thatch, then three layers of single blades, darkest first."""
import math, os, random
from PIL import Image, ImageDraw, ImageFilter
N, SS = 1024, 2; S = N * SS; rnd = random.Random(7)
im = Image.new('RGB', (S, S), (52, 58, 30)); d = ImageDraw.Draw(im)
def hsl(h, s, l):
    import colorsys
    return tuple(int(255 * c) for c in colorsys.hls_to_rgb(h / 360, l / 100, s / 100))
def blade(x, y, a, L, w, c):
    bend = rnd.uniform(-.7, .7); pts = []
    for i in range(6): t = i / 5; pts.append((x, y, w * (1 - t * .85))); x += math.cos(a + bend * t) * L / 5; y += math.sin(a + bend * t) * L / 5
    left, right = [], []
    for i, (px, py, pw) in enumerate(pts):
        q = pts[min(i + 1, 5)]; p = pts[max(i - 1, 0)]; dx, dy = q[0] - p[0], q[1] - p[1]; l = math.hypot(dx, dy) or 1
        left.append((px - dy / l * pw / 2, py + dx / l * pw / 2)); right.append((px + dy / l * pw / 2, py - dx / l * pw / 2))
    poly = left + right[::-1]
    for ox in (-S, 0, S):
        for oy in (-S, 0, S):
            if all(px + ox < 0 or px + ox > S for px, _ in poly) or all(py + oy < 0 or py + oy > S for _, py in poly): continue
            d.polygon([(px + ox, py + oy) for px, py in poly], fill=c)
for i in range(9000): blade(rnd.random() * S, rnd.random() * S, rnd.random() * 6.283, rnd.uniform(30, 70), rnd.uniform(3, 5), hsl(rnd.uniform(48, 66), 30, rnd.uniform(20, 34)))
im = im.filter(ImageFilter.GaussianBlur(1.5)); d = ImageDraw.Draw(im)
for lay, (cnt, l0, l1) in enumerate(((16000, 13, 21), (13000, 20, 30), (8000, 28, 40))):
    for i in range(cnt): blade(rnd.random() * S, rnd.random() * S, rnd.random() * 6.283, rnd.uniform(45, 110), rnd.uniform(4, 8), hsl(rnd.gauss(86, 9) - (18 if rnd.random() < .06 else 0), rnd.uniform(34, 52), rnd.uniform(l0, l1)))
    if lay < 2: im = im.filter(ImageFilter.GaussianBlur(.8)); d = ImageDraw.Draw(im)
im.resize((N, N), Image.LANCZOS).save(os.path.join(os.path.dirname(__file__), '../public/tex/kit_grass_c.webp'), quality=82)
