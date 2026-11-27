'use strict';
// Core: canvas, input, audio (sfx + music + Spanish voice), settings, saving.

const VW = 512, HUD_H = 44, VH = 384 + HUD_H, T = 32;
const cv = document.getElementById('game');
const ctx = cv.getContext('2d');
cv.width = VW; cv.height = VH;
ctx.imageSmoothingEnabled = false;

function fit() {
  const s = Math.max(1, Math.min(window.innerWidth / VW, (window.innerHeight - 8) / VH));
  const k = s >= 2 ? Math.floor(s) : s; // integer scale when there is room for it
  cv.style.width = Math.floor(VW * k) + 'px'; cv.style.height = Math.floor(VH * k) + 'px';
}
window.addEventListener('resize', fit); fit();

// ---------------- input ----------------
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down', ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'ok', Enter: 'ok', KeyE: 'ok', KeyZ: 'attack', KeyJ: 'attack', KeyX: 'shield', KeyK: 'shield',
  KeyC: 'book', Tab: 'book', KeyI: 'book', Escape: 'menu', KeyP: 'menu', KeyT: 'translate', KeyM: 'mute', Backspace: 'back', KeyQ: 'prevTab', KeyR: 'view', KeyF: 'charge', ShiftLeft: 'dodge', ShiftRight: 'dodge', KeyL: 'dodge', KeyH: 'heal', KeyV: 'heal',
};
const held = {}, pressed = {};
window.addEventListener('keydown', e => {
  const a = KEYMAP[e.code];
  if (!a) return;
  e.preventDefault();
  if (!held[a]) pressed[a] = true;
  held[a] = true;
  Audio2.unlock();
});
window.addEventListener('keyup', e => { const a = KEYMAP[e.code]; if (a) held[a] = false; });
window.addEventListener('blur', () => { for (const k in held) held[k] = false; });
function hit(a) { if (pressed[a]) { pressed[a] = false; return true; } return false; }
function clearPressed() { for (const k in pressed) pressed[k] = false; }

// ---------------- settings & save ----------------
const SETTINGS = Object.assign({ voice: true, music: true, sfx: true, english: true }, readLS('dq-settings') || {});
function readLS(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }
function writeLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: play without saving */ } }
function saveSettings() { writeLS('dq-settings', SETTINGS); }

// ---------------- audio ----------------
const Audio2 = {
  ac: null, master: null, musicGain: null, track: null, nextT: 0, step: 0,
  unlock() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ac.destination);
      this.musicGain = this.ac.createGain(); this.musicGain.gain.value = SETTINGS.music ? 0.32 : 0; this.musicGain.connect(this.master);
    } catch { this.ac = null; }
  },
  tone(freq, dur, type = 'square', vol = 0.2, when = 0, dest) {
    if (!this.ac) return;
    const t = this.ac.currentTime + when, o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(dest || this.master); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.2, when = 0) {
    if (!this.ac) return;
    const n = Math.floor(this.ac.sampleRate * dur), b = this.ac.createBuffer(1, n, this.ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ac.createBufferSource(), g = this.ac.createGain(); s.buffer = b; g.gain.value = vol;
    s.connect(g); g.connect(this.master); s.start(this.ac.currentTime + when);
  },
  sfx(name) {
    if (!SETTINGS.sfx || !this.ac) return;
    const T2 = this;
    ({
      blip: () => T2.tone(880, 0.03, 'square', 0.04),
      select: () => { T2.tone(660, 0.05, 'square', 0.1); T2.tone(990, 0.06, 'square', 0.1, 0.05); },
      swing: () => { T2.noise(0.08, 0.12); T2.tone(300, 0.08, 'triangle', 0.15); },
      hit: () => { T2.noise(0.1, 0.3); T2.tone(160, 0.12, 'square', 0.2); },
      clank: () => { T2.tone(1400, 0.08, 'square', 0.12); T2.tone(1900, 0.1, 'triangle', 0.1, 0.02); },
      block: () => { T2.tone(500, 0.06, 'square', 0.18); T2.tone(1000, 0.12, 'triangle', 0.15, 0.04); },
      hurt: () => { T2.tone(300, 0.08, 'square', 0.2); T2.tone(200, 0.15, 'square', 0.2, 0.07); },
      die: () => { T2.tone(400, 0.1, 'square', 0.15); T2.tone(250, 0.2, 'square', 0.15, 0.1); T2.noise(0.2, 0.15, 0.1); },
      pickup: () => [523, 659, 784, 1047].forEach((f, i) => T2.tone(f, 0.12, 'square', 0.12, i * 0.06)),
      found: () => [392, 523, 659, 784, 659, 784, 1047].forEach((f, i) => T2.tone(f, i === 6 ? 0.5 : 0.14, 'square', 0.12, i * 0.1)),
      word: () => { T2.tone(1175, 0.08, 'triangle', 0.15); T2.tone(1568, 0.16, 'triangle', 0.15, 0.08); },
      door: () => { T2.noise(0.15, 0.15); T2.tone(120, 0.2, 'triangle', 0.2); },
      wrong: () => { T2.tone(220, 0.15, 'square', 0.12); T2.tone(196, 0.25, 'square', 0.12, 0.12); },
      secret: () => [523, 554, 659, 698, 784, 831, 988, 1047].forEach((f, i) => T2.tone(f, 0.12, 'triangle', 0.14, i * 0.09)),
      command: () => { T2.tone(784, 0.07, 'square', 0.14); T2.tone(1047, 0.1, 'square', 0.14, 0.07); },
      horn: () => { T2.tone(220, 0.5, 'sawtooth', 0.1); T2.tone(330, 0.6, 'sawtooth', 0.08, 0.4); T2.tone(294, 0.8, 'sawtooth', 0.08, 0.9); },
      oink: () => { T2.tone(240, 0.08, 'sawtooth', 0.08); T2.tone(200, 0.1, 'sawtooth', 0.08, 0.1); },
      dodge: () => { T2.noise(0.12, 0.08); T2.tone(500, 0.1, 'triangle', 0.08); },
      whip: () => { T2.noise(0.05, 0.25); T2.tone(2000, 0.04, 'square', 0.1); },
      drink: () => [400, 500, 600, 800].forEach((f, i) => T2.tone(f, 0.1, 'triangle', 0.12, i * 0.08)),
      neigh: () => { for (let i = 0; i < 8; i++) T2.tone(700 - i * 40 + (i % 2) * 120, 0.06, 'sawtooth', 0.08, i * 0.05); },
      cluck: () => { T2.tone(900, 0.04, 'square', 0.06); T2.tone(700, 0.05, 'square', 0.06, 0.06); },
    }[name] || (() => {}))();
  },
  // tiny chiptune sequencer: tracks are [bpm, melody, bass] with note names ('-' = rest)
  play(name) {
    if (this.track === name) return;
    this.track = name; this.step = 0; this.nextT = this.ac ? this.ac.currentTime + 0.05 : 0;
  },
  tick() {
    if (!this.ac || !this.track || !SETTINGS.music) return;
    const tr = MUSIC[this.track]; if (!tr) return;
    const spb = 60 / tr.bpm / 2;
    while (this.nextT < this.ac.currentTime + 0.15) {
      const m = tr.mel[this.step % tr.mel.length], b = tr.bass[this.step % tr.bass.length];
      const w = this.nextT - this.ac.currentTime;
      if (m !== '-') this.tone(noteHz(m), spb * 0.9, tr.wave || 'square', 0.07, Math.max(0, w), this.musicGain);
      if (b !== '-') this.tone(noteHz(b), spb * 1.6, 'triangle', 0.16, Math.max(0, w), this.musicGain);
      this.nextT += spb; this.step++;
    }
  },
  setMusic(on) { if (this.musicGain) this.musicGain.gain.value = on ? 0.32 : 0; },
};
function noteHz(n) {
  const m = /^([A-G])(#?)(\d)$/.exec(n); if (!m) return 440;
  const idx = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0);
  return 440 * Math.pow(2, (idx + (+m[3] - 4) * 12 - 9) / 12);
}
const S = s => s.split(' ');
const MUSIC = {
  // D Phrygian-flavoured themes (a little Spanish colour)
  title: { bpm: 92, mel: S('D5 - F5 E5 D5 - A4 - C5 D5 E5 - F5 E5 D5 - D5 - F5 G5 A5 - G5 F5 E5 - F5 E5 D5 C5 D5 - - -'), bass: S('D3 - - - D3 - - - A2 - - - D3 - - - D3 - - - C3 - - - A2 - - - D3 - - -') },
  village: { bpm: 104, wave: 'triangle', mel: S('A4 - D5 - E5 F5 E5 D5 C5 - A4 - - - G4 A4 B4 - C5 D5 C5 B4 A4 - - - - - - - F5 - E5 D5 E5 - D5 C5 D5 - A4 - - - G4 - A4 - D5 - C5 - A4 - - - - - - -'), bass: S('D3 - A3 - D3 - A3 - C3 - G3 - C3 - G3 - A2 - E3 - A2 - E3 - D3 - A3 - D3 - - -') },
  inside: { bpm: 84, wave: 'triangle', mel: S('D5 - - E5 F5 - E5 - D5 - C5 - A4 - - - B4 - - C5 D5 - C5 - B4 - A4 - G4 - - -'), bass: S('D3 - - - A2 - - - G2 - - - A2 - - -') },
  battle: { bpm: 150, mel: S('D5 D5 F5 D5 E5 D5 C5 A4 D5 D5 F5 G5 A5 G5 F5 E5 D5 D5 F5 D5 E5 D5 C5 A4 B4 C5 D5 E5 F5 E5 D5 -'), bass: S('D3 D3 D3 D3 C3 C3 C3 C3 B2 B2 B2 B2 A2 A2 A2 A2') },
  night: { bpm: 72, wave: 'triangle', mel: S('A4 - - C5 B4 - A4 - E4 - - - F4 - E4 - D4 - E4 - F4 - G4 - A4 - - - - - - -'), bass: S('A2 - - - E2 - - - D2 - - - E2 - - -') },
  inn: { bpm: 112, wave: 'triangle', mel: S('E5 - D5 C5 B4 - C5 - A4 - - - E5 F5 E5 D5 C5 - B4 - A4 - - - G4 A4 B4 C5 D5 - E5 -'), bass: S('A2 - E3 - A2 - E3 - D3 - A3 - E3 - B2 -') },
  triumph: { bpm: 120, mel: S('D5 F5 A5 D6 - A5 D6 - - - C6 B5 A5 - G5 A5 - - - -'), bass: S('D3 - A3 - D3 - - - G3 - A3 - D3 - - -') },
};

// ---------------- Spanish voice (Web Speech API) ----------------
const Voice = {
  voice: null,
  pick() {
    if (!('speechSynthesis' in window)) return;
    const vs = speechSynthesis.getVoices();
    this.voice = vs.find(v => v.lang === 'es-ES') || vs.find(v => v.lang && v.lang.startsWith('es')) || null;
  },
  say(text, pitch = 1, rate = 0.9) {
    if (!SETTINGS.voice || !('speechSynthesis' in window)) return;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(plainText(text).replace(/\[[^\]]*\]/g, ''));
      u.lang = 'es-ES'; if (this.voice) u.voice = this.voice; u.rate = rate; u.pitch = pitch;
      speechSynthesis.speak(u);
    } catch { /* no voice available */ }
  },
};
if ('speechSynthesis' in window) { Voice.pick(); speechSynthesis.onvoiceschanged = () => Voice.pick(); }

// ---------------- small helpers ----------------
// Dialogue markup: {shown text|wordId} highlights a key word and teaches it; {text} just highlights.
function plainText(s) { return s.replace(/\{([^}|]+)\|[^}]+\}/g, '$1').replace(/[{}]/g, ''); }
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rectsOverlap = (a, b) => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
const wait = sec => new Promise(r => Game.timers.push({ t: sec, r }));
