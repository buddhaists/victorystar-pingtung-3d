/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import { Builder } from './builder.js';

const SKIN = 0xe0ac84, HAIR = 0x1c1714;
const LOOK = {
  pilotJP: { top: 0x6d5a3a, leg: 0x6a5636, shoe: 0x2a1c12, hat: 'flight', scarf: 0xf2ede0 }, officerJP: { top: 0x8b7d4d, leg: 0x7e7146, shoe: 0x2b1d12, hat: 'cap', hatC: 0x857744 }, wifeJP: { top: 0x5f6f92, skirt: 0x5f6f92, hair: 'bun', sash: 0xb14a3c },
  pilotROC: { top: 0x4b5d3d, leg: 0x47583a, shoe: 0x1e1712, hat: 'cap', hatC: 0x2f3f60, scarf: 0xc34232 }, soldier: { top: 0x55663f, leg: 0x55663f, shoe: 0x1e1712, hat: 'cap', hatC: 0x4a5a36 },
  granny: { top: 0x8e5a6b, leg: 0x3d3a44, shoe: 0x2a2224, hair: 'bun', hairC: 0xcfcac2, apron: 0xe7dfca, bend: .14 }, grandpa: { top: 0xeae6da, leg: 0x5a6250, shoe: 0x2c241e, hairC: 0xd9d6cf, hair: 'short', cane: true, bend: .12 }, mother: { top: 0xd8b04f, skirt: 0x3f5a6b, hair: 'bun', apron: 0xf0ead8 },
  kid: { top: 0xf0efe8, leg: 0x2d4567, shoe: 0x222222, hair: 'short', scale: .68 }, girl: { top: 0xd86b5c, skirt: 0x2d4567, hair: 'long', scale: .7 },
  artisan: { top: 0x33495a, leg: 0x4a4038, shoe: 0x2a211a, hair: 'bun', apron: 0x9c6a3e }, guide: { top: 0xb23a2b, leg: 0x3a3f46, shoe: 0xe9e6df, hat: 'bucket', hatC: 0xefe6cf, hair: 'short', flag: true },
  tourist: { top: 0x3f8f8a, leg: 0x46546a, shoe: 0xf0f0ee, hair: 'short', cam: true }, tourist2: { top: 0xf1d9c5, skirt: 0x7c4c5a, hair: 'long', hat: 'bucket', hatC: 0xf4efe2, bag: true }, carpenter: { top: 0x9a8a70, leg: 0x3c4650, shoe: 0x3a2a1c, hat: 'helmet', hatC: 0xf2c23a },
};
const cap = (r, h) => new THREE.CapsuleGeometry(r, h, 4, 10);
/** 低面數但比例寫實的人物；身體與四肢分離以便做動作。 */
export function makePerson(look, mats) {
  const o = LOOK[look], g = new THREE.Group(), part = draw => { const B = new Builder(); draw(B); return B.build(mats, { receive: false }); };
  const body = part(B => {
    B.push(0, 1.14, 0); { const t = cap(.165, .34); t.scale(1.12, 1, .72); B.geo('paint', t, o.top); } B.pop();
    if (o.skirt) B.cyl('paint', 0, .42, 0, .17, .29, .58, 14, o.skirt); else B.box('paint', 0, .8, 0, .32, .16, .21, o.leg, 'xXzZYy');
    if (o.sash) B.cyl('paint', 0, .98, 0, .195, .195, .17, 12, o.sash); if (o.apron) { B.box('paint', 0, .56, .15, .32, .62, .03, o.apron, 'xXzZYy'); B.box('paint', 0, 1.14, .125, .2, .2, .03, o.apron, 'xXzZYy'); }
    if (o.bag) B.box('paint', 0, .98, -.2, .3, .38, .16, 0x9c6b42, 'xXzZYy'); if (o.cam) { B.box('metal', 0, 1.1, .17, .16, .1, .08, 0x333333, 'xXzZYy'); B.push(0, 1.15, .23, 0, Math.PI / 2); B.geo('metal', new THREE.CylinderGeometry(.035, .04, .07, 10), 0x111111); B.pop(); }
    B.cyl('paint', 0, 1.42, 0, .055, .06, .12, 9, SKIN); if (o.scarf) B.cyl('paint', 0, 1.42, 0, .09, .11, .09, 10, o.scarf);
    B.ball('paint', 0, 1.63, 0, .118, SKIN, 1.16, 14); B.ball('paint', 0, 1.615, .115, .02, 0xd39b75, 1.1, 6); for (const s of [-1, 1]) { B.ball('paint', s * .042, 1.645, .104, .013, 0x1a1210, 1, 6); B.box('paint', s * .042, 1.672, .106, .04, .008, .01, HAIR, 'Z'); B.ball('paint', s * .117, 1.625, 0, .025, SKIN, 1.3, 6); }
    B.box('paint', 0, 1.565, .102, .045, .008, .012, 0xa2503f, 'Z');
    const hc = o.hairC ?? HAIR; B.push(0, 1.67, -.018); B.geo('paint', new THREE.SphereGeometry(.128, 12, 8, 0, 6.3, 0, 1.55), hc); B.pop(); B.ball('paint', 0, 1.63, -.045, .108, hc, 1.05, 10);
    if (o.hair === 'bun') B.ball('paint', 0, 1.74, -.1, .058, hc, 1, 8); if (o.hair === 'long') { B.push(0, 1.52, -.075); B.geo('paint', cap(.085, .17), hc); B.pop(); }
    if (o.hat === 'cap') { B.cyl('paint', 0, 1.71, 0, .14, .125, .075, 14, o.hatC); B.box('paint', 0, 1.7, .13, .17, .015, .1, 0x1c1a16, 'xXzZYy'); }
    if (o.hat === 'flight') { B.push(0, 1.655, -.005); B.geo('paint', new THREE.SphereGeometry(.137, 12, 9, 0, 6.3, 0, 1.75), 0x5b3a20); B.pop(); for (const s of [-1, 1]) { B.push(s * .05, 1.725, .125, 0, 1.4); B.geo('metal', new THREE.CylinderGeometry(.04, .04, .03, 12), 0x9fb7b5); B.pop(); } }
    if (o.hat === 'bucket') { B.cyl('paint', 0, 1.7, 0, .105, .135, .1, 14, o.hatC); B.cyl('paint', 0, 1.69, 0, .14, .22, .03, 16, o.hatC); } if (o.hat === 'helmet') { B.push(0, 1.69, 0); B.geo('paint', new THREE.SphereGeometry(.145, 14, 8, 0, 6.3, 0, 1.6), o.hatC); B.pop(); B.cyl('paint', 0, 1.685, .02, .15, .165, .015, 14, o.hatC); }
  });
  const arm = s => { const p = part(B => { B.push(0, -.14, 0); B.geo('paint', cap(.05, .2), o.top); B.pop(); B.push(0, -.38, .02, 0, -.12); B.geo('paint', cap(.04, .2), o.skirt || o.apron ? SKIN : o.top); B.pop(); B.ball('paint', 0, -.55, .04, .048, SKIN, 1.2, 8); if (s > 0 && o.flag) { B.cyl('wood', 0, -.6, .08, .012, .012, 1.05, 6); B.box('paint', .15, .2, .08, .3, .2, .01, 0xf2b632, 'zZ'); } if (s > 0 && o.cane) B.cyl('wood', 0, -1.22, .14, .016, .016, .72, 6); }); p.position.set(s * .225, 1.36, 0); p.rotation.z = s * .1; return p; };
  const leg = s => { const p = part(B => { if (!o.skirt) { B.push(0, -.2, 0); B.geo('paint', cap(.075, .27), o.leg); B.pop(); } B.push(0, -.56, 0); B.geo('paint', cap(.055, .28), o.skirt ? SKIN : o.leg); B.pop(); B.box('paint', 0, -.82, .045, .1, .09, .26, o.shoe || 0x33261c, 'xXzZYy'); }); p.position.set(s * .09, .82, 0); return p; };
  const aL = arm(-1), aR = arm(1), lL = leg(-1), lR = leg(1); g.add(body, aL, aR, lL, lR); g.scale.setScalar(o.scale || 1); body.rotation.x = o.bend || 0; if (o.bend) { aL.position.z = aR.position.z = .16; }
  let greet = 0;
  g.userData = { greet() { greet = 2.6; }, tick(t, dt, speed) {
    const w = speed > 0 ? Math.sin(t * 6.2 * Math.min(1.2, speed)) * .55 : 0, idle = Math.sin(t * 1.7 + g.id) * .035; lL.rotation.x = w; lR.rotation.x = -w; aL.rotation.x = -w * .8 + idle; aR.rotation.x = (o.flag ? -.7 : o.cam && !speed ? -1.1 : w * .8) - idle; body.position.y = Math.abs(w) * .03 + idle * .12;
    if (greet > 0) { greet -= dt; aR.rotation.x = -2.6; aR.rotation.z = .3 + Math.sin(t * 9) * .32; } else aR.rotation.z = .1;
  } };
  return g;
}
