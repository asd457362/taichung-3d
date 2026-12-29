#!/usr/bin/env python3
"""Shops of 中、東、西、南、北區 checked door by door → data/shops_{east,central,west,north}.json.gz

usage: python3 scripts/zone_register.py place.parquet address.parquet BGMOPEN1.csv [east|central|west|north …]
  place / address: Overture Maps themes places and addresses for the city; the addresses are the official door plates.
  BGMOPEN1.csv: 全國營業(稅籍)登記資料集, every business trading today with address, name and trade (財政部財政資訊中心, eip.fia.gov.tw,
  政府資料開放授權條款第1版). Only name, trade and position of ground-floor shops go into the data; no numbers or owners.

A shop from the place data stands on its own door plate. Then the register is asked who trades there today:
 - the same name, or the same kind of shop          → kept
 - another kind of shop only                        → it has changed hands: the registered one takes the place
 - nobody                                           → kept only when the place data is sure of it (small stalls and clinics are not in the register)
Doors with a registered shop but no name so far get the registered name, without the legal ending (what the board really says can differ).
Entry: [x, z, name, category 0–5, front 0–15 of gen/shopfront_models.js]; chains are recognised by name in zones/east/shop_signs.js.
A list without the fifth value still works: shop_signs.js then picks a front by the words of the name.
north: the area is 'district' in public/zones/north.json, which zone_north.py writes (nothing is fixed here). The register is read for 北區 and 北屯區;
 for a district beyond those add its name at NORTH below, and take place.parquet and address.parquet wide enough. 'zone_north.py shops' would drop the
 fifth value: use 'zone_register.py put north' instead, then zone_look.py.
Afterwards copy the lists into world.json / central.json / west.json: python3 scripts/zone_register.py put [part …]
"""
import collections, csv, gzip, json, math, os, re, runpy, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); F = {'east': 'world.json', 'central': 'zones/central.json', 'west': 'zones/west.json', 'north': 'zones/north.json'}
SH = lambda k: os.path.join(ROOT, 'data/shops_%s.json.gz' % k)
if sys.argv[1] == 'put':
    for k, f in F.items():
        if sys.argv[2:] and k not in sys.argv[2:]: continue
        f = os.path.join(ROOT, 'public', f); d = json.load(open(f)); d['shops'] = json.load(gzip.open(SH(k)))['places']; json.dump(d, open(f, 'w'), ensure_ascii=False, separators=(',', ':')); print(k, len(d['shops']))
    sys.exit()
CN = '零一二三四五六七八九十'
half = lambda s: ''.join(chr(ord(c) - 0xfee0) if '！' <= c <= '～' else c for c in s).replace('臺', '台').replace('　', '').replace(' ', '')
num = lambda s: re.sub(r'[之―－—]', '-', s)
sec = lambda s: re.sub(r'([路街道])(\d)段', lambda m: m[1] + CN[int(m[2])] + '段', s)
D6 = '中東西南北'
# ---- door plates: (road, lane, alley, number, sub-number) → [(x, z)]
import pyarrow.parquet as pq
KE, KN, TH = 111320 * math.cos(math.radians(24.136915)), 110900, math.radians(24.6)
def fr(lo, la): E, N = (lo - 120.68527) * KE, (la - 24.136915) * KN; return E * math.cos(TH) + N * math.sin(TH), E * math.sin(TH) - N * math.cos(TH)
PL = collections.defaultdict(list)
for r in pq.read_table(sys.argv[2]).to_pylist():
    d = half(r['address_levels'][1]['value'])
    if d not in ('中區', '東區', '西區', '南區', '北區', '南屯區', '太平區', '大里區', '北屯區', '西屯區'): continue
    q = re.match(r'(.*?(?:[路街道巷]|段))(?:(\d+)巷)?(?:(\d+)弄)?$', sec(half(r['street'] or ''))); n = re.match(r'(\d+)(?:-(\d+))?號', num(half(r['number'] or '')))
    if q and n: b = r['bbox']; PL[q[1], int(q[2] or 0), int(q[3] or 0), int(n[1]), int(n[2] or 0)].append((*fr((b['xmin'] + b['xmax']) / 2, (b['ymin'] + b['ymax']) / 2), d))
# romanised addresses (meicunsouthroad, section1xiangshangroad …, as zone_shops.py leaves them) → Chinese road names
from pypinyin import lazy_pinyin
DIR = {'東': 'east', '西': 'west', '南': 'south', '北': 'north'}; ROMAN = {}
for n in {k[0] for k, v in PL.items() if any(p[2] in ('中區', '東區', '西區', '南區', '北區', '北屯區') for p in v)}:
    m = re.fullmatch(r'([\u4e00-\u9fff]+?)([東西南北]?)([一二三四五六七八九]|十[一二三四五六七八九]?)?([東西南北]?)([路街])(?:([一二三四五六])段)?', n)
    if not m or len(m[1]) < 2 and not m[2]: continue
    s = ''.join(lazy_pinyin(m[1])) + (DIR[m[2]] if m[2] else '') + (str((10 if m[3][0] == '十' else CN.index(m[3][0])) + (CN.index(m[3][1]) if len(m[3]) > 1 else 0)) if m[3] else '') + (DIR[m[4]] if m[4] else '') + {'路': 'road', '街': 'street'}[m[5]]
    for v in ([s] if not m[6] else ['section%d' % CN.index(m[6]) + s, s + 'section%d' % CN.index(m[6])]): ROMAN[v.replace('ü', 'u')] = n
road = lambda a: ROMAN.get(a, a)
# ---- the register
# trade code → (kind of shop, category for the colours, front). Only trades with a shop front on the street.
T = [('4711', 'cvs', 1, 2), ('471', 'gro', 1, 2), ('472922', 'food', 0, 8), ('472112', 'fruit', 0, 14), ('472111', 'fruit', 0, 14), ('472936', 'fruit', 0, 14), ('472', 'gro', 1, 2), ('4731', 'gro', 1, 9), ('473', 'cloth', 1, 9), ('4744', 'glass', 3, 4),
     ('4745', 'gold', 1, 4), ('4741', 'elec', 1, 7), ('4742', 'home', 1, 1), ('474', 'home', 1, 1), ('4751', 'pharm', 3, 4), ('475', 'cosm', 2, 4), ('4761', 'book', 1, 1), ('476', 'book', 1, 1), ('4810', 'hard', 1, 7), ('4831', 'elec', 1, 15), ('4832', 'elec', 1, 15), ('483', 'elec', 1, 15),
     ('4841', 'car', 5, 5), ('4842', 'car', 5, 5), ('4843', 'car', 5, 5), ('485111', 'fruit', 1, 14), ('4851', 'fruit', 1, 14), ('485212', 'temple', 1, 12), ('48522', 'pet', 2, 1), ('485', 'home', 1, 1), ('561111', 'food', 0, 10), ('561112', 'food', 0, 3), ('561113', 'food', 0, 3), ('5611', 'food', 0, 3),
     ('563115', 'food', 0, 8), ('563112', 'food', 0, 8), ('563', 'food', 0, 8), ('5510', 'hotel', 4, 15), ('6412', 'bank', 1, 15), ('681211', 'estate', 1, 15), ('649611', 'bank', 1, 15), ('7900', 'estate', 1, 15), ('920011', 'lotto', 1, 15), ('932414', 'claw', 1, 11), ('9511', 'car', 5, 5), ('9512', 'car', 5, 5),
     ('9591', 'car', 5, 5), ('9610', 'wash', 2, 11), ('9621', 'hair', 2, 6), ('9622', 'hair', 2, 6), ('9690', 'hair', 2, 6)]
LANE = {'cvs', 'food', 'hair', 'wash', 'car', 'pharm'}  # in lanes most other registrations are flats: only these get a front there
CH = [(r'統一超商', '7-ELEVEN'), (r'全家便利商店', '全家 FamilyMart'), (r'萊爾富', '萊爾富 Hi-Life'), (r'來來超商', 'OKmart'), (r'全聯實業', '全聯福利中心'), (r'三商家購', '美廉社'), (r'三商餐飲|三商巧福', '三商巧福'), (r'和德昌', '麥當勞'), (r'悠旅生活', '星巴克'), (r'屈臣氏', '屈臣氏'), (r'統一生活事業', '康是美'),
      (r'安心食品', '摩斯漢堡'), (r'富利餐飲', '肯德基'), (r'美食達人', '85度C'), (r'寶雅國際', '寶雅'), (r'小北百貨|北都數位', '小北百貨'), (r'中華電信', '中華電信'), (r'台灣大哥大', '台灣大哥大'), (r'遠傳電信', '遠傳電信'), (r'大樹醫藥', '大樹藥局'), (r'寶島光學', '寶島眼鏡'), (r'金興發', '金興發生活百貨'), (r'中國信託商業', '中國信託銀行')]
BR = [(r'7-?(eleven|11)|統一超商', '7-ELEVEN'), (r'全家(便利|超商)|全家 ?family|family ?mart|^全家|全家$', '全家 FamilyMart'), (r'萊爾富|hi-?life', '萊爾富 Hi-Life'), (r'ok ?mart|ok ?(超商|便利)', 'OKmart'), (r'全聯(福利|實業)?', '全聯福利中心'), (r'美廉社', '美廉社'), (r'麥當勞|mcdonald|mccaf', '麥當勞'), (r'星巴克|starbucks', '星巴克'),
      (r'屈臣氏|watsons', '屈臣氏'), (r'康是美|cosmed', '康是美'), (r'摩斯漢堡|mos burger', '摩斯漢堡'), (r'肯德基|kfc', '肯德基'), (r'85 ?(度|°) ?c', '85度C'), (r'^50 ?(嵐|lan)', '50嵐'), (r'必勝客|pizza hut', '必勝客'), (r'達美樂|domino', '達美樂'), (r'寶雅|poya', '寶雅'), (r'清心福全', '清心福全'), (r'三商巧福', '三商巧福'), (r'大樹(藥局|連鎖)', '大樹藥局'), (r'寶島眼鏡', '寶島眼鏡'), (r'subway', 'SUBWAY')]
def brand(n): return next((b for a, b in BR if re.search(a, n, re.I)), None)
# a registered name that is only a person's name is never shown
SUR = '陳林黃張李王吳劉蔡楊許鄭謝洪郭邱曾廖賴徐周葉蘇莊呂江何蕭羅高潘簡朱鍾彭游詹胡施沈余盧梁趙顏柯翁魏孫戴范方宋鄧杜傅侯曹薛丁卓阮馬董温溫唐藍石蔣古紀姚連馮歐程湯黎康田姜白涂鄒尤巫鐘童龔嚴韓袁金'
WORD = r'[店行館坊屋堂軒社舖鋪號樓廚灶房園莊苑站亭家鍋麵飯粥茶飲餐食吃味香餅糕湯羹餃包肉雞鴨鵝魚蝦蚵豬牛羊菜果豆冰咖酒炸烤滷燒髮剪藝妝美甲膚浴洗車輪機修藥眼鏡鞋衣服飾布花鮮電器燈五金鎖刀材水玻璃印書文玩寵獸佛香燭銀珠珍彩券米糖油蛋]|[A-Za-z0-9]{2}'
person = lambda n: bool(re.fullmatch(r'[\u4e00-\u9fff]{2,4}', n)) and n[0] in SUR and not re.search(WORD, n[1:])
SHOPW = r'店|行$|商行|館|坊|屋|堂|軒|舖|鋪|百貨|超市|市場|專賣|藥局|五金|精品|服飾|鞋|書局|文具|玩具|眼鏡|銀樓|珠寶|家具|傢俱|寢具|窗簾|燈飾|電器|通訊|手機|水電|樂器|中心$|世界|廣場|生活|花|茶|酒|食品|寵物|水族|玻璃|香|佛|鎖|刀|單車|自行車'
def trade(k): return next((t for t in T if k.startswith(t[0])), None)
def sign(n):
    for a, b in CH:
        if re.search(a, n): return b
    if brand(n): return brand(n)
    n = re.sub(r'[(（].*?[)）]', '', n); n = re.sub(r'(股份|有限)*公司(.*(分公司|營業所|門市部?|店|分行))?$', '', n); n = re.sub(r'(企業社|商業股份.*|實業|國際|企業)$', '', n) or n
    return re.sub(r'^(台灣)(?=[^\s]{4,})', '', n) if n.startswith('台灣') and '銀行' not in n else n
NORTH = 'north' in sys.argv[4:]  # north.json reaches into 北屯區: read its businesses too
G = collections.defaultdict(list); lost = 0
for r in csv.reader(open(sys.argv[3], encoding='utf-8', errors='replace')):
    a = num(half(r[0])) if r else ''; m = re.match(r'台中市(%s)區(.*)$' % ('[中東西南北]' + ('|北屯' if NORTH else '')), a)
    if not m or '攤位' in a: continue
    t = sec(re.sub(r'^\d+鄰', '', re.sub(r'^\D{1,4}?里', '', m[2]))); q = re.match(r'(\D*?(?:路|街|道|巷)(?:[一二三四五六七八九]段)?)(?:(\d+)巷)?(?:(\d+)弄)?(\d+)(?:-(\d+))?(?:[、,]\d+(?:-\d+)?)*號(.*)$', t)
    if not q: lost += 1; continue
    k = (q[1], int(q[2] or 0), int(q[3] or 0), int(q[4]), int(q[5] or 0)); fl = q[6]
    up = not re.search(r'(?<!\d)1樓|(?<![二三四五六七八九十])一樓', fl) and bool(re.search(r'樓|[Bb]\d|地下|室', fl))
    G[k].append(dict(d=m[1], n=half(r[3]), up=up, codes=[r[i] for i in (8, 10, 12, 14) if r[i]], since=int(r[5]) if r[5].isdigit() else 0))
print(sum(map(len, G.values())), 'businesses,', lost, 'addresses not read;', sum(map(len, PL.values())), 'door plates')
def door(k, near=None, d=None):
    L = PL.get(k) or (PL.get(k[:4] + (0,)) if k[4] else None)
    if L and d: L = [p for p in L if p[2] == d] or L
    if not L: return None
    return min(L, key=lambda p: math.dist(p[:2], near)) if near else next((p for p in L if p[2] in ('中區', '東區', '西區', '南區', '北區')), L[0])
def at(k): return [g for j in (range(0, 12) if not k[4] else (k[4], 0)) for g in G.get(k[:4] + (j,), [])]  # any sub-number of the door
STOP = set('台中店門市分總館坊小吃餐廳食堂美髮咖啡早餐麵飯茶牛肉火鍋便當藥局診所的之家')
def same(a, b):
    a, b = [re.sub(r'[^\u4e00-\u9fffA-Za-z0-9]', '', half(s)).lower() for s in (a, b)]
    return any(a[i:i + 2] in b and not (set(a[i:i + 2]) <= STOP) for i in range(len(a) - 1)) if len(a) > 1 else False
KW = [(r'7-?eleven|全家|family ?mart|萊爾富|hi-?life|ok ?mart|OK超商|統一超商', 'cvs'), (r'全聯|美廉社|超市|生鮮|商行', 'gro'), (r'早餐|早點|小吃|餐|麵|飯|鍋|茶|咖啡|cafe|coffee|飲|食|吃|烤|滷|便當|餃|湯|冰|甜|壽司|拉麵|披薩|pizza|bar|酒|雞|鴨|鵝|豆花|bakery|麵包|蛋糕', 'food'),
      (r'髮|hair|salon|nail|美甲|美容|美睫|spa|按摩|養生|理容|整骨', 'hair'), (r'藥局|藥妝|cosmed|watsons|屈臣氏|康是美|參藥', 'pharm'), (r'眼鏡|optic', 'glass'), (r'機車|汽車|輪胎|車業|motor|保養', 'car'), (r'洗衣|wash|laundry', 'wash'), (r'飯店|旅館|旅店|旅社|民宿|hotel|hostel|motel', 'hotel'), (r'銀行|bank|當舖', 'bank'),
      (r'服飾|鞋|衣|服裝|boutique|shoes', 'cloth'), (r'書局|書店|文具|玩具', 'book'), (r'五金|材料|水電|油漆', 'hard'), (r'銀樓|珠寶', 'gold'), (r'花店|花坊|花藝|水果|果菜|檳榔', 'fruit'), (r'房屋|不動產|旅行', 'estate'), (r'寵物|pet', 'pet'), (r'手機|通訊|電腦|電器|相機|3c', 'elec')]
CLINIC = r'診所|牙醫|中醫|醫院|復健|治療所|clinic|dental|補習|文理|教室|音樂|舞蹈|健身|瑜|gym|yoga|學校|幼兒園|郵局|post|宮|寺|工作室|studio|攝影|事務所|護理|產後'
def clean(n):
    n = re.sub(r'[^\w\s.&\'’+\-・·!()/|｜：:【】\[\]［］「」（）,，]', '', n); m = re.match(r'\s*[\[［【「](.*?)[\]］】」]', n); n = m[1] if m and len(m[1]) > 1 else re.split(r'[|｜【\[［(（/,，]|\s[-–]\s', n)[0]
    n = re.sub(r'\s*[-－]?\s*(台中|臺中)?.{0,4}(分店|門市|分公司|旗艦店|直營店|加盟店)$', '', n.strip()).strip() or n.strip()
    n = re.sub(r'(股份)?有限公司$', '', n); return n if len(n) > 1 else None
def kindof(n, cat):
    for w, k in KW:
        if re.search(w, n, re.I): return k
    return {0: 'food', 2: 'hair', 4: 'hotel', 5: 'car'}.get(cat)
KF = {**{t[1]: t for t in reversed(T)}, 'food': ('', 'food', 0, 3)}  # fronts: 0 shutter, 1 household goods, 2 convenience, 3 eatery, 4 clinic / glass counter, 5 garage, 6 hair, 7 hardware, 8 counter with menu boards, 9 clothes, 10 breakfast, 11 machines, 12 old shop, 13 half shutter, 14 fruit, 15 office
def front(n, cat, codes, own=None):
    """front of the shop: by the words of its name, else by the trade at its door, else by its kind"""
    for w, f in [(r'早餐|早點|蛋餅|漢堡|豆漿|吐司|三明治|麥味登|美而美|美芝城', 10), (r'飲料|茶|冷飲|咖啡|coffee|cafe|café|50嵐|清心|冰', 8), (r'麵包|蛋糕|烘焙|bakery|餅', 8), (r'餐酒|bistro|bar\b|酒吧|餐廳|restaurant|鐵板|燒肉|火鍋|日式', 3), (CLINIC, 4 if re.search(r'診|醫|治療|復健|clinic|dental', n, re.I) else 15)]:
        if re.search(w, n, re.I): return f
    if own: return own
    k = kindof(n, None) or (kindof(n, cat) if cat in (0, 2, 4, 5) else None)
    for c in codes:
        t = trade(c)
        if t and (not k or t[1] == k): return t[3]
    return KF[k][3] if k in KF else [3, 1, 6, 4, 15, 5][cat]
MALL = {('復興路四段', 186), ('進德路', 600), ('南京路', 66), ('五權路', 0)}
for part in sys.argv[4:] or list(F):
    sys.argv[:] = ['zone_shops.py', sys.argv[1]] + ([part] if part != 'east' else []); Z = runpy.run_path(os.path.join(ROOT, 'scripts/zone_shops.py')); AREA = Z['EAST']; Pt = Z['Point']; stat = collections.Counter(); OUT = []; used = {}; LOG = []; ADR = collections.defaultdict(list)
    for p in Z['P']:
        if p['ad'] and p['n'] and not p.get('osm') and not p['shut']: ADR[road(p['ad'][0]), p['ad'][1]].append(p)
    for s, p, how, c in Z['KEPT']:
        x, z, n, cat = s; ad = p['ad']; k = None
        if ad:
            sub = re.search(r'%d[-之]\s?(\d+)\s*[號号]' % ad[1], half(p['raw'])); al = re.search(r'(\d+)弄', half(p['raw'])); k = (road(ad[0]), ad[2] or 0, int(al[1]) if al else 0, ad[1], int(sub[1]) if sub else 0)
        q = k and door(k, (p['x'], p['z']))
        if q and math.dist(q[:2], (p['x'], p['z'])) < (900 if c >= .7 else 250): x, z = q[:2]
        elif q: q = None
        B = at(k) if k else []; ground = [g for g in B if not g['up']]; kd = kindof(n, cat); shops = [(g, t) for g in ground for t in [trade(g['codes'][0]) if g['codes'] else None] if t]
        if any(same(n, g['n']) for g in B): st = 'name'
        elif any(trade(co) and trade(co)[1] == kd for g in B for co in g['codes']): st = 'kind'
        elif re.search(CLINIC, n, re.I) or cat == 3: st = 'clinic'
        elif k and any(t[1] in ('cvs', 'food', 'hair', 'car', 'pharm', 'wash') or c < .9 and re.search(SHOPW, g['n']) for g, t in shops): st = 'changed'
        elif not k: st = 'noaddr'
        else: st = 'silent'
        ok = st in ('name', 'kind', 'clinic') or st == 'noaddr' or st == 'silent' and c >= .8
        stat[st, ok] += 1; LOG.append((st, ok, round(c, 2), n, k, [g['n'] for g in B][:4]))
        if not ok: continue
        n = brand(n) or next((sign(g['n']) for g, t in shops if t[1] == kd and t[1] in ('cvs', 'gro', 'pharm') and sign(g['n']) in {b for _, b in CH + BR}), None) or clean(n)
        if n and (re.search(r'(火車站|車站|市場)$', n) or st != 'name' and re.search(r'(沙鹿|豐原|大里|霧峰|烏日|逢甲|北屯|西屯|南屯|大雅|潭子|彰化|員林|草屯|高雄).{0,4}(店|廠|館)$', p['n'])): stat['elsewhere'] += 1; continue
        if not n or cat == 1 and re.fullmatch(r'(台中)?..', n): stat['no name'] += 1; continue
        f = front(n, cat, [co for g in ground for co in g['codes']])
        if k: used[k] = used.get(k, 0) + 1
        OUT.append([round(x, 1), round(z, 1), n, cat, f, st, k])
    have = {k[:4] for k in used}
    for k, L in G.items():
        if k[:2] in MALL or (k[0], k[3]) in MALL or k in used: continue
        C = [(g, trade(g['codes'][0])) for g in L if not g['up'] and g['codes'] and trade(g['codes'][0])]; C = [(g, t) for g, t in C if not (k[1] and t[1] not in LANE)]
        if not C: continue
        if not k[4] and k[:4] in have: continue
        q = door(k, d=C[0][0]['d'] + '區')
        if not q or q[2] != C[0][0]['d'] + '區' or not AREA.contains(Pt(q[0], q[1])): continue
        # one board per door: a chain, then a place to eat, then the newest
        C.sort(key=lambda c: (not any(re.search(a, c[0]['n']) for a, _ in CH), c[1][1] not in ('food', 'cvs', 'pharm'), -c[0]['since'])); g, t = C[0]; n = sign(g['n'])
        if t[1] == 'cvs' and k[0] and not any(n == b for _, b in CH): stat['unknown chain'] += 1; LOG.append(('cvs?', 0, 0, g['n'], k, [])); continue
        q0 = next((p['n'] for p in ADR.get((k[0], k[3]), ()) if same(p['n'], g['n'])), None)
        if q0 and not brand(n): n = clean(q0) or n
        if person(n) or person(g['n']): stat['a person'] += 1; continue
        if t[1] not in ('food', 'cvs', 'pharm', 'hair', 'car', 'wash', 'bank', 'hotel', 'lotto', 'fruit') and (not re.search(SHOPW, n) or re.search(r'商行|企業|實業', n) and '路' not in k[0]): stat['no shop word'] += 1; continue
        if not 1 < len(n) <= 14 or re.search(r'^攤販|投資|開發|建設|資產|管理|顧問|貿易|批發|工程|電商|網路|物流|行銷|設計|工業|科技|生技', n): stat['not a shop name'] += 1; continue
        if any(math.dist(o[:2], q[:2]) < 4 or math.dist(o[:2], q[:2]) < 40 and same(n, o[2]) for o in OUT): stat['near another'] += 1; continue
        OUT.append([round(q[0], 1), round(q[1], 1), n, t[2], front(n, t[2], g['codes'], t[3]), 'added', k]); stat['added', t[1]] += 1
    # one door has room for two boards at most: the names the register knows come first (they also get their unit first in shop_signs.js)
    RANK = {'name': 0, 'added': 1, 'kind': 2, 'clinic': 3, 'noaddr': 4, 'silent': 5}; OUT.sort(key=lambda o: RANK[o[5]]); by = collections.defaultdict(list); K = []
    for o in OUT:
        D = by[o[6]] if o[6] else []
        if len(D) > 1 or any(same(o[2], d[2]) for d in D): stat['second name at a door'] += 1; continue
        D.append(o); K.append(o)
    OUT = K
    print(part, len(Z['KEPT']), '→', len(OUT)); print(dict(stat))
    if os.environ.get('LOG'): json.dump(LOG, open(os.environ['LOG'] + '/log_%s.json' % part, 'w'), ensure_ascii=False); json.dump(OUT, open(os.environ['LOG'] + '/out_%s.json' % part, 'w'), ensure_ascii=False)
    json.dump({'release': '2026-12-16.0 + 2026-12-28', 'places': [o[:5] for o in OUT]}, gzip.open(SH(part), 'wt'), ensure_ascii=False, separators=(',', ':'))
    sys.argv[:] = ['', sys.argv[1]]
