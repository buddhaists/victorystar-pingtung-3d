/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import map from '../data/map-data.js';
import { Builder, rng } from './builder.js';
import { makeMaterials, glowTex } from './textures.js';
import { Sky } from './sky.js';
import { buildHouse, buildRuin } from './houses.js';
import { buildNature, wind } from './nature.js';
import { buildCity, roadPoint } from './city.js';
import { buildArt, buildPlaza, buildAirfield, buildMountains, sign } from './landmarks.js';
import { makePerson } from './people.js';
import { biplane, transport, dropTankTower, bicycle, car } from './vehicles.js';
import { PEOPLE, WALKERS } from '../content/people.js';
import { OBJECTS, SHOPS } from '../content/objects.js';

const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const ERA_LAYERS = { jp: ['all', 'jp', 'old'], post: ['all', 'post', 'old', 'paved'], now: ['all', 'now', 'paved'] };
const tick = () => new Promise(r => setTimeout(r));

export class World {
  constructor(scene, renderer, { lite }) {
    Object.assign(this, { scene, renderer, lite, era: 'now', items: [], colliders: [], anim: [], people: [], planes: [], vehicles: [], houses: [], nightMats: [], glows: [], shopMarks: [] });
    this.layers = {}; for (const k of ['all', 'jp', 'post', 'now', 'old', 'paved']) scene.add(this.layers[k] = new THREE.Group());
  }
  async build(progress) {
    const { layers, scene, renderer, lite } = this, mats = this.mats = makeMaterials(renderer.capabilities.getMaxAnisotropy());
    this.sky = new Sky(scene, { shadow: lite ? 1024 : 2048 }); this.mountains = buildMountains(scene); progress(.12, '鋪設屏東平原與棋盤街廓'); await tick();
    const trees = [], shrubs = []; buildCity(layers, mats, trees, { lite }); progress(.38, '搭建日式官舍的木構與黑瓦'); await tick();
    // ---- 官舍 ----
    const groups = {}; map.houses.forEach((h, i) => { const k = h[0] === 'shengli' ? h[0] + (h[3] > 50 ? 'E' : h[4] > 5 ? 'S' : 'N') : h[0]; (groups[k] ||= []).push([h, i]); }); const lanterns = [];
    for (const list of Object.values(groups)) {
      const b = {}; for (const k of ['all', 'jp', 'post', 'now', 'old', 'bin']) b[k] = new Builder();
      for (const [h, i] of list) {
        const kept = i === 55, park = !kept && (h[0] === 'desheng' || h[0] === 'kongxiang'), L = park ? { all: b.old, jp: b.jp, post: b.post, now: b.bin, old: b.old } : { all: b.all, jp: b.jp, post: b.post, now: b.now, old: b.old };   // #55 為得勝區完整保留的建築
        const out = { trees, shrubs: [], lanterns: [], colliders: [] }, info = buildHouse(L, h, i, out); this.houses.push(info);
        for (const s of out.shrubs) { if (park) { s[3] ||= 0; s[4] = 'old'; } shrubs.push(s); } for (const c of out.colliders) { c.lay = park ? 'old' : c.lay || 'all'; this.colliders.push(c); } for (const l of out.lanterns) lanterns.push([l[0], l[1], l[2], park ? 'post' : 'paved']);
        if (park && i !== 48 && i !== 49) { const r = { shrubs, colliders: [], glow: [] }; buildRuin(b.now, h, i, r, { skip: { 52: [0], 53: [2], 56: [2], 57: [0] }[i] }); for (const g of r.glow) this.glows.push({ p: V3(g[0], g[1], g[2]), c: g[3] ? [1, .38, .26] : [.25, .85, .8], s: 6, lay: 'now' }); for (const c of r.colliders) { c.lay = 'now'; this.colliders.push(c); } }
      }
      b.bin.bins.clear(); for (const k of ['all', 'jp', 'post', 'now', 'old']) layers[k].add(b[k].build(mats));
    }
    progress(.62, '種下老榕樹與玉蘭花'); await tick();
    trees.push([13, -46, 'banyan', 1.05], [14.2, -17, 'magnolia', .8], [-172, -47, 'banyan', 1.1], [40, 424, 'mango', 1], [57, 409, 'mango', .9], [50, 396, 'mango', .85], [14, 397, 'mango', 1], [9, 432, 'banyan', .7], [-24, -40, 'banyan', .7]);
    const clear = t => ![[-217.8, -37], [-188.9, -39], [-217, -15.7], [-187.7, -17]].some(([x, z]) => Math.abs(t[0] - x) < 6.5 && t[1] > z - 3 && t[1] < z + 11) && Math.hypot(t[0] + 122, t[1] + 214) > 13;   // 裝置正面不種樹
    buildNature(trees.filter(clear), shrubs.filter(s => s[4] === 'old' || clear(s)), layers);
    // ---- 地標 ----
    const strings = []; buildPlaza(layers.now, mats, { strings }); const art = buildArt(layers.now, mats); this.anim.push(...art.anim); this.nightMats.push(...layers.now.userData.night); for (const [x, y, z, k] of art.glow) this.glows.push({ p: V3(x, y, z), c: [[1, .92, .72], [1, .62, .3], [.8, .9, 1]][k], s: 6, lay: 'now' }); buildAirfield(layers, mats); const apron = (g, lay, x, z, r, s = 1) => { const c = Math.cos(.17), n = Math.sin(.17); g.position.set(-2313 + c * x + n * z, 1.75 * s, 690 - n * x + c * z); g.rotation.y = .17 + r; g.scale.setScalar(s); layers[lay].add(g); }; for (let i = 0; i < (lite ? 2 : 5); i++) apron(biplane(mats), 'jp', 330 + i * 62, -122, 0, 1.5); for (let i = 0; i < 2; i++) apron(transport(mats), 'paved', 400 + i * 150, -118, 0, 1.3);
    for (const s of strings) lanterns.push([...s, 'now']);
    const tower = dropTankTower(mats); tower.position.set(0, 0, -17); layers.now.add(tower); this.colliders.push({ x: 0, z: -17, hw: 1, hd: 1, th: 0, lay: 'now' });
    const gen = this.houses.find(h => h.special === 'general'), sun = this.houses.find(h => h.special === 'sun'); this.general = gen;
    this.plaques(gen, sun); this.shops(); this.lanterns(lanterns); progress(.76, '邀請飛行員與眷村長輩就位'); await tick();
    // ---- 可點擊物件 ----
    const add = (id, p, r, lay, act) => this.items.push({ type: 'object', id, title: OBJECTS[id][0], text: OBJECTS[id][1], pos: p, r, lay, act });
    add('general', V3(gen.cx, 5, gen.cz), 6, 'all'); add('sun', V3(sun.cx, 5, sun.cz), 8, 'all'); add('tower', V3(0, 4.2, -17), 2.6, 'now', () => 'gear'); const wing = this.houses.find(h => h.special === 'wing'); add('wing', V3(wing.cx, 4, wing.cz), 7, 'all');
    add('clock', V3(...art.spots.clockPos), 3, 'now', () => { art.spots.clock.forEach(f => f()); return 'gear'; }); add('clock', V3(...art.spots.clockPos2), 3, 'now', () => { art.spots.clock.forEach(f => f()); return 'gear'; }); add('moon', V3(...art.spots.moonPos), 2.6, 'now', () => 'chime'); add('maker', V3(...art.spots.makerPos), 3.4, 'now', () => { art.spots.maker(); return 'engine'; }); add('timegate', V3(...art.spots.gatePos), 3, 'now', () => 'chime');
    for (const h of this.houses.filter(h => h.shelter && (h.special || h.i % 3 === 0))) add('shelter', V3(h.shelter[0], 1, h.shelter[1]), 1.7, h.zone === 'desheng' || h.zone === 'kongxiang' ? 'old' : 'all');
    for (const h of this.houses.filter(h => h.tank && (h.special || h.i % 3 === 1))) add('tank', V3(h.tank[0], .7, h.tank[1]), 1.2, h.zone === 'desheng' || h.zone === 'kongxiang' ? 'old' : 'all', () => 'water');
    add('gate', V3(gen.gate[0], 1.4, gen.gate[1]), 1.5, 'all', () => 'knock'); for (const i of [4, 23, 36, 60]) { const h = this.houses[i]; if (h?.gate) add('gate', V3(h.gate[0], 1.4, h.gate[1]), 1.5, 'all', () => 'knock'); }
    add('banyan', V3(13, 4, -46), 3, 'all', () => 'wind'); add('magnolia', V3(14.2, 4.6, -17), 1.9, 'all', () => 'wind'); add('lantern', V3(-3, 4.6, -52), 2, 'now', () => 'toggleNight');
    // ---- 懷舊物件 ----
    const radio = this.radio(); radio.position.set(17.2, .55, -19.2); layers.all.add(radio); add('radio', V3(17.2, 1, -19.2), .8, 'all', () => 'radio');
    const bikeP = bicycle(mats); [[24.6, -11.2, 1.4, 'all'], [-70, -50.6, 1.55, 'old'], [-52, 44.6, 1.6, 'all'], [-60, 7.2, 1.5, 'all'], [66, -50.5, 1.5, 'paved']].forEach(([x, z, r, lay]) => { const b = bikeP.clone(); b.position.set(x, .06, z); b.rotation.y = r; layers[lay].add(b); let k = 0; const d = [Math.sin(r), Math.cos(r)]; add('bicycle', V3(x, .8, z), .9, lay, () => { k = 4; return 'bell'; }); this.anim.push((t, dt) => { if (k > 0) { k = Math.max(0, k - dt); const s = Math.sin((4 - k) / 4 * Math.PI) * 6; b.position.set(x + d[0] * s, .06, z + d[1] * s); } }); });
    this.populate(mats); progress(.88, '發動螺旋槳'); await tick(); this.fleet(mats, add); this.lamps();
    for (const m of Object.values(mats)) if (m.userData?.night) this.nightMats.push(m); this.markers(); this.pmrem = new THREE.PMREMGenerator(renderer); this.setHour(9.5); this.setEra('now');
    for (const g of Object.values(layers)) g.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.matrixAutoUpdate === false) o.updateMatrix(); });
  }
  plaques(gen, sun) {
    const put = (h, t, sub, lay, bg) => { const s = sign(t, 2.1, .62, { bg, fg: '#fff4dc', sub, size: 130 }); s.position.set(h.gate[0] + Math.cos(h.th) * 2.7, 1.05, h.gate[1] - Math.sin(h.th) * 2.7); s.position.x += h.front[0] * .2; s.position.z += h.front[1] * .2; s.rotation.y = h.th; this.layers[lay].add(s); this.signMats(s); };
    put(gen, '將軍之屋', '青島街 106 號', 'now', '#26413c'); const s = sign('孫立人將軍行館', 3.5, .8, { bg: '#141414', fg: '#fff', size: 120 }), c = Math.cos(sun.th), n = Math.sin(sun.th); s.position.set(sun.gate[0] + c * 4.6 + n * .2, .78, sun.gate[1] - n * 4.6 + c * .2); s.rotation.y = sun.th; this.layers.now.add(s); this.signMats(s);
    const v = sign('勝利星村', 3.2, .8, { bg: '#2c8c86', fg: '#fff6e2', size: 170 }); v.position.set(gen.gate[0], 3.32, gen.gate[1]); v.rotation.y = gen.th; this.layers.now.add(v); this.signMats(v);
  }
  signMats(s) { for (const m of [].concat(s.material)) if (m.userData.night) this.nightMats.push(m); }
  shops() {
    const near = p => this.houses.filter(h => h.zone === 'shengli' && h.gate && !h.special).reduce((a, b) => Math.hypot(a.cx - p[0], a.cz - p[1]) < Math.hypot(b.cx - p[0], b.cz - p[1]) ? a : b), B = new Builder();
    for (const s of SHOPS) {
      const h = near(s.at), c = Math.cos(h.th), n = Math.sin(h.th), at = (x, z) => [h.gate[0] + c * x + n * z, h.gate[1] - n * x + c * z];
      const m = sign(s.name, 2.7, .72, { bg: s.bg, fg: s.fg, size: 140 }), p = at(0, .1); m.position.set(p[0], 2.72, p[1]); m.rotation.y = h.th; this.layers.now.add(m); this.signMats(m);
      B.push(h.gate[0], 0, h.gate[1], h.th); B.box('wood', 2.6, 0, .75, .7, 1.05, .06, 0x6b4a30, 'xXzZYy'); B.box('paint', 2.6, .18, .785, .58, .78, .01, 0x23302c, 'Z'); for (let k = 0; k < 4; k++) B.box('paint', 2.6 - .03 * k, .82 - k * .15, .793, .4 - .05 * k, .035, .005, [0xf4e6c8, 0xe0a52f, 0xf4e6c8, 0xd86b5c][k], 'Z'); B.box('glow', 0, 2.3, .2, 2.2, .05, .05, 0xffdf9e, 'xXzZYy');
      const zz = -h.yard[3] + h.hd + 1.6; for (const x of [-2.3]) { B.cyl('wood', x, .72, zz, .42, .42, .05, 14); B.cyl('metal', x, 0, zz, .04, .04, .72, 6, 0x555555); for (const q of [-.75, .75]) B.cyl('wood', x + q, 0, zz, .19, .17, .44, 10, 0xb98958); } B.pop();
      const o = { type: 'object', id: 'shop:' + s.name, title: s.name, text: s.info + (s.real ? '（店家可能異動，請以園區公告為準；棟位為示意。）' : ''), pos: V3(p[0], 2.7, p[1]), r: 1.6, lay: 'now', act: () => { o.pulse = 2; return 'chime'; } }; this.items.push(o); this.anim.push((t, dt) => { o.pulse = Math.max(0, (o.pulse || 0) - dt); m.scale.setScalar(1 + Math.sin(o.pulse * 9) * .05 * o.pulse); });
    }
    this.layers.now.add(B.build(this.mats));
  }
  lanterns(list) {
    const B = new Builder(), red = 0xd8371f; B.push(0, 0, 0); { const g = new THREE.SphereGeometry(.17, 12, 8); g.scale(1, .86, 1); B.geo('l', g, red); } B.cyl('l', 0, .13, 0, .07, .07, .05, 8, 0xd6a13a); B.cyl('l', 0, -.18, 0, .07, .07, .05, 8, 0xd6a13a); B.cyl('l', 0, -.38, 0, .02, .035, .2, 5, 0xe0b04a);
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, emissive: 0xff4a1c, emissiveIntensity: 0, roughness: .6 }); m.userData.night = 1.5; this.nightMats.push(m); const geo = B.build({ l: m }).children[0].geometry, M = new THREE.Matrix4();
    for (const lay of ['post', 'paved', 'now']) { const L = list.filter(l => l[3] === lay); if (!L.length) continue; const I = new THREE.InstancedMesh(geo, m, L.length); L.forEach((l, i) => { I.setMatrixAt(i, M.makeTranslation(l[0], l[1], l[2])); this.glows.push({ p: V3(l[0], l[1], l[2]), c: [1, .42, .16], s: 2.6, lay }); }); this.layers[lay].add(I); }
  }
  lamps() {
    const B = new Builder(), L = []; for (const [n, x0, x1, z, off] of [['青島街', -500, 38, 10, 4], ['青島街', 68, 420, -5, 4], ['康定街', -480, 38, 100, 4], ['勝利路', -480, 40, -90, 8.4], ['勝利路', 55, 420, -100, 8.4], ['永勝巷', -132, -30, -52, 2], ['必勝巷', -126, -24, 46, 2], ['勝義巷', 68, 150, -55, 2], ['清營巷', 72, 165, 30, 2]]) for (let x = x0; x <= x1; x += off < 3 ? 25 : 30) { const r = roadPoint(n, x, z); if (Math.abs(r.p[0] - x) > 3) continue; L.push([r.p[0] + Math.sin(r.a) * off, r.p[1] + Math.cos(r.a) * off, off]); }
    for (const [x, z, off] of L) { const h = off < 3 ? 3.6 : 5.6; B.cyl('metal', x, 0, z, .05, .08, h, 7, 0x3d4543); B.box('metal', x, h, z, .5, .08, .5, 0x3d4543, 'xXzZYy'); B.ball('glow', x, h - .16, z, .16, 0xfff0d0); this.glows.push({ p: V3(x, h - .2, z), c: [1, .78, .48], s: 5, lay: 'paved' }); }
    this.layers.paved.add(B.build(this.mats)); this.glowPts = {}; const tex = glowTex();
    for (const lay of new Set(this.glows.map(g => g.lay))) { const G = this.glows.filter(g => g.lay === lay), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(G.flatMap(g => g.p.toArray()), 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(G.flatMap(g => g.c), 3)); const m = new THREE.PointsMaterial({ map: tex, size: 5.2, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }); const p = this.glowPts[lay] = new THREE.Points(geo, m); p.frustumCulled = false; this.layers[lay].add(p); }
    this.pl = Array.from({ length: this.lite ? 2 : 4 }, () => { const l = new THREE.PointLight(0xffa35c, 0, 20, 1.7); l.visible = false; this.scene.add(l); return l; });
  }
  radio() { const B = new Builder(); B.box('wood', 0, 0, 0, .62, .4, .28, 0xb07a4a, 'xXzZYy'); B.box('paint', -.12, .07, .142, .3, .27, .01, 0xd9c79a, 'Z'); B.box('glow', .17, .22, .142, .18, .1, .01, 0xffe0a0, 'Z'); for (const x of [.11, .23]) { B.push(x, .11, .15, 0, Math.PI / 2); B.geo('paint', new THREE.CylinderGeometry(.03, .03, .03, 12), 0x2a1c12); B.pop(); } B.box('wood', 0, -.55, 0, 1.3, .07, .5, 0xc08e5c, 'xXzZYy'); for (const x of [-.55, .55]) B.box('wood', x, -.55, 0, .08, .55, .42, 0x9a6d44); B.box('wood', 0, -.02, 0, 1.3, .05, .5, 0xc08e5c, 'xXzZYy'); return B.build(this.mats); }
  populate(mats) {
    const all = [...PEOPLE, ...(this.lite ? WALKERS.filter((_, i) => i % 2) : WALKERS)];
    for (const d of all) {
      const g = makePerson(d.look, mats), p = { d, g, path: null, s: 0, dir: 1, wait: 0 }; let x, z, a;
      if (d.at) { [x, z] = d.at; a = (d.face || 0) * Math.PI / 180; g.rotation.y = Math.PI / 2 - a; }
      else { const P = X => { const r = roadPoint(d.road, X, d.z ?? 5); const s = Math.cos(r.a) >= 0 ? 1 : -1; return [r.p[0] + Math.sin(r.a) * d.off * s, r.p[1] + Math.cos(r.a) * d.off * s]; };[x, z] = P(d.x); g.rotation.y = d.off > 0 ? Math.PI * .9 : 0; if (d.walk) { p.path = []; for (let X = d.walk[0]; X <= d.walk[1]; X += 2) p.path.push(P(X)); p.s = (d.x - d.walk[0]) / 2; } }
      g.position.set(x, .06, z); this.layers[d.era].add(g); p.base = g.rotation.y; this.people.push(p);
      if (d.qa) { p.item = { type: 'person', id: 'p:' + d.id, title: d.name, d, pos: g.position.clone(), r: 1.1, lay: d.era, act: () => { g.userData.greet(); p.wait = 14; } }; this.items.push(p.item); }
    }
  }
  fleet(mats, add) {
    const mk = (g, lay, r, h, sp, ph, cx = -10, cz = 0) => { this.layers[lay].add(g); this.planes.push({ g, lay, r, h, sp, ph, cx, cz, boost: 0 }); return this.planes.at(-1); }, looks = { jp: {}, now: { body: 0xa8291f, wing: 0xf0e4c4, accent: 0x26413c } };
    const it = p => { const pos = V3(0, 0, 0); this.items.push({ type: 'object', id: 'biplane', title: OBJECTS.biplane[0], text: OBJECTS.biplane[1], pos, r: 6, lay: p.lay, follow: p.g, act: () => { p.boost = 6; return 'engine'; } }); };
    it(mk(biplane(mats, looks.jp), 'jp', 215, 74, .16, 0)); if (!this.lite) { mk(biplane(mats, looks.jp), 'jp', 229, 72, .16, -.075); mk(biplane(mats, looks.jp), 'jp', 201, 72, .16, -.075); } it(mk(biplane(mats, looks.now), 'now', 190, 62, .17, 2)); mk(transport(mats), 'post', 430, 150, .12, 1); it(mk(biplane(mats, { body: 0xd9b23a, wing: 0xd9b23a, accent: 0x24437c }), 'post', 185, 66, .17, 3));
    this.player = biplane(mats, looks.now); this.player.visible = false; this.scene.add(this.player);
    // 街道車流
    const chain = (n, dirX) => { const pool = map.roads.filter(r => r[0] === n).map(r => r[3]); let c = pool.reduce((a, b) => b.length > a.length ? b : a, []).slice(); const used = new Set(); let go = true; while (go) { go = false; for (const P of pool) { if (used.has(P)) continue; const e = c.at(-1), s = c[0], q = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 1.5; if (q(e, P[0])) { c = c.concat(P.slice(1)); used.add(P); go = true; } else if (q(s, P.at(-1))) { c = P.concat(c.slice(1)); used.add(P); go = true; } if (c.length > 400) return c; } } return c; };
    const S = chain('勝利路'), Z = map.roads.filter(r => r[0] === '中山路' && r[3].length > 3).map(r => r[3]).sort((a, b) => b.length - a.length).slice(0, 2), Q = map.roads.filter(r => r[0] === '青島街')[0]?.[3];
    const cols = [0xe8e8e4, 0x2b3338, 0xa8291f, 0x3f6f95, 0xb9bcbb, 0xe0b23c], cars = cols.map(c => car(mats, c)), sc = [0x26413c, 0xd86b5c, 0xe9e6df].map(c => car(mats, c, true));
    const veh = (P, off, sp, g, lay, y = .06) => { if (!P || P.length < 2) return; const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); this.layers[lay].add(g); this.vehicles.push({ P, c, off, sp, g, s: rng(this.vehicles.length + 3)() * c.at(-1), lay, y }); };
    const n = this.lite ? 4 : 8; for (let i = 0; i < n; i++) { veh(S, i % 2 ? 2 : 5, 9 + i % 3, cars[i % 6].clone(), 'now'); veh(S.slice().reverse(), i % 2 ? 2 : 5.6, 8 + i % 4, (i % 3 ? cars[(i + 2) % 6] : sc[i % 3]).clone(), 'now'); if (i < 4) for (const z of Z) veh(z, i % 2 ? 1.6 : -1.6, 7 + i, (i % 2 ? sc[i % 3] : cars[i + 1]).clone(), 'now'); }
    const bk = bicycle(mats); for (let i = 0; i < 4; i++) { const mkRider = look => { const g = new THREE.Group(), p = makePerson(look, mats); p.position.set(0, .12, -.2); p.userData.tick(0, 0, 0); p.children[3].rotation.x = -.9; p.children[4].rotation.x = -.4; p.children[1].rotation.x = p.children[2].rotation.x = -.9; g.add(bk.clone(), p); return g; }; veh(i % 2 ? S : Q, 2.4, 3 + i * .3, mkRider(i % 2 ? 'officerJP' : 'wifeJP'), 'jp'); veh(i % 2 ? S : Q, 2.4, 3 + i * .3, mkRider(i % 2 ? 'soldier' : 'mother'), 'post'); }
  }
  markers() {
    const mk = (bg, draw) => { const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d'); g.fillStyle = bg; g.beginPath(); g.arc(48, 42, 30, 0, 7); g.fill(); g.beginPath(); g.moveTo(34, 64); g.lineTo(62, 64); g.lineTo(48, 90); g.fill(); g.strokeStyle = g.fillStyle = '#fff6e2'; g.lineWidth = 5; draw(g); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, fog: false, toneMapped: false }); };
    const P = mk('#a8291f', g => { g.beginPath(); g.arc(48, 34, 8, 0, 7); g.fill(); g.beginPath(); g.arc(48, 60, 15, 3.5, 5.93); g.fill(); }), O = mk('#26413c', g => { g.beginPath(); g.arc(48, 42, 12, 0, 7); g.stroke(); g.beginPath(); g.arc(48, 42, 3, 0, 7); g.fill(); });
    for (const it of this.items) { if (it.id === 'biplane') continue; const s = new THREE.Sprite(it.type === 'person' ? P : O); s.scale.setScalar(.8); this.scene.add(s); it.mark = s; s.renderOrder = 5; it.top = it.type === 'person' ? 2.35 * (it.d.look === 'kid' ? .75 : 1) : Math.min(it.r, 3.6) + .5; }
  }
  visibleLayer(l) { return ERA_LAYERS[this.era].includes(l); }
  setEra(e) { this.era = e; for (const k in this.layers) this.layers[k].visible = ERA_LAYERS[e].includes(k); this.renderer.shadowMap.needsUpdate = true; this.lightT = 0; }
  setHour(h) {
    this.sky.setHour(h); const N = this.sky.night; for (const l of this.pl) l.visible = N > .05; this.renderer.toneMappingExposure = .82 + N * .33; for (const m of this.nightMats) m.emissiveIntensity = N * m.userData.night; for (const k in this.glowPts || {}) this.glowPts[k].material.opacity = N;
    const hz = this.sky.uni.hor.value, tint = new THREE.Color(0x3f5f6e); this.mountains.forEach((m, i) => m.material.color.copy(hz).lerp(tint, (.16 + i * .13) * (1 - N * .3)).multiplyScalar(1 - N * .25)); this.scene.environmentIntensity = .3 * (1 - N * .6);
    if (this.envH === undefined || Math.abs(this.envH - h) > .8) { this.envH = h; const s = new THREE.Scene(), d = new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), this.sky.dome.material); s.add(d); const rt = this.pmrem.fromScene(s, 0, .1, 100); this.env?.dispose(); this.env = rt; this.scene.environment = rt.texture; }
  }
  pick(ray) { let best = null; for (const it of this.items) { if (!this.visibleLayer(it.lay)) continue; const t = it.pos.clone().sub(ray.origin).dot(ray.direction); if (t < 0 || t > 420) continue; const d = ray.distanceToPoint(it.pos), m = it.mark?.visible ? ray.distanceToPoint(it.mark.position) : 1e9, r = Math.max(it.r, t * .012), ok = d < r || m < it.mark?.scale.x * .6; if (ok) { const score = it.r * 40 + t * .15 - (m < 1e8 && m < it.mark.scale.x * .6 ? 300 : 0); if (!best || score < best.score) best = { it, score, t }; } } return best?.it; }
  /** 漫步時的碰撞：把點推出房屋與圍牆。 */
  collide(p, rad = .35) { for (const c of this.colliders) { if (!this.visibleLayer(c.lay)) continue; const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 900) continue; const C = Math.cos(c.th), S = Math.sin(c.th), lx = C * dx - S * dz, lz = S * dx + C * dz, ox = c.hw + rad - Math.abs(lx), oz = c.hd + rad - Math.abs(lz); if (ox <= 0 || oz <= 0) continue; let nx = lx, nz = lz; if (ox < oz) nx += Math.sign(lx || 1) * ox; else nz += Math.sign(lz || 1) * oz; p.x = c.x + C * nx + S * nz; p.z = c.z - S * nx + C * nz; } }
  update(dt, t, cam, focus, range) {
    wind.value = t; this.sky.update(dt, cam, focus, range); for (const f of this.anim) f(t, dt); const E = this.era;
    for (const p of this.planes) { if (!this.visibleLayer(p.lay)) continue; p.boost = Math.max(0, p.boost - dt); p.ph += dt * p.sp * (1 + p.boost * .15); const a = p.ph, rr = p.r + Math.sin(a * 2.3) * 14; p.g.position.set(p.cx + Math.cos(a) * rr, p.h + Math.sin(a * 1.7) * 6 + p.boost * 2, p.cz + Math.sin(a) * rr); p.g.rotation.set(0, -a, 0); p.g.rotateZ(.32 + (p.boost > 0 ? Math.sin(p.boost * 3) * .4 : 0)); for (const q of p.g.userData.props) q.rotation.z += dt * 34; }
    if (this.player.visible) for (const q of this.player.userData.props) q.rotation.z += dt * 38;
    for (const v of this.vehicles) { if (v.lay !== E) continue; v.s += dt * v.sp; const L = v.c.at(-1); if (v.s > L) { v.s = 0; v.i = 0; } let i = v.i || 0; while (i < v.c.length - 2 && v.c[i + 1] < v.s) i++; while (i > 0 && v.c[i] > v.s) i--; v.i = i; const a = v.P[i], b = v.P[i + 1], l = v.c[i + 1] - v.c[i] || 1, k = (v.s - v.c[i]) / l, ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; v.g.position.set(a[0] + ux * l * k - uz * v.off, v.y, a[1] + uz * l * k + ux * v.off); const want = Math.atan2(ux, uz); let d = want - v.g.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); v.g.rotation.y += d * Math.min(1, dt * 5); }
    for (const p of this.people) {
      if (p.d.era !== E) continue; const g = p.g, far = g.position.distanceToSquared(cam.position); g.visible = far < 260 * 260; if (!g.visible) continue; let sp = 0; p.wait = Math.max(0, p.wait - dt);
      if (p.path && !p.wait) { sp = 1; p.s += dt * .55 * p.dir; if (p.s >= p.path.length - 1.01) { p.s = p.path.length - 1.01; p.dir = -1; } if (p.s <= 0) { p.s = 0; p.dir = 1; } const i = p.s | 0, k = p.s - i, a = p.path[i], b = p.path[i + 1]; g.position.x = a[0] + (b[0] - a[0]) * k; g.position.z = a[1] + (b[1] - a[1]) * k; p.base = Math.atan2((b[0] - a[0]) * p.dir, (b[1] - a[1]) * p.dir); }
      let want = p.wait || (p.item && far < 80) ? Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z) : p.base; if (p.path && !p.wait) want = p.base; let d = want - g.rotation.y; g.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 4); g.userData.tick(t + g.id, dt, sp); if (p.item) p.item.pos.set(g.position.x, 1, g.position.z);
    }
    for (const it of this.items) { if (it.follow) it.pos.copy(it.follow.position); const m = it.mark; if (!m) continue; const d = it.pos.distanceTo(cam.position); m.visible = this.showMarks !== false && this.visibleLayer(it.lay) && d < 105 && d > 2; if (m.visible) { m.position.set(it.pos.x, (it.type === 'person' ? 0 : it.pos.y) + it.top + Math.sin(t * 2 + it.pos.x) * .07, it.pos.z); m.scale.setScalar(THREE.MathUtils.clamp(d * .034, .4, 2.4)); } }
    this.lightT = (this.lightT || 0) - dt; if (this.lightT <= 0) { this.lightT = .6; const N = this.sky.night; if (N > .05) { const c = this.glows.filter(g => this.visibleLayer(g.lay)).map(g => [g.p.distanceToSquared(focus), g]).sort((a, b) => a[0] - b[0]), use = []; for (const [, g] of c) { if (use.length >= this.pl.length) break; if (use.every(u => u.p.distanceToSquared(g.p) > 60)) use.push(g); } this.pl.forEach((l, i) => { const g = use[i]; if (!g) { l.intensity = 0; return; } l.position.copy(g.p).y -= .3; l.color.setRGB(g.c[0], g.c[1] * .9 + .1, g.c[2]); l.intensity = N * (g.s > 3 ? 46 : 20); }); } else this.pl.forEach(l => l.intensity = 0); }
  }
}
