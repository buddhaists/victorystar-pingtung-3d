import * as THREE from 'three';
import { rng } from './builder.js';

const DARK = 0x9a9a9a, INK = 0x4a3324, TIMBER = 0x7a5638;
const Q = [[0, 0], [1, 0], [1, 1], [0, 1]];

/** 鬼瓦：脊端的收頭瓦，兼具防雨與避邪意義。 */
export function onigawara(B, x, y, z, ry, s = 1) {
  B.push(x, y, z, ry);
  B.box('tile', 0, 0, .08 * s, .62 * s, .46 * s, .16 * s, DARK, 'xXzZYy');
  B.box('tile', 0, .44 * s, .08 * s, .36 * s, .24 * s, .14 * s, DARK, 'xXzZYy');
  for (const k of [-1, 1]) { B.push(k * .3 * s, .3 * s, .08 * s, 0, 0, -k * .5); B.box('tile', 0, 0, 0, .13 * s, .36 * s, .13 * s, DARK, 'xXzZYy'); B.pop(); B.ball('tile', k * .3 * s, .06 * s, .14 * s, .12 * s, DARK, 1, 7); }
  B.ball('tile', 0, .28 * s, .17 * s, .14 * s, 0xb8b8b8, 1, 8);
  B.pop();
}
function ridge(B, a, b, w = .34, h = .4) {
  B.beam('tile', [a[0], a[1] + h / 2, a[2]], [b[0], b[1] + h / 2, b[2]], w, h, DARK);
  B.beam('tile', [a[0], a[1] + h + .05, a[2]], [b[0], b[1] + h + .05, b[2]], w * .55, .12, 0xb0b0b0);
}
/** 切妻式（兩坡）屋頂，正脊沿 x。中心在原點、w×d 為牆體尺寸、y 為簷桁高度。 */
export function gableRoof(B, w, d, y, rise, over = .75, { walls = true, louver = true, oni = 1, tint = 0xffffff } = {}) {
  const sl = rise / (d / 2), H = d / 2 + over, ye = y - sl * over, yr = y + rise, X = w / 2 + over * .75, t = .14;
  B.poly('tile', [[-X, ye, H], [X, ye, H], [X, yr, 0], [-X, yr, 0]], tint);
  B.poly('tile', [[X, ye, -H], [-X, ye, -H], [-X, yr, 0], [X, yr, 0]], tint);
  B.poly('wood', [[X, ye - t, H], [-X, ye - t, H], [-X, yr - t, 0], [X, yr - t, 0]], TIMBER);
  B.poly('wood', [[-X, ye - t, -H], [X, ye - t, -H], [X, yr - t, 0], [-X, yr - t, 0]], TIMBER);
  for (const s of [1, -1]) {
    B.beam('tile', [-X, ye - .05, s * H], [X, ye - .05, s * H], .1, .16, 0x808080);
    for (const e of [1, -1]) { B.beam('wood', [e * X, ye - .1, s * H], [e * X, yr - .1, 0], .08, .28, INK); B.beam('tile', [e * (X - .12), ye + .06, s * H], [e * (X - .12), yr + .06, 0], .22, .12, DARK); }
    for (let x = -X + .4; x < X; x += .9) B.beam('wood', [x, ye - .16, s * (H - .04)], [x, ye - .16 + sl * over, s * (H - over)], .07, .09, INK);
  }
  if (walls) for (const e of [1, -1]) {
    const x = e * w / 2; B.poly('plaster', e > 0 ? [[x, y, d / 2], [x, y, -d / 2], [x, yr - .1, 0]] : [[x, y, -d / 2], [x, y, d / 2], [x, yr - .1, 0]], 0xf4efe2);
    if (louver && rise > 1) { const g = Math.min(.8, rise * .4), yy = y + rise * .22; B.push(x + e * .05, 0, 0, e * Math.PI / 2); B.poly('louver', [[-g, yy, 0], [g, yy, 0], [g, yy + g, 0], [-g, yy + g, 0]], 0xffffff, Q); B.box('wood', 0, yy + g, .1, g * 2.4, .07, .3, INK, 'xXzZYy'); B.box('wood', 0, yy - .08, .05, g * 2.2, .08, .16, INK); B.pop(); }
  }
  ridge(B, [-X, yr - .05, 0], [X, yr - .05, 0]);
  if (oni) for (const e of [1, -1]) onigawara(B, e * X, yr - .12, 0, e * Math.PI / 2, oni);
}
/** 寄棟式（四坡）屋頂。 */
export function hipRoof(B, w, d, y, rise, over = .75, { oni = 1, tint = 0xffffff } = {}) {
  const sl = rise / (d / 2), H = d / 2 + over, W = w / 2 + over, ye = y - sl * over, yr = y + rise, r = Math.max(.5, w / 2 - d / 2), t = .14;
  B.poly('tile', [[-W, ye, H], [W, ye, H], [r, yr, 0], [-r, yr, 0]], tint);
  B.poly('tile', [[W, ye, -H], [-W, ye, -H], [-r, yr, 0], [r, yr, 0]], tint);
  B.poly('tile', [[W, ye, H], [W, ye, -H], [r, yr, 0]], tint);
  B.poly('tile', [[-W, ye, -H], [-W, ye, H], [-r, yr, 0]], tint);
  B.poly('wood', [[-W, ye - t, -H], [W, ye - t, -H], [W, ye - t, H], [-W, ye - t, H]], TIMBER);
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
export function shelter(B, x, z, ry = 0) {                      // 庭院防空洞
  B.push(x, 0, z, ry);
  const R = 1.35, L = 3.4, n = 10;
  for (let i = 0; i < n; i++) {
    const a = Math.PI * i / n, b = Math.PI * (i + 1) / n, p = (t, r, z) => [Math.cos(t) * r, Math.sin(t) * r * .95, z];
    B.poly('concrete', [p(a, R, L / 2), p(a, R, -L / 2), p(b, R, -L / 2), p(b, R, L / 2)], 0xd6d2c6);
    for (const s of [1, -1]) B.poly(s > 0 ? 'concrete' : 'concrete', s > 0 ? [p(a, .82, L / 2), p(a, R, L / 2), p(b, R, L / 2), p(b, .82, L / 2)] : [p(b, .0, -L / 2), p(b, R, -L / 2), p(a, R, -L / 2)], 0xc4c0b2);
    B.poly('dark', [p(b, .82, L / 2 - .5), p(a, .82, L / 2 - .5), [0, 0, L / 2 - .5]].reverse());
    B.poly('dark', [p(b, .82, L / 2), p(b, .82, L / 2 - .5), p(a, .82, L / 2 - .5), p(a, .82, L / 2)]);
  }
  B.ball('grass', 0, .82, -.2, 1.35, 0xc8d49a, .5, 12); B.cyl('metal', .5, 1.2, -.9, .07, .07, .7, 8, 0x7b7b74);
  B.pop();
}
export function fireTank(B, x, z) {                             // 消防槽
  B.push(x, 0, z);
  B.box('concrete', -.9, 0, 0, .16, .85, 1.3); B.box('concrete', .9, 0, 0, .16, .85, 1.3); B.box('concrete', 0, 0, .6, 1.7, .85, .16); B.box('concrete', 0, 0, -.6, 1.7, .85, .16);
  B.poly('water', [[-.85, .7, .55], [.85, .7, .55], [.85, .7, -.55], [-.85, .7, -.55]]);
  B.cyl('metal', .55, .85, -.62, .035, .035, .4, 6, 0x777777); B.box('metal', .55, 1.2, -.48, .05, .05, .3, 0x777777, 'xXzZYy');
  B.cyl('paint', -1.25, 0, .3, .2, .15, .34, 10, 0xb03a2a); B.pop();
}
function yardWall(L, x0, x1, z0, z1, gx, style, col) {
  const h = 1.45, seg = (ax, az, bx, bz) => {
    const len = Math.hypot(bx - ax, bz - az); if (len < .3) return; const B = L.all, ry = Math.atan2(-(bz - az), bx - ax);
    B.push((ax + bx) / 2, 0, (az + bz) / 2, ry);
    if (style === 1) B.box('brick', 0, 0, 0, len, h, .22, 0xffffff, 'xXzZ'); else { B.box('washed', 0, 0, 0, len, .5, .26, 0xffffff, 'xXzZY'); B.box(style ? 'washed' : 'plaster', 0, .5, 0, len, h - .5, .2, style ? 0xe6e2d6 : 0xf1ead8, 'xXzZ'); }
    if (style === 0) { B.poly('tile', [[-len / 2, h - .02, .26], [len / 2, h - .02, .26], [len / 2, h + .16, 0], [-len / 2, h + .16, 0]]); B.poly('tile', [[len / 2, h - .02, -.26], [-len / 2, h - .02, -.26], [-len / 2, h + .16, 0], [len / 2, h + .16, 0]]); }
    else B.box('concrete', 0, h, 0, len + .04, .1, .34, 0xe9e5da, 'xXzZYy');
    for (let x = -len / 2 + 3; x < len / 2 - 1; x += 3.2) B.box(style === 1 ? 'brick' : 'washed', x, 0, 0, .34, h + .02, .34);
    B.pop(); col.push([(ax + bx) / 2, (az + bz) / 2, len / 2, .2, ry]);
  };
  seg(x0, z0, x1, z0); seg(x0, z0, x0, z1); seg(x1, z0, x1, z1); seg(x0, z1, gx - 1.5, z1); seg(gx + 1.5, z1, x1, z1);
}
/** 眷村紅門：洗石子門柱、紅漆木門與門牌；日治時期為素木門。 */
export function gate(L, x, z) {
  for (const B of Object.values(L)) B.push(x, 0, z);
  for (const s of [-1, 1]) { L.all.box('washed', s * 1.3, 0, 0, .42, 2.15, .42); L.all.box('concrete', s * 1.3, 2.15, 0, .56, .12, .56, 0xffffff, 'xXzZYy'); L.all.push(s * 1.3, 2.27, 0); L.all.geo('concrete', new THREE.ConeGeometry(.36, .22, 4, 1).rotateY(Math.PI / 4), 0xe9e5da); L.all.pop(); }
  const leaf = (B, m) => { for (const s of [-1, 1]) { B.push(s * 1.08, .08, 0, s * .95); B.poly(m, [[Math.min(0, -s * 1.02), 0, .04], [Math.max(0, -s * 1.02), 0, .04], [Math.max(0, -s * 1.02), 1.95, .04], [Math.min(0, -s * 1.02), 1.95, .04]], 0xffffff, Q); B.poly(m, [[Math.max(0, -s * 1.02), 0, -.04], [Math.min(0, -s * 1.02), 0, -.04], [Math.min(0, -s * 1.02), 1.95, -.04], [Math.max(0, -s * 1.02), 1.95, -.04]], 0xffffff, Q); B.pop(); } };
  leaf(L.jp, 'woodgate'); leaf(L.post, 'redgate'); leaf(L.now, 'redgate');
  for (const B of [L.post, L.now]) { B.box('paint', 1.3, 1.55, .23, .3, .16, .02, 0x1f4f8f, 'Z'); B.box('paint', -1.3, 1.1, .25, .24, .32, .08, 0xb3392b); }
  L.all.box('washed', 0, 0, .1, 2.2, .06, .9);
  for (const B of Object.values(L)) B.pop();
}
const pushAll = (L, ...a) => { for (const B of Object.values(L)) B.push(...a); };
const popAll = L => { for (const B of Object.values(L)) B.pop(); };
const local = (cx, cz, th, x, z) => [cx + Math.cos(th) * x + Math.sin(th) * z, cz - Math.sin(th) * x + Math.cos(th) * z];

/**
 * 一戶官舍。L = {all, jp, post, now} 四個年代圖層；out 收集燈籠、樹木、碰撞體等掛載點。
 * 回傳玄關與大門的世界座標。
 */
export function buildHouse(L, h, i, out, { houseB = L.all } = {}) {
  let [zone, special, , cx, cz, hw, hd, th, y] = h; const R = rng(i + 101);
  if (special === 'sun') { th += Math.PI / 2;[hw, hd] = [hd, hw]; y = [y[3], y[2], y[0], y[1]]; }
  const W = p => local(cx, cz, th, p[0], p[1]), info = { zone, special, cx, cz, hw, hd, th, i };
  const col = [], ov = .75, w = hw * 2 - ov * 2, d = hd * 2 - ov * 2, B = houseB;
  pushAll(L, cx, 0, cz, th); if (!Object.values(L).includes(B)) B.push(cx, 0, cz, th);
  let gx = (R() > .5 ? 1 : -1) * w * .22, front = hd;
  if (special === 'general') {                                  // 將軍之屋：一樓半、白牆黑瓦
    gx = 0; const db = d * .82, zb = -d * .09; B.push(0, 0, zb);
    body(B, w, db, { h: 3.3, skirt: .75, skip: [['Z', 0, 1.6]] }); hipRoof(B, w, db, 3.85, 1.9, ov, { oni: 1.15 });
    B.push(0, 4.75, 0); body(B, w * .5, db * .42, { floor: .1, h: 1.55, skirt: 0, hood: false }); gableRoof(B, w * .5, db * .42, 1.65, 1.25, .6, { oni: 1 }); B.pop(); B.pop();
    porch(B, 0, zb + db / 2, 4.2, 3, 3.5);
    const wz = zb + db / 2; for (const s of [-1, 1]) { B.push(s * w * .36, 0, wz); B.box('washed', 0, 0, .5, w * .24, .5, 1); B.poly('window', [[-w * .11, .6, .98], [w * .11, .6, .98], [w * .11, 2.7, .98], [-w * .11, 2.7, .98]], 0xffffff, [[0, 0], [2, 0], [2, 1], [0, 1]]); B.poly('tile', [[-w * .14, 2.75, 1.35], [w * .14, 2.75, 1.35], [w * .14, 3.3, 0], [-w * .14, 3.3, 0]]); B.pop(); }
  } else if (special === 'sun') {                               // 孫立人行館：前棟兩層洋式、後棟日式平房
    gx = 0; const df = d * .42, db = d * .5, zf = d / 2 - df / 2, zr = -d / 2 + db / 2;
    B.push(0, 0, zf); body(B, w, df, { h: 6.6, skirt: 0, windows: 'xX', posts: false, wallMat: 'plaster', wallCol: 0xf3e3c4, hood: false });
    for (const yy of [.55, 3.75, 6.85]) B.box('brick', 0, yy, 0, w + .14, .3, df + .14, 0xffffff, 'xXzZYy');
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) B.box('brick', sx * w / 2, .55, sz * df / 2, .5, 6.6, .5);
    for (const yy of [.95, 4.25]) for (let k = -2; k <= 2; k++) { if (!k && yy < 1) continue; B.push(k * w / 5.2, 0, df / 2 + .02); windowUnit(B, 0, yy + .2, 1.35, 2, false); B.box('brick', 0, yy + 2.3, .1, 1.7, .22, .2); B.pop(); }
    hipRoof(B, w, df, 7.15, 1.7, .8, { oni: 1 });
    B.push(0, 0, df / 2); B.box('washed', 0, 0, 1.6, 4.4, .4, 3.2); for (const s of [-1, 1]) { B.cyl('washed', s * 1.85, .4, 2.85, .2, .24, 3, 14, 0xf4ead6); B.box('brick', s * 1.85, .4, 2.85, .62, .55, .62); }
    B.box('washed', 0, 3.4, 1.6, 4.7, .36, 3.4, 0xf4ead6, 'xXzZYy'); for (const s of [-1, 1]) B.box('washed', s * 2.25, 3.76, 1.6, .12, .8, 3.3, 0xf4ead6); B.box('washed', 0, 3.76, 3.2, 4.6, .8, .12, 0xf4ead6);
    B.poly('window', [[-1.1, .45, .1], [1.1, .45, .1], [1.1, 3, .1], [-1.1, 3, .1]], 0xffffff, [[0, 0], [1.5, 0], [1.5, 1], [0, 1]]); B.pop(); B.pop();
    B.push(0, 0, (zf - df / 2 + zr + db / 2) / 2); body(B, 3.2, d * .12, { h: 2.7, windows: 'xX' }); B.pop();
    B.push(0, 0, zr); body(B, w, db, {}); hipRoof(B, w, db, 3.55, db * .3, ov); B.pop(); front = hd;
  } else {
    const hip = R() < .45, db = d * .8, zb = -d * .1; B.push(0, 0, zb);
    const er = -Math.sign(gx) * w * .2, ew = w * .46;
    body(B, w, db, { skip: [['Z', gx, 1.3], ['Z', er, ew / 2 - .6]] });
    hip ? hipRoof(B, w, db, 3.55, db * .3, ov) : gableRoof(B, w, db, 3.55, db * .29, ov);
    // 緣側：面庭院的玻璃廊，上覆下屋披簷
    B.push(er, 0, db / 2); B.box('washed', 0, 0, .55, ew, .45, 1.1); B.box('wood', 0, .45, .55, ew, .1, 1.1, TIMBER, 'xXZY');
    B.poly('window', [[-ew / 2, .6, 1.02], [ew / 2, .6, 1.02], [ew / 2, 2.55, 1.02], [-ew / 2, 2.55, 1.02]], 0xffffff, [[0, 0], [ew / 2.2, 0], [ew / 2.2, 1], [0, 1]]);
    for (const s of [-1, 1]) B.box('boards', s * ew / 2, .55, .52, .08, 2, 1, 0xffffff, 'xX');
    B.box('wood', 0, 2.55, 1.02, ew + .1, .14, .12, INK, 'xXZYy'); B.poly('tile', [[-ew / 2 - .3, 2.62, 1.6], [ew / 2 + .3, 2.62, 1.6], [ew / 2 + .3, 3.25, 0], [-ew / 2 - .3, 3.25, 0]], 0xf0f0f0); B.poly('wood', [[ew / 2 + .3, 2.54, 1.6], [-ew / 2 - .3, 2.54, 1.6], [-ew / 2 - .3, 3.17, 0], [ew / 2 + .3, 3.17, 0]], TIMBER); B.pop(); B.pop();
    porch(B, gx, zb + db / 2);
    if (R() > .6) { L.post.push(w / 2 + .1, 0, zb - db * .2); L.post.box('metal', .7, 0, 0, 1.4, 2.2, 2.6, 0x8b9490); L.post.box('metal', .75, 2.2, 0, 1.8, .08, 3, 0x9aa39c, 'xXzZYy'); L.post.pop(); } // 眷村增建的鐵皮灶間
  }
  col.push([0, special ? 0 : -.3, hw - .7, hd - .75, 0]);
  // 庭院
  if (Math.max(...y) >= 1.5) {
    const x0 = -hw - y[0], x1 = hw + y[1], z0 = -hd - y[2], z1 = hd + y[3], style = special === 'sun' ? 1 : special ? 0 : [0, 1, 2, 0, 1][(R() * 5) | 0];
    gx = THREE.MathUtils.clamp(gx, x0 + 2.2, x1 - 2.2); yardWall(L, x0, x1, z0, z1, gx, style, col); gate(L, gx, z1);
    L.all.poly('grass', [[x0, .035, z1], [x1, .035, z1], [x1, .035, z0], [x0, .035, z0]], 0xe6e8cf);
    for (let z = hd - .2, k = 0; z < z1 - .3; z += .72, k++) L.all.box('washed', gx + (k % 2 ? .12 : -.1), .03, z, .74, .06, .52, 0xe4e0d2);
    const fz = (hd + z1) / 2, side = gx > (x0 + x1) / 2 ? -1 : 1;
    if (y[3] >= 4 && (special === 'general' || R() < .42)) { shelter(L.all, side > 0 ? x1 - 2.1 : x0 + 2.1, fz + .4, 0); info.shelter = W([side > 0 ? x1 - 2.1 : x0 + 2.1, fz + .4]); }
    if (special === 'general' || R() < .42) { const p = [side > 0 ? x0 + 1.9 : x1 - 1.9, z1 - 1.4]; if (Math.abs(p[0] - gx) > 2.8) { fireTank(L.all, ...p); info.tank = W(p); } }
    if (y[2] >= 3) out.trees.push([...W([x0 + 1.8 + R() * (x1 - x0 - 4), z0 + 1.5]), ['mango', 'magnolia', 'banyan', 'mango', 'palm'][(R() * 5) | 0], .72 + R() * .34]);
    if (y[side > 0 ? 1 : 0] >= 3) out.trees.push([...W([side > 0 ? x1 - 1.5 : x0 + 1.5, -hd * .4 + R() * 3]), R() > .4 ? 'magnolia' : 'mango', .6 + R() * .3]);
    for (let k = 0; k < 9; k++) out.shrubs.push([...W([x0 + .7 + R() * (x1 - x0 - 1.4), R() > .5 ? z1 - .6 : z0 + .6]), .4 + R() * .4]);
    for (let k = 0; k < 4; k++) { const p = [gx + (k % 2 ? 1.75 : -1.75), hd + .2 + (k >> 1) * .8]; L.all.cyl('brick', p[0], .03, p[1], .2, .14, .32, 9, 0xe0a080); out.shrubs.push([...W(p), .28, .3]); }
    if (R() < .4 && y[2] >= 3) { const P = L.post, z = z0 + 2, a = x0 + 1.4, b = Math.min(x1 - 1.4, a + 6); for (const x of [a, b]) P.cyl('wood', x, 0, z, .05, .05, 2.1, 6); P.beam('wood', [a, 2.05, z], [b, 2.05, z], .04, .04); for (let x = a + .7; x < b - .4; x += .95) { const c = [0xe8e4d8, 0x6f87a6, 0x7d8b5a, 0xc96f5a, 0xd9c47a][(R() * 5) | 0]; for (const s of [1, -1]) P.poly('paint', s > 0 ? [[x - .35, 1.05, z], [x + .35, 1.05, z], [x + .35, 2.02, z], [x - .35, 2.02, z]] : [[x + .35, 1.05, z], [x - .35, 1.05, z], [x - .35, 2.02, z], [x + .35, 2.02, z]], c); } }
    info.gate = W([gx, z1]); info.gateIn = W([gx, z1 - 1]); info.yard = [x0, x1, z0, z1];
    for (const s of [-1, 1]) out.lanterns.push([...swap(W([gx + s * 1.3, z1 + .28]), 1.95), i]);
  }
  info.door = W([gx, front]); info.front = [Math.sin(th), Math.cos(th)];
  out.lanterns.push([...swap(W([gx + 1.1, front - .15]), 2.55), i], [...swap(W([gx - 1.1, front - .15]), 2.55), i]);
  popAll(L); if (!Object.values(L).includes(B)) B.pop();
  for (const [x, z, a, b, r] of col) { const p = W([x, z]); out.colliders.push({ x: p[0], z: p[1], hw: a, hd: b, th: th + r }); }
  return info;
}
const swap = ([x, z], y) => [x, y, z];

/** 遺構公園：結構受損的官舍只留殘牆、門框與地坪，加上夜間光帶。 */
export function buildRuin(B, h, i, out) {
  const [, , , cx, cz, hw, hd, th] = h, R = rng(i + 501), w = hw * 2 - 1.4, d = hd * 2 - 1.4;
  B.push(cx, 0, cz, th);
  B.box('washed', 0, 0, 0, w + .3, .22, d + .3); B.poly('concrete', [[-w / 2, .24, d / 2], [w / 2, .24, d / 2], [w / 2, .24, -d / 2], [-w / 2, .24, -d / 2]], 0xd8c9b6);
  for (let a = 0; a < 7; a++) for (let b = 0; b < 5; b++) if ((a + b) % 2) B.poly('paint', [[-w / 2 + .4 + a * .5, .26, .2 + b * .5], [-w / 2 + .9 + a * .5, .26, .2 + b * .5], [-w / 2 + .9 + a * .5, .26, -.3 + b * .5], [-w / 2 + .4 + a * .5, .26, -.3 + b * .5]], [0x9c5140, 0xc9b68b, 0x55716b][(R() * 3) | 0]);
  const wall = (ax, az, bx, bz, hi) => {
    const L = Math.hypot(bx - ax, bz - az), n = Math.max(2, Math.round(L / .5)), ry = Math.atan2(-(bz - az), bx - ax); let v = hi * (.5 + R() * .5);
    B.push(ax, .22, az, ry); const open = [1 + ((R() * n * .5) | 0), 3]; let door = R() > .4;
    for (let k = 0; k < n; k++) {
      v = THREE.MathUtils.clamp(v + (R() - .52) * .85, .35, hi); const s = L / n, x = s * (k + .5), inOpen = k >= open[0] && k < open[0] + open[1];
      if (inOpen && v > 1.2) { if (!door) B.box('brick', x, 0, 0, s + .01, .85, .24); if (v > 2.3) B.box('brick', x, 2.1, 0, s + .01, v - 2.1, .24, 0xffffff, 'xXzZYy'); }
      else { B.box('brick', x, 0, 0, s + .01, v, .24); if (v > 1.5 && R() > .3) for (const f of [1, -1]) B.box('plaster', x, v * .35, f * .13, s, v * .45, .02, 0xe5dcc6, f > 0 ? 'Zx X' : 'z'); }
    }
    B.box('led', L / 2, .02, .2, L * .9, .05, .05, 0xbfeeea, 'xXzZY'); B.pop();
    out.colliders.push({ x: cx + Math.cos(th) * (ax + bx) / 2 + Math.sin(th) * (az + bz) / 2, z: cz - Math.sin(th) * (ax + bx) / 2 + Math.cos(th) * (az + bz) / 2, hw: L / 2, hd: .2, th: th + ry });
  };
  const p = [[-w / 2, d / 2], [w / 2, d / 2], [w / 2, -d / 2], [-w / 2, -d / 2]], miss = (R() * 4) | 0;
  for (let k = 0; k < 4; k++) if (k !== miss) wall(...p[k], ...p[(k + 1) % 4], 1.6 + R() * 1.9);
  wall(0, -d / 2, 0, d * .1, 2.6);
  if (i % 3 === 0) {                                            // 保留的木屋架骨架
    for (let k = 0; k <= 4; k++) { const x = -w / 2 + w * k / 4; for (const s of [-1, 1]) { B.beam('wood', [x, .2, s * d / 2], [x, 3.2, s * d / 2], .15, .15, TIMBER); B.beam('wood', [x, 3.2, s * d / 2], [x, 5, 0], .13, .16, TIMBER); } B.beam('wood', [x, 3.2, -d / 2], [x, 3.2, d / 2], .14, .2, TIMBER); B.beam('wood', [x, 3.2, 0], [x, 5, 0], .12, .12, TIMBER); }
    for (const [yy, z] of [[5, 0], [4.1, d / 4], [4.1, -d / 4], [3.2, d / 2], [3.2, -d / 2]]) B.beam('wood', [-w / 2 - .4, yy, z], [w / 2 + .4, yy, z], .12, .14, TIMBER);
    B.box('ledPink', 0, 4.92, 0, w, .05, .05, 0xffd0c0, 'xXzZYy');
  }
  B.pop();
  for (const [x, z, k] of [[-w * .3, 0, 0], [w * .3, d * .1, i % 2], [0, d / 2, 0], [0, -d / 2, 1]]) { const q = local(cx, cz, th, x, z); out.glow.push([q[0], .7, q[1], k]); }
  for (let k = 0; k < 6; k++) { const a = R() * 6.28; out.shrubs.push([cx + Math.cos(a) * hw * 1.05, cz + Math.sin(a) * hd * 1.2, .35 + R() * .5, 0, 'now']); }
}
