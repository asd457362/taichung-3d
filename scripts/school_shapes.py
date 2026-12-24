"""Shapes shared by zone_schools.py and zone_west_map.py: running track, courts and fence fitted to a mapped outline."""
import math
from shapely.geometry import LineString, Point
from shapely.ops import unary_union
def parts(g): return [q for q in (g.geoms if hasattr(g, 'geoms') else [g]) if q.geom_type == 'Polygon' and not q.is_empty]
rd = lambda ps, n=2: [[round(x, n), round(z, n)] for x, z in ps]
SP = {'basketball': 0, 'volleyball': 1, 'tennis': 2}; DIM = [(28, 15, 2), (18, 9, 2.5), (23.8, 11, 3)]
# running track: a stadium fitted to the outline; what sticks out are the sprint straights
def oval(g):
    core = max(parts(g.buffer(-7).buffer(7)), key=lambda q: q.area); m = core.minimum_rotated_rectangle; q = list(m.exterior.coords); a, b = math.dist(q[0], q[1]), math.dist(q[1], q[2]); i = 0 if a > b else 1
    L, R = max(a, b), min(a, b) / 2; u = ((q[i + 1][0] - q[i][0]) / L, (q[i + 1][1] - q[i][1]) / L); c = m.centroid
    lanes = 8 if R > 34 else 6 if R > 21 else 5 if R > 17 else 4; s = L / 2 - R
    st = LineString([(c.x - u[0] * s, c.y - u[1] * s), (c.x + u[0] * s, c.y + u[1] * s)]).buffer(R); ch = []
    for q in parts(g.difference(st.buffer(.6))):
        if q.area < 25: continue
        m = [((x - c.x) * u[0] + (z - c.y) * u[1], -(x - c.x) * u[1] + (z - c.y) * u[0]) for x, z in q.exterior.coords]; a0, a1 = min(p[0] for p in m), max(p[0] for p in m); b0, b1 = min(p[1] for p in m), max(p[1] for p in m)
        if a1 - a0 > 7 and b1 - b0 < 14: ch.append([round(v, 1) for v in (a0, a1, b0, b1)])
    return {'c': [round(c.x, 1), round(c.y, 1)], 'u': [round(u[0], 4), round(u[1], 4)], 's': round(s, 1), 'r': round(R, 1), 'n': lanes, 'ch': ch}, st
# markings of the courts that fit on a mapped pitch (sport None: judged by its size)
def court(g, sp=None):
    m = g.minimum_rotated_rectangle; q = list(m.exterior.coords); a, b = math.dist(q[0], q[1]), math.dist(q[1], q[2]); i = 0 if a > b else 1; L, D = max(a, b), min(a, b); u = ((q[i + 1][0] - q[i][0]) / L, (q[i + 1][1] - q[i][1]) / L); c = m.centroid
    if sp is None: sp = 'basketball' if L > 21 and D > 11 else 'volleyball'
    k = SP[sp]; l, d, mg = DIM[k]; best = None
    for turn in (0, 1):
        A, B = (L, D) if not turn else (D, L); n, r = max(1, int((A + mg) // (l + mg))), max(1, int((B + mg) // (d + mg)))
        f = min(1, A / (n * (l + 1)), B / (r * (d + 1)))
        if f > .55 and (best is None or n * r * f > best[0]): best = (n * r * f, turn, n, r, f)
    cs = []
    if best:
        _, turn, n, r, f = best; v = (-u[1], u[0]); U, V = (u, v) if not turn else (v, (-u[0], -u[1])); A, B = (L, D) if not turn else (D, L)
        for x in range(n):
            for y in range(r):
                s, t = (x + .5) / n * A - A / 2, (y + .5) / r * B - B / 2; cc = (c.x + U[0] * s + V[0] * t, c.y + U[1] * s + V[1] * t)
                if g.buffer(1).contains(Point(cc)): cs.append([round(cc[0], 1), round(cc[1], 1), round(l * f, 1), round(d * f, 1)])
        cs = [q + [round(U[0], 4), round(U[1], 4)] for q in cs]
    return {'p': rd(g.simplify(.3).exterior.coords, 1)[:-1], 'k': k, 'c': cs}
# campus outline without the parts at houses, gates and whatever else is given
def fence(c, g, near, more):
    ring = LineString(list(g.buffer(-.3).exterior.coords))
    side = []; p = c['p']
    for a, b in zip(p, p[1:] + p[:1]):
        L = math.dist(a, b); m = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        if L > 60 and (not c['gate'] or math.dist(m, c['gate']) > 30): side.append(Point(m).buffer(2.4))
    r = ring.difference(unary_union(near + side + more))
    return [rd(l.simplify(.2).coords, 1) for l in (r.geoms if hasattr(r, 'geoms') else [r]) if l.length > 2.5]
