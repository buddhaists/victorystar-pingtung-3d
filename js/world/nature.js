/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import { Builder, rng } from './builder.js';
import { leafCard, frondCard } from './textures.js';

export const wind = { value: 0 };
const WIND = `#include <begin_vertex>
  vec4 wp = vec4(transformed,1.);
  #ifdef USE_INSTANCING
    wp = instanceMatrix * wp;
  #endif
  float ww = sin(uTime*1.3 + wp.x*.12 + wp.z*.09) + .45*sin(uTime*3.7 + wp.x*.9 + wp.y*.7);
  transformed.xz += ww * .035 * vec2(1.,.6) * smoothstep(0.,1.,position.y*.35);`;
function sway(m, foliage = true) {
  m.onBeforeCompile = s => {
    s.uniforms.uTime = wind; s.vertexShader = 'uniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', WIND);
    if (foliage) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0'));
  }; return m;
}
/** 以貼片葉叢組成樹冠，法線朝外讓光影柔和。 */
function crown(blobs, n, size, seed) {
  const R = rng(seed), p = [], nn = [], uv = [], c = []; const X = new THREE.Vector3(), Y = new THREE.Vector3(), N = new THREE.Vector3(), O = new THREE.Vector3(), T = new THREE.Vector3();
  const total = blobs.reduce((s, b) => s + b[3] * b[3], 0);
  for (const [bx, by, bz, r, sy = .75] of blobs) for (let i = 0, k = Math.round(n * r * r / total); i < k; i++) {
    const a = R() * 6.283, y = R() * 2 - 1, q = Math.sqrt(1 - y * y), rr = r * (.72 + R() * .3); N.set(Math.cos(a) * q, y, Math.sin(a) * q); O.set(bx + N.x * rr, by + N.y * rr * sy, bz + N.z * rr);
    X.set(R() - .5, R() - .5, R() - .5).cross(N).normalize(); Y.crossVectors(N, X); T.copy(N).multiplyScalar((R() - .5) * .8); X.add(T).normalize(); const s = size * (.75 + R() * .5), sh = .62 + .38 * (y * .5 + .5) + (R() - .5) * .12;
    const V = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => O.clone().addScaledVector(X, u * s).addScaledVector(Y, v * s));
    for (const j of [0, 1, 2, 0, 2, 3]) { p.push(V[j].x, V[j].y, V[j].z); nn.push(N.x, N.y * .6 + .5, N.z); uv.push(j === 1 || j === 2 ? 1 : 0, j > 1 ? 1 : 0); c.push(sh, sh, sh); }
  }
  const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', nn, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); return g;
}
function trunkGeo(draw) { const B = new Builder(); draw(B); const m = B.build({ w: new THREE.MeshStandardMaterial() }).children[0]; return m.geometry; }
function branch(B, a, b, r0, r1, col) { const A = new THREE.Vector3(...a), D = new THREE.Vector3(...b).sub(A), L = D.length(); const g = new THREE.CylinderGeometry(r1, r0, L, 7, 1, true); g.translate(0, L / 2, 0); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), D.normalize())); g.translate(...a); B.geo('w', g, col); }
const KINDS = {
  banyan: () => ({ crown: crown([[0, 6.2, 0, 3.2], [2.8, 5.6, .8, 2.5], [-2.6, 5.7, -.9, 2.6], [.4, 5.5, 2.9, 2.4], [-.5, 5.8, -2.8, 2.4]], 330, .95, 1), leaf: 0,
    trunk: trunkGeo(B => { const c = 0x7d6a55; for (let i = 0; i < 6; i++) { const a = i * 1.05; branch(B, [Math.cos(a) * .42, 0, Math.sin(a) * .42], [Math.cos(a) * .15, 2.6, Math.sin(a) * .15], .4, .3, c); branch(B, [0, 2.3, 0], [Math.cos(a) * 2.5, 5.2, Math.sin(a) * 2.5], .3, .09, c); } for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 1 + (i % 5) * .45; branch(B, [Math.cos(a) * r, i % 3 ? 1.4 : 0, Math.sin(a) * r], [Math.cos(a) * r, 4.6, Math.sin(a) * r], .025, .045, 0x94806a); } }) }),
  magnolia: () => ({ crown: crown([[0, 5, 0, 1.7, 1.1], [.7, 6.7, .2, 1.4, 1.1], [-.6, 7.6, -.3, 1.2, 1.2], [0, 3.9, .7, 1.5]], 180, .72, 2), leaf: 1, trunk: trunkGeo(B => { const c = 0x9a8d78; branch(B, [0, 0, 0], [.05, 6.6, 0], .22, .07, c); for (let i = 0; i < 7; i++) { const a = i * 2.2; branch(B, [0, 2.4 + i * .5, 0], [Math.cos(a) * 1.3, 3.7 + i * .6, Math.sin(a) * 1.3], .08, .03, c); } }) }),
  mango: () => ({ crown: crown([[0, 4.6, 0, 2.3, .85], [1.3, 4.2, .6, 1.6], [-1.2, 4.3, -.6, 1.7]], 180, .78, 3), leaf: 2, trunk: trunkGeo(B => { const c = 0x6f5b48; branch(B, [0, 0, 0], [.1, 2.4, 0], .26, .19, c); for (let i = 0; i < 5; i++) { const a = i * 1.26; branch(B, [.1, 2.2, 0], [Math.cos(a) * 1.4, 4.2, Math.sin(a) * 1.4], .15, .04, c); } }) }),
  palm: () => {
    const p = [], n = [], uv = [], c = [];
    for (let i = 0; i < 17; i++) { const a = i * 2.4, up = .75 - (i / 17) * 1.15, cs = Math.cos(a), sn = Math.sin(a), L = 3.1; let P = [0, 8.6, 0], dy = up; const seg = 4; for (let k = 0; k < seg; k++) { const Nx = [P[0] + cs * L / seg, P[1] + dy * L / seg, P[2] + sn * L / seg]; const w = .62, V = [[P[0] + sn * w, P[1], P[2] - cs * w, k / seg, 0], [Nx[0] + sn * w, Nx[1], Nx[2] - cs * w, (k + 1) / seg, 0], [Nx[0] - sn * w, Nx[1], Nx[2] + cs * w, (k + 1) / seg, 1], [P[0] - sn * w, P[1], P[2] + cs * w, k / seg, 1]]; for (const j of [0, 1, 2, 0, 2, 3]) { p.push(V[j][0], V[j][1], V[j][2]); n.push(cs * .3, .9, sn * .3); uv.push(V[j][3], V[j][4]); const s = .8 + up * .2; c.push(s, s, s); } P = Nx; dy -= .5; } }
    const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', n, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z));
    return { crown: g, leaf: 3, trunk: trunkGeo(B => { B.cyl('w', 0, 0, 0, .17, .26, 7.6, 9, 0xb5aa98); B.cyl('w', 0, 7.5, 0, .13, .18, 1.2, 8, 0x84a058); }) };
  },
};
/** trees: [x, z, kind, scale, layer?]；shrubs: [x, z, size, y?, layer?] */
export function buildNature(trees, shrubs, layers) {
  const maps = [leafCard(0), leafCard(1), leafCard(2), frondCard()], leafMat = maps.map(map => sway(new THREE.MeshLambertMaterial({ map, alphaTest: .45, side: THREE.DoubleSide, vertexColors: true })));
  const depth = maps.map(map => sway(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map, alphaTest: .45, side: THREE.DoubleSide }), false)), bark = new THREE.MeshLambertMaterial({ vertexColors: true });
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), col = new THREE.Color(), R = rng(9);
  const inst = (geo, mat, list, dep) => { const m = new THREE.InstancedMesh(geo, mat, list.length); list.forEach(([x, y, z, s, sy, r], i) => { m.setMatrixAt(i, M.compose(P.set(x, y, z), q.setFromAxisAngle(up, r), S.set(s, sy, s))); m.setColorAt(i, col.setHSL(.2 + R() * .06, .12, .86 + R() * .14)); }); m.castShadow = true; m.receiveShadow = true; if (dep) m.customDepthMaterial = dep; m.computeBoundingSphere(); return m; };
  const key = t => t[4] || 'all', cell = t => Math.round(t[0] / 260) + ',' + Math.round(t[1] / 260);
  for (const kind of Object.keys(KINDS)) {
    const list = trees.filter(t => t[2] === kind); if (!list.length) continue; const k = KINDS[kind]();
    for (const g of new Set(list.map(t => key(t) + '|' + cell(t)))) { const L = list.filter(t => key(t) + '|' + cell(t) === g).map(t => { const r = R() * 6.28; return [t[0], 0, t[1], t[3], t[3] * (.9 + R() * .2), r]; }), lay = layers[g.split('|')[0]]; lay.add(inst(k.trunk, bark, L), inst(k.crown, leafMat[k.leaf], L, depth[k.leaf])); }
  }
  const sg = crown([[0, .55, 0, .75, .8]], 26, .42, 6);
  for (const lay of new Set(shrubs.map(s => s[4] || 'all'))) for (const c of new Set(shrubs.map(cell))) { const L = shrubs.filter(s => (s[4] || 'all') === lay && cell(s) === c).map(s => [s[0], s[3] || 0, s[1], s[2], s[2], R() * 6]); if (L.length) { const m = inst(sg, leafMat[L.length % 2 ? 0 : 2], L, depth[0]); layers[lay].add(m); } }
}
