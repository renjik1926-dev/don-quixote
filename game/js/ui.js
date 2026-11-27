'use strict';
// UI: fonts, HUD, dialogue box, choices, word-tile puzzle, item fanfare, notes, toasts,
// command banner, El Cuaderno (journal), pause menu, title & end cards.

const FONT = '"Press Start 2P", monospace';
const COL = { ink: '#1a1410', paper: '#f2ead8', gold: '#e8b84a', muted: '#a89a80', en: '#b8c8d8', red: '#e05a4a', green: '#8ad07a' };
function font(px) { ctx.font = `${px}px ${FONT}`; }
function txt(s, x, y, col = COL.paper, px = 8, align = 'left') { font(px); ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = 'top'; ctx.fillText(s, Math.round(x), Math.round(y)); ctx.textAlign = 'left'; }
function box(x, y, w, h, fill = 'rgba(20,14,10,.95)', edge = COL.gold) {
  ctx.fillStyle = fill; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = edge; ctx.lineWidth = 2; ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.strokeStyle = 'rgba(242,234,216,.5)'; ctx.lineWidth = 1; ctx.strokeRect(x + 5.5, y + 5.5, w - 11, h - 11);
}
// markup → tokens: [{t, hl, id}] per word
function tokens(s) {
  const out = []; const re = /\{([^}|]+)(?:\|([^}]+))?\}|([^{]+)/g; let m;
  while ((m = re.exec(s))) {
    if (m[1]) m[1].split(/(\s+)/).forEach(w => w && out.push({ t: w, hl: true, id: m[2] }));
    else m[3].split(/(\s+)/).forEach(w => w && out.push({ t: w, hl: false }));
  }
  return out;
}
function wrapTokens(toks, maxW, px = 8) {
  font(px); const lines = [[]]; let w = 0;
  for (const tk of toks) {
    const tw = ctx.measureText(tk.t).width;
    if (/^\s+$/.test(tk.t)) { if (w > 0) { lines[lines.length - 1].push(tk); w += tw; } continue; }
    if (w + tw > maxW && w > 0) { const L = lines[lines.length - 1]; while (L.length && /^\s+$/.test(L[L.length - 1].t)) L.pop(); lines.push([]); w = 0; }
    lines[lines.length - 1].push(tk); w += tw;
  }
  return lines;
}
function drawLines(lines, x, y, lh, col, hlCol, limit = Infinity, px = 8) {
  font(px); ctx.textBaseline = 'top'; let n = 0;
  for (const L of lines) {
    let cx = x;
    for (const tk of L) {
      let s = tk.t; if (n + s.length > limit) s = s.slice(0, Math.max(0, limit - n)); n += tk.t.length;
      ctx.fillStyle = tk.hl ? hlCol : col; ctx.fillText(s, Math.round(cx), Math.round(y));
      const w = ctx.measureText(s).width;
      if (tk.hl && s.trim()) { ctx.fillRect(Math.round(cx), Math.round(y + px + 1), Math.ceil(w), 1); }
      cx += w;
      if (n >= limit) return;
    }
    y += lh;
  }
}
const lineChars = lines => lines.reduce((a, L) => a + L.reduce((b, t) => b + t.t.length, 0), 0);

// ---------------- modal stack ----------------
function pushModal(m) { return new Promise(res => { m.resolve = v => { Game.modals.splice(Game.modals.indexOf(m), 1); clearPressed(); res(v); }; m.t = 0; Game.modals.push(m); }); }

// ---------------- speakers ----------------
const SPEAKERS = {
  alonso: { name: 'ALONSO', pitch: 0.75, face: () => portrait(playerFrame(Game.inv, 'down', 0, true)) },
  quijote: { name: 'DON QUIJOTE', pitch: 0.75, face: () => portrait(playerFrame(Game.inv, 'down', 0, true)) },
  libro: { name: 'EL LIBRO', pitch: 1.35, face: () => guideBook() },
  ama: { name: 'EL AMA', pitch: 1.05, face: () => portrait(npcFrame('ama', 'down', 0)) },
  sobrina: { name: 'LA SOBRINA', pitch: 1.45, face: () => portrait(npcFrame('sobrina', 'down', 0)) },
  cura: { name: 'EL CURA', pitch: 0.65, face: () => portrait(npcFrame('cura', 'down', 0)) },
  barbero: { name: 'EL BARBERO', pitch: 0.9, face: () => portrait(npcFrame('barbero', 'down', 0)) },
  sanson: { name: 'SANSÓN', pitch: 1.1, face: () => portrait(npcFrame('sanson', 'down', 0)) },
  cide: { name: 'CIDE HAMETE', pitch: 0.6, face: () => portrait(npcFrame('cide', 'down', 0)) },
  rocinante: { name: 'ROCINANTE', pitch: 1, face: () => crop(horse({ coat: '#9c7a54', mane: '#5a4632', skinny: true }), 32, 0, 32, 32) },
};

// ---------------- dialogue ----------------
function say(who, es, en, o = {}) {
  const sp = SPEAKERS[who];
  for (const tk of tokens(es)) if (tk.id) learn(tk.id);
  if (!o.silent) Voice.say(es, sp ? sp.pitch : 1);
  const m = {
    who, es, en, sp, shown: 0, illus: o.illus,
    update(dt) {
      this.t += dt;
      const total = lineChars(this.esL || []);
      if (this.shown < total) { const prev = Math.floor(this.shown); this.shown += dt * 48; if (Math.floor(this.shown) !== prev && prev % 3 === 0) Audio2.sfx('blip'); }
      if (hit('ok') || hit('attack')) { if (this.shown < total) this.shown = total; else { Audio2.sfx('select'); this.resolve(); } }
      if (hit('translate')) { SETTINGS.english = !SETTINGS.english; saveSettings(); }
    },
    draw() {
      const hasFace = !!this.sp, tx = hasFace ? 94 : 22, maxW = 504 - tx - 22;
      this.esL = this.esL || wrapTokens(tokens(this.es), maxW);
      this.enL = this.enL || (this.en ? wrapTokens(this.en.split(/(\s+)/).filter(Boolean).map(w => ({ t: w, hl: false })), maxW) : []);
      const enL = SETTINGS.english ? this.enL : [];
      // the box grows to fit long lines (never shorter than the portrait)
      const h = Math.max(104, 26 + this.esL.length * 13 + (enL.length ? 6 + enL.length * 11 : 0) + 12);
      const y = (Game.player && Game.player.y > 250 && Game.state === 'play') ? HUD_H + 6 : VH - h - 6;
      if (this.illus) this.illus(y);
      box(8, y, 496, h);
      if (hasFace) { ctx.fillStyle = '#3a2a20'; ctx.fillRect(18, y + 14, 66, 66); const f = this.face || (this.face = this.sp.face()); drawSprite(ctx, f, 19 + (32 - f.w / 1) * 0, y + 15 + Math.max(0, (64 - f.h * 2) / 2), 2); txt(this.sp.name, 18, y + 86, COL.gold, 8); }
      drawLines(this.esL, tx, y + 14, 13, COL.paper, COL.gold, Math.floor(this.shown));
      const done = this.shown >= lineChars(this.esL);
      if (done && enL.length) drawLines(enL, tx, y + 20 + this.esL.length * 13, 11, COL.en, COL.en);
      if (done && Math.floor(this.t * 3) % 2) txt('▼', 488, y + h - 18, COL.gold);
      if (done && !SETTINGS.english && this.en) txt('[T] English', 404, y + h - 16, COL.muted, 8);
    },
  };
  return pushModal(m);
}
function choose(prompt, opts) {
  // prompt: [es, en] or null; opts: [[es, en], ...]
  if (prompt) Voice.say(prompt[0]);
  return pushModal({
    sel: 0,
    update() {
      if (hit('up')) { this.sel = (this.sel + opts.length - 1) % opts.length; Audio2.sfx('blip'); }
      if (hit('down')) { this.sel = (this.sel + 1) % opts.length; Audio2.sfx('blip'); }
      if (hit('ok') || hit('attack')) { Audio2.sfx('select'); this.resolve(this.sel); }
    },
    draw() {
      const h = 34 + opts.length * 26 + (prompt ? 18 : 0), y = VH - h - 6;
      box(96, y, 320, h);
      let yy = y + 14;
      if (prompt) { txt(prompt[0], 112, yy, COL.gold); yy += 18; }
      opts.forEach((o, i) => { const on = i === this.sel; txt((on ? '▶ ' : '  ') + o[0], 112, yy, on ? COL.paper : COL.muted); if (SETTINGS.english && o[1]) txt('   ' + o[1], 112, yy + 11, COL.en, 8); yy += 26; });
    },
  });
}

// word-tile puzzle: build an answer from tiles
function wordTiles(cfg) {
  // cfg: {prompt:[es,en], tiles:[[es,en]...], answer:[idx...], hint:[es,en]}
  Voice.say(cfg.prompt[0]);
  return pushModal({
    sel: 0, picked: [], wrongT: 0, cols: 3,
    update(dt) {
      this.wrongT = Math.max(0, this.wrongT - dt);
      const n = cfg.tiles.length + 1; // last cell = borrar
      const slots = cfg.slots || cfg.answer.length, check = cfg.check || (p => p.every((v, i) => v === cfg.answer[i]));
      if (hit('left')) this.sel = (this.sel + n - 1) % n;
      if (hit('right')) this.sel = (this.sel + 1) % n;
      if (hit('up')) this.sel = Math.max(0, this.sel - this.cols);
      if (hit('down')) this.sel = Math.min(n - 1, this.sel + this.cols);
      if (hit('back')) this.picked.pop();
      if (hit('menu')) this.resolve(false);
      if (hit('ok') || hit('attack')) {
        if (this.sel === cfg.tiles.length) { this.picked.pop(); Audio2.sfx('blip'); return; }
        if (this.picked.includes(this.sel)) return;
        this.picked.push(this.sel); Audio2.sfx('select'); Voice.say(cfg.tiles[this.sel][0]);
        if (this.picked.length === slots) {
          if (check(this.picked)) { Audio2.sfx('secret'); this.resolve(this.picked.slice()); }
          else { Audio2.sfx('wrong'); this.wrongT = 2.2; this.hintNow = typeof cfg.hint === 'function' ? cfg.hint(this.picked) : cfg.hint; this.picked = []; }
        }
      }
    },
    draw() {
      const y0 = HUD_H + 70, h = 250;
      box(40, y0, 432, h);
      txt(cfg.prompt[0], 256, y0 + 16, COL.gold, 8, 'center');
      if (SETTINGS.english) txt(cfg.prompt[1], 256, y0 + 30, COL.en, 8, 'center');
      // answer slots
      const nS = cfg.slots || cfg.answer.length, slotW = nS > 3 ? 92 : 120, totalW = nS * (slotW + 8) - 8; let sx = 256 - totalW / 2;
      for (let i = 0; i < nS; i++) {
        ctx.fillStyle = '#2a1d17'; ctx.fillRect(sx, y0 + 52, slotW, 26); ctx.strokeStyle = COL.gold; ctx.strokeRect(sx + 0.5, y0 + 52.5, slotW - 1, 25);
        if (this.picked[i] != null) txt(cfg.tiles[this.picked[i]][0], sx + slotW / 2, y0 + 61, COL.paper, 8, 'center');
        if (i < nS - 1) txt('+', sx + slotW + 1, y0 + 61, COL.gold);
        sx += slotW + 8;
      }
      // tiles
      cfg.tiles.forEach((tl, i) => {
        const cx = 60 + (i % this.cols) * 136, cy = y0 + 96 + Math.floor(i / this.cols) * 40, on = i === this.sel, used = this.picked.includes(i);
        ctx.fillStyle = used ? '#3a3028' : on ? '#7a4a28' : '#5a3a22'; ctx.fillRect(cx, cy, 128, 32);
        ctx.strokeStyle = on ? COL.gold : '#2a1d17'; ctx.lineWidth = 2; ctx.strokeRect(cx + 1, cy + 1, 126, 30);
        txt(tl[0], cx + 64, cy + 7, used ? COL.muted : COL.paper, 8, 'center');
        if (SETTINGS.english) txt(tl[1], cx + 64, cy + 19, used ? '#6a6050' : COL.en, 8, 'center');
      });
      const bi = cfg.tiles.length, bx = 60 + (bi % this.cols) * 136, by = y0 + 96 + Math.floor(bi / this.cols) * 40;
      ctx.fillStyle = this.sel === bi ? '#7a2a22' : '#4a2020'; ctx.fillRect(bx, by, 128, 32); txt('< borrar', bx + 64, by + 12, COL.paper, 8, 'center');
      if (this.wrongT > 0) { const hn = this.hintNow || cfg.hint; txt(hn[0], 256, y0 + h - 34, COL.red, 8, 'center'); if (SETTINGS.english) txt(hn[1], 256, y0 + h - 22, COL.en, 8, 'center'); }
      else txt('[ESPACIO] elegir  [RETROCESO] borrar  [ESC] salir', 256, y0 + h - 20, COL.muted, 8, 'center');
    },
  });
}

// "¡Has encontrado…!" fanfare
function found(itemId, wordId, es, en) {
  Audio2.sfx('found');
  const v = VOCAB[wordId] || {};
  const name = es || v.es || itemId, gloss = en || v.en || '';
  Voice.say('¡Has encontrado ' + name + '!');
  learn('hasEncontrado', true);
  if (wordId) learn(wordId, true);
  return pushModal({
    update() { if (this.t > 0.7 && (hit('ok') || hit('attack'))) this.resolve(); },
    draw() {
      ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, HUD_H, VW, 384);
      box(116, HUD_H + 96, 280, 172);
      txt('¡Has encontrado…!', 256, HUD_H + 112, COL.gold, 8, 'center');
      const ic = iconFor(itemId), sc = 3, bob = Math.sin(this.t * 4) * 2;
      ctx.globalAlpha = 0.3 + 0.2 * Math.sin(this.t * 6); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(256, HUD_H + 172, 40, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
      drawSprite(ctx, ic, 256 - ic.w * sc / 2, HUD_H + 172 - ic.h * sc / 2 + bob, sc);
      txt(name, 256, HUD_H + 226, COL.paper, 16 > name.length ? 16 : 8, 'center');
      if (SETTINGS.english) txt(gloss, 256, HUD_H + 248, COL.en, 8, 'center');
    },
  });
}

// English tutorial card (scaffolding)
function note(title, lines, o = {}) {
  return pushModal({
    update() { if (this.t > 0.4 && (hit('ok') || hit('attack'))) this.resolve(); },
    draw() {
      const h = 52 + lines.length * 14;
      const y = o.top ? HUD_H + 10 : HUD_H + 192 - h / 2;
      box(56, y, 400, h, 'rgba(26,36,60,.96)', '#8ab4e0');
      txt(title, 256, y + 14, '#ffe08a', 8, 'center');
      lines.forEach((l, i) => txt(l, 76, y + 34 + i * 14, COL.paper, 8));
      if (Math.floor(this.t * 3) % 2) txt('▼', 436, y + h - 16, '#8ab4e0');
    },
  });
}

// big centred line (story beats)
function banner(es, en, secs = 3) {
  Voice.say(es, 0.8, 0.85);
  return pushModal({
    update() { if (this.t > secs || (this.t > 0.8 && hit('ok'))) this.resolve(); },
    draw() {
      const a = Math.min(1, this.t * 2, (secs - this.t) * 2 + 0.2);
      ctx.globalAlpha = Math.max(0, a);
      ctx.fillStyle = 'rgba(20,10,5,.7)'; ctx.fillRect(0, HUD_H + 150, VW, 84);
      txt(es, 256, HUD_H + 168, COL.gold, 16, 'center');
      if (SETTINGS.english) txt(en, 256, HUD_H + 204, COL.en, 8, 'center');
      ctx.globalAlpha = 1;
    },
  });
}

// ---------------- toasts (journal entries) ----------------
function learn(id, quiet) {
  if (!VOCAB[id]) return;
  if (!Game.words[id]) {
    Game.words[id] = { stars: 1 }; Game.wordOrder.push(id);
    Game.toasts.push({ id, t: 0 }); Audio2.sfx('word');
  }
}
function starUp(id, n = 1) { if (!Game.words[id]) learn(id); Game.words[id].stars = Math.min(3, Game.words[id].stars + n); }
function drawToasts(dt) {
  let y = HUD_H + 6;
  for (const t of Game.toasts.slice(0, 3)) {
    t.t += dt;
    const v = VOCAB[t.id], a = Math.min(1, t.t * 4, (3.2 - t.t) * 2);
    ctx.globalAlpha = Math.max(0, a);
    const cut = (s, n) => s.length > n ? s.slice(0, n - 1) + '…' : s;
    // grow leftwards to fit the longer line (up to ~38 characters), so words aren't cut off
    const n = Math.min(38, Math.max(21, v.es.length + 2, v.en.length)), w = 36 + n * 7.6, x = 506 - w;
    ctx.fillStyle = 'rgba(20,14,10,.9)'; ctx.fillRect(x, y, w, 30); ctx.fillStyle = COL.gold; ctx.fillRect(x, y, 3, 30);
    drawSprite(ctx, half(iconFor(t.id)), x + 8, y + 7, 1);
    txt(cut('+ ' + v.es, n), x + 28, y + 6, COL.gold, 8); txt(cut(v.en, n), x + 28, y + 18, COL.en, 8);
    ctx.globalAlpha = 1; y += 34;
  }
  Game.toasts = Game.toasts.filter(t => t.t < 3.2);
}

// ---------------- HUD ----------------
function drawHUD() {
  ctx.fillStyle = '#1a1410'; ctx.fillRect(0, 0, VW, HUD_H); ctx.fillStyle = COL.gold; ctx.fillRect(0, HUD_H - 2, VW, 2);
  txt('-VIDA-', 12, 6, '#e03a3a', 8);
  for (let i = 0; i < Game.maxHearts / 2; i++) { const v = clamp(Game.hearts - i * 2, 0, 2); drawSprite(ctx, HEART_SPR[v], 12 + i * 13, 20, 1); }
  const slot = (x, label, id, on) => {
    ctx.fillStyle = COL.gold; ctx.fillRect(x - 2, 4, 38, 36); ctx.fillStyle = '#2a1d17'; ctx.fillRect(x, 6, 34, 32);
    if (on) drawSprite(ctx, iconFor(id), x + 1, 6, 1);
    txt(label, x + 2, 8, COL.gold, 8);
  };
  slot(126, 'Z', 'lanza', Game.inv.lanza && !Game.flags.playSancho); slot(170, 'X', 'escudo', Game.inv.escudo && !Game.flags.playSancho);
  if (Game.inv.balsamo) txt('H:bálsamo×' + Game.inv.balsamo, 12, 33, '#ff9a9a', 8);
  drawSprite(ctx, half(ITEMS.maravedi), 220, 8, 1); txt('×' + String(Game.coins).padStart(3, '0'), 238, 12, COL.paper, 8);
  drawSprite(ctx, half(ITEMS.cuaderno), 220, 25, 1);
  const CORE = AREA_CORE(curArea()), core = CORE.filter(k => Game.words[k]).length;
  txt(CORE.length ? core + '/' + CORE.length + '  +' + (Game.wordOrder.length - core) : Game.wordOrder.length + ' palabras', 238, 28, COL.paper, 8);
  const S = Game.scr;
  if (S) { txt('Área ' + curArea(), 340, 8, COL.muted, 8); txt(S.name, 340, 20, COL.gold, 8); }
  if (Game.flags.playSancho) txt('Eres Sancho', 340, 32, '#b8c8d8', 8);
  else if (Game.flags.sancho && Game.scr && Game.scr.views && !Game.flags.sane) txt(Game.view === 'S' ? 'Vista: Sancho [R]' : 'Vista: Quijote [R]', 340, 32, Game.view === 'S' ? '#b8c8d8' : COL.gold, 8);
  else txt('[C] cuaderno', 340, 32, COL.muted, 8);
}

// interaction hint above the player
function drawPrompt(ent, ox, oy) {
  if (!ent) return;
  const label = ent.npc || ent.kind === 'libroP' ? 'Hablar' : 'Examinar', P = Game.player;
  const w = 18 + (label.length + 2) * 8, x = clamp(P.x - w / 2, 4, VW - w - 4), y = HUD_H + P.y - P.h - 20 + oy;
  ctx.fillStyle = 'rgba(20,14,10,.85)'; ctx.fillRect(x, y, w, 14); txt('» ' + label, x + 4, y + 3, COL.paper, 8);
}

// ---------------- command banner ----------------
const CMD_STYLE = { ataca: ['rgba(160,40,30,.92)', '[Z]'], defiende: ['rgba(40,70,140,.92)', '[X]'], esquiva: ['rgba(40,120,70,.92)', '[SHIFT]'], espera: ['rgba(120,90,30,.92)', '(no ataques)'] };
const curArea = () => (Game.scr && Game.scr.area) || 1;
function drawCommand(cmd) {
  if (!cmd) return;
  const v = VOCAB[cmd.id], a = Math.min(1, cmd.t * 6);
  const sc = 1 + Math.max(0, 0.25 - cmd.t) * 2;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(256, HUD_H + 30); ctx.scale(sc, sc);
  ctx.fillStyle = CMD_STYLE[cmd.id][0]; ctx.fillRect(-110, -14, 220, 40);
  ctx.strokeStyle = COL.gold; ctx.lineWidth = 2; ctx.strokeRect(-108, -12, 216, 36);
  drawSprite(ctx, half(iconFor(cmd.id)), -100, -8, 1);
  txt(v.es.toUpperCase(), 10, -6, '#ffffff', 16, 'center');
  if (SETTINGS.english) txt(v.en + '  ' + CMD_STYLE[cmd.id][1], 10, 14, '#ffe08a', 8, 'center');
  ctx.restore();
}

// ---------------- El Cuaderno ----------------
function openJournal() {
  const tabs = ['Palabras', 'Mochila', 'Misión'];
  return pushModal({
    tab: 0, sel: 0, pickA: null, msg: null,
    items() { return ITEM_ORDER.filter(k => Game.inv[k]); },
    update(dt) {
      if (this.msg) { this.msg.t -= dt; if (this.msg.t <= 0) this.msg = null; }
      if (hit('book') || hit('menu') || hit('back')) { this.resolve(); return; }
      if (hit('left') || hit('prevTab')) { this.tab = (this.tab + 2) % 3; this.sel = 0; this.pickA = null; Audio2.sfx('blip'); }
      if (hit('right') || hit('nextTab') || hit('view')) { this.tab = (this.tab + 1) % 3; this.sel = 0; this.pickA = null; Audio2.sfx('blip'); }
      const n = this.tab === 0 ? Game.wordOrder.length : this.tab === 1 ? this.items().length : 0;
      if (n) { if (hit('up')) this.sel = (this.sel + n - 1) % n; if (hit('down')) this.sel = (this.sel + 1) % n; }
      if (hit('ok') || hit('attack')) {
        if (this.tab === 0 && n) { const v = VOCAB[Game.wordOrder[this.sel]]; Voice.say(v.es + '. ' + v.ex[0]); }
        if (this.tab === 1 && n) this.useItem(this.items()[this.sel]);
      }
    },
    useItem(k) {
      if (k === 'balsamo') { const h = Game.hearts; drinkBalsamo(); this.msg = Game.hearts > h ? { es: '¡Bálsamo! +2 corazones', en: 'Balsam! +2 hearts', t: 2 } : { es: 'Tienes la vida llena.', en: 'Your health is full.', t: 2 }; return; }
      if (k === 'pan' || k === 'pez') {
        if (Game.hearts >= Game.maxHearts) { this.msg = { es: 'No tienes hambre.', en: "You're not hungry.", t: 2 }; return; }
        Game.hearts = Math.min(Game.maxHearts, Game.hearts + (k === 'pez' ? 4 : 2)); if (--Game.inv[k] <= 0) delete Game.inv[k]; Audio2.sfx('pickup'); this.msg = k === 'pez' ? { es: '¡Qué rico! +2 corazones', en: 'Yummy! +2 hearts', t: 2 } : { es: '¡Qué rico! +1 corazón', en: 'Yummy! +1 heart', t: 2 }; return;
      }
      if (this.pickA == null) { this.pickA = k; Audio2.sfx('select'); this.msg = { es: 'Combinar ' + ITEM_NAME(k) + ' con…', en: 'Combine ' + ITEM_NAME(k) + ' with…', t: 99 }; return; }
      const a = this.pickA; this.pickA = null;
      const combo = COMBOS.find(c => (c[0] === a && c[1] === k) || (c[0] === k && c[1] === a));
      if (combo) { this.resolve(); runScript(combo[2]); }
      else { Audio2.sfx('wrong'); this.msg = { es: 'No se pueden combinar.', en: "They can't be combined.", t: 2 }; }
    },
    draw() {
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, VW, VH);
      box(12, 10, 488, VH - 20, '#2a1f18', COL.gold);
      ctx.fillStyle = '#efe4cc'; ctx.fillRect(22, 46, 468, VH - 84);
      txt('EL CUADERNO DE CIDE HAMETE', 256, 22, COL.gold, 8, 'center');
      tabs.forEach((t, i) => { const x = 40 + i * 150; ctx.fillStyle = i === this.tab ? '#efe4cc' : '#5a4030'; ctx.fillRect(x, 34, 140, 14); txt(t, x + 70, 37, i === this.tab ? '#2a1d17' : '#c9b89a', 8, 'center'); });
      const ink = '#2a1d17', mut = '#6b5a48', en = '#2f5d8a';
      if (this.tab === 0) {
        const ids = Game.wordOrder, CORE = AREA_CORE(curArea()), core = CORE.filter(k => Game.words[k]).length;
        txt(`Área ${curArea()}: ${core}/${CORE.length} clave · ${ids.length} en total`, 34, 56, mut, 8);
        const top = Math.max(0, Math.min(this.sel - 10, ids.length - 22));
        ids.slice(top, top + 22).forEach((id, j) => {
          const i = top + j, v = VOCAB[id], on = i === this.sel, y = 72 + j * 14;
          if (on) { ctx.fillStyle = '#d9c8a0'; ctx.fillRect(30, y - 2, 200, 13); }
          const lab = (v.core ? '◆ ' : '  ') + v.es; txt(lab.length > 20 ? lab.slice(0, 19) + '…' : lab, 34, y, v.kind === 'cmd' ? '#a8322d' : ink, 8);
          txt('★'.repeat(Game.words[id].stars) + '☆'.repeat(3 - Game.words[id].stars), 196, y, '#c9a227', 8);
        });
        const id = ids[this.sel];
        if (id) {
          const v = VOCAB[id];
          ctx.fillStyle = '#e6d8b8'; ctx.fillRect(244, 64, 236, 300);
          drawSprite(ctx, iconFor(id), 362 - 48, 74, 3);
          txt(v.es, 362, 180, ink, v.es.length > 14 ? 8 : 16, 'center');
          txt(v.en, 362, 204, en, 8, 'center');
          if (v.kind) txt({ verb: 'verbo', cmd: 'orden (combate)', grammar: 'gramática', phrase: 'frase', person: 'persona', noun: 'sustantivo' }[v.kind] || '', 362, 218, mut, 8, 'center');
          const exL = wrapTokens(tokens(v.ex[0]), 216), exE = wrapTokens(tokens(v.ex[1]), 216);
          drawLines(exL, 254, 240, 12, ink, ink); drawLines(exE, 254, 244 + exL.length * 12, 11, en, en);
          txt('★'.repeat(Game.words[id].stars) + '☆'.repeat(3 - Game.words[id].stars), 362, 320, '#c9a227', 16, 'center');
          txt('[ESPACIO] escuchar', 362, 348, mut, 8, 'center');
        } else txt('Todavía no hay palabras.', 256, 200, mut, 8, 'center');
      }
      if (this.tab === 1) {
        const it = this.items();
        if (!it.length) txt('La mochila está vacía.', 256, 200, mut, 8, 'center');
        it.forEach((k, i) => {
          const y = 62 + i * 36, on = i === this.sel;
          if (on || this.pickA === k) { ctx.fillStyle = this.pickA === k ? '#e8c87a' : '#d9c8a0'; ctx.fillRect(30, y - 2, 452, 34); }
          drawSprite(ctx, iconFor(k), 36, y, 1);
          txt(ITEM_NAME(k) + (Game.inv[k] > 1 ? ' ×' + Game.inv[k] : ''), 76, y + 6, ink, 8);
          const w = VOCAB[ITEM_WORD[k] || k]; if (w) txt(w.en, 76, y + 18, en, 8);
        });
        txt(this.pickA ? '[ESPACIO] elegir el segundo objeto' : '[ESPACIO] usar / combinar', 256, VH - 46, mut, 8, 'center');
      }
      if (this.tab === 2) {
        const QT = QUEST_TITLE[curArea()] || ['', ''];
        txt('Misión: ' + QT[0], 34, 58, '#a8322d', 8);
        txt('Quest: ' + QT[1], 34, 70, en, 8);
        ctx.fillStyle = '#e6d8b8'; ctx.fillRect(34, 86, 132, 232);
        drawSprite(ctx, playerFrame(Game.inv, 'down', 0), 52, 96, 3);
        (QUESTS[curArea()] || []).forEach((q, i) => {
          const ok = q.done(), y = 92 + i * 28;
          txt(ok ? '☑' : '☐', 184, y, ok ? '#3a7a3a' : mut, 8);
          txt(q.es, 200, y, ok ? ink : mut, 8); txt(q.en, 200, y + 11, en, 8);
        });
      }
      if (this.msg) { box(96, VH - 90, 320, 40); txt(this.msg.es, 256, VH - 78, COL.paper, 8, 'center'); if (SETTINGS.english) txt(this.msg.en, 256, VH - 66, COL.en, 8, 'center'); }
      txt('◀ ▶ pestañas   [C] cerrar', 256, VH - 32, COL.muted, 8, 'center');
    },
  });
}

// ---------------- pause menu ----------------
function openMenu() {
  const rows = () => [
    ['Continuar', 'Resume'],
    ['Voz: ' + (SETTINGS.voice ? 'sí' : 'no'), 'Spanish voice'],
    ['Música: ' + (SETTINGS.music ? 'sí' : 'no'), 'Music'],
    ['Inglés: ' + (SETTINGS.english ? 'sí' : 'no'), 'English help'],
    ['Controles', 'Controls'],
    ['Volver al título', 'Back to title'],
  ];
  return pushModal({
    sel: 0,
    update() {
      const n = rows().length;
      if (hit('menu') || hit('back')) return this.resolve();
      if (hit('up')) this.sel = (this.sel + n - 1) % n; if (hit('down')) this.sel = (this.sel + 1) % n;
      if (hit('ok') || hit('attack')) {
        Audio2.sfx('select');
        if (this.sel === 0) this.resolve();
        if (this.sel === 1) SETTINGS.voice = !SETTINGS.voice;
        if (this.sel === 2) { SETTINGS.music = !SETTINGS.music; Audio2.setMusic(SETTINGS.music); }
        if (this.sel === 3) SETTINGS.english = !SETTINGS.english;
        if (this.sel === 4) { this.resolve(); showControls(); }
        if (this.sel === 5) { this.resolve(); saveGame(); toTitle(); }
        saveSettings();
      }
    },
    draw() {
      ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(0, 0, VW, VH);
      box(136, 100, 240, 220); txt('PAUSA', 256, 116, COL.gold, 16, 'center');
      rows().forEach((r, i) => { const on = i === this.sel; txt((on ? '▶ ' : '  ') + r[0], 160, 150 + i * 26, on ? COL.paper : COL.muted, 8); if (SETTINGS.english) txt('   ' + r[1], 160, 161 + i * 26, COL.en, 8); });
    },
  });
}
function showControls() {
  return note('CONTROLES · CONTROLS', [
    'Flechas / WASD ...... moverse (move)',
    'ESPACIO / ENTER ..... hablar, examinar (talk, look)',
    'Z / J ............... atacar con la lanza (attack)',
    'X / K (mantener) .... defender con el escudo (shield)',
    'SHIFT / L ........... esquivar (dodge roll)',
    'H / V ............... beber el bálsamo (heal)',
    'C / TAB ............. el cuaderno (journal, bag, quest)',
    'T ................... inglés sí/no (English on/off)',
    'ESC / P ............. pausa (pause)',
  ]);
}
