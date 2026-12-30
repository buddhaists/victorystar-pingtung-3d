import * as THREE from 'three';
import { Builder } from './builder.js';
const ALL = 'xXzZYy';
function lathe(B, mat, pts, col, seg = 14) { const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[1], p[0])), seg); g.rotateX(Math.PI / 2); B.geo(mat, g, col, 2); }
function prop(mats, r, blades = 2, col = 0x6b4526) { const B = new Builder(); for (let i = 0; i < blades; i++) { B.push(0, 0, 0, 0, 0, i * 2 * Math.PI / blades); B.box('wood', 0, 0, 0, .2, r, .06, col, ALL); B.pop(); } B.ball('metal', 0, 0, .1, .17, 0xb9b9b4, 1, 10); const g = B.build(mats); const d = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: 0xd8d2c4, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false })); g.add(d); return g; }
/** 複葉機，機首朝 +z。 */
export function biplane(mats, { body = 0x7c7d4c, wing = 0xb9ae7e, accent = 0xa8291f } = {}) {
  const B = new Builder(), g = new THREE.Group();
  lathe(B, 'paint', [[-4.2, .06], [-3.4, .26], [-1.4, .5], [.4, .62], [1.8, .66], [2.35, .56], [2.5, .2]], body); B.cyl('metal', 0, -.02, 0, .01, .01, .01, 4);
  for (const [y, z, w] of [[-.35, .7, 8.6], [1.25, 1, 9.6]]) { B.push(0, y, z); for (const s of [-1, 1]) { B.push(0, 0, 0, 0, 0, s * .035); B.box('paint', s * w / 4, 0, 0, w / 2, .1, 1.45, wing, ALL); B.box('paint', s * w * .43, .008, 0, .5, .1, 1.46, accent, ALL); B.pop(); } B.pop(); }
  for (const s of [-1, 1]) for (const x of [1.0, 3.2]) { B.beam('wood', [s * x, -.25, .25], [s * x, 1.32, .55], .06, .1); B.beam('wood', [s * x, -.25, 1.2], [s * x, 1.32, 1.5], .06, .1); if (x > 2) { B.beam('metal', [s * 1, 1.25, .8], [s * x, -.2, .8], .02, .02, 0x999999); B.beam('metal', [s * 1, -.2, .8], [s * x, 1.3, .8], .02, .02, 0x999999); } }
  B.box('paint', 0, .05, -3.75, 3.1, .07, .95, wing, ALL); B.poly('paint', [[.04, .1, -3.2], [.04, .1, -4.4], [.04, 1.3, -4.35], [.04, 1.1, -3.8]], accent); B.poly('paint', [[-.04, .1, -4.4], [-.04, .1, -3.2], [-.04, 1.1, -3.8], [-.04, 1.3, -4.35]], accent);
  B.cyl('dark', 0, .5, -.35, .36, .36, .15, 12); B.box('metal', 0, .62, .08, .5, .28, .03, 0x9fc0c4, ALL); B.ball('paint', 0, .8, -.4, .17, 0x5b3a20, 1.1, 10); B.ball('paint', 0, .78, -.3, .12, 0xe0ac84, 1, 8);
  for (const s of [-1, 1]) { B.beam('metal', [s * .35, -.35, 1.3], [s * .85, -1.25, 1.35], .08, .08, 0x555555); B.push(s * .9, -1.3, 1.35, 0, 0, Math.PI / 2); B.geo('dark', new THREE.CylinderGeometry(.42, .42, .16, 18)); B.geo('metal', new THREE.CylinderGeometry(.2, .2, .18, 14), 0xbbbbbb); B.pop(); } B.beam('metal', [-.9, -1.3, 1.35], [.9, -1.3, 1.35], .06, .06, 0x555555);
  g.add(B.build(mats)); const p = prop(mats, 1.45); p.position.z = 2.6; g.add(p); g.userData.props = [p]; return g;
}
/** 戰後雙發運輸機（概念造型）。 */
export function transport(mats) {
  const B = new Builder(), g = new THREE.Group(), al = 0xbfc4c2;
  lathe(B, 'metal', [[-9, .1], [-7, .7], [-3, 1.35], [3, 1.5], [6.5, 1.35], [8, .7], [8.4, .1]], al, 18);
  for (const s of [-1, 1]) { B.poly('metal', [[s * 1, 0, 3], [s * 14, .7, 1.4], [s * 14, .7, .2], [s * 1, 0, -1.2]][s > 0 ? 'slice' : 'reverse'](), al); B.poly('metal', [[s * 1, -.18, -1.2], [s * 14, .6, .2], [s * 14, .6, 1.4], [s * 1, -.18, 3]][s > 0 ? 'slice' : 'reverse'](), 0x9aa09e); B.push(s * 4.2, 0, 2); lathe(B, 'metal', [[-3, .1], [-1, .75], [1.6, .85], [2, .5]], 0x8d9492); B.pop(); B.poly('metal', [[0, .4, -6.6], [s * 4.6, .5, -7.4], [s * 4.6, .5, -8.4], [0, .4, -8.8]][s > 0 ? 'slice' : 'reverse'](), al); B.poly('metal', [[0, .38, -8.8], [s * 4.6, .48, -8.4], [s * 4.6, .48, -7.4], [0, .38, -6.6]][s > 0 ? 'slice' : 'reverse'](), al); for (let i = 0; i < 7; i++) B.box('dark', s * 1.44, .3, -2 + i * 1.1, .08, .34, .34, 0, ALL); }
  B.box('metal', 0, .6, -8, .16, 3.4, 1.7, al, ALL); B.box('paint', 0, 2.6, -8, .18, .7, 1.72, 0x24437c, ALL); B.box('dark', 0, .95, 6.3, 1.7, .45, .9, 0, ALL);
  g.add(B.build(mats)); g.userData.props = []; for (const s of [-1, 1]) { const p = prop(mats, 1.7, 3, 0x333333); p.position.set(s * 4.2, 0, 4.15); g.add(p); g.userData.props.push(p); } return g;
}
/** 以飛機副油箱改製的水塔。 */
export function dropTankTower(mats) {
  const B = new Builder(), g = new THREE.Group(), st = 0x6e7b78;
  for (const x of [-1.1, 1.1]) for (const z of [-1.5, 1.5]) { B.beam('metal', [x * 1.25, 0, z * 1.1], [x, 5.2, z], .14, .14, st); B.box('concrete', x * 1.25, 0, z * 1.1, .5, .25, .5); }
  for (const y of [1.6, 3.4, 5.1]) { const k = 1.25 - .25 * y / 5.2, x = 1.1 * k, z = 1.5 * (1.1 - .1 * y / 5.2); for (const s of [-1, 1]) { B.beam('metal', [-x, y, s * z], [x, y, s * z], .09, .09, st); B.beam('metal', [s * x, y, -z], [s * x, y, z], .09, .09, st); if (y < 5) { B.beam('metal', [-x, y, s * z], [x, y + 1.75, s * z], .05, .05, st); B.beam('metal', [s * x, y, -z], [s * x, y + 1.75, z], .05, .05, st); } } }
  B.push(0, 6.05, 0); lathe(B, 'metal', [[-3.6, .03], [-3, .34], [-1.8, .72], [0, .88], [1.8, .74], [3, .36], [3.6, .03]], 0xc9ced0, 20); for (const z of [-1.1, 1.1]) { const r = new THREE.TorusGeometry(.86, .05, 6, 24); B.push(0, 0, z); B.geo('metal', r, 0x59625f); B.pop(); } B.box('paint', 0, -.12, -2.9, .06, 1.1, .9, 0xa8291f, ALL); B.box('paint', 0, -.12, -2.9, 1.5, .06, .8, 0xa8291f, ALL); B.cyl('metal', 0, .8, 0, .22, .22, .18, 12, 0x7d8683); B.pop();
  B.beam('metal', [.75, 0, .2], [.75, 5.5, .2], .09, .09, 0x8a6f52); for (let i = 0; i < 13; i++) B.box('metal', 0, .5 + i * .4, 1.72 - i * .012, .5, .04, .04, st, ALL); for (const s of [-.25, .25]) B.beam('metal', [s, 0, 1.75], [s, 5.4, 1.58], .04, .04, st);
  B.box('concrete', .95, 0, .5, 1.1, .45, .9); B.box('water', .95, .4, .5, .9, .06, .7); g.add(B.build(mats));
  const stream = new THREE.Mesh(new THREE.CylinderGeometry(.03, .045, .6, 8), new THREE.MeshStandardMaterial({ color: 0xbfe2ea, transparent: true, opacity: .75, roughness: .1 })); stream.position.set(.95, .75, .32); stream.visible = false; g.add(stream); g.userData.stream = stream; return g;
}
export function bicycle(mats) {
  const B = new Builder(), c = 0x1d2a26, g = new THREE.Group(); for (const z of [-.52, .52]) { B.push(0, .34, z, Math.PI / 2); B.geo('dark', new THREE.TorusGeometry(.33, .022, 6, 24)); for (let i = 0; i < 6; i++) { B.push(0, 0, 0, 0, 0, i * Math.PI / 6); B.box('metal', 0, -.32, 0, .008, .64, .008, 0xaaaaaa); B.pop(); } B.pop(); }
  for (const [a, b] of [[[0, .34, -.52], [0, .82, -.2]], [[0, .82, -.2], [0, .8, .34]], [[0, .8, .34], [0, .34, .52]], [[0, .34, -.05], [0, .8, .34]], [[0, .34, -.05], [0, .82, -.2]], [[0, .34, -.52], [0, .34, -.05]], [[0, .8, .34], [0, 1.02, .3]], [[-.27, 1.02, .22], [.27, 1.02, .22]]]) B.beam('metal', a, b, .03, .03, c); B.box('dark', 0, .85, -.24, .16, .07, .26, 0, ALL); B.box('metal', 0, .7, -.6, .2, .02, .42, c, ALL); g.add(B.build(mats)); return g;
}
export function car(mats, col, scooter = false) {
  const B = new Builder(), g = new THREE.Group();
  if (scooter) { B.box('paint', 0, .3, -.1, .3, .42, .95, col, ALL); B.box('paint', 0, .3, .55, .34, .75, .16, col, ALL); B.box('dark', 0, .72, -.2, .3, .1, .7, 0, ALL); for (const z of [-.5, .65]) { B.push(0, .25, z, 0, 0, Math.PI / 2); B.geo('dark', new THREE.CylinderGeometry(.25, .25, .12, 14)); B.pop(); } B.box('paint', 0, .82, -.15, .36, .5, .24, 0x52647a, ALL); B.ball('paint', 0, 1.5, -.1, .16, 0xf0f0ee, 1, 10); B.beam('paint', [-.2, 1.2, 0], [-.25, 1.02, .5], .08, .08, 0x52647a); B.beam('paint', [.2, 1.2, 0], [.25, 1.02, .5], .08, .08, 0x52647a); }
  else { B.box('paint', 0, .3, 0, 1.75, .55, 4.2, col, ALL); B.poly('window', [[-.75, .85, 1.1], [.75, .85, 1.1], [.62, 1.4, .5], [-.62, 1.4, .5]], 0x445058); B.poly('window', [[.75, .85, -1.6], [-.75, .85, -1.6], [-.62, 1.4, -1.1], [.62, 1.4, -1.1]], 0x445058); for (const s of [-1, 1]) B.poly('dark', [[s * .78, .85, s * 1.1], [s * .78, .85, s * -1.6], [s * .64, 1.4, s * -1.1], [s * .64, 1.4, s * .5]].map(p => [p[0], p[1], s > 0 ? p[2] : -p[2]])[s > 0 ? 'slice' : 'reverse'](), 0); B.box('paint', 0, 1.38, -.3, 1.28, .05, 1.6, col, ALL); for (const x of [-.8, .8]) for (const z of [-1.3, 1.3]) { B.push(x, .32, z, 0, 0, Math.PI / 2); B.geo('dark', new THREE.CylinderGeometry(.32, .32, .2, 14)); B.pop(); } }
  const w = scooter ? 0 : .6; for (const s of w ? [-w, w] : [0]) { B.box('glow', s, scooter ? .8 : .55, scooter ? .65 : 2.1, .28, .14, .04, 0xfff3d8, ALL); B.box('ledPink', s, .55, scooter ? -.6 : -2.1, .28, .12, .04, 0xb53026, ALL); } g.add(B.build(mats)); return g;
}
