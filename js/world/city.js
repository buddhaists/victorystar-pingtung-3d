/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import map from '../data/map-data.js';
import { Builder, rng } from './builder.js';
import { hipRoof, body } from './houses.js';
import { textTex, SANS } from './textures.js';

export const roadsNamed = (n, hw) => map.roads.filter(r => r[0] === n && (!hw || r[2] === hw));
function ribbon(B, mat, P, w, y, color, off = 0) {
  const n = P.length, L = [], R = [];
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], c = P[i]; let dx = b[0] - a[0], dz = b[1] - a[1]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    let k = 1; if (i && i < n - 1) { const ex = c[0] - a[0], ez = c[1] - a[1], el = Math.hypot(ex, ez) || 1; k = Math.min(1.6, 1 / Math.max(.5, (ex * dx + ez * dz) / el)); }
    L.push([c[0] + dz * (off - w / 2) * k, c[1] - dx * (off - w / 2) * k]); R.push([c[0] + dz * (off + w / 2) * k, c[1] - dx * (off + w / 2) * k]);
  }
  for (let i = 0; i < n - 1; i++) { const q = [L[i], L[i + 1], R[i + 1], R[i]]; B.poly(mat, q.map(p => [p[0], y, p[1]]), color, q); }   // 世界座標 UV，交會處不閃爍
}
function dashes(B, P, off, w, on, gap, y, color) {
  let carry = 0; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < .5) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; let s = carry; for (; s + on < L; s += on + gap) { const A = [a[0] + ux * s, a[1] + uz * s], C = [a[0] + ux * (s + on), a[1] + uz * (s + on)]; ribbon(B, 'paint', [A, C], w, y, color, off); } carry = Math.max(0, s - L); }
}
const shape = P => new THREE.Shape(P.map(p => new THREE.Vector2(p[0], -p[1])));
export function flat(B, mat, P, y, color) { const g = new THREE.ShapeGeometry(shape(P)); g.rotateX(-Math.PI / 2); B.push(0, y, 0); B.geo(mat, g, color); B.pop(); }
export function roadPoint(name, x, z) { let best = null; for (const [n, w, , P] of map.roads) { if (n !== name) continue; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = THREE.MathUtils.clamp(((x - a[0]) * dx + (z - a[1]) * dz) / L2, 0, 1), p = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(p[0] - x, p[1] - z); if (!best || d < best.d) best = { d, p, a: Math.atan2(-dz, dx), w }; } } return best; }

export function buildCity(layers, mats, trees, { lite }) {
  // ---- 大地 ----
  const far = new THREE.Mesh(new THREE.PlaneGeometry(24000, 24000), mats.fields); const uv = far.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 24000, uv.getY(i) * 24000); far.rotation.x = -Math.PI / 2; far.position.y = -.25; far.receiveShadow = true; layers.all.add(far);
  const fade = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'), l = g.createRadialGradient(128, 128, 60, 128, 128, 128); l.addColorStop(0, '#fff'); l.addColorStop(1, '#000'); g.fillStyle = l; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c); })();
  for (const [lay, r, col, x, z] of [['now', 1500, 0xb9b4a6, 160, 90], ['post', 1150, 0xb8ad8f, 160, 90], ['jp', 620, 0xc2b189, 60, 150]]) {
    const g = new THREE.CircleGeometry(r, 64), m = new THREE.MeshLambertMaterial({ map: mats.soil.map.clone(), alphaMap: fade, transparent: true, color: col, depthWrite: false }); m.map.repeat.set(r * 2 / 8, r * 2 / 8);
    const d = new THREE.Mesh(g, m); d.rotation.x = -Math.PI / 2; d.position.set(x, -.02, z); d.receiveShadow = true; d.renderOrder = -4; layers[lay].add(d);
  }
  const S = { all: new Builder(), jp: new Builder(), paved: new Builder(), post: new Builder(), now: new Builder() };
  // ---- 路網 ----
  for (const [n, w, h, P] of map.roads) {
    const major = w >= 9; ribbon(S.jp, 'soil', P, Math.min(w, 8), .03 + w * .001, 0xe2d3b0);
    if (h === 'service') { ribbon(S.paved, 'concrete', P, w, .025, 0xd8d3c6); continue; }
    if (h === 'pedestrian') { ribbon(S.paved, 'brick', P, w, .05, 0xd9c3ad); continue; }
    if (w >= 7) ribbon(S.paved, 'concrete', P, w + (major ? 4.4 : 2), .02, 0xcfcabd); ribbon(S.paved, 'asphalt', P, w, .04 + w * .001, 0x9a9a9c);
    const near = P.some(p => p[0] > -420 && p[0] < 860 && p[1] > -330 && p[1] < 640); if (!near) continue;
    if (h === 'primary') { dashes(S.now, P, 0, .3, 40, .01, .07, 0xe8b53c); for (const o of [-3.8, 3.8]) dashes(S.now, P, o, .14, 3, 5, .07, 0xf4f3ee); } else if (w === 9) for (const o of [0]) dashes(S.now, P, o, .15, 3, 5, .07, 0xf4f3ee);
    if (major) { let acc = 0; for (let i = 0; i < P.length - 1; i++) { const [a, b] = [P[i], P[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 14 - acc; s < L; s += 14) { const t = s / L, ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L; for (const k of [-1, 1]) if ((Math.round(s) + i) % 3) { const x = a[0] + (b[0] - a[0]) * t + uz * k * (w / 2 + 1.1), z = a[1] + (b[1] - a[1]) * t - ux * k * (w / 2 + 1.1); if (!map.roads.some(r => r[1] >= 7 && r[3] !== P && r[3].some((q, j) => j && segDist(x, z, r[3][j - 1], q) < r[1] / 2 + 1))) trees.push([x, z, n === '中山路' ? 'mango' : 'magnolia', .5 + (i * 7 + Math.round(s)) % 5 * .04, 'paved']); } } acc = 0; } }
  }
  for (const [n, k, P] of map.parks) {
    if (k === 'parking') { flat(S.now, 'asphalt', P, .015, 0xb0b0b0); const [x0, z0] = [Math.min(...P.map(p => p[0])), Math.min(...P.map(p => p[1]))]; if (n.includes('勝利星村')) for (let r = 0; r < 3; r++) for (let i = 0; i < 24; i++) S.now.box('paint', x0 + 12 + i * 2.7, .02, z0 + 14 + r * 15, .1, .02, 5, 0xf4f3ee, 'Y'); continue; } flat(S.all, 'grass', P, .015, 0xe4ebc8);
    const R = rng(P.length * 31 + Math.abs(P[0][0] | 0)), xs = P.map(p => p[0]), zs = P.map(p => p[1]), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...zs), d = Math.max(...zs), N = k === 'park' ? Math.min(70, (b - a) * (d - c) / 420) : 0;
    for (let i = 0; i < N; i++) { const x = a + R() * (b - a), z = c + R() * (d - c); if (inPoly(x, z, P)) trees.push([x, z, ['banyan', 'mango', 'palm', 'banyan'][(R() * 4) | 0], .7 + R() * .5]); }
  }
  for (const [k, P] of Object.entries(map.zones)) { const park = k === 'desheng' || k === 'kongxiang'; const lawn = park || k === 'sun'; flat(S.now, lawn ? 'grass' : 'concrete', P, .012, lawn ? 0xd9dfbd : 0xcfc3aa); flat(S.post, 'soil', P, .012, 0xc9b88f); }
  for (const [x0, z0, x1, z1] of [[-206.5, -72, -200, 5], [-175, -73, -168, 5], [-232, -54, -150, -51.5], [-229, -33, -149, -30.5], [-176, -217, -67, -211], [-152, -245, -147.5, -188], [-97, -247, -92.5, -190]]) S.now.poly('washed', [[x0, .03, z1], [x1, .03, z1], [x1, .03, z0], [x0, .03, z0]], 0xefe3cc);
  for (const [n, P] of map.others) {
    const g0 = Math.abs(P.reduce((s, p, i) => s + (P.at(i - 1)[0] * p[1] - p[0] * P.at(i - 1)[1]), 0)) / 2; if (n.includes('武德殿')) { const xs = P.map(p => p[0]), zs = P.map(p => p[1]); S.all.push((Math.min(...xs) + Math.max(...xs)) / 2, 0, (Math.min(...zs) + Math.max(...zs)) / 2, -.3); body(S.all, 19, 14, { h: 4.2 }); hipRoof(S.all, 19, 14, 4.75, 4.2, 1.2, { oni: 1.6 }); S.all.pop(); continue; }
    if (n.includes('停車場') || g0 < 12) continue; const H = Math.min(26, 5 + Math.sqrt(g0) * .32); const g = new THREE.ExtrudeGeometry(shape(P), { depth: H, bevelEnabled: false }); g.rotateX(-Math.PI / 2); S.now.geo(g0 > 900 ? 'facade2' : 'facade1', g, n.includes('宮') || n.includes('廟') ? 0xd98a6a : 0xeeeae2);
  }
  for (const k of Object.keys(S)) layers[k].add(S[k].build(mats, { cast: k === 'now' || k === 'all' }));
  // ---- 周邊街屋（示意量體） ----
  const cells = {}; map.infill.forEach((r, i) => { const k = Math.floor(r[0] / 320) + ',' + Math.floor(r[1] / 320); (cells[k] ||= []).push([r, i]); });
  const tint = [0xffffff, 0xe9dfcf, 0xdfe5e6, 0xf0e2d6, 0xd8d2c6, 0xe8d6c2], roofC = [0x8a4a3a, 0x5e6f6a, 0x8d8f8c, 0x47607a, 0x9a9388];
  for (const list of Object.values(cells)) {
    const N = new Builder(), O = new Builder(), J = new Builder();
    for (const [[x, z, w, d, th, big], i] of list) {
      const R = rng(i + 7), dist = Math.hypot(x - 20, z), a = R(), c = tint[(R() * 6) | 0];
      const fl = big ? 2 + ((R() * 4.4) | 0) : 2 + ((R() * 2.4) | 0), H = fl * 3.2; N.push(x, 0, z, th); N.box('facade' + (i % 3), 0, 0, 0, w, H, d, c, 'xXzZ'); N.box('concrete', 0, H, 0, w, .02, d, 0xc9c5ba, 'Y');
      if (!lite) { for (const s of [-1, 1]) { N.box('concrete', 0, H, s * (d / 2 - .1), w, .8, .2, c, 'zZY'); if (big) { N.box('paint', 0, 2.9, s * (d / 2 + .45), w * .96, .7, .12, [0xc23b2c, 0x2f6b8f, 0xe0a52f, 0x3f7d57, 0xf0ece0, 0x8b3f5c][(R() * 6) | 0], 'xXzZYy'); N.box('dark', 0, .1, s * (d / 2 + .02), w * .8, 2.5, .04, 0, 'zZ'); } } if (a > .55) N.cyl('metal', w * .2, H, d * .2, .65, .65, 1.5, 10, 0xd5dadb); }
      if (a < .45) { const y = H + 2.2, q = roofC[(a * 11) | 0]; N.poly('paint', [[-w / 2, y, d * .3], [w / 2, y, d * .3], [w / 2, y + .8, -d * .1], [-w / 2, y + .8, -d * .1]], q); N.poly('paint', [[w / 2, y, -d / 2], [-w / 2, y, -d / 2], [-w / 2, y + .8, -d * .1], [w / 2, y + .8, -d * .1]], q); N.box('paint', 0, H, -d * .1, w * .94, 2.2, d * .78, 0xb9bdb8, 'xXzZ'); } N.pop();
      const low = (B, p, h) => { B.push(x, 0, z, th); B.box('plaster', 0, 0, 0, w, h, d * .8, 0xe6dcc6, 'xXzZ'); B.box('dark', 0, .8, 0, w * .5, 1.2, d * .8 + .04, 0, 'zZ'); const r = 1.7, H2 = d * .4 + .5; B.poly('tile', [[-w / 2 - .3, h - .2, H2], [w / 2 + .3, h - .2, H2], [w / 2 + .3, h + r, 0], [-w / 2 - .3, h + r, 0]], p); B.poly('tile', [[w / 2 + .3, h - .2, -H2], [-w / 2 - .3, h - .2, -H2], [-w / 2 - .3, h + r, 0], [w / 2 + .3, h + r, 0]], p); for (const e of [1, -1]) B.poly('plaster', e > 0 ? [[w / 2, h, d * .4], [w / 2, h, -d * .4], [w / 2, h + r - .1, 0]] : [[-w / 2, h, -d * .4], [-w / 2, h, d * .4], [-w / 2, h + r - .1, 0]], 0xe6dcc6); B.pop(); };
      if (a < .62 - dist / 3000) low(O, R() > .5 ? 0xffffff : 0xe0a08a, R() > .7 ? 5.8 : 3.1); if (z > 200 && a < .3 && x < 600 && x > -200) low(J, 0xffffff, 3);
    }
    layers.now.add(N.build(mats)); layers.post.add(O.build(mats)); layers.jp.add(J.build(mats));
  }
  // ---- 路名標字 ----
  for (const [n, x, z, s, lay = 'all'] of [['勝利路', -65, -90, 7], ['勝利路', 118, -103, 7], ['中山路', 47, 8, 5.5], ['中山路', 118, 470, 6], ['青島街', -85, 8, 5], ['青島街', 118, -5, 5], ['康定街', -70, 102, 5], ['康定街', 120, 89, 5], ['重慶路', -141, 34, 5], ['蘭州街', -110, -186, 5], ['高原街', -51, -140, 5], ['永勝巷', -80, -53, 2.6], ['必勝巷', -75, 46, 2.6], ['勝義巷', 108, -55, 2.6], ['清營巷', 118, 30, 2.6], ['成功路', 40, 440, 6], ['迪化街', -120, -253, 5]]) {
    const r = roadPoint(n, x, z); if (!r || r.d > 60) continue; let a = r.a; while (a > Math.PI / 2) a -= Math.PI; while (a <= -Math.PI / 2) a += Math.PI;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s * 3.6, s * .9), new THREE.MeshBasicMaterial({ map: textTex(n, { w: 512, h: 128, fg: '#fdf6e2', size: 96, font: SANS }), transparent: true, depthWrite: false, opacity: .82, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
    m.rotation.set(-Math.PI / 2, 0, a); m.position.set(r.p[0], .1, r.p[1]); m.userData.roadLabel = true; layers[lay].add(m);
  }
}
export const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
export function inPoly(x, z, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > z) !== (P[j][1] > z) && x < (P[j][0] - P[i][0]) * (z - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) c = !c; return c; }
