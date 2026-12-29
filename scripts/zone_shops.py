#!/usr/bin/env python3
"""Real shop names for 東區 → data/shops_east.json.gz, each checked against its street address.

usage: python3 scripts/zone_shops.py place.parquet [central|west|north]   (Overture Maps places for the city centre bbox; 'central' writes data/shops_central.json.gz for 中區, 'west' for 西區, 'north' for 北區)

A place's map pin is often off, or on the wrong street. Its address is checked against the house numbers of all other
places on that road: numbers run along a road, so neighbours with close numbers show where a number really is.
 - pin on the road of its address, and agrees with the numbers around it → kept, set on the front of that road
 - pin elsewhere, but the neighbouring numbers place it clearly         → moved to its address
 - pin and address disagree and nothing settles it                     → left out
"""
import collections, gzip, json, math, os, re, statistics, sys
import pyarrow.parquet as pq
from shapely import wkb
from shapely.geometry import Point, Polygon

KE, KN, TH = 111320 * math.cos(math.radians(24.136915)), 110900, math.radians(24.6)
def fr(p):  # same world frame as osm2world.py (which rewrites world.json when imported)
    E, N = (p['lon'] - 120.68527) * KE, (p['lat'] - 24.136915) * KN
    return E * math.cos(TH) + N * math.sin(TH), E * math.sin(TH) - N * math.cos(TH)

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
W = json.load(open(os.path.join(ROOT, 'public/world.json')))
if 'west' in sys.argv[2:3]: W['roads'] += json.load(open(os.path.join(ROOT, 'public/zones/west_map.json')))['roads']
OSM = json.load(gzip.open(os.path.join(ROOT, 'data/osm.json.gz')))
OSM = OSM.get('elements', OSM) if isinstance(OSM, dict) else OSM
if 'north' in sys.argv[2:3]: W['roads'] += json.load(open(os.path.join(ROOT, 'public/zones/north.json')))['roads']
PART = next((a for a in sys.argv[2:3] if a in ('central', 'west', 'north')), None); CENTRAL = bool(PART)
_d = [json.load(open(os.path.join(ROOT, 'public/zones/north.json')))['district']] if PART == 'north' else [json.load(gzip.open(os.path.join(ROOT, 'data/overture_%s.json.gz' % PART)))['district']] if CENTRAL else W['east']
EAST = Polygon(_d if isinstance(_d[0][0], (int, float)) else _d[0]).buffer(0)

# ---- roads: Chinese name → centre-line segments; romanised name → Chinese name
SEG = collections.defaultdict(list); W_OF = {}
for r in W['roads']:
    if r.get('n') and '自行車' not in r['n']:
        n = r['n'].replace('臺', '台')
        for a, b in zip(r['p'], r['p'][1:]): SEG[n].append((a, b, r['w']))
CN = '零一二三四五六七八九十'
def norm(s):
    s = re.sub(r"[.,'’\-]", ' ', s.lower())
    s = re.sub(r'\b(\d+)(st|nd|rd|th)\b', r'\1', s)
    for a, b in ((r'\brd\b', 'road'), (r'\bst\b', 'street'), (r'\bsec\b', 'section'), (r'\bblvd\b', 'boulevard'), (r'\be\b', 'east'), (r'\bw\b', 'west'), (r'\bs\b', 'south'), (r'\bn\b', 'north')): s = re.sub(a, b, s)
    return re.sub(r'\s+', '', s)
ROM = {}
for e in OSM:
    t = e.get('tags', {})
    if t.get('highway') and t.get('name') and t.get('name:en'):
        z = t['name'].replace('臺', '台')
        if z in SEG:
            en = norm(t['name:en']); ROM[en] = z
            m = re.match(r'(.*?)(section\d+)$', en)
            if m: ROM[m[2] + m[1]] = z
# main roads the map data leaves unnamed in the east of the district
ROM.update({'dongyingroad': '東英路', 'lixingroad': '力行路', 'jingwueastroad': '精武東路', 'renheroad': '仁和路', 'ziqiangstreet': '自強街', 'sanxianstreet': '三賢街', 'fuguistreet': '富貴街', 'liushunroad': '六順路'})
def parse(a):
    """address text → (road, number, lane) or None"""
    if not a: return None
    a = a.replace('臺', '台').translate(str.maketrans('０１２３４５６７８９', '0123456789'))
    a = re.sub(r'([路街道])(\d)段', lambda m: m[1] + CN[int(m[2])] + '段', a)
    best = max((n for n in SEG if n in a), key=len, default=None)
    if best:
        rest = a[a.index(best) + len(best):]
        if re.match(r'[一二三四五六]段', rest): return None
        ln = re.match(r'\s*(\d+)\s*巷', rest); no = re.search(r'(\d+)(?:[-之]\d+)?\s*[號号]', rest) or re.match(r'\s*(\d+)', rest)
        return (best, int(no[1]), int(ln[1]) if ln else None) if no else None
    m = re.search(r'(?:[市區里]|^)([\u4e00-\u9fff]{2,4}?[路街](?:[一二三四五六]段)?)\s*(?:(\d+)\s*巷)?[^\d]{0,2}(\d+)(?:[-之]\d+)?\s*[號号]', a)
    if m: return m[1], int(m[3]), int(m[2]) if m[2] else None
    if re.search(r'[路街]', a): return None
    parts = [p.strip() for p in a.split(',')]; no = ln = None; road = ''
    for p in parts:
        m = re.match(r'(?:no\.?\s*)?(\d+)(?:[-之]\d+)?\s*[號号]?(?:\d*[樓F].*)?$', p, re.I)
        l = re.match(r'(?:lane|ln\.?)\s*(\d+)$', p, re.I)
        if l: ln = int(l[1])
        elif m and no is None: no = int(m[1])
        elif re.match(r'(alley|aly|floor|\d+f)', p, re.I): pass
        elif re.search(r'(road|rd|street|st|section|sec|boulevard|blvd)\b', p, re.I): road += norm(re.sub(r'^no\.?\s*\d+\S*\s*', '', p, flags=re.I))
    z = ROM.get(road, road)
    return (z, no, ln) if z and no else None

def snap(n, x, z):
    """nearest point on road n: (distance, px, pz, width, unit normal toward the point)"""
    best = (1e9, x, z, 0, 1, 0)
    for a, b, w in SEG.get(n, ()):
        ex, ez = b[0] - a[0], b[1] - a[1]; l2 = ex * ex + ez * ez or 1
        t = max(0, min(1, ((x - a[0]) * ex + (z - a[1]) * ez) / l2)); px, pz = a[0] + ex * t, a[1] + ez * t; d = math.hypot(x - px, z - pz)
        if d < best[0]: best = (d, px, pz, w, ex / l2 ** .5, ez / l2 ** .5)
    return best

# ---- every place and OSM feature with an address is a house-number witness
CAT = {'food_and_drink': 0, 'shopping': 1, 'lodging': 4, 'health_care': 3}
SUB = {'personal_or_beauty_service': 2, 'wellness_service': 2, 'animal_or_pet_service': 2, 'vehicle_service': 5, 'vehicle_dealer': 5, 'laundry_service': 2, 'printing_service': 1, 'financial_service': 1, 'sport_or_fitness_facility': 2}
P = []
for r in pq.read_table(sys.argv[1]).to_pylist():
    g = wkb.loads(r['geometry']); x, z = fr({'lon': g.x, 'lat': g.y}); h = (r['taxonomy'] or {}).get('hierarchy') or []
    ad = [a['freeform'] for a in r['addresses'] or [] if a['freeform']]
    cat = next((SUB[k] for k in h if k in SUB), CAT.get(h[0]) if h else None)
    P.append(dict(n=r['names']['primary'], x=x, z=z, c=r['confidence'], cat=cat, h=h, ad=parse(ad[0]) if ad else None, raw=ad[0] if ad else '', shut=(r['operating_status'] or '').endswith('closed'), phone=(r['phones'] or [None])[0]))
for e in OSM:
    t = e.get('tags', {})
    c = {'lon': e['lon'], 'lat': e['lat']} if 'lon' in e else e.get('center') or (e.get('geometry') or [None])[0]
    if not c or not t.get('addr:housenumber') or not t.get('addr:street'): continue
    x, z = fr(c); P.append(dict(n=t.get('name', ''), x=x, z=z, c=1, cat=None, h=[], ad=parse(t['addr:street'] + t['addr:housenumber'] + '號'), raw='', shut=False, phone=None, osm=1))
WIT = collections.defaultdict(list)
for p in P:
    if p['ad'] and p['ad'][2] is None: WIT[p['ad'][0]].append((p['ad'][1], p['x'], p['z'], p))
def expect(p):
    """where the neighbouring house numbers put this address: (x, z, spread) or None"""
    road, no, _ = p['ad']; L = sorted((abs(n - no) + (0 if (n - no) % 2 == 0 else 1), x, z) for n, x, z, q in WIT[road] if q is not p and abs(n - no) <= 30)[:7]
    if len(L) < 3: return None
    mx, mz = statistics.median(l[1] for l in L), statistics.median(l[2] for l in L)
    return mx, mz, statistics.median(math.hypot(l[1] - mx, l[2] - mz) for l in L)

def side(p, x, z):
    """odd and even numbers stand on opposite sides: which side the witnesses near here show for this parity"""
    road, no, _ = p['ad']; v = 0
    for n, wx, wz, q in WIT[road]:
        if q is p or math.hypot(wx - x, wz - z) > 120: continue
        s = snap(road, q['x'], q['z'])
        if s[0] < s[3] / 2 - 1 or s[0] > 40: continue
        cr = (q['x'] - s[1]) * -s[5] + (q['z'] - s[2]) * s[4]; v += (1 if cr > 0 else -1) * (1 if (n - no) % 2 == 0 else -1)
    return v
# tenants of the three malls (no shop front of their own on the street) and shops above the ground floor get no street sign
MALL = {('復興路四段', 186), ('進德路', 600), ('南京路', 66)}
UPPER = re.compile(r'(?<!\d)([2-9]|1\d|2\d|[二三四五六七八九十]+)\s*(樓|[Ff](?![a-zA-Z]))|[Bb]\d|地下')
# checked on the web (2026): closed or moved away
SHUT = set()
# listed as trading at these addresses on ifoodie.tw (read December 2026); added where the place data lacks them
LISTED = [l.split('|') for l in '''妮好、你好早餐店|大智路409號
黑豬師菜尾|大智路108號
蕭爌肉飯|大智路183號
四季蚵嗲|大智路85號
小伍手路鍋|大智路80號
TEA TOP 第一味|大智路63號
捲髮奶奶甜甜圈|復興路四段227號
濃鄉臭豆腐|大智路89號
大智路無名麵攤|大智路440號
牛屋麵館|大智路84號
嶺陸手作茶飲|大智路3號
吉蜂蒸餃|大智路121號
傳台中正老牌香菇肉羹|復興路四段79號
澎發號|復興路四段107號
洪記草屯麻糬|復興路四段179號
Miss Energy 低GI廚房|復興路四段60號
專牛餃煎|復興路四段66號
大三元飯店|復興路四段16號
精武路大腸蚵仔麵線|精武路281號
誘屋拉麵|建成路733號
三代油蔥餅|建成路789號
法希諾|建成路658號
菓子辰|建成路660號
貓爺愛魚|建成路334號
贏到鮮水煮魚|建成路332號
覓蠶健康餐盒|樂業路510號
異人館 東英店|東英路522號
小語甘食所|東英路536號
火板大叔韓國烤肉|十甲東路579號
Muni Brunch|雙十路一段8號'''.split('\n')]
for n, a in [] if CENTRAL else LISTED:
    q = dict(ad=parse(a)); e = expect(q)
    if not e: print('no position for', n, a); continue
    twin = next((p for p in P if p['n'] and p['ad'] and p['ad'][:2] == q['ad'][:2] and re.sub(r'\W', '', p['n'])[:2] == re.sub(r'\W', '', n)[:2]), None)
    if twin: twin['c'] = 1; twin['cat'] = 0; print('confirmed', n)
    else: P.append(dict(n=n, x=e[0], z=e[1], c=1, cat=0, h=[], ad=q['ad'], raw=a, shut=False, phone=None)); print('added', n)
stat = collections.Counter(); out = []; LOG = []
BAD = re.compile(r'(有限公司|協會|工會|基金會|辦事處|停車場|公車站|教會|宮$|廟$|國小|國中|大學|公園|車站$|社區發展|里辦公|服務處|選區|議員)|(審計新村|逢甲|公益|北屯|西屯|南屯|豐原|大里|霧峰|烏日|沙鹿|向上).{0,3}店')
for p in P:
    if p.get('osm') or p['cat'] is None or p['shut'] or not re.search(r'[\u4e00-\u9fffA-Za-z]', p['n'] or '') or BAD.search(p['n']): continue
    if not EAST.buffer(60).contains(Point(p['x'], p['z'])): continue
    if p['n'] in SHUT or 'ATM' in p['n'] or UPPER.search(p['raw']) or p['ad'] and p['ad'][:2] in MALL: stat['mall/upper'] += 1; continue
    if len(p['n']) > 12: p['n'] = (re.split(r'\s*[-–—|｜/（(《【,，@#:：•．·]\s*|\s[–-]\s', p['n'])[0].strip() or p['n'])
    if not 1 < len(p['n']) <= 24: continue
    a, X, Z, how = p['ad'], p['x'], p['z'], None
    if a and a[2] is None:
        s, e = snap(a[0], X, Z), expect(p)
        d = math.hypot(X - e[0], Z - e[1]) if e else 1e9
        if d < 75 and e[2] < 60: how = 'agree'
        elif e and e[2] < 35: how, X, Z = 'moved', e[0], e[1]
        elif s[0] < 40: how = 'road'
        else: how = 'wrong'
    elif a: # in a lane off the road: the pin has to be near that road
        how = 'lane' if snap(a[0], X, Z)[0] < 220 else 'wrong'
    else: how = 'noaddr'
    need = {'agree': .6, 'moved': .75, 'road': .7, 'lane': .75, 'noaddr': .85, 'wrong': 9}[how]
    ok = p['c'] >= need; stat[how, ok] += 1; LOG.append((how, ok, round(p['c'], 2), p['n'], p['raw'], round(p['x']), round(p['z']), round(X), round(Z)))
    if not ok: continue
    if how in ('agree', 'moved', 'road'):
        s = snap(a[0], X, Z)
    if how in ('agree', 'moved', 'road') and s[0] < 40:
        nx, nz = -s[5], s[4]; v = side(p, s[1], s[2]); cr = (X - s[1]) * nx + (Z - s[2]) * nz
        sg = (1 if v > 0 else -1) if abs(v) >= 3 or how == 'moved' and v else (1 if cr > 0 else -1)
        o = s[3] / 2 + 3; X, Z = s[1] + nx * o * sg, s[2] + nz * o * sg
    if EAST.contains(Point(X, Z)): out.append((p['c'], [round(X, 1), round(Z, 1), p['n'], p['cat']], p['phone'], how, p))
# one sign per shop: same phone or same name close by
out.sort(key=lambda o: -o[0]); keep = []; KEPT = []; seenp = set()
key = lambda n: re.sub(r'(台中|臺中|店|分店|門市|總店|\W)', '', n.lower())
for c, s, ph, how, p in out:
    if any(math.hypot(s[0] - k[0], s[1] - k[1]) < 70 and (key(s[2])[:3] == key(k[2])[:3]) for k in keep) or ph and (ph, key(s[2])[:2]) in seenp: stat['dup'] += 1; continue
    keep.append(s); KEPT.append((s, p, how, c)); seenp.add((ph, key(s[2])[:2]))
print(stat); print(len(keep), 'shops')
json.dump({'release': '2026-12-16.0', 'places': keep}, gzip.open(os.path.join(ROOT, 'data/shops_%s.json.gz' % (PART or 'east')), 'wt'), ensure_ascii=False, separators=(',', ':'))
if os.path.isdir('/tmp/sh'): json.dump(LOG, open('/tmp/sh/log.json', 'w'), ensure_ascii=False)
