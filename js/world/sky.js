/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
import * as THREE from 'three';
import { rng } from './builder.js';
import { cloudTex } from './textures.js';

const C = h => new THREE.Color(h), mix = (a, b, t) => a.clone().lerp(b, t);
// 關鍵時刻：[太陽高度角(度), 天頂, 地平線, 日光色, 日光強度, 環境強度]
const KEYS = [
  [-18, C(0x0a1230), C(0x24365c), C(0x8fa8dc), .0, .8], [-5, C(0x152348), C(0x8c5a63), C(0xff9a66), .0, .85],
  [3, C(0x3a5a92), C(0xf4a873), C(0xffa860), 2.2, .95], [16, C(0x3f7cc0), C(0xe6d6bd), C(0xffdcae), 3.3, .92], [50, C(0x2f74c4), C(0xc3dcea), C(0xfff3de), 3.9, .95],
];
export class Sky {
  constructor(scene, { shadow = 2048 } = {}) {
    this.scene = scene; this.hour = 9; this.night = 0;
    this.uni = { top: { value: C(0) }, hor: { value: C(0) }, sun: { value: new THREE.Vector3() }, sunCol: { value: C(0xffffff) }, night: { value: 0 } };
    this.dome = new THREE.Mesh(new THREE.SphereGeometry(9000, 32, 20), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uni,
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 d;uniform vec3 top,hor,sun,sunCol;uniform float night;
        float h(vec3 p){return fract(sin(dot(p,vec3(12.99,78.23,37.71)))*43758.5);}
        void main(){vec3 n=normalize(d);float y=max(n.y,0.);vec3 c=mix(hor,top,pow(smoothstep(0.,.75,y),.62));
        float s=max(dot(n,normalize(sun)),0.);c+=sunCol*(pow(s,900.)*4.+pow(s,60.)*.25+pow(s,8.)*.12)*(1.-night);
        vec3 m=normalize(vec3(-.45,.62,-.5));float k=dot(n,m);c+=night*(vec3(.9,.92,.85)*smoothstep(.99965,.9998,k)+vec3(.12,.15,.22)*pow(max(k,0.),90.));
        vec3 g=floor(n*230.);float r=h(g);c+=night*step(.9972,r)*vec3(.8,.85,1.)*smoothstep(.06,.4,y)*(.35+.65*fract(r*913.));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` }));
    this.dome.renderOrder = -10; this.dome.frustumCulled = false; scene.add(this.dome);
    scene.fog = new THREE.FogExp2(0xffffff, .00025);
    this.sun = new THREE.DirectionalLight(0xffffff, 3); this.sun.castShadow = shadow > 0; this.sun.shadow.mapSize.set(shadow || 1, shadow || 1);
    this.sun.shadow.bias = -.0004; this.sun.shadow.normalBias = .06; scene.add(this.sun, this.sun.target);
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a5c, 1); scene.add(this.hemi);
    this.clouds = []; const R = rng(12);
    for (let i = 0; i < 26; i++) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: cloudTex(30 + i % 4), transparent: true, depthWrite: false, fog: false, opacity: .8 }));
      const a = R() * 6.28, r = 1400 + R() * 4200; s.position.set(Math.cos(a) * r, 620 + R() * 700, Math.sin(a) * r); const k = 700 + R() * 1100; s.scale.set(k, k * .42, 1); s.renderOrder = -5; scene.add(s); this.clouds.push(s);
    }
    this.setHour(9);
  }
  setHour(h) {
    this.hour = h; const a = (h - 6) / 12 * Math.PI, el = Math.asin(Math.sin(a) * Math.sin(1.18)) * 180 / Math.PI;
    let i = 0; while (i < KEYS.length - 2 && el > KEYS[i + 1][0]) i++;
    const A = KEYS[i], B = KEYS[i + 1], t = THREE.MathUtils.clamp((el - A[0]) / (B[0] - A[0]), 0, 1);
    const top = mix(A[1], B[1], t), hor = mix(A[2], B[2], t), col = mix(A[3], B[3], t), I = A[4] + (B[4] - A[4]) * t, amb = A[5] + (B[5] - A[5]) * t;
    this.night = THREE.MathUtils.clamp((6 - el) / 12, 0, 1); const N = this.night;
    this.dir = new THREE.Vector3(Math.cos(a), Math.max(.05, Math.sin(el * Math.PI / 180)), .42 * Math.max(.3, Math.sin(a))).normalize();
    this.uni.top.value.copy(top); this.uni.hor.value.copy(hor); this.uni.sun.value.copy(this.dir); this.uni.sunCol.value.copy(col); this.uni.night.value = N;
    if (el < 1) { this.sun.color.set(0x9db6ee); this.sun.intensity = 1.5 * N; this.lightDir = new THREE.Vector3(-.45, .62, -.5).normalize(); } else { this.sun.color.copy(col); this.sun.intensity = I; this.lightDir = this.dir; }
    this.hemi.color.copy(mix(top, hor, .55)).lerp(C(0xffffff), .35 * (1 - N)); this.hemi.groundColor.set(0x9a8762).multiplyScalar(1 - N * .45); this.hemi.intensity = amb * (2.35 - N * .15);
    this.scene.fog.color.copy(hor); for (const s of this.clouds) s.material.color.copy(mix(hor, C(0xffffff), .65 * (1 - N))).multiplyScalar(1 - N * .72);
  }
  /** 讓陰影範圍跟著視線焦點移動。 */
  update(dt, cam, focus, range) {
    this.dome.position.copy(cam.position); for (const s of this.clouds) { s.position.x += dt * 5; if (s.position.x > 6000) s.position.x = -6000; }
    const sc = this.sun.shadow.camera; if (Math.abs(sc.right - range) > range * .15) { sc.left = sc.bottom = -range; sc.right = sc.top = range; sc.near = 10; sc.far = 1400; sc.updateProjectionMatrix(); }
    const g = range / 32; this.sun.target.position.set(Math.round(focus.x / g) * g, 0, Math.round(focus.z / g) * g); this.sun.position.copy(this.sun.target.position).addScaledVector(this.lightDir, 700);
  }
}
