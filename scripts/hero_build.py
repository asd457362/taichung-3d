#!/usr/bin/env python3
"""Build public/models/hero.glb (the player character) from the MakeHuman core assets.

The core assets (base mesh, targets, rig, clothes, hair, skins) are CC0:
https://static.makehumancommunity.org/about/license.html
Source used: the `data` folder of Ubuntu's makehuman-data 1.1.1 package.

  python3 -I scripts/hero_build.py <makehuman data dir> public/models/hero.glb <folder with body.png and head.png>

The figure is a small girl. Head, dress, hair, sandals and hair clips are modelled here and coloured from two generated character sheets
(body.png: front, side and back; head.png: front and side). The sheets are not in this repository.
Output: one skinned mesh (metres, y up, facing -z, feet on y=0) and one atlas (webp, alpha cut-out). Every bone has an identity rest rotation, so poses are plain
rotations about the character's own axes (see src/kit/hero.js).
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

D, OUT, REF = sys.argv[1:4]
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
        'skin': (1024, 1536, 512, 512), 'cap': (1536, 1536, 512, 512), 'ear': (1792, 768, 192, 256)}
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
fat = .0025 * part('upperarm', 'lowerarm') + .0022 * part('hand', 'fing', 'thumb') + .009 * part('thigh') + .007 * part('calf') + .004 * part('foot', 'ball') + .006 * part('pelvis', 'spine')
fat += .003 * part('pelvis', 'spine') * np.exp(-((co[:, 1] - head['spine_02'][1]) / .06) ** 2) * (co[:, 2] > 0)
co = co + normals() * (fat * skinv[:, 0])[:, None]

# a small child's build: narrow shoulders, flat chest, short arms; bones and skin move together
xs_, arms = head['upperarm_l'][0], part('upperarm', 'lowerarm', 'hand', 'fing', 'thumb')
IN, SHORT = .017, .90
SHy, SHz = head['upperarm_l'][1:]


def slim(p, arm):
    q = p.copy()
    high = np.clip((p[..., 1] - head['pelvis'][1] + .05) / .08, 0, 1) * (1 - np.clip((p[..., 1] - head['neck_01'][1] + .012) / .03, 0, 1))
    high = np.maximum(high, arm)
    q[..., 0] -= np.sign(p[..., 0]) * IN * np.clip(np.abs(p[..., 0]) / .075, 0, 1) * high
    joint_ = np.stack([np.sign(p[..., 0]) * (abs(xs_) - IN), 0 * p[..., 0] + SHy, 0 * p[..., 0] + SHz], -1)
    return q + (joint_ - q) * (1 - SHORT) * np.asarray(arm)[..., None]


torso_ = np.clip(1 - arms * 1.6, 0, 1) * np.clip((co[:, 1] - head['pelvis'][1] + .03) / .06, 0, 1) * (1 - np.clip((co[:, 1] - SHy - .01) / .04, 0, 1))
cz_ = head['spine_03'][2]
co[:, 2] = np.where(co[:, 2] > cz_ + .02, co[:, 2] - (co[:, 2] - cz_ - .02) * .45 * torso_, co[:, 2])      # the chest
co = slim(co, np.clip(arms, 0, 1))
head = {b: slim(v[None], np.array([1. if b.startswith(('upperarm', 'lowerarm', 'hand', 'fing', 'thumb')) else 0.]))[0] for b, v in list(head.items())}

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
E, yEye = .060, .810


def curve(knots, t):
    """Smooth line through the knots (Catmull-Rom over their index)."""
    k = np.asarray(knots, float)
    k = np.vstack([2 * k[0] - k[1], k, 2 * k[-1] - k[-2]])
    i = np.clip(t.astype(int), 0, len(k) - 4)
    f = (t - i)[:, None]
    a, b, c, d = k[i], k[i + 1], k[i + 2], k[i + 3]
    return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


#        height, half width, front, back
RING = [(-1.57, .02, .84, .80), (-1.545, .28, 1.02, .54), (-1.46, .56, 1.16, .12), (-1.27, .85, 1.26, -.42), (-1.0, 1.07, 1.34, -.95), (-.62, 1.22, 1.36, -1.40), (-.2, 1.25, 1.35, -1.70),
        (.3, 1.27, 1.42, -1.95), (.8, 1.34, 1.50, -2.10), (1.25, 1.45, 1.47, -2.15), (1.66, 1.32, 1.18, -1.95), (2.0, 1.05, .74, -1.68), (2.22, .66, .24, -1.35), (2.38, .02, -.50, -.56)]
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


EX, EW = .52, .270                                     # eye: middle and half width


def lids(x):
    """Upper and lower edge of the eye opening at |x|, both in E."""
    q = np.clip((x - EX) / EW, -1, 1)                  # -1 = at the nose
    up = .010 * q + .205 * (1 - np.abs(q) ** 2.3) ** .75 * (1 - .10 * q)
    lo = .010 * q - .170 * (1 - np.abs(q) ** 2.0) ** .85 * (1 + .12 * q)
    return up, lo


MW, MY = .215, -.98                                 # mouth: half width and height
mouth = lambda x: MY + .058 * np.clip(np.abs(x) / MW, 0, 1.2) ** 2 - .012 * np.exp(-(x / .07) ** 2)


def sculpt(x, y):
    """How far the features stand out to the front, in E."""
    ax = np.abs(x)
    below = lambda c, su, sd: np.where(y > c, su, sd)
    d = .20 * np.exp(-(x / .135) ** 2 / 2 - ((y + .47) / below(-.47, .150, .112)) ** 2 / 2)          # tip of the nose
    d += .025 * np.exp(-((ax - .165) / .070) ** 2 / 2 - ((y + .515) / below(-.515, .085, .075)) ** 2 / 2)     # its wings
    d += .045 * np.exp(-(x / .12) ** 2 / 2 - ((y + .20) / .20) ** 2 / 2)                              # a low bridge
    d += .035 * bellf(ax, y, 0, -1.07, .34, .23)                                                     # the mouth stands out a little
    m = mouth(x)
    w = np.clip(1 - (ax / (MW * 1.08)) ** 2.4, 0, 1)
    d += .045 * w * np.exp(-((y - m - .062) / .050) ** 2 / 2) * (1 - .25 * np.exp(-(x / .045) ** 2))
    d += .065 * w * np.exp(-((y - m + .080) / .055) ** 2 / 2)
    d -= .060 * np.exp(-((y - m) / .019) ** 2 / 2) * np.clip(1.25 - (ax / MW) ** 6, 0, 1)
    d -= .035 * bellf(ax, y, MW * 1.12, MY + .03, .055, .07)                                         # corners
    d -= .035 * bellf(x, y, 0, -.80, .040, .085)                                                     # philtrum
    d += .125 * bellf(ax, y, .72, -.84, .30, .30)                                                    # full cheeks
    d -= .060 * bellf(ax, y, .27, -.02, .11, .13) + .030 * bellf(ax, y, .55, .20, .30, .09)
    d += .050 * bellf(ax, y, EX, 0, .27, .17)                                                        # the eyeball under the lids
    up, lo = lids(ax)
    ins = np.clip(np.minimum(up - y, y - lo) / .030 + .3, 0, 1) * (np.abs(ax - EX) < EW)
    d -= .030 * ins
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
for m in (1, -1):                    # ears: shallow cups that stand off the head to the back
    a, b = np.meshgrid(np.linspace(0, 2 * np.pi, 25), np.linspace(0, 1, 8))
    pz, py = b * np.cos(a), b * np.sin(a)
    q = np.stack([m * (1.235 + .17 * (pz + 1) + .06 * np.sin(b * np.pi * .9) ** 2 - .05 * (b > .95)), -.38 + .49 * py - .03 * pz, -.60 - .30 * pz], -1)
    grid(world(q), np.stack([.5 + .5 * pz, .5 - .5 * py], -1), rigid(q[..., 0].size, 'head').reshape(q.shape[:2] + (-1,)), 'ear')
print('chin', yEye - 1.57 * E, 'crown', yEye + 2.38 * E)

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
TX0, TW, TY0, TH = -.17, .34, yW - .02, yS + .075 - (yW - .02)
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
hem = yHem - .008 * np.maximum(0, np.cos(ang * 4 + .7)) ** 2 + .004
prev = None
for t in rt:
    y = yW + .006 + (yHem - yW) * t
    r = section(cloth[torso], 1, y, .014, ang, [0, cz]) + .004
    flare = .002 + .092 * t ** 1.3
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
ridge = ridge[ridge[:, 1] < yS + .034]
crest = ridge[np.argmax(ridge[:, 1])]
VX = lambda y: np.interp(y, [yW, yS, crest[1]], [.026, .053, .061])   # the trim that runs in a V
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
    wide = .043 * smooth(np.minimum(s2 / .05, (dist[-1] - s2) / .05) * .6 + .4)
    for layer, scale in ((0, 1.1), (1, .78), (2, .46)):
        rowsL = []
        ph = np.cumsum(1 + .5 * np.sin(s2 * 70 + layer * 2.1 + m)) * (s2[1] - s2[0]) * 2 * np.pi / (.034 + .004 * layer) + layer * 2
        for t in np.linspace(0, 1, 6):
            wave = np.sin(ph) * .0036 * t ** 1.3
            rowsL.append(line + out * (wide * scale * t * (1 + .10 * np.sin(ph * .37)))[:, None] + tan * (np.cos(ph) * .0045 * t)[:, None]
                         + up * (.002 + .003 * layer + wave + .005 * t * (1 - t * .8))[:, None] - np.array([0, 1, 0]) * (.020 * t * t))
        L = np.array(rowsL)
        if m > 0 and layer == 0:
            FLOUNCE = L
        if layer < 2:
            grid(L, np.stack(np.broadcast_arrays(s2[None] / dist[-1], np.linspace(.03, .97, 6)[:, None]), -1), np.repeat(lw[None], 6, 0), 'lace')

# ---------- hair: over the crown it is part of the head; from the clips back it is a shell of its own that hangs to the shoulders
#         height, front edge (x, z), widest, back
SHELL = [(2.05, .80, .55, 1.04, -1.70), (1.53, 1.24, .55, 1.46, -2.03), (1.2, 1.36, .35, 1.60, -2.20), (.6, 1.34, .05, 1.70, -2.32), (.2, 1.32, -.25, 1.74, -2.38), (-.2, 1.36, -.85, 1.76, -2.42), (-.8, 1.34, -.88, 1.84, -2.44),
         (-1.4, 1.12, -.55, 1.92, -2.42), (-1.8, 1.02, -.12, 1.94, -2.34), (-2.3, 1.06, .20, 1.88, -2.20), (-2.95, 1.10, .10, 1.62, -1.90)]
SH = curve(SHELL, np.linspace(0, len(SHELL) - 1, 600))
SHT = np.minimum.accumulate(SH[:, 0])


def shell(t, a, lift=0.):
    """Point of the hair at height t; a runs from the front edge on her left (0) round the back (.5) to the right (1)."""
    xe, ze, wx, zb = (np.interp(-t, -SHT, SH[:, k]) for k in range(1, 5))
    xe = xe - .07 * (t > 0)
    q = np.minimum(a, 1 - a) * 2
    zw = -1.3
    f = np.clip(q / .3, 0, 1)
    g = np.clip((q - .3) / .7, 0, 1) * np.pi / 2
    x = np.where(q < .3, xe + (wx - xe) * np.sin(f * np.pi / 2), wx * np.cos(g) ** .85)
    z = np.where(q < .3, ze + (zw - ze) * f ** .8, zw + (zb - zw) * np.sin(g) ** .95)
    n = np.stack([x, 0 * x + .7 * np.clip(t - 1, 0, 1), z + .7], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9
    sg = np.where(a < .5, 1, -1)
    return (np.stack([x, t + 0 * x, z], -1) + n * np.asarray(lift)[..., None]) * np.stack([sg, 1 + 0 * sg, 1 + 0 * sg], -1)


tips = lambda a: -2.05 - .62 * smooth(np.minimum(a, 1 - a) * 3.2)
nH = 65
ca = np.linspace(0, 1, nH)
cv = np.linspace(0, 1, 26)
capT = lambda v, a: 1.9 + (tips(a) + .10 - 1.9) * v
G = shell(capT(cv[:, None], ca[None]), ca[None] + 0 * cv[:, None], .03 * smooth(cv * 5)[:, None] + 0 * ca[None])
grid(world(G), np.stack(np.broadcast_arrays(ca[None], cv[:, None]), -1), rigid(G[..., 0].size, 'head').reshape(G.shape[:2] + (-1,)), 'cap')


def lock(a0, t0, t1, lift, wide, tex, n=13, sway=.03):
    """A ribbon of hair from height t0 to t1. tex: which strip of the hair tile."""
    s_ = np.linspace(0, 1, n)
    t = t0 + (t1 - t0) * s_
    a = a0 + sway * np.sin(t * rng.uniform(1.4, 2.4) + rng.uniform(0, 6.3)) * s_
    w_ = wide * np.interp(s_, [0, .3, 1], [.7, 1, .85])
    lf = lift * np.interp(s_, [0, .3, 1], [.02, .8, 1.2])
    L = np.stack([shell(t, np.clip(a + e * w_ / 11, 0, 1), lf + (.03 if e == 0 else 0)) for e in (-1, 0, 1)], 1)
    uv = np.stack(np.broadcast_arrays((tex + .02 + np.array([0, .5, 1])[None] * .96) / 8, .004 + .985 * s_[:, None]), -1)
    grid(world(L), uv, rigid(n * 3, 'head').reshape(n, 3, -1), 'hair')


for i in range(84):
    a0 = (i + rng.uniform(.1, .9)) / 84
    lock(a0, rng.uniform(1.2, 1.9), tips(a0) + rng.uniform(-.12, .30), rng.uniform(.04, .16), rng.uniform(.26, .44), rng.integers(0, 6))
for m in (0, 1):                     # wisps in front of the ears and along the front edge
    for i in range(7):
        lock(abs(m - rng.uniform(.015, .07)), rng.uniform(.2, 1.1), rng.uniform(-2.4, -1.4), rng.uniform(.02, .12), rng.uniform(.14, .24), rng.integers(6, 8), sway=.04)


# ---------- star clips: open stars of bent wire, one on her right side and two on the left
def star(m, t, z, size, turn):
    r = np.array([np.interp(t, Rf[2000:, 0], Rf[2000:, k]) for k in range(4)])
    th = np.linspace(.2, 2.6, 400)
    x, zz = ring(r[None] * np.ones((400, 1)), th)
    ax_ = np.linspace(0, .5, 400)
    sh = shell(np.full(400, t), ax_, .05)
    c = np.array([max(np.interp(-z, -zz, x), np.interp(-z, -sh[:, 2], sh[:, 0]) if z < sh[0, 2] else 0) + .05, t, z])
    f = np.array([c[0], .75 * (t - .35), .55 * (z + .55)])
    f /= np.linalg.norm(f)
    c, f = c * [m, 1, 1], f * [m, 1, 1]
    ex = np.cross([0, 1, 0], f)
    ex /= np.linalg.norm(ex)
    ey = np.cross(f, ex)
    a = np.linspace(0, 2 * np.pi, 11) + turn
    rad = np.where(np.arange(11) % 2, .50, 1) * size
    rim = c + (np.cos(a) * rad)[:, None] * ex + (np.sin(a) * rad)[:, None] * ey
    out_ = (rim - c) / np.linalg.norm(rim - c, axis=1, keepdims=True)
    g = np.array([rim + (out_ * np.cos(b) + f * np.sin(b)) * .036 for b in np.linspace(0, 2 * np.pi, 6)])
    grid(world(g), np.full(g.shape[:2] + (2,), .5), rigid(66, 'head').reshape(6, 11, -1), 'clip')


for m, t, z, turn in ((-1, 1.28, .10, .3), (1, 1.52, .08, .5), (1, 1.02, -.20, 1.1)):
    star(m, t, z, .25, turn)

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
        r = section(F, 2, zz, .013, a, c) + .0072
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


# ---------- the two sheets
sheet = lambda n: np.asarray(Image.open(f'{REF}/{n}.png').convert('RGB')).astype(np.float32)
BODY, FACE = sheet('body'), sheet('head')


def sample(im, x, y):
    x, y = np.clip(x, 0, im.shape[1] - 1.01), np.clip(y, 0, im.shape[0] - 1.01)
    i, j = x.astype(int), y.astype(int)
    f, g = (x - i)[..., None], (y - j)[..., None]
    return (im[j, i] * (1 - f) + im[j, i + 1] * f) * (1 - g) + (im[j + 1, i] * (1 - f) + im[j + 1, i + 1] * f) * g


def spread(m, r):
    return np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * r + 1))) > 127


white = lambda im: im.min(-1) > 236
clipm = spread((FACE[..., 0] > 170) & (FACE[..., 1] - FACE[..., 2] > 18) & (FACE[..., 0] - FACE[..., 1] > 62) & (np.arange(1024)[:, None] < 320), 5)     # the clips are modelled: hair in their place
j, i = np.where(clipm)
FACE[j, i] = FACE[j % 200 + 350, 1330 + i % 140]
EP = 158.                             # pixels between the eyes
sideY = lambda t: np.interp(-t, [-2.39, -1.5, 0, .65, 1.095, 1.74, 2.9], [40, 172, 411, 513, 574, 677, 880])
sideX = lambda z: 1235 - (z + .60) * EP

# ---------- skin of the body: even, warm
paste('skin', 'skins/textures/young_lightskinned_female_diffuse3.png')
x, y, w, h = TILE['skin']
a = np.asarray(atlas.crop((x, y, x + w, y + h))).astype(np.float32).copy()
SKIN = np.array([227, 172, 146], np.float32)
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
Z = Z + sculpt(X, Y) * fr
fx_, fy_ = 422 + X * EP, 422 - Y * EP
sx_, sy_ = sideX(Z), sideY(Y)
sx_ = np.where(np.abs(Y) < .4, np.maximum(sx_, 1015), sx_)
cf, cs = sample(FACE, fx_, fy_), sample(FACE, sx_, sy_)
jaw = (Y < -.75) & (Z > -1) & (cs.sum(-1) < 400)
cs[jaw] = SKIN * .92
cf[(Y < -.7) & (AX > .5) & (cf.sum(-1) < 430)] = SKIN * .92
wf = 1 - smooth((AX - .97) / .22)
wf = np.where(np.cos(ANG(gu)) > .1, wf, 0)
okf = ~spread(white(FACE), 5)[np.clip(fy_, 0, 1023).astype(int), np.clip(fx_, 0, 1535).astype(int)]
oks = ~spread(white(FACE), 5)[np.clip(sy_, 0, 1023).astype(int), np.clip(sx_, 0, 1535).astype(int)]
eye_ = (AX > .2) & (AX < .8) & (np.abs(Y) < .2)
wf = np.where(okf | eye_, wf, 0)
ws_ = np.where(oks, 1 - wf, 0)
ws_ = np.where(wf > .99, 0, ws_)
HAIR = np.array([46, 37, 34], np.float32)
rest = np.where((Y > .3)[..., None] | (Z < -.9)[..., None], HAIR, SKIN * .92)
tot = wf + ws_
a = np.where(tot[..., None] > .01, (cf * wf[..., None] + cs * ws_[..., None]) / np.maximum(tot, .01)[..., None], rest)
soft = np.asarray(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(16))).astype(np.float32)
k = (smooth((AX - .70) / .2) * smooth((-.35 - Y) / .25) * smooth((Z + .35) / .2))[..., None]
a = a * (1 - k) + soft * k                       # where the two views meet on the cheek
k = smooth((-1.44 - Y) / .10)[..., None]
a = a * (1 - k) + SKIN * .90 * k                 # under the chin
k = smooth((-.95 - Z) / .15)[..., None]
a = a * (1 - k) + np.where((Y > -.55)[..., None], HAIR, SKIN * .8) * k                       # the back of the head is under the hair

# ---------- the face itself is a drawn one: hair and fringe stay from the sheet, skin and features are painted
def tint(mask, col, k=1):
    global a
    m = (np.clip(mask, 0, 1) * k)[..., None]
    a = a * (1 - m) + np.array(col, np.float32) * m


edge = lambda d, s_=.010: np.clip(d / s_ + .5, 0, 1)
SKINF = np.array([242, 192, 164], np.float32)
keep_ = np.maximum(smooth((Y - .46) / .10), smooth((Y - .24) / .05) * (1 - smooth((AX - .16) / .10)) * (X < .10))     # the fringe
keep_ = np.maximum(keep_, smooth((.40 - Z) / .25) * smooth((Y + .75) / .3))           # hair in front of the ears
keep_ = np.where(np.cos(ANG(gu)) < -.2, 1, keep_)
r = np.clip(a.sum(-1) / (SKIN.sum() * .94), 0, 1)
r = smooth((r - .38) / .44)[..., None]
hairy = a * .92 * (1 - r) + SKINF * r
strand_ = sample(FACE, 1334 + (X * 52 + 66 + 3 * np.sin(Y * 4)) % 132, 350 + (2.3 - Y) * 95) * .9
strand_ = strand_ * (1 + .55 * np.exp(-((Y - 1.35 - .05 * np.sin(X * 23)) / .16) ** 2))[..., None]      # light on the crown
wave = .5 - .5 * np.cos(X * 17 + 1.2 * np.sin(X * 5 + .6))
comb = .34 + .19 * wave ** 1.5 + .05 * np.sin(X * 61) * wave - .42 * smooth((AX - .84) / .34)
full_ = smooth((Y - comb) / .05)[..., None]
part_ = (np.exp(-((X + .10 * (2.2 - Y)) / .018) ** 2) * smooth((Y - 1.75) / .15))[..., None]
strand_ = strand_ * (1 - .5 * part_) + SKINF * .5 * part_
hairy = hairy * (1 - full_) + strand_ * full_
keep_ = np.maximum(np.where(Z > .35, 0, keep_), full_[..., 0])
a = SKINF * (1 - keep_[..., None]) + hairy * keep_[..., None]
back_ = (smooth((-.95 - Z) / .15) * (Y > -.55))[..., None]
a = a * (1 - back_) + HAIR * back_
tint(np.clip((-1.30 - Y) / .25, 0, 1), (222, 160, 132), .4)
tint(bellf(X, Y, 0, .60, .9, .16) * fr * (1 - keep_), (222, 164, 136), .30)
tint(bellf(AX, Y, .80, -.62, .25, .19) * fr, (246, 142, 132), .62)                       # rosy cheeks
tint(bellf(X, Y, 0, -.47, .10, .07) * fr, (246, 158, 138), .50)
tint(bellf(X, Y, -.03, -.41, .035, .028) * fr, (255, 230, 214), .60)
tint(np.exp(-((Y + .565 + .05 * (AX / .1) ** 2 * -1) / .012) ** 2) * edge(.095 - AX, .05) * fr, (206, 128, 106), .55)     # just the shade under a button nose
ml = mouth(X)
q = np.clip(AX / MW, 0, 1)
up = ml + .050 * (1 - q ** 1.6) - .016 * np.exp(-(X / .035) ** 2)
lo = ml - .085 * (1 - q ** 2.2)
tint(edge(up - Y, .022) * edge(Y - lo, .026) * edge(MW - AX, .02) * fr, (234, 120, 122), .85)
tint(bellf(X, Y, -.03, MY - .045, .06, .010) * fr, (255, 214, 208), .60)
tint(np.exp(-((Y - ml) / .013) ** 2) * edge(MW * 1.12 - AX, .05) * fr, (150, 66, 66), .85)
tint(bellf(AX, Y, MW * 1.16, MY + .070, .022, .022) * fr, (214, 132, 116), .5)
ue, le = lids(AX)
qe = (AX - EX) / EW
wi = np.abs(qe) < 1
opening = edge(ue - Y, .012) * edge(Y - le, .012) * edge(1 - np.abs(qe), .05)
tint(np.exp(-((Y - ue - .060) / .011) ** 2) * np.clip(1.0 - np.abs(qe) ** 4, 0, 1) * fr, (196, 122, 100), .55)
tint(opening * fr, (252, 249, 246))
IX, IY, IRX, IRY = EX - .012, .012, .172, .200
ri = np.hypot((AX - IX) / IRX, (Y - IY) / IRY)
tint(opening * edge(1 - ri, .08) * fr, (38, 22, 18))
tint(opening * edge(.90 - ri, .14) * fr, (74, 42, 30))
tint(opening * bellf(AX, Y, IX, IY - .095, .10, .055) * edge(.84 - ri, .10) * fr, (150, 92, 60), .85)
tint(opening * edge(.50 - ri, .08) * fr, (20, 12, 11))
tint(opening * np.clip((Y - ue + .060) / .06, 0, 1) * fr, (40, 24, 22), .45)
tint(edge(.050 - np.hypot(X - np.sign(X) * IX + .052, Y - IY - .078), .012) * fr, (255, 255, 255))
tint(edge(.022 - np.hypot(X - np.sign(X) * IX - .060, Y - IY + .070), .012) * fr, (240, 232, 228), .9)
tint(np.exp(-((Y - ue - .004) / (.017 + .007 * (qe + 1))) ** 2) * edge(1.05 - np.abs(qe), .08) * fr, (44, 26, 22), .97)
for c in (.45, .68, .88):            # three lashes at the outer corner
    bx, by = EX + c * EW, lids(np.array(EX + c * EW))[0]
    dx, dy = .030 + .035 * c, .050
    s_ = np.clip(((AX - bx) * dx + (Y - by) * dy) / (dx * dx + dy * dy), 0, 1)
    tint(edge(.011 * (1.15 - s_) - np.hypot(AX - bx - s_ * dx, Y - by - s_ * dy), .007) * fr, (44, 26, 22), .95)
xb = (AX - .52) / .20
bl = .400 + .030 * (1 - xb ** 2)
tint(np.clip(1.1 - np.abs(xb) ** 4, 0, 1) * np.exp(-((Y - bl) / .024) ** 2) * fr, (112, 74, 58), .62)
f = Image.fromarray(np.clip(a, 0, 255).astype(np.uint8)).convert('RGBA')
atlas.paste(f, TILE['face'][:2])
# ears and the shell of hair, from the side view
x, y, w, h = TILE['ear']
gu, gv = np.meshgrid((np.arange(w) + .5) / w * 2 - 1, 1 - (np.arange(h) + .5) / h * 2)
c = sample(FACE, 1233 + gu * .29 * EP, 472 - gv * .475 * EP)
dark = (c.sum(-1) < 300) & (np.hypot(gu, gv) > .7)
c[dark] = SKIN * .85
atlas.paste(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).convert('RGBA'), (x, y))
x, y, w, h = TILE['cap']
ga, gv = np.meshgrid((np.arange(w) + .5) / w, (np.arange(h) + .5) / h)
T_ = capT(gv, ga)
q = np.minimum(ga, 1 - ga) * 2
edgeX = np.interp(-T_, [-2, -1.53, -1.2, -.6, -.2, .2, .8, 1.4, 1.8, 2.3, 3], [1110, 1120, 1125, 1165, 1215, 1300, 1300, 1290, 1240, 1180, 1300])
c = sample(FACE, edgeX + 12 + (1492 - edgeX - 12) * q ** .9, np.minimum(sideY(T_), 850))
bad = (c.min(-1) > 110)[..., None]
c = np.where(bad, HAIR + 14, c)
fine_ = np.interp(np.arange(w), np.linspace(0, w, 150), rng.uniform(0, 1, 150))[None]
al = np.where(gv < .985 - fine_ * .12, 255, 0)
atlas.paste(Image.fromarray(np.dstack([np.clip(c * .85, 0, 255), al]).astype(np.uint8), 'RGBA'), (x, y))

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


# ---------- skirt: the front and the back of the sheet, each unrolled over half of the cloth
def run(row, c):
    """Left and right end of the figure in one row of the sheet, going out from column c."""
    m = np.convolve(~white(BODY[row]), np.ones(7), 'same') > 0
    l = r = c
    while l > 0 and m[l]:
        l -= 1
    while r < BODY.shape[1] - 1 and m[r]:
        r += 1
    return l + 4, r - 4


w, h = 2048, 640
YT, rows_ = 400, np.arange(394, 790)
out_ = np.zeros((h, w, 4), np.float32)
phi = np.pi / 2 - (np.arange(w) + .5) / w * 2 * np.pi          # 0 = in front, + = to her left
phi = (phi + np.pi) % (2 * np.pi) - np.pi
for c0, half, sg, off in ((287, [(400, 92), (435, 106), (475, 122), (515, 135), (555, 147), (595, 157), (635, 168), (675, 176), (715, 185), (790, 186)], 1, 0), (1249, [(400, 88), (435, 105), (475, 121), (515, 134), (555, 145), (595, 159), (635, 169), (675, 179), (715, 188), (790, 189)], -1, np.pi)):
    ps = (phi - off + np.pi) % (2 * np.pi) - np.pi
    col = np.abs(ps) <= np.pi / 2
    xr = ps / (np.pi / 2)                                       # her left is on the right of the front view, on the left of the back view
    solid = ~spread(white(BODY[:800]), 0)
    hw7 = np.interp(740, *zip(*half))
    cx_ = np.clip(c0 + xr * hw7 * .97, 0, 1535).astype(int)
    bot = np.array([max(np.where((BODY[700:780, i].min(-1) < 236) & (BODY[700:780, i, 0] - BODY[700:780, i, 2] < 62))[0].max(initial=30) + 700, 730) for i in cx_])
    bot = np.minimum(np.asarray(Image.fromarray(bot[None].astype(np.uint8 if False else np.int32)).resize((w, 1))).ravel(), 772)
    vv = (np.arange(h) + .5)[:, None] / h
    yy = YT + (bot[None] - YT) * np.minimum(vv / .97, 1.02)
    hh_ = np.interp(yy, *zip(*half))
    c = sample(BODY, c0 + xr[None] * hh_ * .955, yy)
    skin_ = (c[..., 0] - c[..., 2] > 58) & (c[..., 1] - c[..., 2] > 12) & (c[..., 0] - c[..., 1] > 24) & (vv > .9)
    c = np.where(skin_[..., None], [236, 222, 200], c) * [.99, .95, .88]
    a = np.dstack([c, np.where(vv > .972 - .018 * (1 - np.abs(np.sin(np.arange(w) * np.pi / 64)))[None], 0, 255)])
    out_[:, col] = a[:, col]
put_tile('skirt', Image.fromarray(np.clip(out_, 0, 255).astype(np.uint8), 'RGBA'))

# ---------- top: the sheet seen from the front and from the back, laid straight on the cloth
w, h = 1024, 512
out_ = np.zeros((h, w, 4), np.float32)
yy = TY0 + (1 - (np.arange(h) + .5) / h) * TH
MM = .00082                          # metres to a pixel of the sheet
for side in (1, -1):
    xx = TX0 + (np.arange(w // 2) + .5) / (w // 2) * TW
    X_, Y_ = np.meshgrid(xx, yy)
    by = np.interp(-Y_, [-crest[1] - .02, -crest[1], -yN, -yW, -yW + .03], [232, 246, 284, 393, 425])
    c = sample(BODY, (288 if side > 0 else 1249) + X_ / MM, by)
    if side > 0:                     # the chest is sharper in the picture of the head
        k = smooth((326 - by) / 8)[..., None]
        c = c * (1 - k) + sample(FACE, 422 + X_ / MM * 3, 877 + (by - 283) * 3) * k
    skin_ = (c[..., 0] - c[..., 2] > 48) & (c[..., 1] - c[..., 2] > 12) & (c[..., 0] - c[..., 1] > 20)
    bad = spread(skin_ | white(c) & (np.abs(X_) > .07) | (c.sum(-1) < 330), 1)
    c = np.where(bad[..., None], [232, 218, 196], c) * [.99, .95, .88]
    neck = yN if side > 0 else yS - .012
    hole = xA + np.clip((yS - .012 - Y_) / .03, 0, 1) ** 2 * .05
    al = ~((np.abs(X_) < xN) & (Y_ > neck) | (np.abs(X_) > hole) | (Y_ > crest[1] - .001))
    sl = slice(0, w // 2) if side > 0 else slice(w // 2, w)
    out_[:, sl] = np.dstack([c, al * 255.])
put_tile('top', Image.fromarray(np.clip(out_, 0, 255).astype(np.uint8), 'RGBA'))

# ---------- lace, shorts, clips
x, y, w, h = TILE['lace']               # the flounce: every texel looks up where it hangs, in front or behind
gu, gv = np.meshgrid((np.arange(w) + .5) / w * (FLOUNCE.shape[1] - 1), np.clip((np.arange(h) + .5) / h - .03, 0, .94) / .94 * (FLOUNCE.shape[0] - 1))
q = sample(FLOUNCE, gu, gv)
by = np.interp(-q[..., 1], [-crest[1] - .02, -crest[1], -yN, -yW, -yW + .03], [238, 248, 284, 393, 425])
ch, cb, cr = sample(FACE, 422 + q[..., 0] / MM * 3, 877 + (by - 283) * 3), sample(BODY, 288 + q[..., 0] / MM, by), sample(BODY, 1249 - q[..., 0] / MM, by)
c = np.where((by < 326)[..., None], ch, cb)
c = np.where((np.arange(w)[None] < w * .56)[..., None], c, cr)
bad = spread((c[..., 0] - c[..., 2] > 40) | white(c) & (c.min(-1) > 250) | (c.sum(-1) < 480), 1)
c = np.where(bad[..., None], [240, 234, 222], c)
u, v = np.arange(w)[None] / w, np.arange(h)[:, None] / h
al = np.where(v > .9 + .08 * np.abs(np.sin(u * np.pi * 40)), 0, 255)
atlas.paste(Image.fromarray(np.dstack([np.clip(c, 0, 255), al]).astype(np.uint8), 'RGBA'), (x, y))
for t, c in (('plain', (244, 238, 222, 255)), ('clip', (240, 104, 44, 255))):
    put_tile(t, canvas(t, c)[0])

# ---------- hair: eight strips of strands from the side view (six full ones, two thin ones)
x, y, w, h = TILE['hair']
sw = w // 8
for i in range(8):
    gx, gy = np.meshgrid(np.arange(sw), np.arange(h))
    x0 = 1310 + (i % 6) * 22
    c = sample(FACE, x0 + gx * .62 + gy * .02, 300 + gy * 1.35)
    c = np.where((c.min(-1) > 110)[..., None], HAIR + 14, c)
    v = (np.arange(h)[:, None] + .5) / h
    al = np.zeros((h, sw))
    px_ = np.arange(sw)[None]
    for _ in range(13 if i < 6 else 4):
        c0, end = rng.uniform(.08, .92) * sw, rng.uniform(.62, .97)
        r = (rng.uniform(9, 17) if i < 6 else rng.uniform(5, 9)) * np.clip((end - v) / .3, 0, 1) ** .7
        al = np.maximum(al, np.abs(px_ - c0 - rng.normal(0, .06) * sw * v ** 2) < r)
    al = al * np.clip(np.minimum(px_, sw - 1 - px_) / 2, 0, 1) * (np.abs(px_ - sw / 2) < sw * np.interp(v, [0, .12], [.12, .5]))
    atlas.paste(Image.fromarray(np.dstack([np.clip(c * .85, 0, 255), al * 255]).astype(np.uint8), 'RGBA'), (x + i * sw, y))

# ---------- sandals: the side view, laid round the foot; u runs from the heel to the toe, v round it from sole to sole
x, y, w, h = TILE['shoe']
SHOE = BODY[885:1003, 636:826].copy()
SHOE[0:52, 80:140][(SHOE[0:52, 80:140, 1] > 95) & (SHOE[0:52, 80:140, 2] > 150)] = [226, 58, 142]         # a plain strap
gu, gv = np.meshgrid((np.arange(w) + .5) / w * (S.shape[0] - 1), (np.arange(h) + .5) / h * (S.shape[1] - 1))
hy = sample(S[..., 1:2], gv, gu)[..., 0]
hz_ = sample(S[..., 2:3], gv, gu)[..., 0]
px_ = 186 - (hz_ - S[..., 2].min()) / np.ptp(S[..., 2]) * 180
px_ = np.clip(px_, 14, 176)
bg = white(SHOE)
top = np.array([np.where(~bg[:, i])[0].min(initial=100) for i in range(SHOE.shape[1])]) + 5
hc_ = np.clip((hy - S[..., 1].min()) / np.maximum(hy.max(0) - S[..., 1].min(), .01), 0, 1)
py = 112 + (top[np.clip(px_, 0, 189).astype(int)] - 112) * hc_ ** 1.15
c = sample(SHOE, px_, py)
c = np.where((c[..., 0] - c[..., 1] < 70)[..., None], c * [.96, .85, .82], c)
atlas.paste(Image.fromarray(np.clip(c, 0, 255).astype(np.uint8)).convert('RGBA'), (x, y))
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
