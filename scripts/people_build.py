#!/usr/bin/env python3
"""Build public/models/people.bin and people.webp (pedestrians) from the MakeHuman core assets (CC0).

Same source and same skeleton as scripts/hero_build.py (Ubuntu's makehuman-data 1.1.1).

  pip install numpy pillow meshoptimizer
  python3 -I scripts/people_build.py <makehuman data dir> public/models

people.webp: 2 x 3 cells of 1024 px, one per person. Clothes are stored as neutral grey shading; src/kit/people.js colours top and bottom per pedestrian.
people.bin: uint32 length of the JSON header, header, then for every person two meshes (near, far):
  position int16 x3 (1/8192 m) + pad, uv uint16 x2, normal int8 x3 + part (0 as painted, 1 top, 2 bottom, 3 hair), joints uint8 x4, weights uint8 x4, index uint16
"""
import ctypes
import json
import struct
import sys

import meshoptimizer
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

# the wheel's own wrapper passes sizes as 32-bit numbers, which crashes: call the C functions directly
from meshoptimizer.simplifier import lib as mlib
ptr, z_, f_, u_ = ctypes.c_void_p, ctypes.c_size_t, ctypes.c_float, ctypes.c_uint
mlib.meshopt_simplifyWithAttributes.argtypes = [ptr, ptr, z_, ptr, z_, z_, ptr, z_, ptr, z_, ptr, z_, f_, u_, ptr]
mlib.meshopt_simplifyWithAttributes.restype = z_


def simplify(idx, pos, att, tris, err, opt=0):
    dst, w = np.zeros(len(idx), np.uint32), np.ones(att.shape[1], np.float32)
    n = mlib.meshopt_simplifyWithAttributes(dst.ctypes.data, idx.ctypes.data, len(idx), pos.ctypes.data, len(pos), 12, att.ctypes.data, 4 * att.shape[1], w.ctypes.data, len(w), None, tris * 3, err, opt, None)
    return dst[:n]


D, OUT = sys.argv[1:3]
CELL = 1024
TILE = {'cloth': (0, 0, 512, 512), 'skin': (512, 0, 512, 512), 'hair': (0, 512, 512, 512), 'shoe': (512, 512, 256, 256), 'eye': (768, 512, 128, 128), 'brow': (896, 512, 128, 128)}
F, M = 'female', 'male'
# sex, age targets, build, height, outfit, shoes, hair, hair tint, skin
PEOPLE = [
    dict(sex=F, age={'young': 1}, h=1.61, outfit='female_casualsuit01', shoes='shoes05', hair='ponytail01', tint=(.30, .27, .27), skin='young_lightskinned_female_diffuse'),
    dict(sex=M, age={'young': 1}, h=1.73, outfit='male_casualsuit06', shoes='shoes06', hair='short04', tint=(.9, .9, .95), skin='young_lightskinned_male_diffuse3'),
    dict(sex=F, age={'young': 1}, h=1.58, outfit='female_elegantsuit01', shoes='shoes03', hair='bob01', tint=(.9, .85, .85), skin='young_lightskinned_female_diffuse2'),
    dict(sex=M, age={'young': .45, 'old': .55}, h=1.69, outfit='male_casualsuit01', shoes='shoes01', hair='short01', tint=(1.3, 1.3, 1.35), skin='middleage_lightskinned_male_diffuse'),
    dict(sex=F, age={'young': .35, 'old': .65}, h=1.55, outfit='female_casualsuit01', shoes='shoes02', hair='short03', tint=(.8, .8, .82), skin='middleage_lightskinned_female_diffuse'),
    dict(sex=F, age={'young': 1}, h=1.64, outfit='female_casualsuit01', shoes='shoes06', hair='long01', tint=(.42, .38, .38), skin='young_lightskinned_female_diffuse3'),
]
base = np.load(f'{D}/3dobjs/base.npz')
tz = np.load(f'{D}/targets.npz')
rig = json.load(open(f'{D}/rigs/game_engine.mhskel'))
wsrc = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']
names, gi = base['fgstr'].tobytes().decode(), list(base['fgidx'])
groups = [names[a:b] for a, b in zip(gi, gi[1:] + [len(names)])]
BODY = base['group'] == groups.index('body')
quads = lambda f: np.concatenate([f[:, [0, 1, 2]], f[f[:, 3] != f[:, 0]][:, [0, 2, 3]]])


def merged(b):
    """the four fingers are driven together"""
    side = b[-2:]
    for f in ('index', 'middle', 'ring', 'pinky'):
        if b.startswith(f):
            return ('fing1' if '_01' in b else 'fing2') + side
    return 'thumb_02' + side if b.startswith('thumb_03') else b


def read_clo(path, co):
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
                refs.append([int(v) for v in t[:3]]), wts.append([float(v) for v in t[3:6]])
                off.append([float(v) for v in t[6:9]] if len(t) >= 9 else [0, 0, 0])
    s = [abs(co[scale[a][0]][k] - co[scale[a][1]][k]) / scale[a][2] if a in scale else 1 for k, a in enumerate('xyz')]
    return np.array(refs), np.array(wts), np.array(off) * s, dele


def skeleton(co):
    joint = lambda n: co[rig['joints'][n]].mean(0)
    order, parent, head = [], {}, {}
    todo = [b for b in rig['bones'] if not rig['bones'][b]['parent']]
    while todo:
        b = todo.pop(0)
        m, p = merged(b), rig['bones'][b]['parent']
        if m not in head:
            order.append(m)
            head[m], parent[m] = [], merged(p) if p else None
        if m == b or m.startswith('fing') and ('_01' in b or '_02' in b):
            head[m].append(joint(rig['bones'][b]['head']))
        todo += [c for c in rig['bones'] if rig['bones'][c]['parent'] == b]
    W = np.zeros((len(co), len(order)))
    for b, v in rig['bones'].items():
        for r in v.get('weights_reference') or v['reference'] or []:
            for i, w in wsrc.get(r, []):
                W[i, order.index(merged(b))] += w
    W[W.sum(1) < 1e-6, order.index('head')] = 1
    return order, parent, {b: np.mean(v, 0) for b, v in head.items()}, W


def person(k, c):
    sex, co = c['sex'], base['coord'].astype(np.float64).copy()
    tg = {f'macrodetails/asian-{sex}-{a}': w for a, w in c['age'].items()}
    tg.update({f'macrodetails/universal-{sex}-{a}-averagemuscle-averageweight': w for a, w in c['age'].items()})
    tg.update({f'macrodetails/proportions/{sex}-young-averagemuscle-averageweight-idealproportions': .35 * c['age'].get('young', 0)})
    for name, w in tg.items():
        co[tz[f'targets/{name}.index']] += tz[f'targets/{name}.vector'] * 1e-3 * w
    order, parent, head, W = skeleton(co)
    ox, oy = k % 2 * CELL, k // 2 * CELL
    P, N, UV, JW, PT, IDX, n0 = [], [], [], [], [], [], 0
    skirt = 'elegant' in c['outfit']

    def add(pos, fv, ft, tex, w, tile, keep=None):
        nonlocal n0
        n, t = np.zeros_like(pos), quads(fv)
        cr = np.cross(pos[t[:, 1]] - pos[t[:, 0]], pos[t[:, 2]] - pos[t[:, 0]])
        for q in range(3):
            np.add.at(n, t[:, q], cr)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12
        if keep is not None:
            fv, ft = fv[keep], ft[keep]
        t, u = quads(fv), quads(ft)
        part = np.full(len(pos), {'hair': 3, 'brow': 3}.get(tile, 0))
        if tile == 'cloth':   # connected pieces of cloth: a piece is the top when it reaches the chest
            lab = np.arange(len(pos))
            while True:
                m = lab[t].min(1)
                new = lab.copy()
                for q in range(3):
                    np.minimum.at(new, t[:, q], m)
                new = new[new]
                if (new == lab).all():
                    break
                lab = new
            chest = head['spine_03'][1]
            part = np.zeros(len(pos), int)
            for l in np.unique(lab):
                s = lab == l
                part[s] = 1 if pos[s][:, 1].max() > chest else 2
            print('  cloth pieces', [(int((lab == l).sum()), int(part[lab == l][0]), round(float(pos[lab == l][:, 1].min()), 1), round(float(pos[lab == l][:, 1].max()), 1)) for l in np.unique(lab)])
        pairs, inv = np.unique(np.stack([t.ravel(), u.ravel()], 1), axis=0, return_inverse=True)
        x, y, tw, th = TILE[tile]
        uv = np.clip(tex[pairs[:, 1]], 0, 1)
        P.append(pos[pairs[:, 0]]), N.append(n[pairs[:, 0]]), JW.append(w[pairs[:, 0]]), PT.append(part[pairs[:, 0]])
        UV.append(np.stack([x + uv[:, 0] * tw, y + (1 - uv[:, 1]) * th], 1))
        IDX.append(inv.reshape(-1) + n0)
        n0 += len(pairs)

    hide = set()
    for tile, f in (('cloth', f'clothes/{c["outfit"]}/{c["outfit"]}'), ('shoe', f'clothes/{c["shoes"]}/{c["shoes"]}'), ('hair', f'hair/{c["hair"]}/{c["hair"]}'),
                    ('brow', 'eyebrows/eyebrow001/eyebrow001'), ('eye', 'eyes/low-poly/low-poly')):
        refs, wts, off, dele = read_clo(f'{D}/{f}.mhclo', co)
        hide |= dele
        z = np.load(f'{D}/{f}.npz')
        w = np.clip((W[refs] * wts[..., None]).sum(1), 0, None)
        if tile in ('hair', 'brow', 'eye'):
            w[:] = 0
            w[:, order.index('head')] = 1
        add((co[refs] * wts[..., None]).sum(1) + off, z['fvert'], z['fuvs'], z['texco'], w, tile)
    fv, uvq = base['fvert'], base['texco'][base['fuvs']].mean(1)
    keep = BODY & ~np.isin(fv, list(hide)).all(1) & ~((uvq[:, 0] > .74) & (uvq[:, 0] < .94) & (uvq[:, 1] < .145))
    if not skirt:
        keep &= ~((uvq[:, 0] < .7) & (uvq[:, 1] > .13) & (uvq[:, 1] < .24))   # ankles, inside the trousers
    add(co, fv, base['fuvs'], base['texco'], W, 'skin', keep)
    P, N, UV, JW, PT, IDX = (np.concatenate(a) for a in (P, N, UV, JW, PT, IDX))
    cl = (PT > 0) & (PT < 3)
    if (PT[cl] == 1).all():   # shirt and trousers are one piece of mesh: what the legs carry is the bottom
        u = (UV[:, 0] - TILE['cloth'][0]) / TILE['cloth'][2]   # the trousers are the two middle islands of the picture
        PT[cl & (u > .355) & (u < .712)] = 2
        print('  one piece, bottom', int((PT == 2).sum()), 'top', int((PT == 1).sum()))
    y0, top = P[:, 1].min(), co[fv[BODY].ravel()][:, 1].max()
    s, zc = c['h'] / (top - y0), head['pelvis'][2]
    place = lambda a: (np.asarray(a) - [0, y0, zc]) * s * [-1, 1, -1]
    P, N = place(P), N * [-1, 1, -1]
    # ---- atlas cell
    cell = Image.new('RGBA', (CELL, CELL), (128, 110, 96, 255))

    def paste(tile, path, tint=(1, 1, 1), alpha=False, gain=1):
        x, y, w, h = TILE[tile]
        a = np.asarray(Image.open(f'{D}/{path}').convert('RGBA').resize((w, h), Image.LANCZOS)).astype(np.float32)
        a[..., :3] *= tint
        a[..., 3] = a[..., 3] * gain if alpha else 255
        cell.paste(Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), 'RGBA'), (x, y))
    o = f'clothes/{c["outfit"]}/{c["outfit"]}'
    paste('cloth', o + '_diffuse.png')
    x, y, w, h = TILE['cloth']
    a = np.asarray(cell.crop((x, y, x + w, y + h)).convert('RGB')).astype(np.float32).mean(-1)
    ao = np.asarray(Image.open(f'{D}/{o}_ao.png').convert('L').resize((w, h), Image.LANCZOS)).astype(np.float32) / 255 * .6 + .4
    grey = np.full((h, w), 200., np.float32)
    for q in (1, 2):   # each garment: shading only, around one mean brightness
        im = Image.new('L', (w, h))
        dr = ImageDraw.Draw(im)
        for t in IDX.reshape(-1, 3):
            if PT[t[0]] == q:
                dr.polygon([tuple(UV[v]) for v in t], fill=255, outline=255)
        m = np.asarray(im) > 0
        md = np.median(a[m])
        grey[m] = np.clip(195 * (1 + (a[m] - md) / max(md, 45) * .55), 70, 250)
    grey *= ao
    if c['outfit'] == 'female_casualsuit01':   # plain shirt: the print on the chest is filled with the cloth beside it
        gx, gy = np.arange(int(w * .69), int(w * .875)), slice(int(h * .13), int(h * .33))
        t = ((gx - gx[0]) / (gx[-1] - gx[0]))[None]
        l, r = grey[gy, gx[0] - 4:gx[0] + 1].mean(1, keepdims=True), grey[gy, gx[-1]:gx[-1] + 4].mean(1, keepdims=True)
        grey[gy, gx[0]:gx[-1] + 1] = l * (1 - t) + r * t
    cell.paste(Image.fromarray(np.dstack([np.clip(grey, 0, 255).astype(np.uint8)] * 3)), (x, y))
    paste('hair', f'hair/{c["hair"]}/{c["hair"]}_diffuse.png', tint=c['tint'], alpha=True, gain=1.6)
    paste('skin', f'skins/textures/{c["skin"]}.png', tint=(1, .96, .89))
    x, y, w, h = TILE['skin']   # only the skin that shows: the rest is one flat tone
    im = Image.new('L', (w, h))
    dr = ImageDraw.Draw(im)
    for t in IDX.reshape(-1, 3):
        q = [(UV[v][0] - x, UV[v][1] - y) for v in t]
        if min(a[0] for a in q) >= 0 and min(a[1] for a in q) >= 0 and max(a[1] for a in q) <= h:
            dr.polygon(q, fill=255, outline=255)
    im = im.filter(ImageFilter.MaxFilter(9))
    cell.paste(Image.new('RGB', (w, h), (214, 164, 130)), (x, y), im.point(lambda v: 255 - v))
    # the scalp under the hair takes the hair colour, so thin places in the hair do not show skin
    hp, im = P[PT == 3], Image.new('L', (w, h))
    hp = hp[hp[:, 1] > c['h'] * .93]
    dr = ImageDraw.Draw(im)
    for t in IDX.reshape(-1, 3):
        q, m = [(UV[v][0] - x, UV[v][1] - y) for v in t], P[t].mean(0)
        if PT[t[0]] == 0 and m[1] > c['h'] * .94 and 0 <= min(a[0] for a in q) and max(a[0] for a in q) <= w and 0 <= min(a[1] for a in q) and max(a[1] for a in q) <= h:
            if np.sqrt(((hp - m) ** 2).sum(1).min()) < .011 and not (N[t].mean(0)[2] < -.35 and m[1] < c['h'] * .972):
                dr.polygon(q, fill=255, outline=255)
    hx, hy, hw, hh = TILE['hair']
    hc = np.asarray(cell.crop((hx, hy, hx + hw, hy + hh))).reshape(-1, 4)
    im = im.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(3))
    cell.paste(Image.new('RGB', (w, h), tuple(int(v) for v in hc[hc[:, 3] > 200][:, :3].mean(0))), (x, y), im)
    paste('shoe', f'clothes/{c["shoes"]}/{c["shoes"]}_diffuse.png')
    paste('eye', 'eyes/materials/brown_eye.png')
    paste('brow', 'eyebrows/eyebrow001/eyebrow001.png', tint=(.6, .55, .55), alpha=True, gain=1.6)
    # ---- two levels of detail
    j4 = np.argsort(-JW, 1)[:, :4]
    w4 = np.take_along_axis(JW, j4, 1)
    w4 = np.round(w4 / w4.sum(1, keepdims=True) * 255).astype(int)
    w4[:, 0] += 255 - w4.sum(1)
    uv = (UV + [ox, oy]) / [2 * CELL, 3 * CELL]
    att = np.ascontiguousarray(np.concatenate([uv * 6, N * .3], 1), np.float32)
    lods = []
    for goal, err, opt in ((4200, .02, 0), (1000, 1, 0)):
        if goal > 2000:
            i = simplify(IDX.astype(np.uint32), P.astype(np.float32), att, goal, err, opt)
        else:   # far: a budget for each kind, so dense hair does not eat the triangles of the body
            tri, i = IDX.reshape(-1, 3).astype(np.uint32), []
            u, v, hair = UV[tri[:, 0], 0], UV[tri[:, 0], 1], PT[tri[:, 0]] == 3
            cloth = (PT[tri[:, 0]] == 1) | (PT[tri[:, 0]] == 2)
            shoe = ~hair & ~cloth & (v >= 512)
            for name, m, n in (('cloth', cloth, 430), ('skin', ~hair & ~cloth & ~shoe, 260), ('shoe', shoe, 90), ('hair', hair, 200)):
                q = tri[m].ravel()
                g = simplify(np.ascontiguousarray(q), P.astype(np.float32), att, n, err, 0)
                if len(g) > n * 6:   # many loose strands: keep the big ones only
                    g = max((simplify(np.ascontiguousarray(q), P.astype(np.float32), att, n * k, err, 8) for k in (1, 2, 4, 8)), key=lambda e: len(e) if len(e) < n * 6 else 0)
                print('   ', name, len(q) // 3, '->', len(g) // 3)
                i.append(g)
            i = np.concatenate(i)
        n = len(i)
        use, inv = np.unique(i, return_inverse=True)
        print('  lod', len(IDX) // 3, '->', n // 3, 'tris', len(use), 'verts')
        pos = np.zeros((len(use), 4), '<i2')
        pos[:, :3] = np.round(P[use] * 8192)
        nr = np.zeros((len(use), 4), np.int8)
        nr[:, :3] = np.round(N[use] * 127)
        nr[:, 3] = PT[use]
        lods.append((len(use), n, pos.tobytes() + np.round(uv[use] * 65535).astype('<u2').tobytes() + nr.tobytes() + j4[use].astype(np.uint8).tobytes() + w4[use].astype(np.uint8).tobytes() + inv.astype('<u2').tobytes()))
    hd = {b: place(v) for b, v in head.items()}
    bones = [[b, order.index(parent[b]) if parent[b] else -1, *[round(float(v), 4) for v in (hd[b] - (hd[parent[b]] if parent[b] else 0))]] for b in order]
    return cell, {'h': c['h'], 'sex': sex, 'skirt': skirt, 'bones': bones}, lods


atlas, meta, blob = Image.new('RGBA', (2 * CELL, 3 * CELL)), [], b''
for k, c in enumerate(PEOPLE):
    print(k, c['outfit'], c['hair'])
    cell, m, lods = person(k, c)
    atlas.paste(cell, (k % 2 * CELL, k // 2 * CELL))
    m['lod'] = []
    for nv, ni, data in lods:
        data += b'\0' * (-len(data) % 4)
        m['lod'].append([len(blob), nv, ni])
        blob += data
    meta.append(m)
js = json.dumps(meta, separators=(',', ':')).encode()
js += b' ' * (-len(js) % 4)
open(f'{OUT}/people.bin', 'wb').write(struct.pack('<I', len(js)) + js + blob)
atlas.save(f'{OUT}/people.webp', quality=84, method=6, exact=True)
print('bin', 4 + len(js) + len(blob))
