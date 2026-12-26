#!/usr/bin/env python3
"""Build public/models/hero.glb (the player character) from the MakeHuman core assets.

The core assets (base mesh, targets, rig, clothes, hair, skins) are CC0:
https://static.makehumancommunity.org/about/license.html
Source used: the `data` folder of Ubuntu's makehuman-data 1.1.1 package.

  python3 -I scripts/hero_build.py <makehuman data dir> public/models/hero.glb

The figure is a small girl. Dress, hair, sandals and hair clips are modelled and painted here, not taken from a photo.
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
CHUBBY = .8
TARGETS['macrodetails/universal-female-baby-averagemuscle-averageweight'] -= CHUBBY
TARGETS['macrodetails/universal-female-baby-averagemuscle-maxweight'] = CHUBBY
HEAD = 1.17    # head against body: a small child's is large
HEIGHT = .92
AW, AH = 2048, 2048
# atlas tiles: x, y, w, h in pixels
TILE = {'skirt': (0, 0, 2048, 640), 'hair': (0, 640, 1024, 384), 'shoe': (1024, 640, 512, 384), 'lace': (1536, 640, 512, 128),
        'plain': (1536, 768, 128, 128), 'clip': (1664, 768, 128, 128), 'skin': (0, 1024, 1024, 1024), 'top': (1024, 1024, 1024, 512),
        'eye': (1024, 1536, 256, 256), 'lash': (1536, 1536, 256, 256)}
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

# softer features: scale the face about a point, fading out over `size` metres (eyeballs, lashes and brows follow their skin)
skinv = np.zeros((len(co), 1))
skinv[bodyv] = 1


def warp(c, size, scale, shift=(0, 0, 0), only=1):
    global co
    g = np.exp(-(((co - c) / size) ** 2).sum(1) / 2)[:, None] * hw * only
    co = co + g * ((co - c) * (np.array(scale) - 1) + shift)


front = lambda y: co[bodyv][(np.abs(co[bodyv][:, 1] - y) < .004) & (np.abs(co[bodyv][:, 0]) < .01)][:, 2].max()
eyec = {m: co[np.unique(base['fvert'][base['group'] == groups.index(f'helper-{m}-eye')])].mean(0) for m in 'lr'}
eyey, eyez, eyex = eyec['l'][1], eyec['l'][2], abs(eyec['l'][0])
U = (HEIGHT - eyey) / .12            # size of this head against the one the numbers below were tried on
bi = base['group'] == groups.index('body')
vi, ti = base['fvert'][bi].ravel(), base['texco'][base['fuvs'][bi].ravel()]
mouthin = (ti[:, 0] > .74) & (ti[:, 0] < .94) & (ti[:, 1] < .145)     # inside of the mouth
skinq = base['fvert'][bi][~mouthin.reshape(-1, 4).all(1)]
quads = lambda f: np.concatenate([f[:, [0, 1, 2]], f[f[:, 3] != f[:, 0]][:, [0, 2, 3]]])
STEP = .0003


def depth(pos, tris, x0, y0, n):
    zb = np.full((n, n), -9.)
    for t in tris:
        q = pos[t]
        i0, j0 = np.floor((q[:, :2].min(0) - [x0, y0]) / STEP).astype(int)
        i1, j1 = np.ceil((q[:, :2].max(0) - [x0, y0]) / STEP).astype(int) + 1
        i0, j0, i1, j1 = max(i0, 0), max(j0, 0), min(i1, n), min(j1, n)
        if i0 >= i1 or j0 >= j1:
            continue
        gx, gy = np.meshgrid(x0 + np.arange(i0, i1) * STEP, y0 + np.arange(j0, j1) * STEP)
        a, b = q[1] - q[0], q[2] - q[0]
        det = a[0] * b[1] - a[1] * b[0]
        if abs(det) < 1e-12:
            continue
        u = ((gx - q[0, 0]) * b[1] - (gy - q[0, 1]) * b[0]) / det
        v = ((gy - q[0, 1]) * a[0] - (gx - q[0, 0]) * a[1]) / det
        z = np.where((u >= -.01) & (v >= -.01) & (u + v <= 1.01), q[0, 2] + u * a[2] + v * b[2], -9)
        zb[j0:j1, i0:i1] = np.maximum(zb[j0:j1, i0:i1], z)
    return zb


def crease():
    """The line where the lips meet, found as the sharpest fold in front of the jaw: x and y, corner to corner."""
    n, x0, y0 = 200, -.03 * U, eyey - .0865 * U
    t = quads(skinq)
    t = t[(np.abs(co[t][:, :, 1].mean(1) - eyey + .054 * U) < .035 * U) & (co[t][:, :, 2].mean(1) > front(eyey) - .05 * U)]
    z = np.maximum(depth(co, t, x0, y0, n), .02)
    z = (z[:-2] + z[1:-1] + z[2:]) / 3
    fold = z[:-8] + z[8:] - 2 * z[4:-4]
    lo, hi = int((.0195 * U) / STEP) - 5, int((.0440 * U) / STEP) - 5
    k = fold[lo:hi].argmax(0)
    good = fold[lo:hi].max(0) > .0007
    c = np.arange(n)[good & (np.abs(x0 + np.arange(n) * STEP) < .0265 * U)]
    return x0 + c * STEP, y0 + (k[c] + lo + 5) * STEP


cx_, cy_ = crease()
ym, xm, yc = np.interp(0, cx_, cy_), np.abs(cx_).max(), (cy_[0] + cy_[-1]) / 2
print('eye', eyey, eyex, 'mouth', ym, 'corner', xm, yc, 'U', U)
yn = eyey + (ym - eyey) * .52
for m in (1, -1):                    # round cheeks, low and full
    warp([m * .040 * U, (yn + ym) / 2 - .004 * U, front(yn) - .030 * U], .020 * U, (1.10, 1.06, 1.05), (m * .0025 * U, 0, .0045 * U))
for m in 'lr':
    warp(eyec[m], .021 * U, (1.40, 1.90, 1.12), (-.0022 * U * np.sign(eyec[m][0]), 0, 0))
    warp(eyec[m] + np.array([0, .009, .008]) * U, .0095 * U, (1, 1, 1), (0, .0092 * U, 0), skinv)    # lids open wider
    warp(eyec[m] + np.array([0, -.009, .008]) * U, .007 * U, (1, 1, 1), (0, -.0022 * U, 0), skinv)
warp([0, yn, front(yn)], .0125 * U, (.50, .52, .52), (0, .0030 * U, 0))
warp([0, yn - .003 * U, front(yn) - .004 * U], .007 * U, (.8, .45, .9), (0, .0012 * U, 0))   # nostrils: hardly seen from the front          # a button nose
warp([0, (eyey + yn) / 2, front((eyey + yn) / 2)], .012 * U, (.9, 1, .75))   # low bridge
warp([0, ym, front(ym)], .015 * U, (.72, .80, .85), (0, .0062 * U, 0))           # small mouth
cx_, cy_ = crease()
ym, xm, yc = np.interp(0, cx_, cy_), np.abs(cx_).max(), (cy_[0] + cy_[-1]) / 2
for m in (1, -1):
    warp([m * xm, yc, front(ym) - .008 * U], .0095 * U, (1, 1, 1), (0, ym - yc + .0029 * U, -.001 * U))   # a small smile



# plump arms, legs and belly: push the skin out along its normal
def normals():
    n, t = np.zeros_like(co), quads(base['fvert'][bi])
    c = np.cross(co[t[:, 1]] - co[t[:, 0]], co[t[:, 2]] - co[t[:, 0]])
    for k in range(3):
        np.add.at(n, t[:, k], c)
    return n / (np.linalg.norm(n, axis=1, keepdims=True) + 1e-12)


part = lambda *names: W[:, [i for i, b in enumerate(order) if b.startswith(names)]].sum(1)
fat = .009 * part('upperarm', 'lowerarm') + .0022 * part('hand', 'fing', 'thumb') + .009 * part('thigh') + .011 * part('calf') + .004 * part('foot', 'ball') + .006 * part('pelvis', 'spine')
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
for tile, f in (('eye', 'eyes/low-poly/low-poly'),):
    refs, wts, off, _ = read_clo(f'{D}/{f}.mhclo')
    z = np.load(f'{D}/{f}.npz')
    pos = (co[refs] * wts[..., None]).sum(1) + off
    add(pos, z['fvert'], z['fuvs'], z['texco'], rigid(len(pos), 'head'), tile)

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
keep &= ~((uvq[:, 0] > .74) & (uvq[:, 0] < .94) & (uvq[:, 1] < .145))   # inside of the mouth
add(co, fv, base['fuvs'], base['texco'], W, 'skin', keep)

# ---------- lashes: a soft dark band along the upper lid, found by looking at the face from the front
skint = quads(fv[keep])
near = np.abs(co[skint][:, :, 1].mean(1) - eyey) < .036 * U
near &= co[skint][:, :, 2].mean(1) > eyez - .02 * U
eyeq = np.load(f'{D}/eyes/low-poly/low-poly.npz')
eref, ewt, eoff, _ = read_clo(f'{D}/eyes/low-poly/low-poly.mhclo')
eyep = (co[eref] * ewt[..., None]).sum(1) + eoff
for m in (1, -1):
    n = int(.058 * U / STEP)
    x0, y0 = m * eyex - n * STEP / 2, eyey - n * STEP / 2
    zs, ze = depth(co, skint[near], x0, y0, n), depth(eyep, quads(eyeq['fvert']), x0, y0, n)
    mask = (ze > zs) & (ze > -8)
    cols = np.where(mask.sum(0) > 2)[0]
    rim = np.array([np.where(mask[:, c])[0].max() for c in cols])
    if m > 0:
        print('eye opening mm', len(cols) * STEP * 1000, mask.sum(0).max() * STEP * 1000)
    rim = np.convolve(np.pad(rim, 6, 'edge'), np.ones(13) / 13, 'valid')
    k = np.linspace(0, len(cols) - 1, 25)
    x = x0 + np.interp(k, np.arange(len(cols)), cols) * STEP
    y = y0 + np.interp(k, np.arange(len(cols)), rim) * STEP
    z = np.array([max(zs[int(min(b + 3, n - 1)), int(a)], ze[int(b), int(a)]) for a, b in zip(np.interp(k, np.arange(len(cols)), cols), np.interp(k, np.arange(len(cols)), rim))])
    z = np.convolve(np.pad(z, 2, 'edge'), np.ones(5) / 5, 'valid')
    t = np.linspace(0, 1, 25) if m > 0 else np.linspace(1, 0, 25)      # 1 = outer corner
    h = (.0009 + .0016 * np.sin(np.pi * np.clip(t * .8 + .1, 0, 1)) + .0008 * t) * U * np.clip(np.minimum(t, 1.04 - t) * 9, .15, 1)
    L = np.array([np.stack([x + m * t ** 3 * e * .0022 * U, y - .0004 + h * e, z + .0006 + .0016 * U * e], 1) for e in (0, .5, 1)])
    grid(L, np.full(L.shape[:2] + (2,), .5), rigid(75, 'head').reshape(3, 25, -1), 'lash')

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
    rr = r + flare + fold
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

# ---------- lace: from the waist up over the shoulder and down the back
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
    for layer, scale in ((0, 1), (1, .62)):
        rowsL = []
        for t in np.linspace(0, 1, 5):
            wave = np.sin(s2 * 2 * np.pi / .023 + layer * 2 + m) * .0065 * t
            rowsL.append(line + out * (wide * scale * t)[:, None] + up * (.003 + .003 * layer + wave + .012 * t * (1 - t * .9))[:, None] - np.array([0, 1, 0]) * (.012 * t * t))
        L = np.array(rowsL)
        grid(L, np.stack(np.broadcast_arrays(s2[None] / dist[-1], np.linspace(.03, .97, 5)[:, None]), -1), np.repeat(lw[None], 5, 0), 'lace')

# ---------- hair: a cap that falls straight to the shoulders, with a fringe
hv = bodyv[(W[bodyv][:, BI['head']] > .6)]
Hd = co[hv]
hc = np.array([0, 0, (Hd[Hd[:, 1] > HEIGHT * .93][:, 2].max() + Hd[Hd[:, 1] > HEIGHT * .93][:, 2].min()) / 2])
yTop = Hd[:, 1].max()
ez = np.load(f'{D}/eyes/low-poly/low-poly.npz')
er, ew, eo, _ = read_clo(f'{D}/eyes/low-poly/low-poly.mhclo')
eyes = (co[er] * ew[..., None]).sum(1) + eo
yEye = eyes[:, 1].mean()
yEnd = yS + .018
print('head top', yTop, 'eyes', yEye, 'chin', Hd[Hd[:, 2] > hc[2] + .03][:, 1].min())
nH = 97
ha = np.linspace(-np.pi, np.pi, nH)      # 0 = the face
yBrow = yEye + (yTop - yEye) * .245
for layer, lift in ((0, .0065), (1, .0115)):
    # where each path runs: over the skull to the level of the ears, then straight down
    yE = yEye - .01
    yCr = yTop + lift + .006
    lev = np.r_[yCr - (yCr - yE) * (1 - np.cos(np.linspace(0, np.pi / 2, 16))), np.linspace(yE, yEnd, 11)[1:]]
    R0 = []
    for y in lev:
        yy = min(max(y - lift * .6, yE), yTop - .003)
        a = np.pi / 2 - ha
        R0.append(section(Hd, 1, yy, .008, a, [0, hc[2]]) if y > yE - 1e-9 else R0[-1])
    R0 = np.array(R0)
    top = np.sqrt(np.clip(1 - ((lev - yE) / (yCr - yE)) ** 2, 0, 1))
    full = R0[15] + lift
    cap = np.where(lev[:, None] > yE, np.minimum(np.maximum(R0 + lift, full[None] * top[:, None] ** .8), full[None]), full[None])
    cap = np.where(lev[:, None] > yTop - .012, np.minimum(cap, full[None] * top[:, None] ** .8), cap)
    # below the ears the hair hangs, turned in a little, and swings clear of the neck
    fall = np.clip((yE - lev) / (yE - yEnd), 0, 1)[:, None]
    cap = cap * (1 - .13 * fall ** 1.6) + (.004 * np.sin(ha * 23 + layer) + .003 * np.sin(ha * 41))[None] * (.25 + fall)
    # a fringe lies on the forehead
    X, Z = np.sin(ha)[None] * cap, hc[2] + np.cos(ha)[None] * cap
    pos = np.stack([X, np.broadcast_to(lev[:, None], X.shape), Z], -1)
    d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pos[:, nH // 2 + 30]), axis=1))[:0]]
    vv = (yCr + .005 - lev) / (yCr + .005 - yEnd)
    vv = np.r_[np.linspace(0, vv[8], 9), vv[9:]]
    uv = np.stack(np.broadcast_arrays((ha[None] + np.pi) / (2 * np.pi), vv[:, None] * .5 + layer * .5), -1)
    uv[..., 1] = np.clip(uv[..., 1], layer * .5 + .004, layer * .5 + .496)
    grid(pos, uv, rigid(nH * len(lev), 'head').reshape(len(lev), nH, -1), 'hair', True)
HAIRV = lambda y: np.interp(-y, -lev, vv)

# ---------- star clips, two on one side and one on the other
def star(c, size, face, turn):
    a = np.linspace(0, 2 * np.pi, 11) + turn
    rad = np.where(np.arange(11) % 2, .48, 1) * size
    f = face / np.linalg.norm(face)
    ex = np.cross([0, 1, 0], f)
    ex /= np.linalg.norm(ex)
    ey = np.cross(f, ex)
    ring = c + (np.cos(a) * rad)[:, None] * ex + (np.sin(a) * rad)[:, None] * ey
    cen = c[None]
    k = [ring + (ring - cen) * .16 , ring + f * .0035, ring - (ring - cen) * .16, ring - f * .002, ring + (ring - cen) * .16]
    g = np.array(k)
    grid(g, np.full(g.shape[:2] + (2,), .5), rigid(55, 'head').reshape(5, 11, -1), 'clip')


for az, y, turn in ((-1.0, .60, .3), (1.0, .66, .5), (1.12, .44, 1.1)):
    y = yEye + (yTop - yEye) * y
    r = np.array([np.interp(az, ha, cap[i]) for i in range(len(lev))])
    r = np.interp(-y, -lev, r) + .004
    star(np.array([np.sin(az) * r, y, hc[2] + np.cos(az) * r]), .0135, np.array([np.sin(az), .45, np.cos(az)]), turn)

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


# ---------- skin: even and light; the face is painted by place on the head, not in the picture
paste('skin', 'skins/textures/young_lightskinned_female_diffuse3.png')
a = np.asarray(atlas.crop((0, 1024, 1024, 2048))).astype(np.float32).copy()
where = np.full((1024, 1024, 3), 9, np.float32)      # texel -> point of the body
tri, tuv = quads(base['fvert'][isbody]), quads(base['fuvs'][isbody])
face = co[tri][:, :, 1].mean(1) > head['neck_01'][1] - .02
for t, u in zip(tri[face], tuv[face]):
    q = base['texco'][u] * 1024
    q[:, 1] = 1024 - q[:, 1]
    x0, y0 = np.floor(q.min(0)).astype(int) - 1
    x1, y1 = np.ceil(q.max(0)).astype(int) + 2
    x0, y0, x1, y1 = max(x0, 0), max(y0, 0), min(x1, 1024), min(y1, 1024)
    gx, gy = np.meshgrid(np.arange(x0, x1) + .5, np.arange(y0, y1) + .5)
    e1, e2 = q[1] - q[0], q[2] - q[0]
    det = e1[0] * e2[1] - e1[1] * e2[0]
    if abs(det) < 1e-9 or gx.size == 0:
        continue
    b1 = ((gx - q[0, 0]) * e2[1] - (gy - q[0, 1]) * e2[0]) / det
    b2 = ((gy - q[0, 1]) * e1[0] - (gx - q[0, 0]) * e1[1]) / det
    m = (b1 > -.06) & (b2 > -.06) & (b1 + b2 < 1.06)
    p = co[t[0]] + b1[..., None] * (co[t[1]] - co[t[0]]) + b2[..., None] * (co[t[2]] - co[t[0]])
    where[y0:y1, x0:x1][m] = p[m]
SKIN = np.array([252, 201, 168], np.float32)
a[..., :3] = SKIN + (a[..., :3] - np.asarray(Image.fromarray(a[..., :3].astype(np.uint8)).filter(ImageFilter.GaussianBlur(40))).astype(np.float32)) * .22
X, Y, Z = where[..., 0], where[..., 1], where[..., 2]
fr = np.clip((Z - (front(eyey) - .055 * U)) / (.02 * U), 0, 1)      # front of the head only


def tint(mask, col, k):
    m = (np.clip(mask, 0, 1) * k * (X < 8))[..., None]
    a[..., :3] = a[..., :3] * (1 - m) + np.array(col, np.float32) * m


bell = lambda x, y, sx, sy: np.exp(-((np.abs(X) - x) / sx) ** 2 / 2 - ((Y - y) / sy) ** 2 / 2)
tint(bell(.040 * U, (yn + ym) / 2 + .003 * U, .013 * U, .010 * U) * fr, (238, 128, 118), .52)     # rosy cheeks
tint(bell(0, yn + .006 * U, .007 * U, .005 * U) * fr, (240, 150, 132), .30)
cx_, cy_ = crease()
print('smile', np.interp(0, cx_, cy_), cy_[0], cy_[-1])
cy_ = np.convolve(np.pad(cy_, 5, 'edge'), np.ones(11) / 11, 'valid')
hw_ = np.abs(cx_).max()
q = np.clip(np.abs(X) / (hw_ * 1.04), 0, 1)
line = np.interp(X, cx_, cy_)
soft = .0011 * U
up = line + (.0068 * (1 - q ** 1.7) - .0011 * np.exp(-(X / (.0022 * U)) ** 2)) * U
lo = line - .0078 * (1 - q ** 2.2) * U
lipm = np.clip((up - Y) / soft + .5, 0, 1) * np.clip((Y - lo) / soft + .5, 0, 1) * (np.abs(X) < hw_ * 1.04) * fr
tint(lipm, (226, 118, 116), .62)
tint(np.exp(-((Y - line) / (.0008 * U)) ** 2) * (np.abs(X) < hw_ * 1.02) * fr, (150, 62, 62), .5)
for m in (1, -1):                                       # soft brows, almost straight
    x = (m * X - eyex) / (.0165 * U)
    line = eyey + (.0245 + .0018 * (1 - x ** 2)) * U
    tint(np.clip(1.15 - np.abs(x) ** 4, 0, 1) * np.exp(-((Y - line) / (.0017 * U * (1.15 - .35 * x))) ** 2) * (m * X > 0) * fr, (92, 66, 56), .62)
atlas.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), (0, 1024))
# eyes: large dark irises with two glints
im = Image.new('RGBA', (1024, 1024), (250, 247, 243, 255))
d = ImageDraw.Draw(im)
for cx, cy in ((300, 728), (728, 304)):
    for rr, col in ((150, (30, 18, 15)), (138, (62, 36, 26)), (100, (84, 50, 34)), (66, (16, 10, 9))):
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=col)
    d.ellipse([cx + 18, cy - 92, cx + 78, cy - 32], fill=(255, 255, 255)), d.ellipse([cx - 66, cy + 40, cx - 36, cy + 70], fill=(214, 200, 192))
atlas.paste(im.filter(ImageFilter.GaussianBlur(3)).resize((256, 256), Image.LANCZOS), (1024, 1536))
atlas.paste((44, 28, 24, 255), (1536, 1536, 1792, 1792))

CREAM = (242, 226, 186)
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
PINK, PEACH, BLUE, LILAC, YEL = (214, 84, 134), (236, 116, 66), (62, 130, 200), (134, 112, 200), (236, 178, 40)
for _ in range(620):
    x, y = rng.uniform(0, w), h * (1 - rng.beta(1.0, 1.9) * .9)
    r = rng.uniform(18, 50)
    col = [PINK, PEACH, BLUE, LILAC, YEL][rng.integers(5)]
    for _ in range(3):
        leaf(dw, x, y, r * 1.5, rng.uniform(0, 6.3), (104, 156, 96, 190))
    for ox in (-w, 0, w):
        flower(dw, x + ox, y, r, col + (205,), 5, rng.uniform(0, 6), YEL + (190,))
wash = wash.filter(ImageFilter.GaussianBlur(3.2))
im.alpha_composite(wash)
d = ImageDraw.Draw(im, 'RGBA')
WHT = (255, 253, 246, 255)
for i in range(32):                     # sprigs that climb from the hem
    x = (i + .5) * w / 32
    y1 = h * (.34 if i % 2 else .52)
    d.line([(x, h * .8), (x, y1)], fill=WHT, width=5)
    for y in np.arange(y1 + 14, h * .78, 34):
        for s in (-1, 1):
            d.line([(x, y + 16), (x + s * 20, y - 6)], fill=WHT, width=5)
    for t in range(6):
        d.line([(x, y1), (x + np.cos(t * np.pi / 3) * 17, y1 + np.sin(t * np.pi / 3) * 17)], fill=WHT, width=4)
n = 32
for i in range(n + 1):                   # pointed arches and eyelets
    x, q = i * w / n, w / n
    for k, o in enumerate((0, 16)):
        d.line([(x - q / 2, h * .93 - o), (x, h * .8 - o), (x + q / 2, h * .93 - o)], fill=WHT, width=6 if k else 8)
    for ox, oy in ((0, .885), (-.24, .925), (.24, .925)):
        cx, cy = x + ox * q, h * oy
        d.ellipse([cx - 13, cy - 13, cx + 13, cy + 13], fill=WHT)
        d.ellipse([cx - 6, cy - 6, cx + 6, cy + 6], fill=(196, 188, 164, 255))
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
        d.line([(p[0] - m * 10, p[1]) for p in ln], fill=(240, 226, 176, 255), width=40)
        k = np.r_[0, np.cumsum(np.hypot(*np.diff(np.array(ln), axis=0).T))]
        for i, s0 in enumerate(np.arange(10, k[-1], 34)):
            x, y = np.interp(s0, k, [p[0] for p in ln]) - m * 10, np.interp(s0, k, [p[1] for p in ln])
            for t in (.6, 2.5, 3.8, 5.6):
                leaf(d, x, y, 24, t, (84, 140, 100, 255))
            flower(d, x, y, 15, [(206, 120, 146, 255), (150, 196, 218, 255), (240, 214, 140, 255)][i % 3], 5, i, (255, 244, 214, 255))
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
im, d, w, h = canvas('lace', (252, 250, 243, 255))
for i in range(65):
    x = i * w / 64
    for y in (.3, .55):
        d.ellipse([x - 5, h * y - 5, x + 5, h * y + 5], fill=(206, 200, 184, 255))
    flower(d, x + w / 128, h * .74, 12, (222, 217, 203, 255), 5, i, (252, 250, 243, 255))
a = np.asarray(im).copy()
u, v = np.arange(w)[None] / w, np.arange(h)[:, None] / h
a[..., 3] = np.where(v > .9 + .08 * np.abs(np.sin(u * np.pi * 64)), 0, 255)
put_tile('lace', Image.fromarray(a, 'RGBA'))
for t, c in (('plain', (244, 238, 222, 255)), ('clip', (240, 104, 44, 255))):
    put_tile(t, canvas(t, c)[0])

# ---------- hair: strands, with each lock cut to its own length
x, y, w, h = TILE['hair']
hh = h // 2
for layer in (0, 1):
    f1 = np.interp(np.arange(w), np.linspace(0, w, 420), rng.normal(0, 1, 420))
    f2 = rng.normal(0, 1, w)
    v = (np.arange(hh)[:, None] + .5) / hh
    drift = (np.arange(w)[None] + 5 * np.sin(v * 5)).astype(int) % w
    tone = 31 + 6 * f1[drift] + 5 * f2[drift]
    tone = tone + 24 * np.exp(-((v - .27 - .012 * f1[drift]) / .07) ** 2)      # the band of light round the crown
    tone = np.clip(tone, 12, 90)
    col = np.stack([tone * 1.0, tone * .9, tone * .86], -1)
    az = np.abs((np.arange(w) + .5) / w * 2 * np.pi - np.pi)
    lock = np.interp(np.arange(w), np.linspace(0, w, 70), rng.uniform(0, 1, 70))
    fine = np.interp(np.arange(w), np.linspace(0, w, 300), rng.uniform(0, 1, 300))
    vb = HAIRV(yBrow)
    fringe = vb + .035 - lock * .07 - fine * (.05 + .10 * layer)
    long = .985 - lock * .05 - fine * .06
    lim = np.where(az < .80 - layer * .05 + .03 * fine, fringe, long - .30 * np.exp(-((az - .80) / .10) ** 2) * (1 + layer * .4))
    al = np.where(v < lim[None], 255, 0)
    im = np.dstack([col, al]).astype(np.uint8)
    atlas.paste(Image.fromarray(im, 'RGBA'), (x, y + layer * hh))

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
