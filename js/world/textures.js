/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import { rng } from './builder.js';

export const SERIF = '"Noto Serif TC","Songti TC","PMingLiU","Noto Serif CJK TC",serif';
export const SANS = '"Noto Sans TC","PingFang TC","Microsoft JhengHei","Noto Sans CJK TC",sans-serif';

function canvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); return c;
}
let ANISO = 4;
function tex(c, metresX, metresY, srgb = true) {
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = ANISO;
  if (metresX) t.repeat.set(1 / metresX, 1 / metresY);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t;
}
function speckle(g, w, h, n, colors, r0 = .5, r1 = 1.6, seed = 7) {
  const R = rng(seed);
  for (let i = 0; i < n; i++) { g.fillStyle = colors[(R() * colors.length) | 0]; const r = r0 + R() * (r1 - r0); g.fillRect(R() * w, R() * h, r, r); }
}
const grey = v => `rgb(${v | 0},${v | 0},${v | 0})`;

/** 日式黑瓦（棧瓦）：一格約 0.28m，含高度圖。 */
function roofTile() {
  const N = 8, S = 512, k = S / N, R = rng(3), shade = Array.from({ length: N * N }, () => R());
  const col = canvas(S, S, g => {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const v = 74 + shade[r * N + c] * 30, x = c * k, y = r * k;
      const lg = g.createLinearGradient(x, 0, x + k, 0);
      lg.addColorStop(0, grey(v * .55)); lg.addColorStop(.25, grey(v * 1.12)); lg.addColorStop(.6, grey(v)); lg.addColorStop(1, grey(v * .6));
      g.fillStyle = lg; g.fillRect(x, y, k, k);
      const sh = g.createLinearGradient(0, y, 0, y + k); sh.addColorStop(0, 'rgba(0,0,0,.5)'); sh.addColorStop(.18, 'rgba(0,0,0,0)'); sh.addColorStop(.88, 'rgba(255,255,255,.05)'); sh.addColorStop(1, 'rgba(0,0,0,.5)');
      g.fillStyle = sh; g.fillRect(x, y, k, k);
    }
    speckle(g, S, S, 900, ['rgba(120,130,100,.18)', 'rgba(20,20,20,.25)', 'rgba(190,190,180,.12)'], 1, 4);
  });
  const bump = canvas(S, S, g => {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const x = c * k, y = r * k, lg = g.createLinearGradient(x, 0, x + k, 0);
      lg.addColorStop(0, '#111'); lg.addColorStop(.3, '#fff'); lg.addColorStop(.75, '#777'); lg.addColorStop(1, '#222');
      g.fillStyle = lg; g.fillRect(x, y, k, k);
      const sh = g.createLinearGradient(0, y, 0, y + k); sh.addColorStop(0, 'rgba(0,0,0,.75)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = sh; g.fillRect(x, y, k, k);
    }
  });
  return { map: tex(col, 2.24, 2.24), bumpMap: tex(bump, 2.24, 2.24, false) };
}
/** 雨淋板：水平搭接木板，每片約 0.2m。base／vary 控制漆色：素木、成功區深炭色等。 */
function boards(base = [122, 88, 60], vary = 24, grain = ['40,24,12', '200,160,120']) {
  const S = 512, N = 8, k = S / N, R = rng(11);
  const col = canvas(S, S, g => {
    for (let i = 0; i < N; i++) {
      const b = R() * vary; g.fillStyle = `rgb(${base[0] + b},${base[1] + b * .8},${base[2] + b * .6})`; g.fillRect(0, i * k, S, k);
      for (let j = 0; j < 46; j++) { g.fillStyle = `rgba(${R() > .5 ? grain[0] : grain[1]},${.05 + R() * .12})`; g.fillRect(R() * S, i * k + R() * k, 60 + R() * 260, 1); }
      g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, i * k + k - 5, S, 5); g.fillStyle = 'rgba(255,225,190,.14)'; g.fillRect(0, i * k, S, 3);
      g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect((R() * S) | 0, i * k, 2, k);
    }
  });
  const bump = canvas(S, S, g => { for (let i = 0; i < N; i++) { const l = g.createLinearGradient(0, i * k, 0, i * k + k); l.addColorStop(0, '#333'); l.addColorStop(.88, '#fff'); l.addColorStop(.93, '#000'); g.fillStyle = l; g.fillRect(0, i * k, S, k); } });
  return { map: tex(col, 1.7, 1.7), bumpMap: tex(bump, 1.7, 1.7, false) };
}
/** 聯隊長官舍：白色雨淋板，板縫漆藍色橫條。 */
function boardsBlue() {
  return tex(canvas(256, 256, (g, w, h) => { g.fillStyle = '#f1f2ee'; g.fillRect(0, 0, w, h); for (let i = 0; i < 4; i++) { const y = i * h / 4; g.fillStyle = '#27479a'; g.fillRect(0, y, w, 13); g.fillStyle = 'rgba(20,30,60,.28)'; g.fillRect(0, y + 13, w, 5); g.fillStyle = 'rgba(120,130,140,.18)'; g.fillRect(0, y + 38, w, 2); } }), 1.32, 1.32);
}
function brick() {
  const W = 512, H = 512, rows = 16, h = H / rows, cols = 8, w = W / cols, R = rng(5);
  const draw = bump => (g) => {
    g.fillStyle = bump ? '#000' : '#a59b8c'; g.fillRect(0, 0, W, H);
    for (let r = 0; r < rows; r++) for (let c = -1; c < cols; c++) {
      const v = R(), x = c * w + (r % 2 ? w / 2 : 0);
      g.fillStyle = bump ? '#fff' : `rgb(${142 + v * 46},${66 + v * 30},${48 + v * 22})`;
      g.fillRect(x + 2, r * h + 2, w - 4, h - 4);
      if (c === cols - 1 && r % 2) { g.fillRect(x + 2 - W, r * h + 2, w - 4, h - 4); }
    }
    if (!bump) speckle(g, W, H, 2500, ['rgba(40,20,10,.25)', 'rgba(230,200,170,.16)', 'rgba(70,80,50,.16)'], 1, 4, 9);
  };
  return { map: tex(canvas(W, H, draw(false)), 1.8, 1.2), bumpMap: tex(canvas(W, H, draw(true)), 1.8, 1.2, false) };
}
function plaster() {
  return tex(canvas(512, 512, (g, w, h) => {
    g.fillStyle = '#f3efe4'; g.fillRect(0, 0, w, h); const R = rng(21);
    for (let i = 0; i < 60; i++) { const x = R() * w, y = R() * h, r = 20 + R() * 90, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, `rgba(${R() > .5 ? '205,192,165' : '255,255,255'},.22)`); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
    speckle(g, w, h, 1400, ['rgba(120,110,90,.12)', 'rgba(255,255,255,.3)'], 1, 2);
  }), 3, 3);
}
function washed() {
  return tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#a7a296'; g.fillRect(0, 0, w, h); speckle(g, w, h, 26000, ['#d9d4c6', '#77736a', '#5a5751', '#c2b69c', '#8d8f8c', '#efece2'], 1.5, 4.5, 17); }), 1.4, 1.4);
}
function concrete() {
  return tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#b4b0a6'; g.fillRect(0, 0, w, h); const R = rng(31); for (let i = 0; i < 50; i++) { const x = R() * w; g.fillStyle = `rgba(60,58,48,${R() * .08})`; g.fillRect(x, 0, 4 + R() * 24, h * R()); } speckle(g, w, h, 7000, ['rgba(80,78,70,.25)', 'rgba(235,232,222,.3)'], 1, 2.5, 8); }), 3, 3);
}
function wood() {
  return tex(canvas(256, 256, (g, w, h) => { g.fillStyle = '#8f6844'; g.fillRect(0, 0, w, h); const R = rng(2); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(${R() > .5 ? '50,28,12' : '215,170,120'},${R() * .16})`; g.fillRect(0, R() * h, w, 1 + R() * 2); } }), .8, .8);
}
function asphalt() {
  return tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#8f8f8d'; g.fillRect(0, 0, w, h); speckle(g, w, h, 16000, ['rgba(30,30,32,.35)', 'rgba(220,220,215,.22)'], 1, 2.6, 12); const R = rng(4); g.strokeStyle = 'rgba(30,30,30,.28)'; for (let i = 0; i < 7; i++) { g.beginPath(); let x = R() * w, y = R() * h; g.moveTo(x, y); for (let j = 0; j < 9; j++) g.lineTo(x += (R() - .5) * 90, y += (R() - .5) * 90); g.stroke(); } }), 7, 7);
}
function grass() {
  return tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#7d8c4e'; g.fillRect(0, 0, w, h); speckle(g, w, h, 24000, ['rgba(70,90,38,.4)', 'rgba(170,180,100,.32)', 'rgba(130,112,70,.3)', 'rgba(50,72,30,.35)'], 1, 4, 14); }), 5, 5);
}
function soil() {
  return tex(canvas(512, 512, (g, w, h) => { g.fillStyle = '#d3c5a8'; g.fillRect(0, 0, w, h); speckle(g, w, h, 15000, ['rgba(120,100,70,.24)', 'rgba(255,245,220,.25)', 'rgba(95,105,60,.16)'], 1, 5, 15); }), 8, 8);
}
/** 屏東平原的田塊，供遠景地面使用。 */
function fields() {
  return tex(canvas(1024, 1024, (g, S) => {
    const R = rng(77), pal = ['#7f9850', '#93a75c', '#6d8a48', '#a8a866', '#b9a46f', '#5e7c45', '#8c9f55', '#9aa86a'];
    g.fillStyle = '#7e8a52'; g.fillRect(0, 0, S, S);
    for (let y = 0; y < S; y += 64) { let x = 0; while (x < S) { const w = Math.min(S - x, 64 + ((R() * 4) | 0) * 32); g.fillStyle = pal[(R() * pal.length) | 0]; g.fillRect(x + 1.5, y + 1.5, w - 3, 61); g.fillStyle = 'rgba(40,60,20,.10)'; if (R() > .4) for (let i = 4; i < w; i += 6) g.fillRect(x + i, y + 2, 2, 60); x += w; } }
    speckle(g, S, S, 5000, ['rgba(40,60,25,.3)', 'rgba(220,215,150,.2)'], 1, 4, 5);
  }), 900, 900);
}
/** 木格玻璃窗與其夜間發光圖。 */
function windowTex(frame = '#4c3422', curtain = null) {
  const draw = e => (g, w, h) => {
    const l = g.createLinearGradient(0, 0, w, h);
    if (e) { l.addColorStop(0, '#ffc777'); l.addColorStop(1, '#ff9d47'); } else { l.addColorStop(0, '#6d7f83'); l.addColorStop(.5, '#a9b8b4'); l.addColorStop(1, '#54666a'); }
    g.fillStyle = l; g.fillRect(0, 0, w, h); if (curtain && !e) { g.fillStyle = curtain; g.fillRect(0, h * .02, w, h); g.fillStyle = 'rgba(0,0,0,.10)'; for (let i = 0; i < 12; i++) g.fillRect(i * w / 12, 0, 6, h); }
    g.fillStyle = e ? '#000' : frame;
    const fr = 9; g.fillRect(0, 0, w, fr); g.fillRect(0, h - fr, w, fr);
    for (let i = 0; i <= 4; i++) g.fillRect(Math.min(w - fr, i * w / 4 - fr / 2), 0, i % 2 ? fr + 4 : fr, h);
    for (let i = 1; i < 4; i++) g.fillRect(0, i * h / 4, w, 5);
  };
  return { map: tex(canvas(256, 256, draw(false))), emissiveMap: tex(canvas(256, 256, draw(true))) };
}
function slats(vertical, a, b, n) {
  return tex(canvas(128, 128, (g, w, h) => { g.fillStyle = b; g.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { const k = w / n; g.fillStyle = a; vertical ? g.fillRect(i * k, 0, k * .55, h) : g.fillRect(0, i * k, w, k * .6); } g.lineWidth = 9; g.strokeStyle = a; g.strokeRect(4, 4, w - 8, h - 8); }));
}
function gateTex(base, dark) {
  return tex(canvas(256, 256, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h); const R = rng(8);
    for (let i = 0; i < 5; i++) { g.fillStyle = 'rgba(0,0,0,.16)'; g.fillRect(i * w / 5, 0, 3, h); }
    speckle(g, w, h, 90, [dark, 'rgba(255,220,200,.12)'], 1, 5, 6);
    g.strokeStyle = dark; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10); g.fillStyle = dark; g.fillRect(0, h * .52, w, 9);
    g.fillStyle = '#c9a45a'; g.beginPath(); g.arc(w * .86, h * .5, 10, 0, 7); g.fill();
    for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(70,30,20,${R() * .3})`; g.fillRect(R() * w, h - R() * 60, 4, 60); }
  }));
}
/** 周邊街屋立面：16m × 12.8m（4 開間 × 4 層）。 */
function facade(kind) {
  const W = 512, H = 512, R0 = rng(90 + kind), base = ['#ded8cb', '#cfc4b4', '#c9cbc8'][kind], lit = Array.from({ length: 16 }, () => R0());
  const draw = e => (g) => {
    const R = rng(50 + kind); g.fillStyle = e ? '#000' : base; g.fillRect(0, 0, W, H);
    if (!e) { g.strokeStyle = 'rgba(90,80,70,.16)'; g.lineWidth = 1; for (let i = 0; i < H; i += 8) { g.beginPath(); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } }
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = c * 128 + 20, y = r * 128 + 26, w = 88, h = 62;
      if (e) { if (lit[r * 4 + c] > .55) { g.fillStyle = R() > .5 ? '#ffd9a0' : '#cfe0ff'; g.fillRect(x, y, w, h); } continue; }
      g.fillStyle = '#5c6a70'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(200,220,225,.35)'; g.fillRect(x, y, w, h * .35);
      g.strokeStyle = '#e9e6df'; g.lineWidth = 4; g.strokeRect(x, y, w, h); g.beginPath(); g.moveTo(x + w / 2, y); g.lineTo(x + w / 2, y + h); g.stroke();
      if (R() > .5) { g.strokeStyle = 'rgba(230,230,225,.7)'; g.lineWidth = 2; for (let i = 0; i < w; i += 9) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } }
      g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(c * 128, r * 128, 128, 6);
      if (R() > .6) { g.fillStyle = '#e4e4e0'; g.fillRect(x + 56, y + h + 4, 30, 20); g.fillStyle = '#888'; g.fillRect(x + 60, y + h + 8, 14, 12); }
    }
    if (!e) speckle(g, W, H, 1600, ['rgba(70,60,50,.12)'], 1, 6, 3);
  };
  return { map: tex(canvas(W, H, draw(false)), 16, 12.8), emissiveMap: tex(canvas(W, H, draw(true)), 16, 12.8) };
}
/** 葉叢貼片。 */
export function leafCard(kind) {
  const c = canvas(256, 256, (g, w) => {
    const R = rng(60 + kind), pal = [['#3e5c2a', '#527636', '#6b8d43', '#2f4a22'], ['#547a35', '#6f9a48', '#8db35c', '#40632b'], ['#35532a', '#4a6d33', '#5f8240', '#7e8f45']][kind];
    for (let i = 0; i < 230; i++) {
      const a = R() * 6.28, r = Math.sqrt(R()) * w * .43; g.save(); g.translate(w / 2 + Math.cos(a) * r, w / 2 + Math.sin(a) * r); g.rotate(R() * 6.28);
      g.fillStyle = pal[(R() * 4) | 0]; g.beginPath(); g.ellipse(0, 0, kind === 1 ? 17 : 11, kind === 1 ? 6 : 5, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(210,225,150,.22)'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(10, 0); g.stroke(); g.restore();
    }
    if (kind === 1) for (let i = 0; i < 9; i++) { const x = 40 + R() * 176, y = 40 + R() * 176; g.fillStyle = '#fbf8e6'; for (let j = 0; j < 5; j++) { g.save(); g.translate(x, y); g.rotate(j * 1.256); g.beginPath(); g.ellipse(0, -8, 3, 9, 0, 0, 7); g.fill(); g.restore(); } }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function frondCard() {
  const t = new THREE.CanvasTexture(canvas(256, 128, (g, w, h) => { g.lineCap = 'round'; for (let i = 0; i < 46; i++) { const x = 6 + i / 46 * (w - 16), L = Math.sin((i / 46) * 2.6 + .35) * h * .46; for (const s of [1, -1]) { g.strokeStyle = i % 2 ? '#557a35' : '#6d9142'; g.lineWidth = 4.5; g.beginPath(); g.moveTo(x, h / 2); g.quadraticCurveTo(x + 14, h / 2 + s * L * .6, x + 24, h / 2 + s * L); g.stroke(); } } g.strokeStyle = '#8a9a52'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke(); }));
  t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function glowTex() {
  return new THREE.CanvasTexture(canvas(128, 128, (g, w) => { const l = g.createRadialGradient(64, 64, 0, 64, 64, 64); l.addColorStop(0, 'rgba(255,255,255,1)'); l.addColorStop(.18, 'rgba(255,255,255,.55)'); l.addColorStop(.5, 'rgba(255,255,255,.13)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(0, 0, w, w); }));
}
export function cloudTex(seed) {
  return new THREE.CanvasTexture(canvas(256, 128, (g) => { const R = rng(seed); for (let i = 0; i < 42; i++) { const a = R() * 6.28, d = Math.sqrt(R()), x = 128 + Math.cos(a) * d * 78, y = 72 + Math.sin(a) * d * 26, r = 14 + R() * 26, l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, 'rgba(255,255,255,.30)'); l.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = l; g.fillRect(x - r, y - r, 2 * r, 2 * r); } }));
}
/** 《向左走向右走》鐘面：light＝灰白盤面與阿拉伯數字；否則為古銅色羅馬數字。 */
export function dialTex(light) {
  const t = new THREE.CanvasTexture(canvas(512, 512, (g, w) => {
    const c = w / 2; g.fillStyle = light ? '#cfd3d3' : '#4d3b28'; g.beginPath(); g.arc(c, c, c, 0, 7); g.fill(); const R = rng(light ? 71 : 72);
    for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(${R() > .5 ? '30,30,30' : '255,250,230'},${R() * .07})`; g.fillRect(R() * w, R() * w, 5, 3); }
    const ink = light ? '#5c6468' : '#e0b04a'; g.strokeStyle = ink; g.fillStyle = ink; g.lineWidth = 9; g.beginPath(); g.arc(c, c, c - 9, 0, 7); g.stroke(); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (light) { const S = [92, 62, 66, 60, 60, 92, 74, 86, 56, 118, 84, 60]; for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; g.font = `700 ${S[i % 12]}px Georgia,serif`; g.fillText(i, c + Math.sin(a) * 184, c - Math.cos(a) * 184); } g.lineWidth = 2; g.beginPath(); g.arc(c, c, 118, 0, 7); g.stroke(); }
    else { g.lineWidth = 6; for (const r of [150, 66]) { g.beginPath(); g.arc(c, c, r, 0, 7); g.stroke(); } const N = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; g.font = '700 50px Georgia,serif'; for (let i = 0; i < 12; i++) { g.save(); g.translate(c, c); g.rotate(i * Math.PI / 6); g.fillText(N[i], 0, -198); g.rotate(Math.PI / 12); g.fillRect(-2, -150, 4, 84); g.restore(); } }
  })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
/** 星星廣場的銅地圖：依「1940 年屏東街道圖」意象繪製的方格街道（示意，非臨摹原圖）。 */
export function mapDiscTex() {
  const t = new THREE.CanvasTexture(canvas(512, 512, (g, w) => {
    const c = w / 2; g.fillStyle = '#4b463c'; g.fillRect(0, 0, w, w); speckle(g, w, w, 5000, ['rgba(160,130,80,.25)', 'rgba(20,18,14,.3)'], 1, 4, 19); g.strokeStyle = '#a98d58'; g.save(); g.beginPath(); g.arc(c, c, 226, 0, 7); g.clip(); g.lineWidth = 4;
    g.translate(c, c); g.rotate(-.06); for (let i = -6; i < 7; i++) { g.beginPath(); g.moveTo(i * 40, -240); g.lineTo(i * 40, 60); g.moveTo(-240, i * 34 - 70); g.lineTo(240, i * 34 - 70); g.stroke(); } g.rotate(-.35); g.fillStyle = '#4b463c'; g.fillRect(-300, 70, 600, 200); for (let i = -7; i < 8; i++) { g.beginPath(); g.moveTo(i * 34, 70); g.lineTo(i * 34, 190); g.stroke(); } for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(-260, 74 + j * 36); g.lineTo(260, 74 + j * 36); g.stroke(); } g.lineWidth = 8; g.setLineDash([16, 9]); g.beginPath(); g.moveTo(-260, 196); g.lineTo(260, 196); g.stroke(); g.restore();
    g.lineWidth = 12; g.beginPath(); g.arc(c, c, 236, 0, 7); g.stroke();
  })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}
/** 文字招牌／路面標字。 */
export function textTex(text, { w = 512, h = 128, bg = null, fg = '#fff', font = SERIF, size = 72, weight = 700, vertical = false, border = null, sub = '' } = {}) {
  const c = canvas(w, h, g => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    if (border) { g.strokeStyle = border; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${weight} ${size}px ${font}`;
    if (vertical) [...text].forEach((ch, i, a) => g.fillText(ch, w / 2, h * (i + .5) / a.length));
    else { const k = Math.min(1, (w - 30) / g.measureText(text).width); g.font = `${weight} ${size * k}px ${font}`; g.fillText(text, w / 2, sub ? h * .4 : h / 2 + 2); if (sub) { g.font = `500 ${size * .36}px ${SANS}`; g.fillText(sub, w / 2, h * .78); } }
  });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return t;
}

/** 全場共用材質。userData.night 為夜間自發光強度。 */
export function makeMaterials(aniso) {
  ANISO = Math.min(8, aniso);
  const S = (o, night) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .85, metalness: 0, ...o }); if (night !== undefined) { m.userData.night = night; m.emissiveIntensity = 0; } return m; };
  // 不需要反光的大面積材質改用 Lambert，內顯也能順暢
  const D = (o, night) => { const { roughness, metalness, ...r } = o, m = new THREE.MeshLambertMaterial({ vertexColors: true, ...r }); if (night !== undefined) { m.userData.night = night; m.emissiveIntensity = 0; } return m; };
  const win = windowTex(), glassW = windowTex('#f0ede2'), glassG = windowTex('#f0ede2', 'rgba(24,122,92,.86)'), M = {
    tile: S({ ...roofTile(), bumpScale: 3, roughness: .62 }), boards: D({ ...boards(), bumpScale: 2 }), boardsD: D({ ...boards([46, 52, 60], 13, ['12,14,18', '120,130,142']), bumpScale: 2 }), boardsW: D({ map: boardsBlue() }), brick: D({ ...brick(), bumpScale: 1.5 }),
    plaster: D({ map: plaster() }), washed: D({ map: washed() }), concrete: D({ map: concrete() }), wood: D({ map: wood(), roughness: .8 }),
    window: S({ ...win, roughness: .25, emissive: 0xffffff }, 1.5), winW: S({ ...glassW, roughness: .3, emissive: 0xffffff }, 1.5), winG: S({ ...glassG, roughness: .4, emissive: 0xffffff }, 1.2), louver: D({ map: slats(false, '#4b3726', '#17110c', 9) }), vent: D({ map: slats(true, '#55524c', '#0e0d0c', 6) }),
    redgate: D({ map: gateTex('#c8392a', 'rgba(96,18,12,.75)'), roughness: .55 }), woodgate: D({ map: gateTex('#7b5a3c', 'rgba(40,24,12,.7)') }),
    asphalt: D({ map: asphalt(), roughness: .95 }), grass: D({ map: grass(), roughness: 1 }), soil: D({ map: soil(), roughness: 1 }),
    paint: D({ roughness: .6 }), metal: S({ roughness: .35, metalness: .75 }), dark: D({ color: 0x15120f, roughness: 1 }),
    water: S({ color: 0x4d6f70, roughness: .08, metalness: .3 }),
    glow: D({ emissive: 0xffb45c, roughness: .6 }, 2.6), led: D({ emissive: 0x46d6d0 }, 3), ledPink: D({ emissive: 0xff6a4d }, 3),
    facade0: D({ ...facade(0), emissive: 0xffffff }, .34), facade1: D({ ...facade(1), emissive: 0xffffff }, .34), facade2: D({ ...facade(2), emissive: 0xffffff }, .34),
  };
  M.fields = new THREE.MeshLambertMaterial({ map: fields() });
  for (const k of ['asphalt', 'grass', 'soil', 'water']) M[k].userData.noShadow = true;
  return M;
}
