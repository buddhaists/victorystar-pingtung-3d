/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import { Builder, rng } from './builder.js';

const DARK = 0x9a9a9a, INK = 0x4a3324, TIMBER = 0x7a5638;
const Q = [[0, 0], [1, 0], [1, 1], [0, 1]], ALL = 'xXzZYy', CREAM = 0xf3ecd9, FRAME = 0xf1ede2;
const STAR = new THREE.ExtrudeGeometry(new THREE.Shape(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 + Math.PI / 2, r = i % 2 ? .075 : .17; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); })), { depth: .05, bevelEnabled: false });

/** 鬼瓦：脊端的收頭瓦，兼具防雨與避邪意義。 */
export function onigawara(B, x, y, z, ry, s = 1) {
  B.push(x, y, z, ry);
  B.box('tile', 0, 0, .08 * s, .62 * s, .46 * s, .16 * s, DARK, 'xXzZYy');
  B.box('tile', 0, .44 * s, .08 * s, .36 * s, .24 * s, .14 * s, DARK, 'xXzZYy');
  for (const k of [-1, 1]) { B.push(k * .3 * s, .3 * s, .08 * s, 0, 0, -k * .5); B.box('tile', 0, 0, 0, .13 * s, .36 * s, .13 * s, DARK, 'xXzZYy'); B.pop(); B.ball('tile', k * .3 * s, .06 * s, .14 * s, .12 * s, DARK, 1, 7); }
  B.geo('tile', STAR.clone().scale(s, s, s).translate(0, .3 * s, .16 * s), 0xd2d2d2);   // 園區鬼瓦可見的星形紋飾
  B.pop();
}
function ridge(B, a, b, w = .34, h = .4) {
  B.beam('tile', [a[0], a[1] + h / 2, a[2]], [b[0], b[1] + h / 2, b[2]], w, h, DARK);
  B.beam('tile', [a[0], a[1] + h + .05, a[2]], [b[0], b[1] + h + .05, b[2]], w * .55, .12, 0xb0b0b0);
}
/** 切妻式（兩坡）屋頂，正脊沿 x。中心在原點、w×d 為牆體尺寸、y 為簷桁高度。 */
export function gableRoof(B, w, d, y, rise, over = .75, { walls = true, louver = true, oni = 1, tint = 0xffffff, trim = INK, soffit = TIMBER, wallCol = 0xf4efe2, brackets = false, vent = 'louver', ends = [1, -1] } = {}) {
  const sl = rise / (d / 2), H = d / 2 + over, ye = y - sl * over, yr = y + rise, X = w / 2 + over * .75, t = .14, tm = trim === INK ? 'wood' : 'paint', sm = soffit === TIMBER ? 'wood' : 'paint';
  B.poly('tile', [[-X, ye, H], [X, ye, H], [X, yr, 0], [-X, yr, 0]], tint);
  B.poly('tile', [[X, ye, -H], [-X, ye, -H], [-X, yr, 0], [X, yr, 0]], tint);
  B.poly(sm, [[X, ye - t, H], [-X, ye - t, H], [-X, yr - t, 0], [X, yr - t, 0]], soffit);
  B.poly(sm, [[-X, ye - t, -H], [X, ye - t, -H], [X, yr - t, 0], [-X, yr - t, 0]], soffit);
  for (const s of [1, -1]) {
    B.beam('tile', [-X, ye - .05, s * H], [X, ye - .05, s * H], .1, .16, 0x808080);
    for (const e of [1, -1]) { B.beam(tm, [e * X, ye - .1, s * H], [e * X, yr - .1, 0], .08, .28, trim); B.beam('tile', [e * (X - .12), ye + .06, s * H], [e * (X - .12), yr + .06, 0], .22, .12, DARK); }
    for (let x = -X + .4; x < X; x += .9) B.beam(tm, [x, ye - .16, s * (H - .04)], [x, ye - .16 + sl * over, s * (H - over)], .07, .09, trim);
  }
  if (brackets) for (const e of ends) for (const k of [-.8, -.42, 0, .42, .8]) { const z = k * d / 2, yy = yr - Math.abs(k) * rise - .3; B.beam(tm, [e * (w / 2 - .05), yy, z], [e * (X - .02), yy, z], .11, .15, trim); }   // 山牆出簷的托木
  if (walls) for (const e of ends) {
    const x = e * w / 2; B.poly('plaster', e > 0 ? [[x, y, d / 2], [x, y, -d / 2], [x, yr - .1, 0]] : [[x, y, -d / 2], [x, y, d / 2], [x, yr - .1, 0]], wallCol);
    if (louver && rise > .8) { const g = vent === 'louver' ? Math.min(.8, rise * .4) : .26, yy = y + rise * (vent === 'louver' ? .22 : .3); B.push(x + e * .05, 0, 0, e * Math.PI / 2); B.poly(vent, [[-g, yy, 0], [g, yy, 0], [g, yy + g, 0], [-g, yy + g, 0]], 0xffffff, Q); B.box('wood', 0, yy + g, .1, g * 2.4, .07, vent === 'louver' ? .3 : .12, trim, 'xXzZYy'); B.box(tm, 0, yy - .08, .05, g * 2.2, .08, .16, trim); B.pop(); }
  }
  ridge(B, [-X, yr - .05, 0], [X, yr - .05, 0]);
  if (oni) for (const e of ends) onigawara(B, e * X, yr - .12, 0, e * Math.PI / 2, oni);
}
/** 寄棟式（四坡）屋頂。 */
export function hipRoof(B, w, d, y, rise, over = .75, { oni = 1, tint = 0xffffff, soffit = TIMBER } = {}) {
  const sl = rise / (d / 2), H = d / 2 + over, W = w / 2 + over, ye = y - sl * over, yr = y + rise, r = Math.max(.5, w / 2 - d / 2), t = .14;
  B.poly('tile', [[-W, ye, H], [W, ye, H], [r, yr, 0], [-r, yr, 0]], tint);
  B.poly('tile', [[W, ye, -H], [-W, ye, -H], [-r, yr, 0], [r, yr, 0]], tint);
  B.poly('tile', [[W, ye, H], [W, ye, -H], [r, yr, 0]], tint);
  B.poly('tile', [[-W, ye, -H], [-W, ye, H], [-r, yr, 0]], tint);
  B.poly(soffit === TIMBER ? 'wood' : 'paint', [[-W, ye - t, -H], [W, ye - t, -H], [W, ye - t, H], [-W, ye - t, H]], soffit);
  for (const a of [1, -1]) {
    B.beam('tile', [-W, ye - .05, a * H], [W, ye - .05, a * H], .1, .18, 0x808080); B.beam('tile', [a * W, ye - .05, -H], [a * W, ye - .05, H], .1, .18, 0x808080);
    for (const b of [1, -1]) { ridge(B, [a * W, ye, b * H], [a * r, yr - .05, 0], .26, .2); if (oni) onigawara(B, a * (W - .1), ye + .1, b * (H - .1), Math.atan2(a, b), oni * .6); }
  }
  ridge(B, [-r, yr - .05, 0], [r, yr - .05, 0]);
  if (oni) for (const e of [1, -1]) onigawara(B, e * (r + .05), yr - .1, 0, e * Math.PI / 2, oni);
}
export function windowUnit(B, x, y, w, h, hood = true) {
  B.poly('window', [[x - w / 2, y, .07], [x + w / 2, y, .07], [x + w / 2, y + h, .07], [x - w / 2, y + h, .07]], 0xffffff, [[0, 0], [w / 1.8, 0], [w / 1.8, 1], [0, 1]]);
  for (const s of [-1, 1]) B.box('wood', x + s * w / 2, y - .05, .06, .1, h + .1, .16, INK, 'xXZ');
  B.box('wood', x, y - .1, .1, w + .3, .1, .24, INK, 'xXZYy'); B.box('wood', x, y + h, .08, w + .2, .1, .18, INK, 'xXZYy');
  if (hood) B.poly('tile', [[x - w / 2 - .25, y + h + .16, .62], [x + w / 2 + .25, y + h + .16, .62], [x + w / 2 + .25, y + h + .42, .02], [x - w / 2 - .25, y + h + .42, .02]], 0xdddddd);
}
/** 牆身：洗石子基座＋床下通風口＋裙帶式雨淋板＋白灰牆＋木格窗。 */
export function body(B, w, d, { floor = .55, h = 3, skirt = 1.15, windows = 'zZxX', wallMat = 'plaster', wallCol = 0xffffff, posts = true, hood = true, skip = [] } = {}) {
  B.box('washed', 0, 0, 0, w + .16, floor, d + .16);
  B.box(wallMat, 0, floor, 0, w, h, d, wallCol, 'xXzZ');
  for (const [k, ry, len, off] of [['Z', 0, w, d / 2], ['z', Math.PI, w, d / 2], ['X', Math.PI / 2, d, w / 2], ['x', -Math.PI / 2, d, w / 2]]) {
    B.push(Math.sin(ry) * off, 0, Math.cos(ry) * off, ry);
    for (let x = -len / 2 + 1.2; x < len / 2 - .6; x += 2.4) B.poly('vent', [[x - .3, .12, .09], [x + .3, .12, .09], [x + .3, .42, .09], [x - .3, .42, .09]], 0xffffff, Q);
    if (skirt) { B.box('boards', 0, floor, .03, len + .06, skirt, .06, 0xffffff, 'ZxXY'); B.box('wood', 0, floor + skirt, .06, len + .1, .07, .14, INK, 'xXZYy'); }
    if (posts) { const n = Math.max(2, Math.round(len / 2.7)); for (let i = 0; i <= n; i++) B.box('wood', -len / 2 + len * i / n, floor + skirt, .025, .13, h - skirt, .06, TIMBER, 'xXZ'); }
    B.box('wood', 0, floor + h - .16, .04, len + .1, .16, .1, INK, 'xXZy');
    if (windows.includes(k)) {
      const n = Math.max(1, Math.floor((len - .6) / 2.7));
      for (let i = 0; i < n; i++) { const x = -len / 2 + len * (i + .5) / n; if (skip.some(s => s[0] === k && Math.abs(s[1] - x) < s[2] + .9)) continue; windowUnit(B, x, floor + Math.max(skirt, .6) + .12, Math.min(1.8, len / n - .55), 1.25, hood); }
    }
    B.pop();
  }
}
/** 玄關：出挑的切妻小屋頂、格子拉門與洗石子踏階。 */
export function porch(B, x, z, w = 2.6, d = 1.9, y = 3.15) {
  B.push(x, 0, z);
  B.box('washed', 0, 0, d / 2, w, .36, d); B.box('washed', 0, 0, d + .32, w * .8, .18, .64);
  for (const s of [-1, 1]) { B.box('wood', s * (w / 2 - .12), .36, d - .12, .17, y - .4, .17, TIMBER, 'xXzZ'); B.box('washed', s * (w / 2 - .12), .3, d - .12, .34, .3, .34); B.box('boards', s * (w / 2 - .04), .36, d / 2 - .1, .07, 1.1, d - .3, 0xffffff, 'xXZY'); }
  B.poly('window', [[-w / 2 + .3, .42, .1], [w / 2 - .3, .42, .1], [w / 2 - .3, 2.5, .1], [-w / 2 + .3, 2.5, .1]], 0xffffff, [[0, 0], [1.5, 0], [1.5, 1], [0, 1]]);
  B.box('wood', 0, 2.5, .1, w - .3, .14, .2, INK, 'xXZYy');
  B.push(0, 0, d / 2, Math.PI / 2); gableRoof(B, d, w, y, w * .24, .42, { louver: false, oni: .6 }); B.pop();
  B.pop();
}
/** 開口部。面向 +z、牆面在 z=0；slab＝混凝土薄雨庇、planter＝白色花台。 */
function winAt(B, x, y, w, h, { mat = 'window', frame = 0x5f4028, slab = false, planter = false, z = .1, k = 1.8 } = {}) {
  B.poly(mat, [[x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z]], 0xffffff, [[0, 0], [Math.max(.5, w / k), 0], [Math.max(.5, w / k), 1], [0, 1]]);
  for (const s of [-1, 1]) B.box('paint', x + s * w / 2, y - .05, z - .02, .09, h + .1, .1, frame, 'xXZ');
  B.box('paint', x, y - .1, z, w + .24, .1, .2, frame, 'xXZYy'); B.box('paint', x, y + h, z - .02, w + .12, .09, .12, frame, 'xXZYy');
  if (slab) B.box('concrete', x, y + h + .14, .3, w + .5, .09, .62, 0xe6e2d8, ALL);
  if (planter) { B.box('paint', x, y - .42, .32, w + .1, .3, .42, 0xf1ede2, ALL); B.box('grass', x, y - .13, .32, w - .1, .14, .3, 0x9fb56a, ALL); }
}
/** 門：木框格子拉門。 */
function door(B, x, y, w = 1.6, h = 2.05, o = {}) { winAt(B, x, y, w, h, { k: 1.4, ...o }); B.box('wood', x, y, .11, .07, h, .06, INK, 'xXZ'); }
const SIDES = (w, d) => ({ Z: [0, w, d / 2], z: [Math.PI, w, d / 2], X: [Math.PI / 2, d, w / 2], x: [-Math.PI / 2, d, w / 2] });
/** 在矩形量體的某一面上作圖：進入該面座標後呼叫 fn(面寬)。 */
function face(B, w, d, k, fn) { const [ry, len, off] = SIDES(w, d)[k]; B.push(Math.sin(ry) * off, 0, Math.cos(ry) * off, ry); fn(len); B.pop(); }
/** 量體：基座＋牆＋可選的雨淋板裙、通風格柵；faces 指定要處理細部的面。 */
function shell(B, w, d, { floor = .5, h = 2.9, base = 'washed', baseCol = 0xffffff, wall = 'plaster', wallCol = 0xffffff, skirt = 0, skirtMat = 'boardsD', trim = null, vents = true, ventCol = 0xffffff, faces = 'zZxX' } = {}) {
  B.box(base, 0, 0, 0, w + .12, floor, d + .12, baseCol); B.box(wall, 0, floor, 0, w, h, d, wallCol, 'xXzZ');
  for (const k of faces) face(B, w, d, k, len => {
    if (vents) for (let x = -len / 2 + 1.1; x < len / 2 - .6; x += 2.2) B.poly('vent', [[x - .32, .12, .08], [x + .32, .12, .08], [x + .32, .4, .08], [x - .32, .4, .08]], ventCol, Q);
    if (skirt) { B.box(skirtMat, 0, floor, .03, len + .06, skirt, .06, 0xffffff, 'ZxXY'); if (trim !== null) B.box('paint', 0, floor + skirt, .05, len + .1, .08, .1, trim, 'xXZYy'); }
    if (trim !== null) { B.box('paint', 0, floor + h - .14, .04, len + .08, .14, .08, trim, 'xXZy'); for (const s of [-1, 1]) B.box('paint', s * (len / 2 - .05), floor + skirt, .03, .13, h - skirt, .06, trim, 'xXZ'); }
  });
}
/** 沿一面牆等距開窗。 */
function windows(B, w, d, k, n, y, ww, hh, o) { face(B, w, d, k, len => { for (let i = 0; i < n; i++) winAt(B, -len / 2 + len * (i + .5) / n, y, Math.min(ww, len / n - .5), hh, o); }); }
/** 紅褐色木花架。中心在 (x,z)。 */
function pergola(B, x, z, w, d, y, col, post = 'washed', postCol = 0xffffff, r = .17) {
  for (const s of [-1, 1]) { B.cyl(post, x + s * (w / 2 - .2), 0, z + d / 2 - .2, r, r + .03, y, 12, postCol); B.beam('paint', [x + s * (w / 2 - .2), y + .07, z - d / 2], [x + s * (w / 2 - .2), y + .07, z + d / 2 + .3], .12, .16, col); }
  for (let k = 0, n = Math.round(d / .45); k <= n; k++) B.beam('paint', [x - w / 2 - .25, y + .2, z - d / 2 + d * k / n], [x + w / 2 + .25, y + .2, z - d / 2 + d * k / n], .07, .12, col);
}
const STYLE = {
  // 勝利區等：水泥粉刷牆、棕色木窗、薄雨庇（依園區修復現況）
  sl: { shell: { }, win: { slab: true }, roof: { trim: 0x4a3a30, wallCol: 0xf0ebdc } },
  // 成功區：炭黑雨淋板下身、白牆帶、白框窗與花台、紅磚基座
  cg: { shell: { base: 'brick', skirt: 1.75, trim: 0x34302e, ventCol: 0xffffff }, win: { mat: 'winW', frame: FRAME, planter: true }, roof: { trim: 0x2e2b2a, vent: 'winW', wallCol: 0xf4f1e6, brackets: true } },
  // 聯隊長官舍：白雨淋板藍線、藍框窗、深藍破風、紅磚基座
  wg: { shell: { base: 'brick', wall: 'boardsW', trim: 0x27479a }, win: { mat: 'winW', frame: 0x27479a, slab: false }, roof: { trim: 0x1b2946, soffit: 0xf4f4ee, wallCol: 0xf4f4ee, vent: 'winW', tint: 0xffffff } },
};
const SL_WALLS = [0xf0ebdc, 0xe2dfd2, 0xcfd1ca, 0xd8d6c4, 0xc9d0c0];
/** 一戶 L 形官舍：突出的切妻翼＋後退的寄棟主體，入口在轉角。m＝翼在右(1)或左(-1)。回傳入口座標與量體。 */
function unit(B, w, d, st, m, wallCol) {
  const S = STYLE[st], sh = { ...S.shell }, dm = d * .68, zm = -d / 2 + dm / 2, ww = THREE.MathUtils.clamp(w * .42, 3.6, 7.6), y = 3.4, tint = S.roof.tint ?? 0xffffff; if (wallCol !== undefined) sh.wallCol = wallCol;
  const rm = Math.min(dm, w) * .25, rw = Math.min(ww * .28, rm - .25), wx = m * (w / 2 - ww / 2), dw = d - dm * .5, zw = d / 2 - dw / 2, wy = st === 'cg' ? 1.25 : 1.4;
  B.push(0, 0, zm); shell(B, w, dm, sh); hipRoof(B, w, dm, y, rm, .72, { soffit: S.roof.soffit ?? TIMBER, tint });
  windows(B, w, dm, 'z', Math.max(2, Math.round(w / 2.9)), wy, 1.5, 1.25, S.win); windows(B, w, dm, m > 0 ? 'x' : 'X', Math.max(1, Math.round(dm / 3.2)), wy, 1.6, 1.25, S.win); B.pop();
  // 翼：山牆朝前，正脊沿 z
  B.push(wx, 0, zw); shell(B, ww, dw, { ...sh, faces: 'ZxX' }); B.push(0, 0, 0, Math.PI / 2); gableRoof(B, dw, ww, y, rw, .66, { ...S.roof, oni: .85, ends: [-1], vent: S.roof.vent ?? 'louver' }); B.pop();
  face(B, ww, dw, 'Z', () => { const p = ww > 5.4 ? [-ww * .24, ww * .24] : [0]; for (const x of p) winAt(B, x, wy, p.length > 1 ? 1.7 : Math.min(2.4, ww - 1.4), 1.3, S.win); }); windows(B, ww, dw, m > 0 ? 'X' : 'x', 2, wy, 1.5, 1.25, S.win); B.pop();
  // 入口（後退處、貼著翼）
  const zf = zm + dm / 2, xd = wx - m * (ww / 2 + 1.25), rec = d / 2 - zf, free = w - ww - 2.4;
  B.push(xd, 0, zf); door(B, 0, .5, 1.7, 2.1, st === 'sl' ? {} : S.win.mat ? { mat: 'winW', frame: st === 'wg' ? 0x27479a : FRAME } : {}); B.box(st === 'sl' ? 'washed' : 'brick', 0, 0, .8, 2.3, .34, 1.6); B.box(st === 'sl' ? 'washed' : 'brick', 0, 0, 1.8, 2, .17, .5);
  const pd = Math.max(1.7, rec - .2);
  if (st === 'sl') { B.box('concrete', 0, 2.82, pd / 2, 2.6, .16, pd, 0xe6e2d8, ALL); B.box('washed', -m * 1.1, 0, pd - .2, .28, 2.82, .28); } else if (st === 'cg') pergola(B, 0, pd / 2 + .1, 2.7, pd, 2.62, 0x7c3b2c);
  B.pop();
  if (free > 1.2) { const n = Math.max(1, Math.round(free / 2.8)); for (let i = 0; i < n; i++) { B.push(-m * (w / 2 - free * (i + .5) / n), 0, zf); winAt(B, 0, wy, Math.min(1.8, free / n - .5), 1.3, S.win); B.pop(); } }
  return { x: xd, z: zf + 2, blocks: [[0, zm, w / 2, dm / 2], [wx, zw, ww / 2, dw / 2]] };
}
/** 庭院防空壕：地上型混凝土圓拱，兩端開口、牆厚約 30 公分，沒有覆土。 */
export function shelter(B, x, z, ry = 0) {
  B.push(x, 0, z, ry); const R = 1.2, r = .9, L = 3.6, n = 14;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, p = (t, q, z) => [Math.cos(t) * q, Math.sin(t) * q * 1.18, z];
    B.poly('concrete', [p(a, R, L / 2), p(a, R, -L / 2), p(b, R, -L / 2), p(b, R, L / 2)], 0xc9c5b8);
    B.poly('concrete', [p(b, r, L / 2), p(b, r, -L / 2), p(a, r, -L / 2), p(a, r, L / 2)], 0x5e5a52);
    B.poly('concrete', [p(a, r, L / 2), p(a, R, L / 2), p(b, R, L / 2), p(b, r, L / 2)], 0xded9cc); B.poly('concrete', [p(b, r, -L / 2), p(b, R, -L / 2), p(a, R, -L / 2), p(a, r, -L / 2)], 0xded9cc);
  }
  B.box('concrete', 0, .02, 0, r * 2, .04, L, 0x8b867a, 'Y'); B.pop();
}
/** 消防槽：一高一低兩格水泥槽，高者儲水、低者儲沙。 */
export function fireTank(B, x, z) {
  const tub = (x, w, h, d, mat, col) => { B.push(x, 0, 0); for (const s of [-1, 1]) { B.box('concrete', s * (w / 2 - .06), 0, 0, .12, h, d, 0xd2cec2); B.box('concrete', 0, 0, s * (d / 2 - .06), w - .24, h, .12, 0xd2cec2); } B.box(mat, 0, h - .16, 0, w - .22, .02, d - .22, col, 'Y'); B.pop(); };
  B.push(x, 0, z); tub(-.5, 1, .95, .95, 'water', 0xffffff); tub(.42, .84, .55, .95, 'soil', 0xe8d9b0); B.pop();
}
/** 圍牆樣式：0 粉刷瓦頂、1 紅磚、2 洗石子開口欄、3 混凝土方格、4 混凝土橫條。 */
function yardWall(L, x0, x1, z0, z1, gx, style, col, lay) {
  const h = 1.45, B = L.all, seg = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az); if (len < .3) return; const ry = Math.atan2(-(bz - az), bx - ax), pier = style === 1 ? 'brick' : style === 0 ? 'plaster' : 'washed';
    B.push((ax + bx) / 2, 0, (az + bz) / 2, ry);
    if (style === 1) B.box('brick', 0, 0, 0, len, h, .22, 0xffffff, 'xXzZ');
    else if (style === 0) { B.box('washed', 0, 0, 0, len, .5, .26, 0xffffff, 'xXzZY'); B.box('plaster', 0, .5, 0, len, h - .5, .2, 0xf1ead8, 'xXzZ'); B.poly('tile', [[-len / 2, h - .02, .26], [len / 2, h - .02, .26], [len / 2, h + .16, 0], [-len / 2, h + .16, 0]]); B.poly('tile', [[len / 2, h - .02, -.26], [-len / 2, h - .02, -.26], [-len / 2, h + .16, 0], [len / 2, h + .16, 0]]); }
    else {
      const lo = style === 4 ? .3 : .72; B.box(style === 3 ? 'concrete' : 'washed', 0, 0, 0, len, lo, .22, 0xf0ece2, 'xXzZY');
      if (style === 2) for (let x = -len / 2 + .5, n = Math.max(1, Math.round(len / .8)), i = 0; i < n; i++) B.box('washed', -len / 2 + len * (i + .5) / n, lo, 0, .34, h - lo, .16, 0xf0ece2, 'xXzZ');
      if (style === 3) { for (let n = Math.max(1, Math.round(len / .46)), i = 0; i <= n; i++) B.box('concrete', -len / 2 + len * i / n, lo, 0, .09, h - lo, .12, 0xe4e0d6, 'xXzZ'); B.box('concrete', 0, lo + .33, 0, len, .09, .12, 0xe4e0d6, 'zZYy'); }
      if (style === 4) for (let k = 0; k < 4; k++) B.box('concrete', 0, lo + .1 + k * .28, 0, len, .14, .12, 0xb9b8b2, 'zZYy');
    }
    if (style) B.box('concrete', 0, h, 0, len + .04, .1, .32, 0xe9e5da, ALL);
    for (let x = -len / 2 + 3; x < len / 2 - 1; x += 3.2) B.box(pier, x, 0, 0, .34, h + .02, .34);
    B.pop(); col.push([(ax + bx) / 2, (az + bz) / 2, len / 2, .2, ry, lay]);
  };
  seg(x0, z0, x1, z0); seg(x0, z0, x0, z1); seg(x1, z0, x1, z1); seg(x0, z1, gx - 1.5, z1); seg(gx + 1.5, z1, x1, z1);
  if (gx + 3.4 < x1) { B.box('wood', gx + 2.6, .3, z1 + .15, .56, .56, .06, 0xa8805a, ALL); B.box('dark', gx + 2.6, .42, z1 + .19, .3, .05, .02, 0, 'Z'); }   // 塵芥箱投擲口
}
/** 眷村紅門：洗石子門柱、紅漆木門與門牌；日治時期為素木門。 */
export function gate(L, x, z) {
  for (const B of each(L)) B.push(x, 0, z);
  for (const s of [-1, 1]) { L.all.box('washed', s * 1.3, 0, 0, .42, 2.15, .42); L.all.box('concrete', s * 1.3, 2.15, 0, .56, .12, .56, 0xffffff, 'xXzZYy'); L.all.push(s * 1.3, 2.27, 0); L.all.geo('concrete', new THREE.ConeGeometry(.36, .22, 4, 1).rotateY(Math.PI / 4), 0xe9e5da); L.all.pop(); }
  const leaf = (B, m) => { for (const s of [-1, 1]) { B.push(s * 1.08, .08, 0, s * .95); B.poly(m, [[Math.min(0, -s * 1.02), 0, .04], [Math.max(0, -s * 1.02), 0, .04], [Math.max(0, -s * 1.02), 1.95, .04], [Math.min(0, -s * 1.02), 1.95, .04]], 0xffffff, Q); B.poly(m, [[Math.max(0, -s * 1.02), 0, -.04], [Math.min(0, -s * 1.02), 0, -.04], [Math.min(0, -s * 1.02), 1.95, -.04], [Math.max(0, -s * 1.02), 1.95, -.04]], 0xffffff, Q); B.pop(); } };
  leaf(L.jp, 'woodgate'); leaf(L.post, 'redgate'); leaf(L.now, 'redgate');
  for (const B of [L.post, L.now]) { B.box('paint', 1.3, 1.55, .23, .3, .16, .02, 0x1f4f8f, 'Z'); B.box('paint', -1.3, 1.1, .25, .24, .32, .08, 0xb3392b); }
  L.all.box('washed', 0, 0, .1, 2.2, .06, .9);
  for (const B of each(L)) B.pop();
}
const each = L => new Set(Object.values(L)), pushAll = (L, ...a) => { for (const B of each(L)) B.push(...a); };
const popAll = L => { for (const B of each(L)) B.pop(); };
const local = (cx, cz, th, x, z) => [cx + Math.cos(th) * x + Math.sin(th) * z, cz - Math.sin(th) * x + Math.cos(th) * z];

/**
 * 將軍之屋（青島街 106 號）。依現況照片：米白水泥粉刷牆、深灰瓦；左塊前突寄棟、右側主體後退並露出東山牆；
 * 入口在轉角，上有厚混凝土平板雨庇。北側兩層樓為戰後加建，只放在 post／now 圖層。
 */
function general(B, L, col) {
  const cream = { floor: .55, h: 3, wallCol: CREAM, base: 'plaster', baseCol: 0xd9d1bd }, W = { mat: 'winG', frame: FRAME, slab: true }, roof = { soffit: 0xe9e2d0, trim: 0x5d5750, tint: 0xdadada };
  B.push(1.875, 0, -.3); shell(B, 11.75, 7.4, cream); gableRoof(B, 11.75, 7.4, 3.55, 1.85, 1, { ...roof, wallCol: CREAM, ends: [1], oni: 1 });
  face(B, 11.75, 7.4, 'Z', () => { winAt(B, 1.35, 1.35, 1.8, 1.4, W); winAt(B, 4.1, 1.35, 1.8, 1.4, W); }); windows(B, 11.75, 7.4, 'X', 2, 1.35, 1.7, 1.4, W);
  face(B, 11.75, 7.4, 'z', () => { winAt(B, -4.2, 1.6, 1.3, 1, W); winAt(B, -1.6, 1.6, 1.3, 1, W); }); B.pop();
  B.push(-4.2, 0, 1); shell(B, 7.1, 9.8, cream); B.push(0, 0, 0, Math.PI / 2); hipRoof(B, 9.8, 7.1, 3.55, 1.85, .85, { soffit: roof.soffit, tint: roof.tint }); B.pop();
  face(B, 7.1, 9.8, 'Z', () => { winAt(B, -1.7, 1.35, 1.9, 1.4, W); winAt(B, 1.6, 1.35, 1.9, 1.4, W); }); windows(B, 7.1, 9.8, 'x', 3, 1.35, 1.7, 1.4, W); windows(B, 7.1, 9.8, 'z', 1, 1.6, 1.3, 1, W); B.pop();
  // 轉角入口
  B.push(.75, 0, 3.4); door(B, .1, .55, 1.6, 2.15, { mat: 'winW', frame: FRAME }); B.box('concrete', .55, 2.85, 1.35, 3.2, .26, 2.7, 0xe2dccb, ALL); B.box('washed', 1.9, 0, 2.4, .34, 2.85, .34);
  for (let k = 0; k < 3; k++) B.box('washed', .4, 0, 1.1 + k * .2, 2.4, .5 - k * .16, 2 + k * .3, 0xe8e2d2); B.pop();
  for (const [x, z] of [[-7.82, 5.4], [-.58, 5.98], [7.68, 3.47]]) B.cyl('dark', x, 0, z, .05, .05, 3.3, 8);
  for (const A of [L.post, L.now]) {
    A.push(-1.2, 0, -3.9); A.box('plaster', 0, 0, 0, 5.6, 5.6, 4.1, 0xefe7d3, 'xXzZ'); A.box('concrete', 0, 2.95, 0, 5.7, .12, 4.2, 0xd9d1bd, 'xXzZ'); A.push(0, 0, 0, Math.PI / 2); gableRoof(A, 4.1, 5.6, 5.6, 1.35, .7, { ...roof, wallCol: 0xefe7d3, oni: .7 }); A.pop();
    for (const k of ['z', 'X', 'x']) windows(A, 5.6, 4.1, k, k === 'z' ? 2 : 1, 3.7, 1.5, 1.25, W); windows(A, 5.6, 4.1, 'z', 2, 1.2, 1.4, 1.2, W); face(A, 5.6, 4.1, 'Z', () => winAt(A, 1.2, 4.35, 1.4, .8, W)); A.pop();
  }
  col.push([1.875, -.3, 5.9, 3.7, 0], [-4.2, 1, 3.6, 4.95, 0], [-1.2, -3.9, 2.8, 2.05, 0]);
  return { x: .85, z: 5.6 };
}
/**
 * 孫立人行館。前棟兩層洋樓（山牆朝前）、中段平房、後方橫向日式棟，構成 T 字形。+x 為北、+z 為正面（東北東）。
 */
function sunHouse(B, col) {
  const wc = 0xf6f3ea, bc = 0xd9a77c, tw = 0xc6924f, T = { trim: 0xf3f0e8, soffit: 0xe9e4d8, wallCol: wc, tint: 0xe0e0e0 }, W = { mat: 'winW', frame: 0x6b4a32 }, WF = { mat: 'winW', frame: FRAME };
  // 倫巴底帶：窗下連續小拱
  const lomb = (len, y) => { B.box('plaster', 0, y + .34, .09, len, .2, .18, wc, ALL); const n = Math.round(len / .42), s = len / n; for (let i = 0; i <= n; i++) B.box('plaster', -len / 2 + i * s, y - .06, .06, .1, .42, .12, wc, ALL); for (let i = 0; i < n; i++) { const x = -len / 2 + (i + .5) * s, r = s / 2 - .05, p = [[x - r, y, .02], [x + r, y, .02]]; for (let k = 0; k <= 6; k++) p.push([x + Math.cos(k * Math.PI / 6) * r, y + .14 + Math.sin(k * Math.PI / 6) * r, .02]); B.poly('paint', p, 0xb7a791); } };
  const two = { floor: .95, h: 5.75, base: 'plaster', baseCol: bc, wallCol: wc };
  B.push(2.2, 0, 9.5); shell(B, 6.4, 4.6, { ...two, faces: 'ZXz' }); gableRoof(B, 6.4, 4.6, 6.7, 1.45, .7, { ...T, ends: [1], brackets: true });
  face(B, 6.4, 4.6, 'X', () => { winAt(B, 0, 4.5, 2, 1.5, { ...W, slab: true }); lomb(3.4, 3.7); winAt(B, 0, 1.5, 2, 1.5, W); }); face(B, 6.4, 4.6, 'Z', () => { winAt(B, 1.9, 4.5, 1.2, 1.5, { ...W, slab: true }); }); B.pop();
  B.push(-1, 0, 8.7); shell(B, 7.2, 9, two); B.push(0, 0, 0, Math.PI / 2); gableRoof(B, 9, 7.2, 6.7, 2.3, .9, { ...T, ends: [-1, 1], brackets: true, oni: 1.1 }); B.pop();
  face(B, 7.2, 9, 'Z', () => { for (const x of [-1.75, 1.45]) { winAt(B, x, 4.5, 1.9, 1.5, { ...W, slab: true }); } lomb(6.4, 3.7); winAt(B, -2.4, 1.5, 1.3, 1.6, W); });
  face(B, 7.2, 9, 'x', len => { for (const x of [-2.6, 0, 2.6]) { winAt(B, x, 4.05, 1.5, 2, W); winAt(B, x, 1.1, 1.6, 2, W); } }); face(B, 7.2, 9, 'z', () => { winAt(B, -1.6, 4.5, 1.4, 1.4, W); winAt(B, 1.6, 4.5, 1.4, 1.4, W); }); face(B, 7.2, 9, 'X', () => winAt(B, 3, 4.1, 1.2, 2, W)); B.pop();
  // 北側露台：棕色欄杆
  B.push(3.9, 0, 5.7); B.box('plaster', 0, 0, 0, 2.6, .95, 3, bc); B.box('plaster', 0, .95, 0, 2.6, 2.6, 3, wc, 'xXzZ'); B.box('concrete', 0, 3.55, 0, 2.9, .16, 3.3, 0xe8e3d7, ALL); face(B, 2.6, 3, 'X', () => winAt(B, 0, 1.5, 1.6, 1.4, W)); B.pop();
  const rail = (ax, az, bx, bz, y, c) => { B.beam('paint', [ax, y + .95, az], [bx, y + .95, bz], .08, .08, c); B.beam('paint', [ax, y + .15, az], [bx, y + .15, bz], .05, .05, c); const n = Math.round(Math.hypot(bx - ax, bz - az) / .24); for (let i = 0; i <= n; i++) B.box('paint', ax + (bx - ax) * i / n, y, az + (bz - az) * i / n, i % 6 ? .035 : .08, .95, i % 6 ? .035 : .08, c, 'xXzZ'); };
  rail(5.25, 4.2, 5.25, 7.2, 3.71, 0x6b3f2a); rail(2.7, 4.2, 5.25, 4.2, 3.71, 0x6b3f2a);
  // 門廊：瓦頂、黃褐色面磚柱
  B.push(.8, 0, 13.2); B.box('washed', 0, 0, 1.5, 4.8, .5, 3); for (let k = 0; k < 2; k++) B.box('washed', 0, 0, 3.15 + k * .3, 3, .34 - k * .17, .34); door(B, 0, .55, 2.3, 2.35, { mat: 'winW', frame: 0x6b4a32 });
  for (const s of [-1, 1]) { B.box('washed', s * 2.05, .5, 2.6, .52, 2.55, .52, tw); B.box('washed', s * 2.05, .5, 2.6, .66, .5, .66, tw); for (let y = .62; y < 3; y += .24) B.box('paint', s * 2.05, y, 2.6, .53, .015, .53, 0x8b6334, 'xXzZ'); }
  B.box('plaster', 0, 3.05, 1.5, 4.7, .3, 2.9, wc, ALL); B.poly('tile', [[-2.8, 3.32, 3.4], [2.8, 3.32, 3.4], [1.9, 4.1, 0], [-1.9, 4.1, 0]], T.tint); B.poly('tile', [[2.8, 3.32, 3.4], [2.8, 3.32, 0], [1.9, 4.1, 0]], T.tint); B.poly('tile', [[-2.8, 3.32, 0], [-2.8, 3.32, 3.4], [-1.9, 4.1, 0]], T.tint); B.beam('tile', [-2.8, 3.32, 3.4], [2.8, 3.32, 3.4], .1, .16, 0x808080); B.pop();
  // 南側：一樓花架外廊、二樓白欄杆陽台
  B.push(-5.5, 0, 8.7); B.box('washed', 0, 0, 0, 1.9, .5, 7.4); for (const z of [-3.4, -1.15, 1.15, 3.4]) { B.box('washed', -.7, .5, z, .4, 2.95, .4, tw); B.beam('paint', [-1.2, 3.42, z], [.9, 3.42, z], .14, .2, 0xf3f0e8); } B.box('concrete', 0, 3.5, 0, 1.9, .16, 7.4, 0xeeeae0, ALL); rail(-.88, -3.6, -.88, 3.6, 3.66, 0xf6f3ea); rail(-.88, -3.6, .9, -3.6, 3.66, 0xf6f3ea); rail(-.88, 3.6, .9, 3.6, 3.66, 0xf6f3ea); B.pop();
  // 中段平房
  const one = { floor: .7, h: 2.95, base: 'plaster', baseCol: bc, wallCol: wc };
  B.push(0, 0, -1.4); shell(B, 6.4, 11.2, { ...one, faces: 'xX' }); B.push(0, 0, 0, Math.PI / 2); gableRoof(B, 11.2, 6.4, 3.65, 1.7, .8, { ...T, walls: false, oni: 0 }); B.pop(); windows(B, 6.4, 11.2, 'X', 4, 1.05, 2.2, 1.95, WF); windows(B, 6.4, 11.2, 'x', 4, 1.45, 1.6, 1.4, W); B.pop();
  // 後方橫向日式棟
  B.push(0, 0, -9.85); shell(B, 15, 6.7, one); gableRoof(B, 15, 6.7, 3.65, 1.9, .75, { ...T, brackets: true, oni: 1 }); windows(B, 15, 6.7, 'z', 5, 1.45, 1.8, 1.4, W); windows(B, 15, 6.7, 'X', 2, 1.45, 1.6, 1.4, W);
  for (const s of [-1, 1]) face(B, 15, 6.7, 'Z', () => winAt(B, s * 5.3, 1.45, 2, 1.4, W));
  face(B, 15, 6.7, 'x', () => { door(B, 0, .7, 1.9, 2.1, { mat: 'winW', frame: 0x6b4a32 }); B.box('wood', 0, .5, .95, 4.4, .14, 1.9, 0xb98a5e, ALL); B.box('washed', 0, 0, 2.15, 1.9, .3, .6); for (const x of [-2, 2]) B.box('paint', x, .1, 1.7, .15, 2.75, .15, 0xf3f0e8); B.poly('tile', [[-2.7, 2.75, 2.2], [2.7, 2.75, 2.2], [2.7, 3.5, .02], [-2.7, 3.5, .02]], T.tint); B.poly('wood', [[2.7, 2.67, 2.2], [-2.7, 2.67, 2.2], [-2.7, 3.42, .02], [2.7, 3.42, .02]], 0xd9d2c4); B.beam('paint', [-2.7, 2.7, 2.2], [2.7, 2.7, 2.2], .08, .16, 0xf3f0e8); }); B.pop();
  // 迴車道與圓形鋪面
  const disc = (r, y, z, mat, c) => { B.push(.8, y, z); B.geo(mat, new THREE.CircleGeometry(r, 40).rotateX(-Math.PI / 2), c, r); B.pop(); }; B.box('washed', .8, .02, 26, 4.2, .02, 18, 0xd9cfba, 'Y'); disc(5.6, .05, 24, 'washed', 0xcfc4ae); disc(4.2, .06, 24, 'concrete', 0xc9b79c); disc(1.7, .07, 24, 'grass', 0xc8d6a0);
  col.push([-1, 8.7, 3.6, 4.5, 0], [2.8, 8.5, 2.7, 3.2, 0], [0, -1.4, 3.2, 5.6, 0], [0, -9.85, 7.5, 3.35, 0], [-5.5, 8.7, .95, 3.7, 0]);
  return { x: .8, z: 16.4 };
}
/** 勝利星村公共廁所：灰色平頂盒體＋白色格架（現代建築，只在今日出現）。 */
function restroom(B, w, d) {
  B.box('paint', 0, 0, 0, w - 2, 3.3, d - .6, 0xa3abab, 'xXzZ'); B.box('concrete', 0, 3.3, 0, w - 1.6, .22, d, 0xe9e9e4, ALL);
  for (const x of [-w * .22, w * .22]) { B.box('dark', x, .06, (d - .6) / 2, 1.3, 2.3, .04, 0x2a2a2a, 'Z'); B.box('paint', x, 2.45, (d - .6) / 2 + .04, .5, .5, .05, x < 0 ? 0x2f6d9a : 0xb0433a, ALL); }
  for (let i = 0; i <= 12; i++) B.box('paint', -w / 2 + w * i / 12, 0, d / 2 + .5, .08, 3.5, .14, 0xf4f4f0); for (const y of [0, 3.42]) B.box('paint', 0, y, d / 2 + .5, w, .1, .16, 0xf4f4f0, ALL);
  B.box('concrete', 0, .02, d / 2 + .3, w, .05, 1.4, 0xd8d5cb); B.poly('window', [[-w * .1, 2.3, (d - .6) / 2 + .02], [w * .1, 2.3, (d - .6) / 2 + .02], [w * .1, 2.9, (d - .6) / 2 + .02], [-w * .1, 2.9, (d - .6) / 2 + .02]], 0xffffff, Q);
}

/**
 * 一戶官舍。L = {all, jp, post, now, old} 年代圖層（old＝日治與眷村時期，今日已不存在的構件）；
 * out 收集燈籠、樹木、碰撞體等掛載點。回傳玄關與大門的世界座標。
 */
export function buildHouse(L, h, i, out) {
  const [zone, special, , cx, cz, hw, hd, th, y] = h, R = rng(i + 101), W = p => local(cx, cz, th, p[0], p[1]), info = { zone, special, cx, cz, hw, hd, th, i };
  const col = [], w = hw * 2 - 1.5, d = hd * 2 - 1.5, wc = special === 'wc', B = wc ? L.old : L.all, st = zone === 'chenggong' ? 'cg' : 'sl'; let en;
  pushAll(L, cx, 0, cz, th);
  if (special === 'general') en = general(B, L, col);
  else if (special === 'sun') en = sunHouse(B, col);
  else {
    const m = R() > .5 ? 1 : -1, twin = w > 18, wall = st === 'cg' ? undefined : SL_WALLS[(R() * 5) | 0], put = (x, w, m, s) => { B.push(x, 0, 0); const u = unit(B, w, d, s, m, wall); B.pop(); for (const b of u.blocks) col.push([x + b[0], b[1], b[2], b[3], 0, wc ? 'old' : undefined]); return { x: x + u.x, z: u.z }; };
    if (special === 'wing') {                                   // 聯隊長官舍：右側平頂門廊、左側花架、四根粗洗石子柱
      en = put(0, w, 1, 'wg'); const zf = -d / 2 + d * .68, rec = d / 2 - zf + 1.6, x0 = en.x;
      B.box('concrete', x0, 2.85, zf + rec / 2, 3, .24, rec, 0xf4f4ee, ALL); for (const s of [-1, 1]) B.cyl('washed', x0 + s * 1.2, 0, zf + rec - .3, .23, .26, 2.85, 14);
      const pw = w - Math.min(7.6, w * .42) - 3.4; pergola(B, -w / 2 + pw / 2 + .2, zf + rec / 2, pw, rec, 2.7, 0x7c3b2c, 'washed', 0xffffff, .23);
    } else if (twin) { put(w / 4, w / 2, -m, st); en = put(-w / 4, w / 2, m, st); }   // 兩戶雙拼、鏡射
    else en = put(0, w, m, st);
    if (wc) { restroom(L.now, w, hd * 2 - .4); col.push([0, 0, w / 2 - .8, hd - .4, 0, 'now']); }
    else if (R() > .6) { const s = -Math.sign(en.x) || 1; L.post.push(s * w / 2, 0, -d * .28); L.post.box('metal', s * .7, 0, 0, 1.4, 2.2, 2.6, 0x8b9490); L.post.box('metal', s * .75, 2.2, 0, 1.8, .08, 3, 0x9aa39c, ALL); L.post.pop(); }   // 眷村增建的鐵皮灶間
  }
  // 庭院
  if (Math.max(...y) >= 1.5) {
    const G = special === 'general', noWall = G || wc, O = noWall ? { ...L, all: L.old } : L, x0 = -hw - y[0], x1 = hw + y[1], z0 = -hd - y[2], z1 = hd + y[3], style = special === 'wing' ? 4 : st === 'cg' ? 3 : G ? 0 : [2, 0, 2, 1, 2][(R() * 5) | 0];
    const gx = THREE.MathUtils.clamp(en.x, x0 + 2.2, x1 - 2.2); yardWall(O, x0, x1, z0, z1, gx, style, col, noWall ? 'old' : undefined);
    if (wc) { const T = new Builder(); T.push(); gate({ all: L.old, jp: L.jp, post: L.post, now: T }, gx, z1); } else gate(L, gx, z1);
    if (G) { for (const s of [-1, 1]) { L.now.box('washed', gx + s * 1.38, 0, z1, .62, 2.5, .62, 0xc9c6bd); L.now.box('concrete', gx + s * 1.38, 2.5, z1, .74, .1, .74, 0xb9b6ad, ALL); } L.now.box('concrete', gx, 2.6, z1, 4, .3, .5, 0xb9b6ad, ALL); }   // 今日圍牆已拆，只留大門
    L.all.poly('grass', [[x0, .035, z1], [x1, .035, z1], [x1, .035, z0], [x0, .035, z0]], 0xe6e8cf);
    for (let z = en.z + .4, k = 0; z < z1 - .3; z += .72, k++) { const f = (z - en.z) / Math.max(1, z1 - en.z), x = en.x + (gx - en.x) * f; B.box('washed', x + (k % 2 ? .12 : -.1), .03, z, .74, .06, .52, 0xe4e0d2); }
    const fz = (hd + z1) / 2, side = gx > (x0 + x1) / 2 ? -1 : 1;
    if (G) { const p = local(-cx * Math.cos(th) + cz * Math.sin(th), -cx * Math.sin(th) - cz * Math.cos(th), -th, 6, -39), q = local(-cx * Math.cos(th) + cz * Math.sin(th), -cx * Math.sin(th) - cz * Math.cos(th), -th, 1.6, -38.6); shelter(L.all, ...p, .5); fireTank(L.all, ...q); info.shelter = W(p); info.tank = W(q); col.push([...p, 1.2, 1.8, .5]); }
    else if (!wc) {
      if (y[3] >= 4 && R() < .42) { const p = [side > 0 ? x1 - 2.1 : x0 + 2.1, fz + .4]; if (Math.abs(p[0] - gx) > 2.6) { shelter(L.all, ...p, 0); info.shelter = W(p); col.push([...p, 1.2, 1.8, 0]); } }
      if (R() < .42) { const p = [side > 0 ? x0 + 1.9 : x1 - 1.9, z1 - 1.4]; if (Math.abs(p[0] - gx) > 2.8) { fireTank(L.all, ...p); info.tank = W(p); } }
      if (y[2] >= 3) out.trees.push([...W([x0 + 1.8 + R() * (x1 - x0 - 4), z0 + 1.5]), ['mango', 'magnolia', 'banyan', 'mango', 'palm'][(R() * 5) | 0], .72 + R() * .34]);
      if (y[side > 0 ? 1 : 0] >= 3) out.trees.push([...W([side > 0 ? x1 - 1.5 : x0 + 1.5, -hd * .4 + R() * 3]), R() > .4 ? 'magnolia' : 'mango', .6 + R() * .3]);
    }
    for (let k = 0; k < 9; k++) out.shrubs.push([...W([x0 + .7 + R() * (x1 - x0 - 1.4), R() > .5 ? z1 - .6 : z0 + .6]), .4 + R() * .4, ...(noWall ? [0, 'old'] : [])]);
    if (!wc) for (let k = 0; k < 4; k++) { const p = [en.x + (k % 2 ? 1.75 : -1.75), en.z + .2 + (k >> 1) * .8]; if (p[1] < hd && !special && st === 'sl') p[1] = hd + .3 + (k >> 1) * .8; L.all.cyl('brick', p[0], .03, p[1], .2, .14, .32, 9, 0xe0a080); out.shrubs.push([...W(p), .28, .3]); }
    if (R() < .4 && y[2] >= 3 && !noWall) { const P = L.post, z = z0 + 2, a = x0 + 1.4, b = Math.min(x1 - 1.4, a + 6); for (const x of [a, b]) P.cyl('wood', x, 0, z, .05, .05, 2.1, 6); P.beam('wood', [a, 2.05, z], [b, 2.05, z], .04, .04); for (let x = a + .7; x < b - .4; x += .95) { const c = [0xe8e4d8, 0x6f87a6, 0x7d8b5a, 0xc96f5a, 0xd9c47a][(R() * 5) | 0]; for (const s of [1, -1]) P.poly('paint', s > 0 ? [[x - .35, 1.05, z], [x + .35, 1.05, z], [x + .35, 2.02, z], [x - .35, 2.02, z]] : [[x + .35, 1.05, z], [x - .35, 1.05, z], [x - .35, 2.02, z], [x + .35, 2.02, z]], c); } }
    if (!wc) { info.gate = W([gx, z1]); info.gateIn = W([gx, z1 - 1]); info.yard = [x0, x1, z0, z1]; for (const s of [-1, 1]) out.lanterns.push([...swap(W([gx + s * 1.3, z1 + (G ? .45 : .28)]), 1.95), i]); }
  }
  if (special === 'sun') {                                      // 入口石柱牆（中山路側），今日的黑底館名牌掛在 index.js
    info.gate = [63, 401]; const inv = local(-cx * Math.cos(th) + cz * Math.sin(th), -cx * Math.sin(th) - cz * Math.cos(th), -th, 63, 401);
    for (const s of [-1, 1]) { L.all.box('washed', inv[0] + s * 2.4, 0, inv[1], .7, 1.9, .7); L.all.box('concrete', inv[0] + s * 2.4, 1.9, inv[1], .84, .12, .84, 0xffffff, ALL); } L.all.box('washed', inv[0] + 4.6, 0, inv[1], 3.7, 1.25, .35); L.all.box('washed', inv[0] / 2 + .4, .02, 35.5, 3.6, .02, 6, 0xd9cfba, 'Y');
  }
  info.door = W([en.x, en.z]); info.front = [Math.sin(th), Math.cos(th)];
  if (!wc && special !== 'sun') out.lanterns.push([...swap(W([en.x + 1, en.z - .4]), 2.4), i], [...swap(W([en.x - 1, en.z - .4]), 2.4), i]);
  popAll(L);
  for (const [x, z, a, b, r, lay] of col) { const p = W([x, z]); out.colliders.push({ x: p[0], z: p[1], hw: a, hd: b, th: th + r, lay }); }
  return info;
}
const swap = ([x, z], y) => [x, y, z];

/** 遺構公園：結構受損的官舍只留殘牆、門框與地坪，加上夜間光帶。 */
export function buildRuin(B, h, i, out, { skip = [] } = {}) {
  const [, , , cx, cz, hw, hd, th] = h, R = rng(i + 501), w = hw * 2 - 1.4, d = hd * 2 - 1.4;
  B.push(cx, 0, cz, th);
  B.box('washed', 0, 0, 0, w + .3, .22, d + .3); B.poly('concrete', [[-w / 2, .24, d / 2], [w / 2, .24, d / 2], [w / 2, .24, -d / 2], [-w / 2, .24, -d / 2]], 0xd8c9b6);
  for (let a = 0; a < 7; a++) for (let b = 0; b < 5; b++) if ((a + b) % 2) B.poly('paint', [[-w / 2 + .4 + a * .5, .26, .2 + b * .5], [-w / 2 + .9 + a * .5, .26, .2 + b * .5], [-w / 2 + .9 + a * .5, .26, -.3 + b * .5], [-w / 2 + .4 + a * .5, .26, -.3 + b * .5]], [0x9c5140, 0xc9b68b, 0x55716b][(R() * 3) | 0]);
  const wall = (ax, az, bx, bz, hi, gable = 0) => {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / .5)), ry = Math.atan2(-(bz - az), bx - ax); let v = hi * (.5 + R() * .5);
    B.push(ax, .22, az, ry); const open = [1 + ((R() * n * .5) | 0), 3]; let door = R() > .4;
    for (let k = 0; k < n; k++) {
      v = THREE.MathUtils.clamp(v + (R() - .52) * .85, .35, hi); const s = L / n, x = s * (k + .5); if (gable) v = Math.max(.9, Math.round((1.7 + (1 - Math.abs(2 * x / L - 1)) * gable - (R() > .8 ? .5 : 0)) / .24) * .24); const inOpen = !gable && k >= open[0] && k < open[0] + open[1];
      if (inOpen && v > 1.2) { if (!door) B.box('brick', x, 0, 0, s + .01, .85, .24); if (v > 2.3) B.box('brick', x, 2.1, 0, s + .01, v - 2.1, .24, 0xffffff, 'xXzZYy'); }
      else { B.box('brick', x, 0, 0, s + .01, v, .24); if (v > 1.5 && R() > .3) for (const f of [1, -1]) B.box('plaster', x, v * .35, f * .13, s, v * .45, .02, R() > .72 ? 0xd6bd7c : 0xdedaca, f > 0 ? 'Zx X' : 'z'); }
    }
    B.box('led', L / 2, .02, .2, L * .9, .05, .05, 0xbfeeea, 'xXzZY'); B.pop();
    out.colliders.push({ x: cx + Math.cos(th) * (ax + bx) / 2 + Math.sin(th) * (az + bz) / 2, z: cz - Math.sin(th) * (ax + bx) / 2 + Math.cos(th) * (az + bz) / 2, hw: L / 2, hd: .2, th: th + ry });
  };
  const p = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], miss = (R() * 4) | 0;
  for (let k = 0; k < 4; k++) { const hi = 1.6 + R() * 1.9; if (k !== miss && !skip.includes(k)) wall(...p[k], ...p[(k + 1) % 4], hi, k === 1 ? 2.5 : 0); }   // k=1 為階梯狀磚山牆
  wall(0, -d / 2, 0, d * .1, 2.6);
  if (i % 3 === 0 && !skip.length) {                                            // 保留的木屋架骨架
    for (let k = 0; k <= 4; k++) { const x = -w / 2 + w * k / 4; for (const s of [-1, 1]) { B.beam('wood', [x, .2, s * d / 2], [x, 3.2, s * d / 2], .15, .15, TIMBER); B.beam('wood', [x, 3.2, s * d / 2], [x, 5, 0], .13, .16, TIMBER); } B.beam('wood', [x, 3.2, -d / 2], [x, 3.2, d / 2], .14, .2, TIMBER); B.beam('wood', [x, 3.2, 0], [x, 5, 0], .12, .12, TIMBER); }
    for (const [yy, z] of [[5, 0], [4.1, d / 4], [4.1, -d / 4], [3.2, d / 2], [3.2, -d / 2]]) B.beam('wood', [-w / 2 - .4, yy, z], [w / 2 + .4, yy, z], .12, .14, TIMBER);
    B.box('ledPink', 0, 4.92, 0, w, .05, .05, 0xffd0c0, 'xXzZYy');
  }
  if (i % 3 === 1 && !skip.includes(0)) { B.push(w * .28, 0, d / 2 + .15); for (const s of [-1, 1]) { B.box('wood', s * 1.1, .1, 1.3, .13, 2.35, .13, TIMBER); B.beam('wood', [s * 1.1, 2.75, 0], [s * 1.1, 2.4, 1.6], .1, .12, TIMBER); } B.poly('tile', [[-1.5, 2.42, 1.75], [1.5, 2.42, 1.75], [1.5, 2.95, 0], [-1.5, 2.95, 0]]); B.poly('wood', [[1.5, 2.36, 1.75], [-1.5, 2.36, 1.75], [-1.5, 2.89, 0], [1.5, 2.89, 0]], TIMBER); B.box('paint', 1.7, 1.6, .05, .46, .2, .03, 0x1f4f9f, ALL); B.box('paint', 1.7, 1.67, .07, .3, .05, .01, 0xffffff, 'Z'); B.pop(); }   // 小木簷門廊與藍底門牌
  B.pop();
  for (const [x, z, k] of [[-w * .3, 0, 0], [w * .3, d * .1, i % 2], [0, d / 2, 0], [0, -d / 2, 1]]) { const q = local(cx, cz, th, x, z); out.glow.push([q[0], .7, q[1], k]); }
  for (let k = 0; k < 6; k++) { const a = R() * 6.28; out.shrubs.push([cx + Math.cos(a) * hw * 1.05, cz + Math.sin(a) * hd * 1.2, .35 + R() * .5, 0, 'now']); }
}
