/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
/* 環境音與音效：全部以 Tone.js 即時合成，不需任何音檔，離線可用。 */
export class Sound {
  constructor() { this.ready = false; this.on = true; this.vol = .7; this.night = 0; this.plane = 0; this.t = 0; }
  async start() {
    const T = window.Tone; if (this.ready || !T) return; await T.start(); this.ready = true;
    this.master = new T.Gain(this.on ? this.vol : 0).toDestination(); this.duck = new T.Gain(1).connect(this.master); const rev = new T.Reverb({ decay: 2.4, wet: .28 }).connect(this.duck);
    this.wind = new T.Gain(.05).connect(this.duck); const wf = new T.AutoFilter({ frequency: .09, baseFrequency: 180, octaves: 2.6 }).connect(this.wind).start(); new T.Noise('pink').connect(wf).start();
    this.leaf = new T.Gain(.012).connect(this.duck); const lf = new T.AutoFilter({ frequency: .21, baseFrequency: 2400, octaves: 1.4 }).connect(this.leaf).start(); new T.Noise('white').connect(lf).start();
    this.birds = new T.Gain(.16).connect(rev); this.bird = new T.FMSynth({ harmonicity: 1.6, modulationIndex: 3, envelope: { attack: .008, decay: .07, sustain: .1, release: .06 }, modulationEnvelope: { attack: .01, decay: .05, sustain: .2, release: .05 } }).connect(this.birds);
    this.insects = new T.Gain(0).connect(this.duck); for (const [f, r] of [[4300, 21], [4720, 16.5], [3650, 9]]) { const g = new T.Gain(.03).connect(this.insects), trem = new T.Tremolo({ frequency: r, depth: 1, spread: 0 }).connect(g).start(), slow = new T.Tremolo({ frequency: .32 + r * .01, depth: .85, spread: 60 }).connect(trem).start(); new T.Oscillator(f, 'triangle').connect(slow).start(); }
    this.prop = new T.Gain(0).connect(this.duck); this.pf = new T.Filter(420, 'lowpass').connect(this.prop); const chop = new T.Tremolo({ frequency: 23, depth: .7, spread: 0 }).connect(this.pf).start(); this.po = new T.Oscillator(58, 'sawtooth').connect(chop).start(); this.po2 = new T.Oscillator(87.5, 'sawtooth').connect(chop).start(); const pn = new T.Gain(.28).connect(chop); new T.Noise('brown').connect(pn).start();
    this.pluck = new T.PolySynth(T.Synth, { oscillator: { type: 'triangle' }, envelope: { attack: .005, decay: .5, sustain: .08, release: 1.1 }, volume: -12 }).connect(rev); this.radioBus = new T.Filter(1500, 'bandpass').connect(this.duck); this.radioS = new T.Synth({ oscillator: { type: 'square4' }, envelope: { attack: .03, decay: .1, sustain: .5, release: .2 }, volume: -8 }).connect(this.radioBus);
    this.thud = new T.MembraneSynth({ octaves: 2, pitchDecay: .02, volume: -8 }).connect(rev); this.noiseB = new T.Filter(1400, 'bandpass').connect(this.duck); this.ns = new T.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: .2, decay: .4, sustain: .5, release: 1.2 }, volume: -20 }).connect(this.noiseB); this.metal = new T.FMSynth({ harmonicity: 5.1, modulationIndex: 8, envelope: { attack: .001, decay: .5, sustain: 0, release: .4 }, volume: -16 }).connect(rev);
  }
  setVolume(v) { this.vol = v; this.apply(); } setOn(b) { this.on = b; this.apply(); }
  apply() { if (this.ready) this.master.gain.rampTo(this.on ? this.vol : 0, .2); }
  setDuck(b) { if (this.ready) this.duck.gain.rampTo(b ? .5 : 1, .5); }
  /** night 0..1；alt 公尺；dist 最近飛機距離；fly 是否親自駕駛 */
  update(dt, { night, alt, dist, fly, speed }) {
    if (!this.ready) return; this.t -= dt; if (this.t < 0) { this.t = .3; const near = Math.max(0, 1 - alt / 260); this.wind.gain.rampTo(.035 + Math.min(.12, alt / 1500) + Math.min(.06, speed / 6000), .6); this.leaf.gain.rampTo(.02 * near, .6); this.insects.gain.rampTo(night * near * .5, .8); this.birds.gain.rampTo((1 - night) * near * .16, .8); this.prop.gain.rampTo(fly ? .13 : Math.min(.12, 5 / Math.max(28, dist)), .4); this.po.frequency.rampTo(fly ? 50 + speed * .09 : 58, .4); }
    this.bt = (this.bt ?? 2) - dt; if (this.bt < 0) { this.bt = 1.6 + Math.random() * 5; if (night < .5) this.chirp(); }
  }
  chirp() { const now = Tone.now() + .02, b = 1900 + Math.random() * 1700, n = 2 + (Math.random() * 4 | 0); for (let i = 0; i < n; i++) { const t = now + i * (.1 + Math.random() * .03); this.bird.triggerAttackRelease(b * (1 + (i % 2) * .16), .05, t, .3 + Math.random() * .4); } }
  play(k) {
    if (!this.ready) return; const n = Tone.now() + .02, P = (l, d = .12, v = .5) => l.forEach((x, i) => this.pluck.triggerAttackRelease(x, .3, n + i * d, v));
    if (k === 'chime') P(['D5', 'A5', 'F#5']); else if (k === 'tap') P(['A5'], .1, .25); else if (k === 'stamp') { this.thud.triggerAttackRelease('C2', .1, n); P(['D5', 'F#5', 'A5', 'D6'], .09); } else if (k === 'wrong') P(['E4', 'D4'], .16, .35); else if (k === 'era') P(['D4', 'G4', 'A4', 'D5', 'G5'], .11, .45);
    else if (k === 'bell') { for (let i = 0; i < 6; i++) this.metal.triggerAttackRelease(i % 2 ? 2100 : 2350, .08, n + i * .07, .5); } else if (k === 'knock') { for (let i = 0; i < 3; i++) this.thud.triggerAttackRelease(i ? 'E3' : 'F3', .05, n + i * .17); } else if (k === 'gear') { for (let i = 0; i < 12; i++) this.metal.triggerAttackRelease(420 + (i % 3) * 60, .04, n + i * .11, .35); }
    else if (k === 'water') { this.noiseB.frequency.rampTo(900, 1); this.ns.triggerAttackRelease(5, n); } else if (k === 'wind') { this.noiseB.frequency.rampTo(2600, .5); this.ns.triggerAttackRelease(1.2, n); } else if (k === 'engine') { this.prop.gain.rampTo(.3, .3); this.po.frequency.rampTo(92, .8); this.t = 3; }
    else if (k === 'radio') { const M = [['G4', 1], ['A4', .5], ['C5', 1.5], ['A4', .5], ['G4', .5], ['E4', 2], ['D4', 1], ['E4', .5], ['G4', 1.5], ['E4', .5], ['D4', .5], ['C4', 2], ['E4', .5], ['G4', .5], ['A4', 1], ['C5', 1], ['D5', 1.5], ['C5', .5], ['A4', 1], ['G4', 3]]; let t = Math.max(n, this.rEnd || 0); if (t > n + .1) return; for (const [x, d] of M) { this.radioS.triggerAttackRelease(x, d * .3, t); t += d * .34; } this.rEnd = t; }
  }
}
