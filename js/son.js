// Tous les sons sont synthétisés ici : aucun fichier audio.
let c, sortie, echo, nappe, coupe = false;
try { coupe = localStorage.getItem('omnitheon.muet') === '1'; } catch {}
export const muet = () => coupe;
export function couper(v) { coupe = v; try { localStorage.setItem('omnitheon.muet', v ? '1' : '0'); } catch {} if (sortie) sortie.gain.setTargetAtTime(v ? 0 : .55, c.currentTime, .05); }
export function reveiller() {
  if (c) { if (c.state === 'suspended') c.resume().catch(() => {}); return; }
  try {
    c = new (window.AudioContext || window.webkitAudioContext)(); sortie = c.createGain(); sortie.gain.value = coupe ? 0 : .55;
    const lim = c.createDynamicsCompressor(); sortie.connect(lim); lim.connect(c.destination);
    const n = c.sampleRate * 2.2, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; }
    echo = c.createConvolver(); echo.buffer = b; const g = c.createGain(); g.gain.value = .32; echo.connect(g); g.connect(sortie);
  } catch { c = null; }
}
function note(f, d, { t = 0, type = 'sine', v = .2, att = .006, vers, rev = 1, det = 0 } = {}) {
  const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t; o.type = type; o.detune.value = det; o.frequency.setValueAtTime(f, T); if (vers) o.frequency.exponentialRampToValueAtTime(vers, T + d);
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + att); g.gain.exponentialRampToValueAtTime(.0001, T + d); o.connect(g); g.connect(sortie); if (rev) g.connect(echo); o.start(T); o.stop(T + d + .05);
}
function souffle(d, { t = 0, f = 1200, vers, q = 1, v = .2, type = 'bandpass', att = .004, rev = 1 } = {}) {
  const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(), T = c.currentTime + t; s.buffer = b; k.type = type; k.Q.value = q; k.frequency.setValueAtTime(f, T); if (vers) k.frequency.exponentialRampToValueAtTime(vers, T + d);
  g.gain.setValueAtTime(0, T); g.gain.linearRampToValueAtTime(v, T + att); g.gain.exponentialRampToValueAtTime(.0001, T + d); s.connect(k); k.connect(g); g.connect(sortie); if (rev) g.connect(echo); s.start(T);
}
const accord = (fs, o = {}) => fs.forEach((f, i) => note(f, o.d || 1.2, { ...o, t: (o.t || 0) + i * (o.pas ?? .07) }));
const S = {
  tap() { note(880, .07, { v: .07, type: 'triangle', rev: 0 }); souffle(.03, { f: 3200, v: .05, rev: 0 }); },
  prendre() { souffle(.12, { f: 1800, vers: 3600, v: .08 }); }, non() { note(190, .16, { type: 'square', v: .05, vers: 140, rev: 0 }); },
  pioche() { souffle(.13, { f: 2600, vers: 900, v: .11, q: .8 }); },
  pose() { note(95, .32, { v: .5, vers: 42 }); souffle(.16, { f: 420, v: .34, type: 'lowpass' }); note(1450, .22, { v: .04, type: 'triangle' }); },
  attaque() { souffle(.17, { f: 500, vers: 2600, v: .2, att: .08 }); },
  coup() { note(130, .3, { v: .6, vers: 36 }); souffle(.2, { f: 1500, vers: 260, v: .42, type: 'lowpass' }); note(2100, .3, { v: .05, type: 'square', vers: 1500 }); },
  gros() { S.coup(); note(62, .9, { v: .6, vers: 28 }); souffle(.7, { f: 700, vers: 90, v: .4, type: 'lowpass' }); },
  brise() { for (let i = 0; i < 7; i++) note(1600 + Math.random() * 2600, .13, { t: i * .028, v: .05, type: 'triangle' }); souffle(.42, { f: 3000, vers: 500, v: .28 }); note(80, .4, { v: .4, vers: 30 }); },
  fissure(i = 0) { souffle(.07, { f: 2400 - i * 500, v: .3 + i * .1, q: 1.6 }); souffle(.3 + i * .1, { t: .02, f: 900, vers: 200, v: .22 + i * .08, type: 'lowpass' }); note(120 - i * 18, .26, { v: .28 + i * .1, vers: 44 }); for (let k = 0; k < 3 + i * 2; k++) note(900 + Math.random() * 1500, .05, { t: .03 + k * .022, v: .035, type: 'square', rev: 0 }); },
  eclate() { note(70, 1.5, { v: .75, vers: 24 }); souffle(1.1, { f: 1500, vers: 70, v: .75, type: 'lowpass' }); souffle(.35, { f: 4200, vers: 900, v: .4 }); for (let k = 0; k < 22; k++) { const t = .12 + Math.random() ** 1.6 * 1.25; note(700 + Math.random() * 2600, .06, { t, v: .05 * (1.3 - t), type: 'triangle' }); souffle(.05, { t, f: 1200 + Math.random() * 2600, v: .1 * (1.4 - t), q: 2.5 }); } },
  soin() { accord([523, 659, 784, 1047], { d: .8, v: .08, type: 'sine' }); }, buff() { accord([392, 587, 784], { d: .5, v: .08, type: 'triangle', pas: .05 }); },
  foudre() { souffle(.09, { f: 6000, v: .6, type: 'highpass' }); souffle(1.3, { t: .04, f: 900, vers: 60, v: .8, type: 'lowpass' }); note(50, 1.1, { v: .5, vers: 26 }); },
  ferveur() { note(660, .28, { v: .06, vers: 990, type: 'triangle' }); }, tour() { accord([294, 440, 587], { d: 1.1, v: .1, type: 'triangle', pas: .09 }); }, tourAdv() { accord([220, 208, 165], { d: 1, v: .1, type: 'triangle', pas: .11 }); },
  territoire() { note(55, 2.4, { v: .4, vers: 82 }); souffle(1.9, { f: 200, vers: 2400, v: .22, att: .9 }); accord([165, 247, 330, 494], { d: 2.2, v: .07, pas: .16, t: .5 }); },
  dieu() { note(49, 2.2, { v: .5 }); accord([196, 247, 294, 392, 494, 587], { d: 2, v: .085, type: 'sawtooth', pas: .05, att: .12 }); souffle(1.2, { f: 300, vers: 5000, v: .16, att: .7 }); },
  lien() { accord([659, 880, 988, 1319, 1760], { d: 1.6, v: .075, pas: .12 }); }, pierre() { souffle(.6, { f: 400, vers: 1600, v: .22, q: 4 }); note(70, .5, { v: .35 }); },
  bannir() { note(300, 1, { v: .22, vers: 40, type: 'sawtooth' }); souffle(1, { f: 1800, vers: 100, v: .25 }); },
  gemme(i = 0) { const f = [392, 440, 523, 587, 784][i]; note(f, 1.3, { v: .16, type: 'triangle' }); note(f * 2, 1, { v: .06 }); }, sceau() { S.gros(); accord([392, 523, 659, 784, 1047, 1319], { d: 2.2, v: .1, pas: .05, t: .1 }); souffle(1.4, { f: 6000, v: .13, type: 'highpass', att: .1 }); },
  revele(r = 1) { souffle(.14, { f: 1500, vers: 4200, v: .12 }); accord([[523, 659], [523, 659, 784], [523, 659, 784, 1047], [523, 659, 784, 1047, 1319]][Math.min(3, r - 1)], { d: 1.1, v: .09, type: 'triangle', pas: .06, t: .06 }); },
  tic(f = 0) { note(f ? 1180 : 920, .05, { v: .1, type: 'triangle', rev: 0 }); souffle(.02, { f: 4200, v: .05, rev: 0 }); }, temps() { accord([392, 294], { d: .5, v: .12, type: 'triangle', pas: .12 }); },
  victoire() { [[392, 494, 587], [440, 554, 659], [523, 659, 784, 1047]].forEach((a, i) => accord(a, { d: i === 2 ? 2.6 : .5, v: .1, type: 'sawtooth', pas: .012, t: i * .3, att: .03 })); note(98, 2.4, { t: .6, v: .3 }); },
  defaite() { [[294, 349, 440], [277, 330, 415], [220, 262, 330]].forEach((a, i) => accord(a, { d: 1.7, v: .09, type: 'triangle', pas: .02, t: i * .55 })); },
  evolution() { accord([262, 330, 392, 523, 659, 784, 1047], { d: 1.6, v: .1, type: 'triangle', pas: .07 }); }, texte() { note(520 + Math.random() * 90, .035, { v: .025, type: 'square', rev: 0 }); },
};
export function son(n, ...a) { if (!c || coupe || c.state !== 'running') return; try { S[n]?.(...a); } catch {} }
const NAPPES = { c: [146.8, 220, 293.7, 370], t: [110, 164.8, 220, 277.2], a: [73.4, 110, 130.8, 207.7] };
let voulue = null, mus = true; export function musique(v) { mus = v; ambiance(voulue); }
export function ambiance(n) {
  voulue = n; if (!mus) n = null; if (!c) return; if (nappe) { const v = nappe; v.g.gain.setTargetAtTime(0, c.currentTime, .8); setTimeout(() => v.o.forEach(o => o.stop()), 4000); nappe = null; } if (!n) return;
  const g = c.createGain(), k = c.createBiquadFilter(); g.gain.value = 0; g.gain.setTargetAtTime(.05, c.currentTime, 1.6); k.type = 'lowpass'; k.frequency.value = 720; k.connect(g); g.connect(sortie); g.connect(echo);
  const o = NAPPES[n].flatMap((f, i) => [-5, 5].map(d => { const x = c.createOscillator(), a = c.createGain(), l = c.createOscillator(), la = c.createGain(); x.type = 'sawtooth'; x.frequency.value = f; x.detune.value = d; a.gain.value = .35; l.frequency.value = .05 + i * .023 + (d > 0 ? .01 : 0); la.gain.value = .25; l.connect(la); la.connect(a.gain); x.connect(a); a.connect(k); x.start(); l.start(); return { stop() { x.stop(); l.stop(); } }; }));
  nappe = { g, o };
}
