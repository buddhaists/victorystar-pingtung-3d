/*! © 2026 David Kao. Licensed under CC BY-NC-ND 4.0. SPDX-License-Identifier: CC-BY-NC-ND-4.0 */
/* 語音導覽：優先使用臺灣語音（zh-TW）；沒有語音時以字幕計時播放。 */
const FAV = [/HsiaoChen|曉臻/i, /HsiaoYu|曉雨/i, /YunJhe|雲哲/i, /Google.*(國語|臺灣|台灣)/i, /Mei-?Jia|美佳/i, /Hanhan|涵涵/i, /Yating|雅婷/i, /Zhiwei|志威/i];
const norm = l => (l || '').replace('_', '-').toLowerCase();
export class Narrator {
  constructor() { this.syn = window.speechSynthesis; this.on = true; this.rate = 1; this.voice = null; this.voices = []; this.want = null; this.tok = 0; this.fast = 0; this.q = null; this.onVoices = () => { }; if (this.syn) { this.scan(); this.syn.addEventListener?.('voiceschanged', () => this.scan()); } }
  scan() {
    const all = this.syn.getVoices(), tw = all.filter(v => norm(v.lang) === 'zh-tw' || norm(v.lang).startsWith('zh-hant-tw')); const rank = v => { const i = FAV.findIndex(r => r.test(v.name)); return i < 0 ? 50 : i; }; tw.sort((a, b) => rank(a) - rank(b)); this.voices = tw;
    this.other = all.filter(v => norm(v.lang).startsWith('zh') && !tw.includes(v)); this.voice = tw.find(v => v.voiceURI === this.want) || (!this.offline && tw[0]) || tw.find(v => v.localService) || tw[0] || null; this.onVoices();
  }
  setVoice(uri) { this.want = uri; this.voice = this.voices.find(v => v.voiceURI === uri) || this.voices[0] || null; }
  get usable() { return !!(this.syn && this.voice && this.on); }
  estimate(lines) { return lines.reduce((s, l) => s + this.dur(l), 0); }
  dur(l) { return (1.1 + l.length / 4.3) / this.rate; }
  /** 逐段播放。onLine(索引, 文字)；onEnd() 全部結束。 */
  speak(lines, { onLine, onEnd, from = 0 } = {}) { this.stop(); this.q = { lines, onLine, onEnd, i: from }; this.next(); }
  next() {
    const q = this.q; if (!q) return; if (q.i >= q.lines.length) { this.q = null; q.onEnd?.(); return; }
    const tok = ++this.tok, l = q.lines[q.i]; q.onLine?.(q.i, l); const go = () => { if (tok !== this.tok) return; clearTimeout(this.timer); q.i++; this.next(); };
    if (!this.usable) { this.timer = setTimeout(go, this.dur(l) * 1000); return; }
    const parts = l.match(/[^，。！？；：]+[，。！？；：」』]*/g).reduce((a, p) => { if (a.length && (a.at(-1) + p).length < 46) a[a.length - 1] += p; else a.push(p); return a; }, []); let k = 0;
    const say = () => {
      if (tok !== this.tok) return; if (k >= parts.length) return go(); const u = this.u = new SpeechSynthesisUtterance(parts[k++]); u.voice = this.voice; u.lang = 'zh-TW'; u.rate = this.rate * .98; let done = false; const t0 = performance.now(), fin = () => {
        if (done || tok !== this.tok) return; done = true; clearTimeout(this.timer); const used = performance.now() - t0, need = this.dur(u.text) * 1000;
        // 有些環境會立即回報播放完畢卻沒有出聲；改以字幕補足閱讀時間
        if (used < need * .22) { if (++this.fast === 3) this.onSilent?.(); this.timer = setTimeout(say, need - used); } else { this.fast = 0; say(); }
      };
      u.onend = fin; u.onerror = e => { if (done || tok !== this.tok || e.error === 'canceled' || e.error === 'interrupted') return; done = true; clearTimeout(this.timer); const loc = this.voices.find(v => v.localService && v !== this.voice); if (/network|synthesis|voice|language/.test(e.error || '') && loc && !this.offline) { this.offline = true; this.voice = loc; k--; say(); } else { this.timer = setTimeout(say, this.dur(u.text) * 1000); } };
      this.syn.speak(u); this.timer = setTimeout(() => { if (!done) { done = true; this.syn.cancel(); say(); } }, (this.dur(u.text) * 2.2 + 5) * 1000);
    }; say();
  }
  pause() { const q = this.q; this.halt(); if (q) this.held = q; } resume() { if (this.held) { this.q = this.held; this.held = null; this.next(); return true; } return false; }
  halt() { this.tok++; clearTimeout(this.timer); this.syn?.cancel(); this.q = null; } stop() { this.halt(); this.held = null; }
  /** 單句（人物對話、物件說明）。 */
  say(text) { this.speak([text]); }
}
