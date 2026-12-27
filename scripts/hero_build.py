#!/usr/bin/env python3
"""Build public/models/hero.glb (the player character) from the MakeHuman core assets.

The core assets (base mesh, targets, rig, clothes, hair, skins) are CC0:
https://static.makehumancommunity.org/about/license.html
Source used: the `data` folder of Ubuntu's makehuman-data 1.1.1 package.

  python3 -I scripts/hero_build.py <makehuman data dir> public/models/hero.glb

Output: one skinned mesh (metres, y up, facing -z, feet on y=0), one atlas (webp, alpha cut-out)
and one normal atlas. Every bone has an identity rest rotation, so poses are plain
rotations about the character's own axes (see src/kit/hero.js).
"""
import io
import json
import struct
import sys

import numpy as np
from PIL import Image

D, OUT = sys.argv[1:3]
OUTFIT, SHOES, HAIR, BROW, LASH = 'male_casualsuit05', 'shoes02', 'short02', 'eyebrow001', 'eyelashes01'
TARGETS = {'macrodetails/asian-male-young': 1.0,
           'macrodetails/universal-male-young-averagemuscle-averageweight': 1.0,
           'macrodetails/proportions/male-young-averagemuscle-averageweight-idealproportions': .35}
HEIGHT = 1.74
AW, AH = 2048, 2048
# atlas tiles: x, y, w, h in pixels
TILE = {'cloth': (0, 0, 1024, 1024), 'hair': (1024, 0, 1024, 1024), 'skin': (0, 1024, 1024, 1024),
        'shoe': (1024, 1024, 512, 512), 'eye': (1536, 1024, 256, 256), 'brow': (1536, 1280, 256, 256), 'lash': (1792, 1280, 256, 256)}

# ---------- base mesh with the morph targets applied
base = np.load(f'{D}/3dobjs/base.npz')
co = base['coord'].astype(np.float64).copy()
tz = np.load(f'{D}/targets.npz')
for name, w in TARGETS.items():
    co[tz[f'targets/{name}.index']] += tz[f'targets/{name}.vector'] * 1e-3 * w
names, gi = base['fgstr'].tobytes().decode(), list(base['fgidx'])
groups = [names[a:b] for a, b in zip(gi, gi[1:] + [len(names)])]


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

# ---------- collect parts
quads = lambda f: np.concatenate([f[:, [0, 1, 2]], f[f[:, 3] != f[:, 0]][:, [0, 2, 3]]])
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


hide = set()
for tile, f in (('cloth', f'clothes/{OUTFIT}/{OUTFIT}'), ('shoe', f'clothes/{SHOES}/{SHOES}'), ('hair', f'hair/{HAIR}/{HAIR}'),
                ('brow', f'eyebrows/{BROW}/{BROW}'), ('lash', f'eyelashes/{LASH}/{LASH}'), ('eye', 'eyes/low-poly/low-poly')):
    refs, wts, off, dele = read_clo(f'{D}/{f}.mhclo')
    hide |= dele
    z = np.load(f'{D}/{f}.npz')
    pos = (co[refs] * wts[..., None]).sum(1) + off
    w = np.clip((W[refs] * wts[..., None]).sum(1), 0, None)
    if tile in ('hair', 'brow', 'lash', 'eye'):  # rigid with the head
        w[:] = 0
        w[:, order.index('head')] = 1
    add(pos, z['fvert'], z['fuvs'], z['texco'], w, tile)
fv, uvq = base['fvert'], base['texco'][base['fuvs']].mean(1)
keep = (base['group'] == groups.index('body')) & ~np.isin(fv, list(hide)).all(1)
keep &= ~((uvq[:, 0] > .74) & (uvq[:, 0] < .94) & (uvq[:, 1] < .145))   # inside of the mouth
keep &= ~((uvq[:, 0] < .7) & (uvq[:, 1] > .13) & (uvq[:, 1] < .24))     # ankles, inside the trousers
add(co, fv, base['fuvs'], base['texco'], W, 'skin', keep)

P, N, UV, J, WT, IDX = (np.concatenate(a) for a in (P, N, UV, J, WT, IDX))
y0, s = P[:, 1].min(), 0
top = co[base['fvert'][base['group'] == groups.index('body')].ravel()][:, 1].max()
s = HEIGHT / (top - y0)
zc = head['pelvis'][2]
place = lambda a: (np.asarray(a) - [0, y0, zc]) * s * [-1, 1, -1]
P, N = place(P), N * [-1, 1, -1]
head = {b: place(v) for b, v in head.items()}
print('height', HEIGHT, 'scale', s, 'verts', len(P), 'tris', len(IDX) // 3, 'bones', len(order))

# ---------- textures
atlas, nrm = Image.new('RGBA', (AW, AH), (128, 110, 96, 255)), Image.new('RGB', (AW, AH), (128, 128, 255))


def paste(tile, path, tint=(1, 1, 1), ao=None, alpha=False, normal=None, gain=1, grey=None):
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
    if normal:
        nrm.paste(Image.open(f'{D}/{normal}').convert('RGB').resize((w, h), Image.LANCZOS), (x, y))


c = f'clothes/{OUTFIT}/{OUTFIT}'
paste('cloth', c + '_diffuse.png', ao=c + '_ao.png', normal=c + '_normal.png')
paste('hair', f'hair/{HAIR}/{HAIR}_diffuse.png', alpha=True, tint=(.34, .36, .42), gain=1.5)
paste('skin', 'skins/textures/young_lightskinned_male_diffuse3.png', tint=(1, .96, .88))
paste('shoe', f'clothes/{SHOES}/{SHOES}_diffuse.png', grey=(.8, 1.75))   # off-white sneakers
lx, ly = TILE['skin'][:2]   # lips: less red
lip = np.asarray(atlas.crop((lx + 895, ly + 460, lx + 970, ly + 600))).astype(np.float32).copy()
red = np.clip((lip[..., 0] - lip[..., 1] - 58) / 40, 0, 1)[..., None]
lip[..., :3] = lip[..., :3] * (1 - red * .55) + np.array([196, 142, 118]) * red * .55
atlas.paste(Image.fromarray(lip.astype(np.uint8), 'RGBA'), (lx + 895, ly + 460))
paste('eye', 'eyes/materials/brown_eye.png')
paste('brow', f'eyebrows/{BROW}/{BROW}.png', alpha=True, tint=(.9, .8, .75), gain=1.5)
paste('lash', f'eyelashes/{LASH}/{LASH}.png', alpha=True)
webp = lambda im, q: (lambda b: (im.save(b, 'WEBP', quality=q, method=6, exact=True), b.getvalue())[1])(io.BytesIO())
nrm = nrm.crop((0, 0, 1024, 1024))  # only the clothes have one: hero.js samples it for that tile alone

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


# ---------- blinking: a morph target that draws the upper lids and their lashes down over the eyes (kit/hero.js opens and shuts them)
in_tile = lambda t: (UV[:, 0] * AW >= TILE[t][0]) & (UV[:, 0] * AW <= TILE[t][0] + TILE[t][2]) & (UV[:, 1] * AH >= TILE[t][1]) & (UV[:, 1] * AH <= TILE[t][1] + TILE[t][3])
SHUT = np.zeros_like(P)
for m in (1, -1):
    ball = P[in_tile('eye') & (P[:, 0] * m > 0)]
    q = (P - (ball.min(0) + ball.max(0)) / 2) * [m * 1000, 1000, 1000]   # millimetres from the middle of the eye; x runs outwards
    gx = [-12.5, -11.5, -10, -6, -2, 1, 5, 7.5, 9, 12, 13]               # the opening: upper and lower edge along x
    up = np.interp(q[:, 0], gx, [-1.5, -1.3, -.6, 1.4, 2.3, 2.7, 2.5, 1.7, .8, -.3, -.4])
    lo = np.interp(q[:, 0], gx, [-1.6, -1.8, -2.5, -4.2, -4.4, -4.3, -4.3, -3.2, -1.8, -.5, -.4])
    near = (np.abs(q).max(1) < 20) & (q[:, 1] > (up + lo) / 2) & (q[:, 0] > -12.5) & (q[:, 0] < 18)
    gap = np.maximum(up - lo + .35, 0)
    fade = np.clip((up + 9.5 - q[:, 1]) / 6.5, 0, 1)
    SHUT[:, 1] -= np.where(near & in_tile('skin'), gap * fade * fade * (3 - 2 * fade), np.where(near & in_tile('lash'), gap, 0)) / 1000
moved = np.where(SHUT[:, 1] < -1e-6)[0]
print('lid points', len(moved))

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
acc.append({'componentType': 5126, 'count': len(P), 'type': 'VEC3', 'min': SHUT.min(0).tolist(), 'max': SHUT.max(0).tolist(),
            'sparse': {'count': len(moved), 'indices': {'bufferView': buf(moved.astype('<u2').tobytes()), 'componentType': 5123}, 'values': {'bufferView': buf(SHUT[moved].astype('<f4').tobytes())}}})
shut = len(acc) - 1
idx = accessor(IDX.astype('<u2' if len(P) < 65536 else '<u4'), 5123 if len(P) < 65536 else 5125, 'SCALAR', 34963)
ibm = np.tile(np.eye(4, dtype='<f4'), (len(order), 1, 1))
for i, b in enumerate(order):
    ibm[i, 3, :3] = -head[b]  # column major
inv = accessor(ibm, 5126, 'MAT4')
img = [buf(webp(atlas, 88)), buf(webp(nrm, 86))]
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
     'meshes': [{'primitives': [{'attributes': attr, 'indices': idx, 'material': 0, 'targets': [{'POSITION': shut}]}], 'weights': [0], 'extras': {'targetNames': ['blink']}}],
     'images': [{'bufferView': i, 'mimeType': 'image/webp'} for i in img],
     'textures': [{'extensions': {'EXT_texture_webp': {'source': i}}} for i in range(2)],
     'materials': [{'pbrMetallicRoughness': {'baseColorTexture': {'index': 0}, 'metallicFactor': 0}, 'normalTexture': {'index': 1}, 'alphaMode': 'MASK'}],
     'accessors': acc, 'bufferViews': views, 'buffers': [{'byteLength': len(blob)}]}
js = json.dumps(g, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
blob += b'\0' * (-len(blob) % 4)
with open(OUT, 'wb') as f:
    f.write(struct.pack('<4sII', b'glTF', 2, 28 + len(js) + len(blob)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(blob), b'BIN\0') + blob)
print('bones', {b: [round(float(v), 3) for v in head[b]] for b in order})
print('bytes', 28 + len(js) + len(blob), 'atlas', views[img[0]]['byteLength'], 'normal', views[img[1]]['byteLength'])
