# © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0
"""把 OpenStreetMap (Overpass JSON) 轉成場景用的 js/data/map-data.js

用法：python tools/build_map_data.py osm.json js/data/map-data.js
座標：原點 = 22.67845N, 120.4843E；x 向東、z 向南，單位公尺。
資料 (c) OpenStreetMap contributors, ODbL 1.0
"""
import json, math, random, sys
random.seed(1937)
src, out = sys.argv[1], sys.argv[2]
els = json.load(open(src, encoding='utf8'))['elements']
LAT0, LON0, KX, KZ = 22.67845, 120.4843, 102718, 110750
def X(p): return ((p['lon'] - LON0) * KX, -(p['lat'] - LAT0) * KZ)
ZONES = {1049883208: 'shengli', 1049883215: 'desheng', 1201700635: 'chenggong', 1201699202: 'kongxiang', 1201702100: 'tonghai'}
BOX = (-640, 980, -560, 760)
def inbox(p, m=0): return BOX[0]-m < p[0] < BOX[1]+m and BOX[2]-m < p[1] < BOX[3]+m
def inside(x, y, P):
    c = False
    for i in range(len(P)):
        (a, b), (e, f) = P[i-1], P[i]
        if (b > y) != (f > y) and x < (e-a)*(y-b)/(f-b)+a: c = not c
    return c
zones = {ZONES[e['id']]: [X(p) for p in e['geometry']][:-1] for e in els if e['id'] in ZONES}

# ---------- 道路 ----------
WID = {'primary': 15, 'secondary': 12, 'tertiary': 9, 'residential': 7, 'unclassified': 6, 'living_street': 5, 'pedestrian': 3.6, 'service': 3.6}
roads = []
for e in els:
    t = e.get('tags', {}); h = t.get('highway')
    if h not in WID or not e.get('geometry') or t.get('area') == 'yes' or t.get('name') == '星星廣場': continue
    P = [X(p) for p in e['geometry']]
    w = WID[h]
    n = t.get('name', '')
    if ('巷' in n or '弄' in n) and h == 'residential': w = 4.5
    run = []
    for i, p in enumerate(P):
        if inbox(p, 160): run.append(p)
        else:
            if len(run) > 1: roads.append((n, w, h, run))
            run = []
    if len(run) > 1: roads.append((n, w, h, run))
rp = {}
def cell(x, z): return (int(x//20), int(z//20))
for n, w, h, P in roads:
    for (a, b), (c, d) in zip(P, P[1:]):
        L = math.hypot(c-a, d-b); k = max(1, int(L/2))
        for i in range(k+1):
            x, z = a+(c-a)*i/k, b+(d-b)*i/k
            rp.setdefault(cell(x, z), []).append((x, z, w/2, h == 'service'))
def road_hit(cx, cz, hw, hd, th, m, svc=True):
    c, s = math.cos(th), math.sin(th); R = math.hypot(hw, hd)+10
    for i in range(int((cx-R)//20), int((cx+R)//20)+1):
        for j in range(int((cz-R)//20), int((cz+R)//20)+1):
            for x, z, r, sv in rp.get((i, j), ()):
                if sv and not svc: continue
                dx, dz = x-cx, z-cz; lx = c*dx-s*dz; lz = s*dx+c*dz
                ex = max(abs(lx)-hw, 0); ez = max(abs(lz)-hd, 0)
                if ex*ex+ez*ez < (r+m)**2: return True
    return False
# 矩形：(cx,cz,half w,half d,theta)，theta = three.js rotation.y
def corners(r):
    cx, cz, hw, hd, th = r; c, s = math.cos(th), math.sin(th)
    return [(cx+c*x+s*z, cz-s*x+c*z) for x, z in ((-hw, -hd), (hw, -hd), (hw, hd), (-hw, hd))]
def overlap(a, b):
    A, B = corners(a), corners(b)
    for th in (a[4], b[4]):
        for ax in ((math.cos(th), -math.sin(th)), (math.sin(th), math.cos(th))):
            p = [x*ax[0]+z*ax[1] for x, z in A]; q = [x*ax[0]+z*ax[1] for x, z in B]
            if max(p) <= min(q) or max(q) <= min(p): return False
    return True
def orect(P):
    best = None
    for i in range(len(P)):
        a, b = P[i-1], P[i]; L = math.hypot(b[0]-a[0], b[1]-a[1])
        if L < 1: continue
        ux, uz = (b[0]-a[0])/L, (b[1]-a[1])/L
        s = [p[0]*ux+p[1]*uz for p in P]; t = [-p[0]*uz+p[1]*ux for p in P]
        w, d = max(s)-min(s), max(t)-min(t)
        if best is None or w*d < best[0]:
            ms, mt = (max(s)+min(s))/2, (max(t)+min(t))/2
            best = (w*d, ms*ux-mt*uz, ms*uz+mt*ux, w, d, math.atan2(-uz, ux))
    _, cx, cz, w, d, th = best
    if d > w: w, d, th = d, w, th+math.pi/2
    return [cx, cz, w/2, d/2, th]

# ---------- 歷史官舍 ----------
SP = {1049883209: 'general'}
WC = (-0.29, -30.08)                           # 星星廣場旁的公共廁所（現代建物）
SUN = dict(id=1, z='chenggong', r=[26, 412, 7.9, 13.9, 1.92], s='sun', src='sat')   # 孫立人行館：成功路北側，OSM 尚無輪廓，依衛星影像量測
SUN_SITE = [(2, 389), (62, 389), (67, 423.5), (8, 446.5)]
her, others = [], []
for e in els:
    if e['type'] != 'way' or 'building' not in e.get('tags', {}): continue
    P = [X(p) for p in e['geometry']][:-1]
    r = orect(P); z = next((k for k, v in zones.items() if inside(r[0], r[1], v)), None)
    if z: her.append(dict(id=e['id'], z=z, r=r, s=SP.get(e['id'], ''), src='osm'))
    elif inbox(r[:2]): others.append((e['tags'].get('name', ''), P, r))
def frame(P):  # 以多邊形最長邊為軸
    return orect(P)
def layout(z, P, nx, nz, hw, hd):
    cx, cz, W, D, th = frame(P); c, s = math.cos(th), math.sin(th)
    for i in range(nx):
        for j in range(nz):
            lx = -W+(i+.5)*2*W/nx; lz = -D+(j+.5)*2*D/nz
            her.append(dict(id=0, z=z, r=[cx+c*lx+s*lz, cz-s*lx+c*lz, hw, hd, th], s='', src='est'))
layout('kongxiang', zones['kongxiang'], 4, 2, 7, 5)
layout('tonghai', zones['tonghai'], 3, 3, 8, 5.2)
layout('kxstay', [(-166, -172), (-64, -178), (-61, -112), (-160, -105)], 2, 2, 9, 6.5)
ped = [q[:3] for v in rp.values() for q in v if not q[3]]
for h in her:                                  # 玄關朝向最近的街巷（本地 +z）
    cx, cz, hw, hd, th = h['r']; best = []
    for flip in (0, 1):
        a = th+math.pi*flip; fx, fz = math.sin(a), math.cos(a)
        px, pz = cx+fx*hd, cz+fz*hd
        best.append((min(math.hypot(x-px, z-pz)-r for x, z, r in ped if (x-px)*fx+(z-pz)*fz > 0), a))
    if h['s'] == 'general': h['r'][4] = max(best, key=lambda b: math.cos(b[1]))[1]  # 面向青島街（南）
    if math.hypot(cx-WC[0], cz-WC[1]) < 2: h['s'] = 'wc'
    if h['id'] == 1050448297:                  # 中山路 56 號，推定為第八聯隊長官舍：面向中山路（西）
        h['s'] = 'wing'; h['r'] = [cx, cz, hd, hw, max((th+math.pi/2*k for k in range(4)), key=lambda a: -math.sin(a))]
    if not h['s'] or h['s'] == 'wc': h['r'][4] = min(best)[1]
    h['y'] = [.5, .5, .5, .5]              # 左 右 後 前
def yard(h, y):
    cx, cz, hw, hd, th = h['r']; c, s = math.cos(th), math.sin(th)
    lx, lz = (y[1]-y[0])/2, (y[3]-y[2])/2
    return (cx+c*lx+s*lz, cz-s*lx+c*lz, hw+(y[0]+y[1])/2, hd+(y[2]+y[3])/2, th)
live = {(i, k) for i in range(len(her)) for k in range(4)}
for step in range(18):
    for i, k in sorted(live, key=lambda t: (t[1] != 3, t)):
        h = her[i]; y = list(h['y']); y[k] += .5; Y = yard(h, y)
        lim = 9 if k == 3 else 6
        bad = y[k] > lim or road_hit(*Y, 1.0, False) or any(o is not h and math.hypot(o['r'][0]-Y[0], o['r'][1]-Y[1]) < 60 and overlap(Y, tuple(v+(.3 if q in (2, 3) else 0) for q, v in enumerate(yard(o, o['y'])))) for o in her)
        if bad: live.discard((i, k))
        else: h['y'] = y

for h in her:
    if h['s'] == 'wc': h['y'][2] = 9.0       # 舊官舍後院延伸到榕樹旁，容納防空壕與消防槽
SUN['y'] = [.5]*4; her.append(SUN); zones['sun'] = SUN_SITE

# ---------- 周邊街屋（依路網推估的示意量體） ----------
GREEN = {}
parks = []
for e in els:
    t = e.get('tags', {})
    if e['type'] == 'way' and (t.get('leisure') in ('park', 'pitch', 'stadium', 'track') or t.get('amenity') == 'school' or t.get('amenity') == 'parking') and 'building' not in t and e.get('geometry') and e['id'] not in ZONES:
        P = [X(p) for p in e['geometry']][:-1]
        if any(inbox(p) for p in P): parks.append((t.get('name', ''), t.get('leisure') or t.get('amenity'), P))
blocked = [Q for *_, Q in parks if len(Q) > 2] + list(zones.values()) + [[(-172, -182), (-55, -188), (-52, -104), (-166, -98)]]
grid = {}
def put(r):
    grid.setdefault((int(r[0]//40), int(r[1]//40)), []).append(r)
for _, _, r in others: put(tuple(r))
def free(r):
    gx, gz = int(r[0]//40), int(r[1]//40)
    if any(overlap(r, o) for i in range(gx-1, gx+2) for j in range(gz-1, gz+2) for o in grid.get((i, j), ())): return False
    pts = corners(r)+[(r[0], r[1])]
    return not any(inside(x, z, Q) for x, z in pts for Q in blocked) and not road_hit(*r, 1.0)
infill = []
def tryput(cx, cz, hw, hd, th, big):
    r = (cx, cz, hw, hd, th)
    if not inbox((cx, cz)) or not free(r): return False
    put(r); infill.append((r, big)); return True
for row in (0, 1):
    for n, w, h, P in sorted(roads, key=lambda r: -r[1]):
        if h == 'service': continue
        for (a, b), (c, d) in zip(P, P[1:]):
            L = math.hypot(c-a, d-b)
            if L < 6: continue
            ux, uz = (c-a)/L, (d-b)/L; th = math.atan2(-uz, ux)
            for side in (1, -1):
                s = 4.0
                while s < L-3:
                    W = random.choice([4.6, 5, 5, 9.5, 14.5]) ; D = random.uniform(10, 15)
                    off = w/2+2.2+D/2+row*(D+random.uniform(3, 7))
                    x, z = a+ux*(s+W/2)-uz*off*side, b+uz*(s+W/2)+ux*off*side
                    if tryput(x, z, W/2, D/2, th, w): s += W+random.choice([.15, .15, .15, 1.5])
                    else: s += 2.5
r1 = lambda v: round(v, 1)
data = dict(
    origin=[LAT0, LON0, KX, KZ],
    zones={k: [[r1(a), r1(b)] for a, b in v] for k, v in zones.items()},
    roads=[[n, w, h, [[r1(a), r1(b)] for a, b in P]] for n, w, h, P in roads],
    houses=[[h['z'], h['s'], h['src'], *(round(v, 2) for v in h['r']), h['y']] for h in her],
    parks=[[n, k, [[r1(a), r1(b)] for a, b in P]] for n, k, P in parks],
    others=[[n, [[r1(a), r1(b)] for a, b in P]] for n, P, _ in others],
    infill=[[r1(r[0]), r1(r[1]), r1(r[2]*2), r1(r[3]*2), round(r[4], 3), 1 if b >= 9 else 0] for r, b in infill])
open(out, 'w', encoding='utf8').write('// 由 tools/build_map_data.py 產生。Map data (c) OpenStreetMap contributors, ODbL 1.0\nexport default ' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
print({k: len(v) for k, v in data.items()})
for h in data['houses']:
    if h[1] or h[2] == 'est': print(h)
