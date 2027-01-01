/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';

/** 可重現的亂數，讓每次載入的村子都長得一樣。 */
export function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _u = new THREE.Vector3(), _w = new THREE.Vector3(), _c = new THREE.Color();
const WHITE = 0xffffff;

/**
 * 把大量小構件依材質合併成少數網格。
 * UV 一律以「公尺」為單位，材質端再用 texture.repeat 換算。
 */
export class Builder {
  constructor() { this.bins = new Map(); this.stack = [new THREE.Matrix4()]; }
  get m() { return this.stack[this.stack.length - 1]; }
  push(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0) {
    const t = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')).setPosition(x, y, z);
    this.stack.push(this.m.clone().multiply(t)); return this;
  }
  pop() { this.stack.pop(); return this; }
  bin(mat) {
    let b = this.bins.get(mat);
    if (!b) this.bins.set(mat, b = { p: [], n: [], t: [], c: [] });
    return b;
  }
  /** 凸多邊形；點以逆時針給定。uv 未給時沿第一邊與其垂直方向以公尺展開。 */
  poly(mat, pts, color = WHITE, uv = null) {
    const b = this.bin(mat); _c.set(color);
    const P = pts.map(p => new THREE.Vector3(p[0], p[1], p[2]));
    _u.subVectors(P[1], P[0]).normalize(); _n.subVectors(P[P.length - 1], P[0]).cross(_u).negate().normalize(); _w.crossVectors(_n, _u);
    const n = _n.clone().transformDirection(this.m);
    const T = uv || P.map(p => { _v.subVectors(p, P[0]); return [_v.dot(_u), _v.dot(_w)]; });
    const W = P.map(p => p.clone().applyMatrix4(this.m));
    for (let i = 1; i < P.length - 1; i++) for (const k of [0, i, i + 1]) {
      b.p.push(W[k].x, W[k].y, W[k].z); b.n.push(n.x, n.y, n.z); b.t.push(T[k][0], T[k][1]); b.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  /** 中心在 (x,z)、底面在 y 的方塊。faces 可省略看不到的面。 */
  box(mat, x, y, z, w, h, d, color = WHITE, faces = 'xXzZY') {
    const a = x - w / 2, A = x + w / 2, B = y + h, c = z - d / 2, C = z + d / 2;
    if (faces.includes('Z')) this.poly(mat, [[a, y, C], [A, y, C], [A, B, C], [a, B, C]], color);
    if (faces.includes('z')) this.poly(mat, [[A, y, c], [a, y, c], [a, B, c], [A, B, c]], color);
    if (faces.includes('X')) this.poly(mat, [[A, y, C], [A, y, c], [A, B, c], [A, B, C]], color);
    if (faces.includes('x')) this.poly(mat, [[a, y, c], [a, y, C], [a, B, C], [a, B, c]], color);
    if (faces.includes('Y')) this.poly(mat, [[a, B, C], [A, B, C], [A, B, c], [a, B, c]], color);
    if (faces.includes('y')) this.poly(mat, [[a, y, c], [A, y, c], [A, y, C], [a, y, C]], color);
    return this;
  }
  /** 兩點之間的方樑（樑、脊、桿件）。 */
  beam(mat, p, q, w, h, color = WHITE) {
    const a = new THREE.Vector3(...p), b = new THREE.Vector3(...q), L = a.distanceTo(b); if (L < 1e-4) return this;
    const dir = b.clone().sub(a).divideScalar(L);
    this.push(a.x, a.y, a.z, Math.atan2(dir.x, dir.z), -Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1)));
    this.box(mat, 0, -h / 2, L / 2, w, h, L, color, 'xXzZYy');
    return this.pop();
  }
  /** 併入 three.js 內建幾何；scaleUV 將 0..1 的 UV 放大為公尺。 */
  geo(mat, g, color = WHITE, scaleUV = 1) {
    const b = this.bin(mat), q = g.index ? g.toNonIndexed() : g; _c.set(color);
    const p = q.attributes.position, n = q.attributes.normal, t = q.attributes.uv, nm = new THREE.Matrix3().getNormalMatrix(this.m);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i).applyMatrix4(this.m); b.p.push(_v.x, _v.y, _v.z);
      _v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); b.n.push(_v.x, _v.y, _v.z);
      b.t.push(t ? t.getX(i) * scaleUV : 0, t ? t.getY(i) * scaleUV : 0); b.c.push(_c.r, _c.g, _c.b);
    }
    return this;
  }
  cyl(mat, x, y, z, rt, rb, h, seg = 12, color = WHITE, open = false) {
    this.push(x, y + h / 2, z); this.geo(mat, new THREE.CylinderGeometry(rt, rb, h, seg, 1, open), color, 2); return this.pop();
  }
  ball(mat, x, y, z, r, color = WHITE, sy = 1, seg = 10) {
    const g = new THREE.SphereGeometry(r, seg, Math.max(6, seg - 3)); g.scale(1, sy, 1);
    this.push(x, y, z); this.geo(mat, g, color); return this.pop();
  }
  /** 產出 THREE.Group。 */
  build(mats, { cast = true, receive = true } = {}) {
    const g = new THREE.Group();
    for (const [key, b] of this.bins) {
      if (!b.p.length) continue;
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(b.p, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.n, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(b.t, 2));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(b.c, 3));
      const mat = mats[key]; if (!mat) throw new Error('缺少材質 ' + key);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.castShadow = cast && !mat.userData.noShadow; mesh.receiveShadow = receive;
      mesh.matrixAutoUpdate = false; mesh.name = key; g.add(mesh);
    }
    this.bins.clear();
    return g;
  }
}
