#!/usr/bin/env python3
"""Build public/models/hero.glb (the player character) from the MakeHuman core assets.

The core assets (base mesh, targets, rig, clothes, hair, skins) are CC0:
https://static.makehumancommunity.org/about/license.html
Source used: the `data` folder of Ubuntu's makehuman-data 1.1.1 package.

  python3 -I scripts/hero_build.py <makehuman data dir> public/models/hero.glb

The figure is a small girl. Head, dress, hair, sandals and hair clips are modelled and painted here, not taken from a photo.
Output: one skinned mesh (metres, y up, facing -z, feet on y=0) and one atlas (webp, alpha cut-out). Every bone has an identity rest rotation, so poses are plain
rotations about the character's own axes (see src/kit/hero.js).
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D, OUT = sys.argv[1:3]
AGE = .12    # 0 = the one-year-old of the assets, 1 = the school child
TARGETS = {}
for part in ('asian-female-{}', 'universal-female-{}-averagemuscle-averageweight'):
    TARGETS['macrodetails/' + part.format('baby')] = 1 - AGE
    TARGETS['macrodetails/' + part.format('child')] = AGE
CHUBBY = .55
TARGETS['macrodetails/universal-female-baby-averagemuscle-averageweight'] -= CHUBBY
TARGETS['macrodetails/universal-female-baby-averagemuscle-maxweight'] = CHUBBY
HEAD = 1.17    # head against body: a small child's is large
HEIGHT = .92
AW, AH = 2048, 2048
# atlas tiles: x, y, w, h in pixels
TILE = {'skirt': (0, 0, 2048, 640), 'hair': (0, 640, 1024, 384), 'shoe': (1024, 640, 512, 384), 'lace': (1536, 640, 512, 128),
        'plain': (1536, 768, 128, 128), 'clip': (1664, 768, 128, 128), 'face': (0, 1024, 1024, 1024), 'top': (1024, 1024, 1024, 512),
        'skin': (1024, 1536, 512, 512)}
rng = np.random.default_rng(7)

# ---------- base mesh with the morph targets applied
base = dict(np.load(f'{D}/3dobjs/base.npz'))
co = base['coord'].astype(np.float64).copy()
tz = np.load(f'{D}/targets.npz')
for name, w in TARGETS.items():
    co[tz[f'targets/{name}.index']] += tz[f'targets/{name}.vector'] * 1e-3 * w
names, gi = base['fgstr'].tobytes().decode(), list(base['fgidx'])
groups = [names[a:b] for a, b in zip(gi, gi[1:] + [len(names)])]
bodyv = np.unique(base['fvert'][base['group'] == groups.index('body')])
co = (co - [0, co[bodyv][:, 1].min(), 0]) * (HEIGHT / np.ptp(co[bodyv][:, 1]))   # metres, still facing +z


def read_clo(path):
    """MakeHuman proxy file: how each vertex hangs on three base-mesh vertices."""
    refs, wts, off, scale, dele, mode = [], [], [], {}, set(), None
    for line in open(path, encoding='utf8'):
        t = line.split()
        if not t or t[0].startswith('#'):
            continue
        if t[0] in ('x_scale', 'y_scale', 'z_scale'):
            scale[t[0][0]] = (int(t[1]), int(t[2]), float(t[3]))
        elif t[0] == 'verts':
            mode = 'v'
        elif t[0] == 'delete_verts':
            mode = 'd'
        elif mode == 'd' and t[0].isdigit():
            i = 0
            while i < len(t):
                if i + 2 < len(t) and t[i + 1] == '-':
                    dele.update(range(int(t[i]), int(t[i + 2]) + 1))
                    i += 3
                else:
                    dele.add(int(t[i]))
                    i += 1
        elif mode == 'v' and t[0].isdigit():
            if len(t) == 1:
                refs.append([int(t[0])] * 3), wts.append([1, 0, 0]), off.append([0, 0, 0])
            else:
                refs.append([int(v) for v in t[:3]])
                wts.append([float(v) for v in t[3:6]])
                off.append([float(v) for v in t[6:9]] if len(t) >= 9 else [0, 0, 0])
    s = [abs(co[scale[a][0]][k] - co[scale[a][1]][k]) / scale[a][2] if a in scale else 1 for k, a in enumerate('xyz')]
    return np.array(refs), np.array(wts), np.array(off) * s, dele


# ---------- skeleton: the game rig, with the four fingers driven together
rig = json.load(open(f'{D}/rigs/game_engine.mhskel'))
wsrc = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']


def merged(b):
    side = b[-2:]
    for f in ('index', 'middle', 'ring', 'pinky'):
        if b.startswith(f):
            return ('fing1' if '_01' in b else 'fing2') + side
    return 'thumb_02' + side if b.startswith('thumb_03') else b


joint = lambda n: co[rig['joints'][n]].mean(0)
order, parent, head, tail = [], {}, {}, {}
todo = [b for b in rig['bones'] if not rig['bones'][b]['parent']]
while todo:
    b = todo.pop(0)
    m = merged(b)
    p = rig['bones'][b]['parent']
    if m not in head:
        order.append(m)
        head[m], tail[m], parent[m] = [], [], merged(p) if p else None
    if m == b or m.startswith('fing') and ('_01' in b or '_02' in b):
        head[m].append(joint(rig['bones'][b]['head']))
        tail[m].append(joint(rig['bones'][b]['tail']))
    todo += [c for c in rig['bones'] if rig['bones'][c]['parent'] == b]
head = {b: np.mean(v, 0) for b, v in head.items()}
W = np.zeros((len(co), len(order)))
for b, v in rig['bones'].items():
    for r in v.get('weights_reference') or v['reference'] or []:
        for i, w in wsrc.get(r, []):
            W[i, order.index(merged(b))] += w
none = W.sum(1) < 1e-6   # lids, lips and eye sockets belong to face bones the game rig leaves out
print('weights: to the head', none.sum(), 'lowest at', co[none][:, 1].min() if none.any() else '-', 'neck', head['neck_01'][1])
W[none, order.index('head')] = 1

# by height, not by skin weight: the lips and the chin partly hang on the neck there
hw = np.clip((co[:, 1:2] - head['neck_01'][1]) / .03, 0, 1) * (np.abs(co[:, :1]) < .12)
W[(hw[:, 0] > .99)] = 0
W[(hw[:, 0] > .99), order.index('head')] = 1
co += (co - head['head']) * hw * (HEAD - 1)
k = HEIGHT / co[bodyv][:, 1].max()
co *= k
head = {b: v * k for b, v in head.items()}

skinv = np.zeros((len(co), 1))
skinv[bodyv] = 1
bi = base['group'] == groups.index('body')
quads = lambda f: np.concatenate([f[:, [0, 1, 2]], f[f[:, 3] != f[:, 0]][:, [0, 2, 3]]])
ax_ = np.stack([np.zeros(len(co)), head['neck_01'][2] + np.clip(co[:, 1] - head['neck_01'][1], 0, 1) * .15 + .003], 1)     # only the neck of this body is used: the head above it is made below
rad_ = np.linalg.norm(co[:, [0, 2]] - ax_, axis=1)
slim = np.interp(co[:, 1], [head['neck_01'][1] - .034, head['neck_01'][1] - .006], [.075, .037])
near_ = (co[:, 1] > head['neck_01'][1] - .034) & (np.abs(co[:, 0]) < .12) & (rad_ > slim)
co[:, [0, 2]] = np.where(near_[:, None], ax_ + (co[:, [0, 2]] - ax_) * (slim / np.maximum(rad_, 1e-6))[:, None], co[:, [0, 2]])


# plump arms, legs and belly: push the skin out along its normal
def normals():
    n, t = np.zeros_like(co), quads(base['fvert'][bi])
    c = np.cross(co[t[:, 1]] - co[t[:, 0]], co[t[:, 2]] - co[t[:, 0]])
    for k in range(3):
        np.add.at(n, t[:, k], c)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


part = lambda *names: W[:, [i for i, b in enumerate(order) if b.startswith(names)]].sum(1)
fat = .0035 * part('upperarm', 'lowerarm') + .0022 * part('hand', 'fing', 'thumb') + .009 * part('thigh') + .007 * part('calf') + .004 * part('foot', 'ball') + .006 * part('pelvis', 'spine')
fat += .012 * part('pelvis', 'spine') * np.exp(-((co[:, 1] - head['spine_02'][1]) / .06) ** 2) * (co[:, 2] > 0)
co = co + normals() * (fat * skinv[:, 0])[:, None]

# ---------- collect parts
P, N, UV, J, WT, IDX, count = [], [], [], [], [], [], 0


def add(pos, fv, ft, tex, weights, tile, keep=None):
    global count
    n = np.zeros_like(pos)
    t = quads(fv)
    c = np.cross(pos[t[:, 1]] - pos[t[:, 0]], pos[t[:, 2]] - pos[t[:, 0]])
    for k in range(3):
        np.add.at(n, t[:, k], c)
    n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
    if keep is not None:
        fv, ft = fv[keep], ft[keep]
    t, u = quads(fv), quads(ft)
    if len(fv) and len(t) != len(u):
        raise SystemExit('triangles in uv and mesh differ')
    pairs, inv = np.unique(np.stack([t.ravel(), u.ravel()], 1), axis=0, return_inverse=True)
    x, y, w, h = TILE[tile]
    uv = np.clip(tex[pairs[:, 1]], 0, 1)
    P.append(pos[pairs[:, 0]]), N.append(n[pairs[:, 0]])
    UV.append(np.stack([(x + uv[:, 0] * w) / AW, (y + (1 - uv[:, 1]) * h) / AH], 1))
    w4 = weights[pairs[:, 0]]
    j = np.argsort(-w4, 1)[:, :4]
    w4 = np.take_along_axis(w4, j, 1)
    J.append(j), WT.append(w4 / w4.sum(1, keepdims=True))
    IDX.append(inv.reshape(-1) + count)
    count += len(pairs)
    print(f'{tile:6} {len(pairs):6} verts {len(t):6} tris')


def grid(pos, uv, weights, tile, wrap=False):
    """A surface given as rows of points; uv in 0..1 of the tile, v downwards."""
    n, m = pos.shape[:2]
    i = np.arange(n * m).reshape(n, m)
    q = np.stack([i[:-1, :-1], i[:-1, 1:], i[1:, 1:], i[1:, :-1]], -1).reshape(-1, 4)
    p = pos.reshape(-1, 3)
    add(p, q, q, np.stack([uv[..., 0].ravel(), 1 - uv[..., 1].ravel()], 1), weights.reshape(n * m, -1), tile)
    if wrap:   # the first and last column are the same line in space: give them one normal
        nn = N[-1].reshape(n, m, 3)
        nn[:, 0] = nn[:, -1] = (nn[:, 0] + nn[:, -1]) / np.linalg.norm(nn[:, 0] + nn[:, -1], axis=1, keepdims=True)


def rigid(n, bone):
    w = np.zeros((n, len(order)))
    w[:, order.index(bone)] = 1
    return w


def smooth(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


BI = {b: i for i, b in enumerate(order)}
ARM = [BI[b] for b in order if b.startswith(('upperarm', 'lowerarm', 'hand', 'fing', 'thumb'))]
LEG = [BI[b] for b in order if b.startswith(('thigh', 'calf', 'foot', 'ball'))]
torso = bodyv[W[bodyv][:, ARM].sum(1) < .45]
# heights of the dress
yS, yH, yK = head['upperarm_l'][1], head['thigh_l'][1], head['calf_l'][1]
yW = yS - (yS - yH) * .52          # the seam sits high, under the chest
yHem = yK + .015
xS = abs(head['upperarm_l'][0])
print('shoulder', yS, 'hip', yH, 'knee', yK, 'waist', yW, 'half shoulder', xS)


def section(points, axis, at, thick, ang, centre):
    """Convex outline of a slice: radius for each angle in the plane across `axis`."""
    k = [i for i in range(3) if i != axis]
    q = points[np.abs(points[:, axis] - at) < thick][:, k] - centre
    d = np.linspace(0, 2 * np.pi, 180, endpoint=False)
    D2 = np.stack([np.cos(d), np.sin(d)], 1)
    h = (q @ D2.T).max(0)
    c = np.cos(ang[:, None] - d[None])
    return np.where(c > .05, h[None] / np.maximum(c, .05), 9).min(1)


# ---------- body: what the dress covers is left out
fv, uvq = base['fvert'], base['texco'][base['fuvs']].mean(1)
isbody = base['group'] == groups.index('body')
fy, fx, fa, fl = co[fv][..., 1].mean(1), np.abs(co[fv][..., 0]).mean(1), W[fv][:, :, ARM].sum(2).mean(1), W[fv][:, :, LEG].sum(2).mean(1)
yN = yS - .012                       # lower edge of the square neck
xN, xA = xS * .52, xS * .93         # straps run between these
yP = yH - (yH - yK) * .34            # legs of the shorts under the skirt
under = (fy < yN - .03) & (fy > yP + .012) & (fa < .3) & (fx < xA * .9 + (fy < yW) * 1)
keep = isbody & ~under
keep &= hw[fv][:, :, 0].mean(1) < .72
add(co, fv, base['fuvs'], base['texco'], W, 'skin', keep)

# ---------- head: rings stacked from the chin to the crown, then the features pushed out of the surface.
# Everything is measured in E, the distance between the eyes; T = 0 is the line of the eyes.
E, yEye = .0555, .8185


def curve(knots, t):
    """Smooth line through the knots (Catmull-Rom over their index)."""
    k = np.asarray(knots, float)
    k = np.vstack([2 * k[0] - k[1], k, 2 * k[-1] - k[-2]])
    i = np.clip(t.astype(int), 0, len(k) - 4)
    f = (t - i)[:, None]
    a, b, c, d = k[i], k[i + 1], k[i + 2], k[i + 3]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


#        height, half width, front, back
RING = [(-1.82, .02, .86, .82), (-1.785, .30, 1.10, .52), (-1.66, .58, 1.24, .12), (-1.40, .93, 1.32, -.38), (-1.08, 1.17, 1.35, -.95), (-.66, 1.25, 1.36, -1.38), (-.2, 1.25, 1.35, -1.66),
        (.3, 1.28, 1.42, -1.82), (.8, 1.32, 1.48, -1.88), (1.25, 1.27, 1.38, -1.80), (1.66, 1.13, 1.12, -1.54), (2.0, .84, .72, -1.12), (2.21, .48, .24, -.68), (2.28, .02, -.2, -.26)]
RING = [(t, w_ * 1.07, f, b) for t, w_, f, b in RING]
fine = np.linspace(0, len(RING) - 1, 4000)
Rf = curve(RING, fine)
arc = np.r_[0, np.cumsum(np.hypot(np.diff(Rf[:, 0]), np.diff(Rf[:, 2])) * (1 + 1.6 * np.exp(-((Rf[1:, 0] + .55) / .75) ** 2)))]    # rows lie closer together over the face
TOP = np.r_[0, np.maximum.accumulate(Rf[:, 0])[1:]]
bellf = lambda x, y, cx, cy, sx, sy: np.exp(-((x - cx) / sx) ** 2 / 2 - ((y - cy) / sy) ** 2 / 2)


def ring(r, th):
    """Point of the bare head for a ring (height, half width, front, back) and an angle, 0 = the face."""
    c, s_ = np.cos(th), np.sin(th)
    zm = np.minimum(r[..., 3] * .25 + r[..., 2] * .75, r[..., 2] - r[..., 1] * .9) * .6 + (r[..., 2] + r[..., 3]) / 2 * .4
    ex = 2 / np.where(c > 0, 2.25, 2.1)
    x = np.sign(s_) * np.abs(s_) ** ex * r[..., 1]
    z = zm + np.where(c > 0, np.abs(c) ** ex * (r[..., 2] - zm), -np.abs(c) ** ex * (zm - r[..., 3]))
    return x, z


EX, EW = .5, .275                                     # eye: middle and half width


def lids(x):
    """Upper and lower edge of the eye opening at |x|, both in E."""
    q = np.clip((x - EX) / EW, -1, 1)                  # -1 = at the nose
    up = .022 * q - .008 + .162 * (1 - np.abs(q) ** 2.3) ** .75 * (1 - .10 * q)
    lo = .022 * q - .008 - .118 * (1 - np.abs(q) ** 2.0) ** .85 * (1 + .12 * q)
    return up, lo


MW, MY = .275, -1.055                                 # mouth: half width and height
mouth = lambda x: MY + .042 * np.clip(np.abs(x) / MW, 0, 1.2) ** 2 - .012 * np.exp(-(x / .07) ** 2)


def sculpt(x, y):
    """How far the features stand out to the front, in E."""
    ax = np.abs(x)
    below = lambda c, su, sd: np.where(y > c, su, sd)
    d = .165 * np.exp(-(x / .135) ** 2 / 2 - ((y + .47) / below(-.47, .150, .112)) ** 2 / 2)          # tip of the nose
    d += .075 * np.exp(-((ax - .165) / .070) ** 2 / 2 - ((y + .515) / below(-.515, .085, .075)) ** 2 / 2)     # its wings
    d += .045 * np.exp(-(x / .12) ** 2 / 2 - ((y + .20) / .20) ** 2 / 2)                              # a low bridge
    d -= .045 * bellf(ax, y, .110, -.590, .045, .030)                                                # nostrils
    d += .035 * bellf(ax, y, 0, -1.03, .34, .23)                                                     # the mouth stands out a little
    m = mouth(x)
    w = np.clip(1 - (ax / (MW * 1.08)) ** 2.4, 0, 1)
    d += .045 * w * np.exp(-((y - m - .062) / .050) ** 2 / 2) * (1 - .25 * np.exp(-(x / .045) ** 2))
    d += .065 * w * np.exp(-((y - m + .080) / .055) ** 2 / 2)
    d -= .060 * np.exp(-((y - m) / .019) ** 2 / 2) * np.clip(1.25 - (ax / MW) ** 6, 0, 1)
    d -= .035 * bellf(ax, y, MW * 1.12, MY + .03, .055, .07)                                         # corners
    d -= .035 * bellf(x, y, 0, -.77, .040, .085)                                                     # philtrum
    d -= .060 * bellf(x, y, 0, -1.33, .24, .060)                                                     # under the lower lip
    d += .045 * bellf(x, y, 0, -1.53, .24, .15)                                                      # chin
    d += .125 * bellf(ax, y, .72, -.84, .30, .30)                                                    # full cheeks
    d -= .060 * bellf(ax, y, .27, -.02, .11, .13) + .030 * bellf(ax, y, .55, .20, .30, .09)
    d += .050 * bellf(ax, y, EX, 0, .27, .17)                                                        # the eyeball under the lids
    up, lo = lids(ax)
    ins = np.clip(np.minimum(up - y, y - lo) / .030 + .3, 0, 1) * (np.abs(ax - EX) < EW)
    d -= .048 * ins
    d += .020 * np.exp(-((y - up - .030) / .024) ** 2 / 2) * np.clip(1.15 - np.abs((ax - EX) / EW) ** 4, 0, 1)
    d += .012 * np.exp(-((y - lo + .040) / .028) ** 2 / 2) * np.clip(1.05 - np.abs((ax - EX) / EW) ** 2, 0, 1)
    return d


def headpoint(row, th):
    r = np.stack([np.interp(row, np.linspace(0, 1, 4000), Rf[np.searchsorted(arc, np.linspace(0, arc[-1], 4000)).clip(0, 3999), k]) for k in range(4)], -1)
    x, z = ring(r, th)
    y = r[..., 0]
    front_ = np.clip((np.cos(th) - .12) / .35, 0, 1)
    d = sculpt(x, y) * front_ * front_ * (3 - 2 * front_)
    side = np.clip(np.abs(x) / 1.2, 0, 1)
    return np.stack([x + np.sign(x) * np.where(np.abs(x) > .55, d * side * .2, 0), y, z + d], -1)


nU, nV = 131, 125
uu = np.linspace(-1, 1, nU)
ANG = lambda u: np.pi * (.42 * u + .58 * np.sign(u) * np.abs(u) ** 2.6)      # columns lie closer together in front
hp = headpoint(np.linspace(0, 1, nV)[::-1][:, None] * np.ones((1, nU)), ANG(uu)[None] * np.ones((nV, 1)))
hz = head['head'][2] - .012
world = lambda q: np.stack([q[..., 0] * E, yEye + q[..., 1] * E, hz + q[..., 2] * E], -1)
grid(world(hp), np.stack(np.broadcast_arrays((uu[None] + 1) / 2, np.linspace(0, 1, nV)[:, None]), -1), rigid(nU * nV, 'head').reshape(nV, nU, -1), 'face', True)
for m in (-1,):                      # her right ear shows; the left one is under the hair
    a, b = np.meshgrid(np.linspace(0, 2 * np.pi, 21), np.linspace(0, 1, 7))
    rim = np.where(b < .55, b / .55, 1)
    q = np.stack([m * (1.205 + .20 * rim * (.5 - .5 * np.cos(a)) + .05 * np.sin(b * np.pi) - .06 * (b > .8)), -.16 + .33 * b * np.sin(a) - .02 * np.cos(a), -.02 + b * np.cos(a) * -.20], -1)
    grid(world(q), np.stack(np.broadcast_arrays(.5 + m * .20 + 0 * a, .50 + b * .02), -1), rigid(q[..., 0].size, 'head').reshape(q.shape[:2] + (-1,)), 'face')
print('chin', yEye - 1.82 * E, 'crown', yEye + 2.28 * E)

# ---------- cloth that follows the body: top of the dress and shorts
nb = np.zeros_like(co)
t3 = quads(fv[isbody])
fn = np.cross(co[t3[:, 1]] - co[t3[:, 0]], co[t3[:, 2]] - co[t3[:, 0]])
for k in range(3):
    np.add.at(nb, t3[:, k], fn)
nb /= np.linalg.norm(nb, axis=1, keepdims=True) + 1e-12
cloth = co + nb * .007
edges = np.unique(np.sort(np.concatenate([fv[isbody][:, [i, (i + 1) % 4]] for i in range(4)]), 1), axis=0)
deg = np.maximum(np.bincount(edges.ravel(), minlength=len(co)), 1)
for _ in range(6):                   # fabric bridges the small hollows
    a = np.zeros_like(co)
    np.add.at(a, edges[:, 0], cloth[edges[:, 1]])
    np.add.at(a, edges[:, 1], cloth[edges[:, 0]])
    cloth = np.where(deg[:, None] > 1, cloth * .5 + a / deg[:, None] * .5, cloth)
gap = ((cloth - co) * nb).sum(1)
cloth += nb * np.maximum(0, .006 - gap)[:, None]
TX0, TW, TY0, TH = -.14, .28, yW - .02, yS + .075 - (yW - .02)
topf = isbody & (fy > yW - .012) & (fy < yS + .07) & (fa < .75) & (fx < xS * 1.25)
fz = np.cross(cloth[fv[:, 1]] - cloth[fv[:, 0]], cloth[fv[:, 2]] - cloth[fv[:, 0]])[:, 2]
for side in (1, -1):                 # painted from the front and from the back
    u = (cloth[:, 0] * side - TX0) / TW * .5 + (0 if side > 0 else .5)
    add(cloth, fv, fv, np.stack([u, (cloth[:, 1] - TY0) / TH], 1), W, 'top', topf & ((fz >= 0) == (side > 0)))
shorts = isbody & (fy < yW) & (fy > yP - .004) & (fa < .3)
add(cloth, fv, fv, np.full((len(co), 2), .5), W, 'plain', shorts)

# ---------- skirt: gathered under the chest, wide at the hem, longer at four points
nA, nR = 121, 16
ang = np.linspace(0, 2 * np.pi, nA)
cz = head['spine_01'][2]
rows, rt = [], np.linspace(0, 1, nR)
hem = yHem - .035 * np.maximum(0, np.cos(ang * 4 + .7)) ** 2 + .012
prev = None
for t in rt:
    y = yW + .006 + (yHem - yW) * t
    r = section(cloth[torso], 1, y, .014, ang, [0, cz]) + .004
    flare = .003 + .085 * t ** 1.15
    r = np.maximum(r, prev if prev is not None else 0) if t > .3 else r
    fold = np.sin(ang * 15 + 1.3 * np.sin(ang * 3)) * (.0025 + .013 * t) + np.sin(ang * 7 + 2) * .006 * t
    rr = r + flare + fold - .006 * np.clip(1 - t * 8, 0, 1)
    prev = r
    yy = yW + .006 + (hem - yW - .006) * t
    rows.append(np.stack([np.cos(ang) * rr, yy, cz + np.sin(ang) * rr], 1))
sk = np.array(rows)
sk[:, -1] = sk[:, 0]
ws = np.zeros((nR, nA, len(order)))
sx = smooth(.5 + sk[..., 0] / .12)
leg = (.68 + .24 * np.sin(ang)[None]) * smooth((rt[:, None] - .10) / .62)     # the front goes with the knees when she sits
sp = smooth(1 - rt[:, None] / .22) * np.ones_like(sx)
left = 'thigh_l' if head['thigh_l'][0] > 0 else 'thigh_r'
right = 'thigh_r' if left == 'thigh_l' else 'thigh_l'
ws[..., BI[left]], ws[..., BI[right]] = leg * sx, leg * (1 - sx)
ws[..., BI['spine_01']] = sp * (1 - leg)
ws[..., BI['pelvis']] = (1 - sp) * (1 - leg)
grid(sk, np.stack(np.broadcast_arrays(ang[None] / (2 * np.pi), rt[:, None] * .988 + .004), -1), ws, 'skirt', True)

# ---------- lace: three tiers from the waist up over the shoulder and down the back
topv = np.unique(fv[topf])


def onto(x, y, side):
    c = topv[np.sign(nb[topv][:, 2] * side + 1e-9) > 0]
    d = np.hypot(cloth[c][:, 0] - x, cloth[c][:, 1] - y)
    i = np.argsort(d)[:5]
    w = 1 / (d[i] + 1e-4)
    w /= w.sum()
    return (cloth[c[i]] * w[:, None]).sum(0)[2], (W[c[i]] * w[:, None]).sum(0)


ridge = cloth[topv][np.abs(np.abs(cloth[topv][:, 0]) - (xN + xA) / 2) < .012]
crest = ridge[np.argmax(ridge[:, 1])]
VX = lambda y: np.interp(y, [yW, yS, crest[1]], [.012, xN * 1.02, xN * 1.1])   # the trim that runs in a V
for m in (1, -1):
    pts, wgt = [], []
    ys = np.linspace(yW + .01, crest[1] - .006, 26)
    for y in ys:
        z, w = onto(m * VX(y), y, 1)
        pts.append([m * VX(y), y, z + .004]), wgt.append(w)
    pts.append([m * VX(crest[1]), crest[1] + .004, crest[2]]), wgt.append(onto(m * VX(crest[1]), crest[1], 1)[1])
    for y in ys[::-1][:20]:
        z, w = onto(m * VX(y), y, -1)
        pts.append([m * VX(y), y, z - .004]), wgt.append(w)
    pts, wgt = np.array(pts), np.array(wgt)
    for _ in range(3):
        pts[1:-1] = pts[1:-1] * .5 + (pts[:-2] + pts[2:]) * .25
        wgt[1:-1] = wgt[1:-1] * .5 + (wgt[:-2] + wgt[2:]) * .25
    dist = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
    s2 = np.linspace(0, dist[-1], 110)
    line = np.stack([np.interp(s2, dist, pts[:, k]) for k in range(3)], 1)
    lw = np.stack([np.interp(s2, dist, wgt[:, k]) for k in range(len(order))], 1)
    tan = np.gradient(line, axis=0)
    tan /= np.linalg.norm(tan, axis=1, keepdims=True)
    up = line - np.array([0, 0, cz]) - np.stack([line[:, 0] * .2, line[:, 1] - .02, line[:, 2] * 0], 1)
    up += np.array([0, 1, 0]) * (smooth((line[:, 1] - yS) / (crest[1] - yS + 1e-6)))[:, None] * .1
    up -= (up * tan).sum(1, keepdims=True) * tan
    up /= np.linalg.norm(up, axis=1, keepdims=True)
    out = np.cross(up, tan)
    out *= np.sign(out[:, :1] * m + 1e-9)
    wide = .052 * smooth(np.minimum(s2 / .05, (dist[-1] - s2) / .05) * .6 + .4)
    for layer, scale in ((0, 1.1), (1, .78), (2, .46)):
        rowsL = []
        ph = np.cumsum(1 + .5 * np.sin(s2 * 70 + layer * 2.1 + m)) * (s2[1] - s2[0]) * 2 * np.pi / (.034 + .004 * layer) + layer * 2
        for t in np.linspace(0, 1, 6):
            wave = np.sin(ph) * .0062 * t ** 1.3
            rowsL.append(line + out * (wide * scale * t * (1 + .10 * np.sin(ph * .37)))[:, None] + tan * (np.cos(ph) * .0045 * t)[:, None]
                         + up * (.003 + .0045 * layer + wave + .016 * t * (1 - t * .8))[:, None] - np.array([0, 1, 0]) * (.017 * t * t))
        L = np.array(rowsL)
        grid(L, np.stack(np.broadcast_arrays(s2[None] / dist[-1], np.linspace(.03, .97, 6)[:, None]), -1), np.repeat(lw[None], 6, 0), 'lace')

# ---------- hair: from the crown over the skull and straight down, in separate locks, with a thin fringe
yEnd = yS + .012
tE, tEnd = -.05, (yEnd - yEye) / E
Rt = Rf[2300:]
skull = lambda t, th: ring(np.stack([np.interp(t, Rt[:, 0], Rt[:, k]) for k in range(4)], -1), th)


def hang(t, th, lift):
    """A point of the hair at height t and angle th: on the skull above the ears, hanging free below them."""
    t = np.minimum(t, 2.275)
    x, z = skull(np.maximum(t, tE), th)
    ht = np.maximum(t - 1.2, 0) / 1.08
    n = np.stack([x, 1.6 * ht ** 1.5 + 0 * x, (z + .2) * .8], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
    fall = np.clip((tE - t) / (tE - tEnd), 0, 1.15)
    k = 1 - .07 * smooth(fall * 1.6) + .13 * np.clip(fall - .5, 0, 1)     # in to the neck, out again on the shoulders
    return np.stack([x * k, t, (z + .2) * k - .2], -1) + n * np.asarray(lift)[..., None]


def lock(th0, th1, t1, lift, wide, tex, n=13, start=2.24, comb=.45):
    """A ribbon from the crown to height t1. tex: which strip of the hair tile."""
    s_ = np.linspace(0, 1, n)
    t = start + (t1 - start) * (s_ ** 1.55 if t1 > 0 else s_ ** 1.35)
    th = th0 + (th1 - th0) * smooth(s_ / comb)
    th = th + rng.uniform(.02, .075) * np.sin(t * rng.uniform(1.6, 2.6) + rng.uniform(0, 6.3)) * np.clip(s_ * 2 - .5, 0, 1)
    w_ = wide * np.interp(s_, [0, .12, .4, 1], [.35, .8, 1, .85])
    L = []
    for e, bulge in ((-1, 0), (0, .028), (1, 0)):
        x, z = skull(np.maximum(t, tE), th)
        rad = np.maximum(np.hypot(x, z + .2), .25)
        L.append(hang(t, th + e * w_ / rad / 2, lift * np.interp(s_, [0, .25, 1], [.5, 1, 1.1]) + bulge))
    L = np.stack(L, 1)
    u0 = (tex + .02) / 8
    uv = np.stack(np.broadcast_arrays(u0 + np.array([0, .5, 1])[None] * .96 / 8, .5 + (.004 + .925 * s_[:, None]) * .5), -1)
    grid(world(L), uv, rigid(n * 3, 'head').reshape(n, 3, -1), 'hair')


nH = 73
ha = np.linspace(-np.pi, np.pi, nH)
lev = np.r_[2.275, 2.25, 2.18, 2.04, 1.85, 1.68, 1.45, 1.2, .9, .6, .3, tE, np.linspace(tE, tEnd * .97, 7)[1:]]
G = hang(lev[:, None] * np.ones((1, nH)), ha[None] * np.ones((len(lev), 1)), np.interp(lev, [tEnd, 1.5, 2.2], [.03, .045, .03])[:, None] * np.ones((1, nH)))
sd = np.r_[0, np.cumsum(np.hypot(np.diff(G[:, nH // 4, 0]), np.diff(G[:, nH // 4, 1])))]
capv = sd / sd[-1]
grid(world(G), np.stack(np.broadcast_arrays((ha[None] + np.pi) / (2 * np.pi), capv[:, None] * .49 + .004), -1), rigid(G[..., 0].size, 'head').reshape(G.shape[:2] + (-1,)), 'hair', True)
CAPV = lambda t: np.interp(-t, -lev, capv)
for i in range(92):                  # long locks round the sides and the back
    th = 1.2 + (2 * np.pi - 2.8) * (i + rng.uniform(.1, .9)) / 92
    side = min(th, 2 * np.pi - th) < 1.5
    lock(th + rng.normal(0, .1), th + rng.normal(0, .05), tEnd + rng.uniform(-.10, .34) + .15 * side, rng.uniform(.07, .24), rng.uniform(.18, .34), rng.integers(0, 4))
for m in (1, -1):                    # combed back from the parting to the clips
    for i in range(13):
        lock(m * (.02 + i * .085), m * (1.10 + .38 * (m < 0) * i / 12 + .30 * (m < 0) + i * .045 + rng.normal(0, .02)), tEnd + rng.uniform(0, .5), .06 + .007 * i, .24, rng.integers(0, 4), comb=.42)
for i in range(12):                  # loose hair in front of the ears
    m = 1 if i % 2 else -1
    lock(m * rng.uniform(.5, .8), m * (rng.uniform(.98, 1.2) + .1 * (m < 0)), rng.uniform(-1.7, -.6), rng.uniform(.10, .17), .16, rng.integers(4, 8), comb=.4)
for i in range(36):                  # fringe: thin, open strands that end above the brows
    f = (i + .5) / 36 * 2 - 1
    f = np.sign(f) * abs(f) ** 1.35              # denser in the middle
    lock(f * .5, f * .78 + rng.normal(0, .03), -.12 + .22 * abs(f) + rng.uniform(-.05, .28), rng.uniform(.09, .17), rng.uniform(.13, .24), rng.integers(4, 8), n=10, start=2.22)


# ---------- star clips: open stars of bent wire, one on her right side and two on the left
def star(th, t, size, turn):
    c = hang(np.array(t), np.array(th), .17)
    h_ = .02
    ex = hang(np.array(t), np.array(th + h_), .17) - hang(np.array(t), np.array(th - h_), .17)
    ey = hang(np.array(t + h_), np.array(th), .17) - hang(np.array(t - h_), np.array(th), .17)
    ex, ey = ex / np.linalg.norm(ex), ey / np.linalg.norm(ey)
    f = np.cross(ex, ey)
    f *= np.sign(f @ np.array([c[0], .3, c[2]]))
    a = np.linspace(0, 2 * np.pi, 11) + turn
    rad = np.where(np.arange(11) % 2, .50, 1) * size
    rim = c + (np.cos(a) * rad)[:, None] * ex + (np.sin(a) * rad)[:, None] * ey
    out_ = (rim - c) / np.linalg.norm(rim - c, axis=1, keepdims=True)
    k = [rim + (out_ * np.cos(b) + f * np.sin(b)) * .034 for b in np.linspace(0, 2 * np.pi, 6)]
    g = np.array(k)
    grid(world(g), np.full(g.shape[:2] + (2,), .5), rigid(66, 'head').reshape(6, 11, -1), 'clip')


for th, t, turn in ((-1.0, 1.32, .3), (.98, 1.42, .5), (1.14, .92, 1.1)):
    star(th, t, .235, turn)

# ---------- sandals: a smooth hull round each foot; the straps are painted, the rest is cut out
for sd in ('_l', '_r'):
    f = bodyv[(W[bodyv][:, [BI['foot' + sd], BI['ball' + sd]]].sum(1) > .5) & (co[bodyv][:, 1] < head['foot' + sd][1] + .02)]
    F = co[f]
    z0, z1 = F[:, 2].min() - .004, F[:, 2].max() + .004
    zs = z0 + (z1 - z0) * (1 - np.cos(np.linspace(0, np.pi, 30))) / 2
    a = np.linspace(-np.pi / 2, 1.5 * np.pi, 37)     # the seam is under the sole
    rowsS = []
    for z in zs:
        zz = np.clip(z, z0 + .012, z1 - .012)
        S = F[np.abs(F[:, 2] - zz) < .013]
        c = np.array([(S[:, 0].max() + S[:, 0].min()) / 2, min(.022, S[:, 1].max() * .5)])
        r = section(F, 2, zz, .013, a, c) + .0045
        e = np.sqrt(np.clip(1 - (max(0, abs(z - (z0 + z1) / 2) - ((z1 - z0) / 2 - .012)) / .0125) ** 2, 0, 1))
        rowsS.append(np.stack([c[0] + np.cos(a) * r * e, np.maximum(c[1] + np.sin(a) * r * e, -.0065), np.full(len(a), z)], 1))
    S = np.array(rowsS)
    ankle = head['foot' + sd]
    w = np.zeros(S.shape[:2] + (len(order),))
    b = smooth((S[..., 2] - head['ball' + sd][2]) / .03 + .5)
    w[..., BI['ball' + sd]], w[..., BI['foot' + sd]] = b, 1 - b
    grid(S, np.stack(np.broadcast_arrays((zs[:, None] - z0) / (z1 - z0), (a[None] + np.pi / 2) / (2 * np.pi)), -1), w, 'shoe', True)
P = [p + [0, .0065, 0] for p in P]    # stand on the soles
head = {b: v + [0, .0065, 0] for b, v in head.items()}

P, N, UV, J, WT, IDX = (np.concatenate(a) for a in (P, N, UV, J, WT, IDX))
zc = head['pelvis'][2]
place = lambda a: (np.asarray(a) - [0, 0, zc]) * [-1, 1, -1]
P, N = place(P), N * [-1, 1, -1]
head = {b: place(v) for b, v in head.items()}
print('height', HEIGHT, 'verts', len(P), 'tris', len(IDX) // 3, 'bones', len(order))

# ---------- textures
atlas = Image.new('RGBA', (AW, AH), (128, 110, 96, 255))


def paste(tile, path, tint=(1, 1, 1), ao=None, alpha=False, gain=1, grey=None):
    x, y, w, h = TILE[tile]
    a = np.asarray(Image.open(f'{D}/{path}').convert('RGBA').resize((w, h), Image.LANCZOS)).astype(np.float32)
    a[..., :3] *= tint
    a[..., 3] *= gain
    if grey:
        a[..., :3] = (a[..., :3] * (1 - grey[0]) + a[..., :3].mean(-1, keepdims=True) * grey[0]) * grey[1]
    if ao:
        a[..., :3] *= (np.asarray(Image.open(f'{D}/{ao}').convert('L').resize((w, h), Image.LANCZOS)).astype(np.float32) / 255 * .75 + .25)[..., None]
    if not alpha:
        a[..., 3] = 255
    atlas.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), (x, y))


# ---------- skin of the body: even, warm
paste('skin', 'skins/textures/young_lightskinned_female_diffuse3.png')
x, y, w, h = TILE['skin']
a = np.asarray(atlas.crop((x, y, x + w, y + h))).astype(np.float32).copy()
SKIN = np.array([240, 187, 154], np.float32)
a[..., :3] = SKIN + (a[..., :3] - np.asarray(Image.fromarray(a[..., :3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(20))).astype(np.float32)) * .22
atlas.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), (x, y))

# ---------- face: painted by place on the head (E units), not in the picture
n = TILE['face'][2]
gu, gv = np.meshgrid((np.arange(n) + .5) / n * 2 - 1, 1 - (np.arange(n) + .5) / n)
hq = headpoint(gv, ANG(gu))
r_ = np.stack([np.interp(gv, np.linspace(0, 1, 4000), Rf[np.searchsorted(arc, np.linspace(0, arc[-1], 4000)).clip(0, 3999), k]) for k in range(4)], -1)
X, Z = ring(r_, ANG(gu))
Y, AX = r_[..., 0], np.abs(X)
fr = np.clip((np.cos(ANG(gu)) - .1) / .3, 0, 1)
a = np.ones((n, n, 3), np.float32) * SKIN


def tint(mask, col, k=1):
    global a
    m = (np.clip(mask, 0, 1) * k)[..., None]
    a = a * (1 - m) + np.array(col, np.float32) * m


edge = lambda d, s_=.010: np.clip(d / s_ + .5, 0, 1)
noise = np.asarray(Image.fromarray(rng.integers(0, 256, (128, 128)).astype(np.uint8)).resize((n, n), Image.BICUBIC)).astype(np.float32) / 255 - .5
a += noise[..., None] * [5, 7, 7]
tint(bellf(X, Y, 0, .55, .75, .45) * fr, (244, 198, 166), .5)
tint(bellf(AX, Y, .78, -.66, .27, .24) * fr, (232, 122, 112), .50)                        # rosy cheeks
tint(bellf(X, Y, 0, -.47, .16, .10) * fr, (238, 150, 124), .40)
tint(bellf(X, Y, 0, -1.53, .22, .12) * fr, (236, 156, 130), .30)
tint(bellf(AX, Y, .50, -.20, .24, .05) * fr, (222, 150, 128), .25)                        # soft fold under the eye
tint(bellf(AX, Y, .22, .02, .07, .12) * fr, (206, 142, 114), .22)
tint(bellf(AX, Y, .262, -.50, .032, .085) * fr, (196, 116, 92), .28)                      # beside the nose
tint(bellf(X, Y, .02, -.42, .05, .06) * fr, (255, 214, 186), .45)
tint(bellf(X, Y, 0, -.665, .16, .022) * fr, (214, 140, 116), .2)
wg = np.hypot((AX - .175) / .105, (Y + .53) / .085)
tint(np.exp(-((wg - 1.05) / .13) ** 2) * (AX > .17) * edge(-.44 - Y, .06) * fr, (200, 126, 104), .5)
tint(bellf(X, Y, 0, -1.32, .20, .035) * fr, (204, 132, 106), .45)
tint(np.clip((-1.62 - Y) / .3, 0, 1), (196, 130, 100), .5)
tint(edge(1 - np.hypot((AX - .116) / .056, (Y + .585 - (AX - .11) * .45) / .031), .4) * fr, (142, 78, 64), .75)      # nostrils
# mouth
ml = mouth(X)
q = np.clip(AX / MW, 0, 1)
up = ml + .100 * (1 - q ** 1.25) - .030 * np.exp(-(X / .045) ** 2)
lo = ml - .135 * (1 - q ** 2.3)
tint(edge(up - Y, .022) * edge(Y - lo, .030) * edge(MW - AX, .02) * fr, (214, 104, 108), .80)
tint(edge(ml - Y, .02) * edge(Y - lo, .05) * edge(MW * .8 - AX, .1) * fr, (222, 112, 114), .6)
tint(bellf(X, Y, -.05, MY - .066, .085, .014) * fr, (255, 226, 218), .55)
tint(np.exp(-((Y - ml) / .013) ** 2) * edge(MW * 1.06 - AX, .06) * fr, (140, 58, 60), .8)
tint(bellf(AX, Y, MW * 1.07, MY + .032, .030, .024) * fr, (168, 88, 74), .5)
# eyes
ue, le = lids(AX)
qe = (AX - EX) / EW
wi = np.abs(qe) < 1
opening = edge(ue - Y, .012) * edge(Y - le, .012) * edge(1 - np.abs(qe), .05)
tint(np.exp(-((Y - ue - .075) / .013) ** 2) * np.clip(1.1 - np.abs(qe) ** 4, 0, 1) * fr, (164, 100, 80), .50)     # fold of the lid
tint(np.exp(-((Y - ue - .035) / .035) ** 2) * np.clip(1.2 - np.abs(qe) ** 4, 0, 1) * fr, (214, 146, 120), .45)
tint(opening * fr, (238, 232, 228))
IX, IY, IR = EX - .006, .008, .182
ri = np.hypot(AX - IX, Y - IY)
tint(opening * edge(IR - ri, .014) * fr, (30, 19, 17))
tint(opening * edge(IR * .88 - ri, .03) * fr, (62, 38, 29))
tint(opening * bellf(AX, Y, IX, IY - .055, .07, .035) * edge(IR * .85 - ri, .02) * fr, (112, 72, 52), .8)
tint(opening * edge(IR * .48 - ri, .014) * fr, (12, 8, 8))
tint(opening * np.clip((Y - ue + .060) / .06, 0, 1) * fr, (40, 24, 22), .55)               # shadow of the lid
tint(edge(.034 - np.hypot(X - np.sign(X) * IX + .040, Y - IY - .050), .012) * fr, (255, 255, 255))
tint(edge(.014 - np.hypot(X - np.sign(X) * IX - .048, Y - IY + .050), .012) * fr, (220, 214, 212), .8)
tint(np.exp(-((Y - ue - .004) / (.013 + .006 * (qe + 1))) ** 2) * edge(1.05 - np.abs(qe), .08) * fr, (34, 20, 18), .95)      # lashes
for i in range(9):                  # a few of them drawn, longer to the outside
    c = -.55 + i * .19
    bx, by = EX + c * EW, lids(np.array(EX + c * EW))[0]
    dx, dy = .012 + .020 * (c + .5), .045 + .010 * c
    s_ = np.clip(((AX - bx) * dx + (Y - by) * dy) / (dx * dx + dy * dy), 0, 1)
    tint(edge(.0065 * (1.2 - s_) - np.hypot(AX - bx - s_ * dx, Y - by - s_ * dy), .006) * fr, (34, 20, 18), .8)
tint(np.exp(-((Y - le + .004) / .009) ** 2) * edge(1 - np.abs(qe), .3) * fr, (132, 74, 60), .55)
tint(bellf(AX, Y, EX - EW * .97, -.018, .022, .018) * fr, (214, 128, 116), .7)
# brows: faint and soft
xb = (AX - .53) / .30
bl = .325 + .035 * (1 - xb ** 2) + .010 * xb
hairs = .75 + .25 * np.sin((AX * 1.0 + (Y - bl) * .8) * 210)
tint(np.clip(1.1 - np.abs(xb) ** 3, 0, 1) * np.exp(-((Y - bl) / (.042 - .012 * xb)) ** 2) * hairs * fr, (112, 74, 58), .50)
# scalp and the shadow of the hair
line = 1.06 + .30 * np.clip(AX, 0, 1) ** 2
hl = np.where(np.cos(ANG(gu)) > .38, line, np.interp(np.abs(ANG(gu)) - .32 * (gu < 0), [1.18, 1.36, 1.75, 1.95, 3.2], [1.0, .45, .30, -.9, -1.2]))
hl = np.asarray(Image.fromarray(np.clip((hl + 2) * 60, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9))).astype(np.float32) / 60 - 2
tint(np.clip((Y - hl + .62) / .7, 0, 1), (176, 116, 90), .42)
tint(edge(Y - hl, .12), (50, 38, 35))
f = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
atlas.paste(f, TILE['face'][:2])

CREAM = (240, 226, 186)
SS = 2


def canvas(tile, col):
    x, y, w, h = TILE[tile]
    im = Image.new('RGBA', (w * SS, h * SS), col)
    return im, ImageDraw.Draw(im, 'RGBA'), w * SS, h * SS


def put_tile(tile, im):
    x, y, w, h = TILE[tile]
    atlas.paste(im.resize((w, h), Image.LANCZOS), (x, y))


def flower(d, x, y, r, col, n=5, turn=0., mid=(236, 196, 90, 255)):
    for i in range(n):
        t = turn + i * 2 * np.pi / n
        px, py = x + np.cos(t) * r * .55, y + np.sin(t) * r * .55
        d.ellipse([px - r * .5, py - r * .5, px + r * .5, py + r * .5], fill=col)
    d.ellipse([x - r * .25, y - r * .25, x + r * .25, y + r * .25], fill=mid)


def leaf(d, x, y, r, t, col):
    c, s = np.cos(t), np.sin(t)
    p = [(0, 0), (.5, .28), (1.1, 0), (.5, -.28)]
    d.polygon([(x + (a * c - b * s) * r, y + (a * s + b * c) * r) for a, b in p], fill=col)


# ---------- skirt: soft printed flowers, denser towards the hem, with white embroidery over them
im, d, w, h = canvas('skirt', CREAM + (255,))
wash = Image.new('RGBA', (w, h), CREAM + (0,))
dw = ImageDraw.Draw(wash, 'RGBA')
PINK, PEACH, BLUE, LILAC, YEL = (220, 116, 150), (236, 140, 98), (98, 158, 204), (160, 140, 204), (236, 190, 80)
for _ in range(1500):
    x, y = rng.uniform(0, w), h * (1 - rng.beta(.9, 2.3) * .95)
    if y < h * .72 and np.sin(x / w * 2 * np.pi * 5 + 1) + rng.normal(0, .6) < .1:      # above the border the flowers grow in bunches
        continue
    r = rng.uniform(11, 27)
    col = [PINK, PEACH, BLUE, LILAC, YEL][rng.integers(5)]
    for _ in range(3):
        leaf(dw, x, y, r * 1.8, rng.uniform(0, 6.3), (118, 164, 112, 140))
    for ox in (-w, 0, w):
        flower(dw, x + ox, y, r, col + (165,), 5, rng.uniform(0, 6), YEL + (190,))
wash = wash.filter(ImageFilter.GaussianBlur(2.6))
im.alpha_composite(wash)
d = ImageDraw.Draw(im, 'RGBA')
WHT = (255, 253, 246, 255)
for i in range(56):                     # sprigs that climb from the hem
    x = (i + .5) * w / 56
    y1 = h * (.30 if i % 3 == 0 else .56 if i % 3 == 1 else .44)
    d.line([(x, h * .76), (x, y1)], fill=WHT, width=4)
    for y in np.arange(y1 + 14, h * .76, 22):
        for s in (-1, 1):
            d.line([(x, y + 11), (x + s * 13, y - 4)], fill=WHT, width=6)
    for t in range(6):
        d.line([(x, y1), (x + np.cos(t * np.pi / 3) * 13, y1 + np.sin(t * np.pi / 3) * 13)], fill=WHT, width=3)
n = 48
for i in range(n + 1):                   # the border: arches of cord, leaves between them, rows of eyelets
    x, q = i * w / n, w / n
    for o, wd in ((0, 9), (16, 5), (70, 7), (126, 5)):
        d.arc([x - q * .62, h * .80 - o, x + q * .62, h * .80 - o + q * 1.5], 200, 340, fill=WHT, width=wd)
    for ox, oy, r in ((0, .90, 13), (-.3, .935, 11), (.3, .935, 11), (0, .82, 10), (.5, .845, 10), (.5, .78, 9)):
        cx, cy = x + ox * q, h * oy
        d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=WHT)
        d.ellipse([cx - r * .45, cy - r * .45, cx + r * .45, cy + r * .45], fill=(206, 194, 166, 255))
    for t in (-2.4, -1.57, -.74):
        leaf(d, x + q * .5, h * .74, 24, t, WHT)
        leaf(d, x, h * .66, 17, t, WHT)
shade = np.asarray(im).astype(np.float32).copy()
u = np.linspace(0, 2 * np.pi, w)
v = np.linspace(0, 1, h)[:, None]
fold = np.sin(u * 15 + 1.3 * np.sin(u * 3))[None]     # the same folds as in the mesh
shade[..., :3] *= (1 + (fold - .3) * .055 * (.6 + .4 * v))[..., None]
shade[..., :3] *= (1 - .10 * np.exp(-v / .03))[..., None]
edge = .975 - .02 * (1 - np.abs(np.sin(u * 32)))[None]
rim = np.abs(v - edge) < .012
shade[..., :3] = np.where(rim[..., None], [255, 253, 246], shade[..., :3])
shade[..., 3] = np.where(v > edge + .012, 0, 255)
put_tile('skirt', Image.fromarray(np.clip(shade, 0, 255).astype(np.uint8), 'RGBA'))

# ---------- top: square neck, straps, a chain of little roses along the V
im, d, w, h = canvas('top', CREAM + (255,))
px = lambda x, y, side: ((x - TX0) / TW * w / 2 + (0 if side > 0 else w / 2), (1 - (y - TY0) / TH) * h)
for side in (1, -1):
    xm = px(0, 0, side)[0]
    for t in range(6):                   # one stitched star on the chest
        c = px(0, (yN + yW) / 2 + .012, side)
        if side > 0:
            q = (c[0] + np.cos(t * np.pi / 3) * 44, c[1] + np.sin(t * np.pi / 3) * 44)
            d.line([c, q], fill=WHT, width=7)
            d.ellipse([q[0] - 8, q[1] - 8, q[0] + 8, q[1] + 8], fill=WHT)
    for m in (1, -1):
        ys = np.linspace(yW, crest[1] + .01, 200)
        ln = [px(m * VX(y), y, side) for y in ys]
        d.line([(p[0] - m * 22, p[1]) for p in ln], fill=(246, 234, 196, 255), width=54)
        k = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(ln), axis=0).T))]
        for i, s0 in enumerate(np.arange(10, k[-1], 34)):
            x, y = np.interp(s0, k, [p[0] for p in ln]) - m * 22, np.interp(s0, k, [p[1] for p in ln])
            for t in (.6, 2.5, 3.8, 5.6):
                leaf(d, x, y, 29, t, (74, 132, 96, 255))
            flower(d, x, y, 17, [(206, 120, 146, 255), (150, 196, 218, 255), (240, 214, 140, 255)][i % 3], 5, i, (255, 244, 214, 255))
A = np.ones((h, w), np.float32)
yy = TY0 + (1 - (np.arange(h)[:, None] + .5) / h) * TH
for side in (1, -1):
    xx = TX0 + ((np.arange(w // 2)[None] + .5) / (w / 2)) * TW
    neck = yN if side > 0 else yS + .012
    hole = xA + np.clip((yS - .012 - yy) / .03, 0, 1) ** 2 * .05
    cutm = ((np.abs(xx) < xN) & (yy > neck)) | (np.abs(xx) > hole)
    sl = slice(0, w // 2) if side > 0 else slice(w // 2, w)
    A[:, sl] = np.where(cutm, 0, 1)
a = np.asarray(im).copy()
a[..., 3] = (A * 255).astype(np.uint8)
put_tile('top', Image.fromarray(a, 'RGBA'))

# ---------- lace, shorts, clips
im, d, w, h = canvas('lace', (250, 248, 242, 255))
for i in range(65):
    x = i * w / 64
    for y, r in ((.22, 3), (.38, 4), (.62, 4)):
        d.ellipse([x - r, h * y - r, x + r, h * y + r], fill=(204, 198, 184, 255))
    d.line([(x, h * .5), (x + w / 128, h * .44), (x + w / 64, h * .5)], fill=(255, 255, 255, 255), width=5)
    flower(d, x + w / 128, h * .78, 12, (226, 221, 208, 255), 6, i, (255, 255, 252, 255))
a = np.asarray(im).copy()
u, v = np.arange(w)[None] / w, np.arange(h)[:, None] / h
a[..., 3] = np.where(v > .9 + .08 * np.abs(np.sin(u * np.pi * 64)), 0, 255)
put_tile('lace', Image.fromarray(a, 'RGBA'))
for t, c in (('plain', (244, 238, 222, 255)), ('clip', (240, 104, 44, 255))):
    put_tile(t, canvas(t, c)[0])

# ---------- hair: the upper half is the cap, the lower half eight strips for the locks (four full ones, four thin ones for the fringe)
x, y, w, h = TILE['hair']
hh = h // 2


def strands(w, h, seed_w, base_=46):
    f1 = np.interp(np.arange(w), np.linspace(0, w, seed_w), rng.normal(0, 1, seed_w))
    v = (np.arange(h)[:, None] + .5) / h
    drift = (np.arange(w)[None] + 4 * np.sin(v * 4)).astype(int) % w
    tone = base_ + 8 * f1[drift] + 6 * rng.normal(0, 1, w)[drift]
    tone = tone + 26 * np.exp(-((v - .24 - .012 * f1[drift]) / .075) ** 2)      # the band of light round the crown
    tone = np.clip(tone, 18, 104)
    return np.stack([tone * 1.06, tone * .90, tone * .83], -1), v


col, v = strands(w, hh, 420)
az = (np.arange(w) + .5) / w * 2 * np.pi - np.pi
az = np.where(az < 0, np.maximum(-az - .32, 0), az)     # the hair is tucked behind her right ear
fine_ = np.interp(np.arange(w), np.linspace(0, w, 260), rng.uniform(0, 1, 260))
lim = np.where(az < 1.12, CAPV(1.0 + .30 * np.clip(az, 0, 1) ** 2) - .08 * fine_, .97 - fine_ * .10)
lim = np.where((az >= 1.12) & (az < 1.5), np.interp(az, [1.12, 1.22, 1.5], [CAPV(1.2), CAPV(.4), .9]) - fine_ * .06, lim)
atlas.paste(Image.fromarray(np.dstack([col, np.where(v < lim[None], 255, 0)]).astype(np.uint8), 'RGBA'), (x, y))
sw = w // 8
for i in range(8):
    col, v = strands(sw, hh, 34, 46 if i < 4 else 56)
    al = np.zeros((hh, sw))
    px_ = np.arange(sw)[None]
    for _ in range(13 if i < 4 else 5):
        c, end = rng.uniform(.06, .94) * sw, rng.uniform(.60 if i < 4 else .76, .93)
        d_ = rng.normal(0, .06) * sw
        r = (rng.uniform(9, 17) if i < 4 else rng.uniform(9, 16)) * np.clip((end - v) / .3, 0, 1) ** .7
        r = r * (1 if i < 4 else np.interp(v, [0, .35, .7], [1.8, 1.4, 1]))
        al = np.maximum(al, np.abs(px_ - c - d_ * v ** 2) < r)
    edgea = np.clip(np.minimum(px_, sw - 1 - px_) / 2, 0, 1)
    atlas.paste(Image.fromarray(np.dstack([col, al * edgea * 255]).astype(np.uint8), 'RGBA'), (x + i * sw, y + hh))

# ---------- sandals: u runs from the heel to the toe, v round the foot from the sole on one side to the sole on the other
im, d, w, h = canvas('shoe', (0, 0, 0, 0))
MAG, SOLE = (222, 44, 142, 255), (246, 214, 206, 255)
im.paste((228, 48, 146, 0), (0, 0, w, h))
d.rectangle([0, 0, w, h * .20], fill=SOLE), d.rectangle([0, h * .80, w, h], fill=SOLE)
d.rectangle([w * .80, 0, w, h], fill=SOLE)
d.rectangle([w * .50, h * .1, w * .69, h * .9], fill=MAG)
d.rectangle([0, h * .1, w * .10, h * .9], fill=MAG)
d.rectangle([w * .08, h * .22, w * .52, h * .30], fill=MAG), d.rectangle([w * .08, h * .70, w * .52, h * .78], fill=MAG)
d.rectangle([w * .26, h * .1, w * .40, h * .9], fill=MAG)
for x0, x1 in ((.50, .69), (.26, .40)):
    for q in (x0 + .012, x1 - .012):
        d.line([(w * q, h * .1), (w * q, h * .9)], fill=(182, 26, 112, 255), width=4)
d.rectangle([0, 0, w, h * .13], fill=SOLE), d.rectangle([0, h * .87, w, h], fill=SOLE)
a = np.asarray(im).copy()
x, y, tw, th = TILE['shoe']
a = np.asarray(Image.fromarray(a[..., :3]).resize((tw, th), Image.LANCZOS)), np.asarray(Image.fromarray(a[..., 3]).resize((tw, th), Image.LANCZOS))
atlas.paste(Image.fromarray(np.dstack(a), 'RGBA'), (x, y))
webp = lambda im, q: (lambda b: (im.save(b, 'WEBP', quality=q, method=6, exact=True), b.getvalue())[1])(io.BytesIO())

# ---------- glb
blob, views, acc = b'', [], []


def buf(data, target=None):
    global blob
    blob += b'\0' * (-len(blob) % 4)
    views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data), **({'target': target} if target else {})})
    blob += data
    return len(views) - 1


def accessor(a, ct, kind, target=None, **kw):
    acc.append({'bufferView': buf(a.tobytes(), target), 'componentType': ct, 'count': len(a), 'type': kind, **kw})
    return len(acc) - 1


p32 = P.astype('<f4')
wt = np.round(WT * 255).astype(int)
wt[:, 0] += 255 - wt.sum(1)
n8 = np.zeros((len(N), 4), np.int8)
n8[:, :3] = np.round(N * 127)
attr = {'POSITION': accessor(p32, 5126, 'VEC3', 34962, min=p32.min(0).tolist(), max=p32.max(0).tolist()),
        'TEXCOORD_0': accessor(np.round(UV * 65535).astype('<u2'), 5123, 'VEC2', 34962, normalized=True),
        'JOINTS_0': accessor(J.astype(np.uint8), 5121, 'VEC4', 34962),
        'WEIGHTS_0': accessor(wt.astype(np.uint8), 5121, 'VEC4', 34962, normalized=True)}
views_n = buf(n8.tobytes(), 34962)
views[views_n]['byteStride'] = 4
acc.append({'bufferView': views_n, 'componentType': 5120, 'count': len(n8), 'type': 'VEC3', 'normalized': True})
attr['NORMAL'] = len(acc) - 1
idx = accessor(IDX.astype('<u2' if len(P) < 65536 else '<u4'), 5123 if len(P) < 65536 else 5125, 'SCALAR', 34963)
ibm = np.tile(np.eye(4, dtype='<f4'), (len(order), 1, 1))
for i, b in enumerate(order):
    ibm[i, 3, :3] = -head[b]  # column major
inv = accessor(ibm, 5126, 'MAT4')
img = [buf(webp(atlas, 88))]
nodes = [{'name': 'hero', 'mesh': 0, 'skin': 0}]
for b in order:
    p = parent[b]
    nodes.append({'name': b, 'translation': (head[b] - (head[p] if p else 0)).tolist()})
for i, b in enumerate(order):
    kids = [k + 1 for k, c in enumerate(order) if parent[c] == b]
    if kids:
        nodes[i + 1]['children'] = kids
g = {'asset': {'version': '2.0', 'generator': 'scripts/hero_build.py', 'copyright': 'MakeHuman core assets, CC0'},
     'extensionsUsed': ['KHR_mesh_quantization', 'EXT_texture_webp'], 'extensionsRequired': ['KHR_mesh_quantization', 'EXT_texture_webp'],
     'scene': 0, 'scenes': [{'nodes': [0, 1]}], 'nodes': nodes,
     'skins': [{'inverseBindMatrices': inv, 'joints': [i + 1 for i in range(len(order))]}],
     'meshes': [{'primitives': [{'attributes': attr, 'indices': idx, 'material': 0}]}],
     'images': [{'bufferView': i, 'mimeType': 'image/webp'} for i in img],
     'textures': [{'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(1)],
     'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0}, 'alphaMode': 'MASK'}],
     'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
js = json.dumps(g, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
blob += b'\0' * (-len(blob) % 4)
with open(OUT, 'wb') as f:
    f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(blob)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
print('bones', {b: [round(float(v), 3) for v in head[b]] for b in order})
print('bytes', 28 + len(js) + len(blob), 'atlas', views[img[0]]['byteLength'])
