#!/usr/bin/env python3
"""Real house outlines, uses and roofs for 東區, 中區, 西區 and 南區. Run LAST, after every script that writes world.json, central.json or west.json (it can run again on its own output).

data/real_houses.json.gz was made once (December 2026; the tall buildings were sorted by eye, so there is no script that makes it again) from three open layers of the National Land Surveying and Mapping Center (內政部國土測繪中心, wmts.nlsc.gov.tw):
  BUILDX    臺灣通用電子地圖加值分棟建物框: outline of every single house
  LUIMAP05  國土利用現況調查: what each plot is used for
  PHOTO2025 114年正射影像圖 (the pictures are marked 2024): roof colour and kind; storeys are ESTIMATED from the length of the shadows (tall ones looked at one by one)
It replaces the estimated plots ("x") by the real houses, drops plots that stand on a real car park, park or road, and gives every house a code "r":
  1 use   R home, M home over a shop, C shop, S service, K home + other, J home + workshop, I / W works and stores, T temple, O / P other, - not a building plot
  2 roof  l pale sheet, r red, b blue, n green, g bare concrete, v planted, x not seen (shade)
  3-5     its colour, one hex digit each for red, green, blue
"""
import gzip, json, os
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); D = json.load(gzip.open(os.path.join(ROOT, 'data/real_houses.json.gz'), 'rt'))
key = lambda b: '%s,%s%s,%s' % (b['p'][0][0], b['p'][0][1], ',x' if b.get('x') else '', b['p'][1][0])
for f, path, name in (('w', 'public/world.json', 'buildings'), ('c', 'public/zones/central.json', 'b'), ('s', 'public/zones/west.json', 'b')):
    path = os.path.join(ROOT, path); W = json.load(open(path)); n = len(W[name]); gone = set(D['drop'][f]); tag = D['tag'][f]
    L = [b for b in W[name] if b.get('x') != 4 and key(b) not in gone]
    for b in L:
        if key(b) in tag: b['r'] = tag[key(b)]
    # x: 4 = real outline (any other x = estimated plot)
    W[name] = L + [{'p': p, 'lv': lv, 'k': 'house', 'n': '', 'x': 4, 'r': r} for p, lv, r in D['add'][f]]
    W['lots'] = [l for l in W['lots'] if not l.get('r')] + [{'t': t, 'p': p, 'r': 1} for t, p in D['lots'][f]]
    json.dump(W, open(path, 'w'), ensure_ascii=False, separators=(',', ':')); print(f, n, '->', len(W[name]), 'houses,', len(W['lots']), 'lots', os.path.getsize(path) // 1000, 'K')
