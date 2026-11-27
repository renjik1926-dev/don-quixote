'use strict';
// Main loop, title screen, new game / continue.

const TITLE = { sel: 0, t: 0, scene: null };
function toTitle() {
  Game.state = 'title'; Game.modals = []; Game.busy = 0; Game.cmd = null; Game.battle++; Game.fade = 0; Game.fadeTo = 0;
  TITLE.sel = hasSave() ? 1 : 0; Audio2.play('title');
}
function newGame() {
  Object.assign(Game, { flags: {}, inv: {}, words: {}, wordOrder: [], obey: {}, hearts: 6, maxHearts: 6, coins: 0, modals: [], toasts: [], busy: 0, player: null, libro: null, battle: Game.battle + 1 });
  Game.state = 'play';
  loadScreen('1A', 98, 132, 'down');
  runScript(introScript);
}
function titleOptions() { return [['Nueva partida', 'New game'], ...(hasSave() ? [['Continuar', 'Continue']] : []), ['Controles', 'Controls']]; }
function updateTitle() {
  if (Game.modals.length) { Game.modals[Game.modals.length - 1].update(1 / 60); return; }
  const n = titleOptions().length;
  if (hit('up')) { TITLE.sel = (TITLE.sel + n - 1) % n; Audio2.sfx('blip'); }
  if (hit('down')) { TITLE.sel = (TITLE.sel + 1) % n; Audio2.sfx('blip'); }
  if (hit('ok') || hit('attack')) {
    Audio2.unlock(); Audio2.sfx('select');
    const o = titleOptions()[TITLE.sel][0];
    if (o === 'Nueva partida') newGame();
    else if (o === 'Continuar') loadSave();
    else runScript(showControls);
  }
}
function drawTitle() {
  if (!TITLE.scene) {
    TITLE.scene = paint(512, 428, p => {
      for (let y = 0; y < 300; y++) p.rect(0, y, 512, 1, mix('#3a3a78', '#f4a868', y / 300));
      p.ell(256, 300, 60, 40, '#ffe08a');
      for (let y = 290; y < 428; y++) for (let x = 0; x < 512; x++) {
        const t = (y - 290) / 138, h = hash(x >> 2, y >> 2, 5);
        let c = mix('#9a8a4a', h > 0.6 ? '#b8944e' : '#a8843e', Math.min(1, t * 2.5));
        const mid = 256 + (y - 290) * 0.35, half = 6 + t * 70;   // a dusty road running toward the viewer
        if (Math.abs(x - mid) < half) c = h > 0.7 ? '#cdb07a' : '#c2a46c';
        else if (Math.abs(x - mid) < half + 2) c = '#8a6c3a';
        if (y > 300 && h > 0.985) c = '#5a7a3a';                  // tufts of dry grass
        p.px(x, y, c);
      }
      for (let x = 0; x < 512; x++) { const hh = 4 + Math.round(hash(x >> 3, 1, 9) * 5); p.rect(x, 290 - hh, 1, hh, '#7a6a5a'); } // far hills
    }, false);
    TITLE.mill = windmill(); TITLE.millS = half(TITLE.mill); TITLE.millXS = half(TITLE.millS);
    TITLE.rider = mounted(S_ROCI(), quijote({ dir: 'side', helmet: 'visor' }), RIDER_LEG);
    TITLE.donkey = donkey({ pack: '#a8322d', packStripe: '#e8b84a' }); TITLE.sancho = sancho({ dir: 'side' });
  }
  drawSprite(ctx, TITLE.scene, 0, 0, 1);
  const M = TITLE.mill, base = (s, x, y) => drawSprite(ctx, s, x - s.w / 2, y - s.h, 1);
  for (const x of [150, 360, 410]) base(TITLE.millXS, x, 289);   // far away: small, along the horizon
  for (const x of [96, 446]) base(TITLE.millS, x, 296);
  base(M, 40, 318); base(M, 486, 314);                             // close: full size
  const bob = Math.sin(Game.time * 2) * 1.5;
  drawSprite(ctx, TITLE.donkey, 118, 340 - TITLE.donkey.h * 2 + bob, 2);
  drawSprite(ctx, TITLE.sancho, 176, 346 - TITLE.sancho.h * 2 - bob, 2);
  drawSprite(ctx, TITLE.rider, 250 + Math.sin(Game.time) * 4, 380 - TITLE.rider.h * 2, 2);
  ctx.fillStyle = 'rgba(20,10,5,.55)'; ctx.fillRect(0, 28, 512, 92);
  txt('DON QUIJOTE', 256, 40, COL.gold, 32, 'center');
  txt('EL CABALLERO DE LA MANCHA', 256, 84, COL.paper, 8, 'center');
  txt('Aprende español en La Mancha', 256, 100, COL.en, 8, 'center');
  const opts = titleOptions();
  ctx.fillStyle = 'rgba(20,10,5,.7)'; ctx.fillRect(176, 132, 160, 16 + opts.length * 24);
  opts.forEach((o, i) => { const on = i === TITLE.sel; txt((on ? '▶ ' : '  ') + o[0], 188, 142 + i * 24, on ? COL.gold : COL.paper, 8); txt('   ' + o[1], 188, 152 + i * 24, COL.en, 8); });
  txt('Flechas + ESPACIO', 256, 410, COL.paper, 8, 'center');
  drawFade();
  for (const m of Game.modals) m.draw();
}

function drawFade() { if (Game.fade > 0) { ctx.globalAlpha = Game.fade; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH); ctx.globalAlpha = 1; } }
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!window.__manual) tick(dt);
  requestAnimationFrame(frame);
}
// test hooks: step the game by hand and simulate key presses (used for automated playtests)
window.__step = async (sec, keys = {}) => {
  window.__manual = true;
  for (let i = 0; i < sec * 60; i++) { for (const k in keys) held[k] = true; tick(1 / 60); for (let j = 0; j < 6; j++) await null; }
  for (const k in keys) held[k] = false;
  window.__manual = false;
};
window.__press = async (a, sec = 0.1) => { pressed[a] = true; await window.__step(sec); };
function tick(dt) {
  Game.time += dt;
  Audio2.tick();
  for (const tm of Game.timers) tm.t -= dt;
  const due = Game.timers.filter(tm => tm.t <= 0); Game.timers = Game.timers.filter(tm => tm.t > 0); due.forEach(tm => tm.r());
  const fs = dt / 0.3; Game.fade = Game.fade < Game.fadeTo ? Math.min(Game.fadeTo, Game.fade + fs) : Math.max(Game.fadeTo, Game.fade - fs);
  if (hit('mute')) { SETTINGS.music = !SETTINGS.music; Audio2.setMusic(SETTINGS.music); saveSettings(); }
  for (const m of Game.modals) m.t += dt;
  if (Game.state === 'title') { updateTitle(); drawTitle(); }
  else { update(dt); render(dt); }
}
function update(dt) {
  if (Game.modals.length) { Game.modals[Game.modals.length - 1].update(dt); return; }
  if (Game.trans) {
    Game.trans.t += dt;
    if (Game.trans.t >= Game.trans.dur) { Game.trans = null; const S = Game.scr; if (S.onEnter) runScript(S.onEnter, !S.onEnterFree); }
    return;
  }
  if (!Game.flags.sancho) Game.view = 'Q';
  else if (!Game.busy && hit('view')) { Game.view = Game.view === 'S' ? 'Q' : 'S'; Audio2.sfx('select'); }
  if (Game.scr.tick) Game.scr.tick(dt);
  updateFollowers(dt);
  if (!Game.busy) {
    if (hit('menu')) { runScript(openMenu); return; }
    if (hit('book')) { Audio2.sfx('select'); runScript(openJournal); return; }
    updatePlayer(dt);
  } else Game.prompt = null;
  for (const e of Game.ents) if (e.update) e.update(dt);
  Game.ents = Game.ents.filter(e => !e.dead);
  updateLibro(dt);
  if (!Game.busy) updateCommands(dt);
  for (const w of Game.waiters.slice()) {
    if (w.token !== Game.battle) { Game.waiters.splice(Game.waiters.indexOf(w), 1); w.res(false); }
    else if (!Game.ents.some(e => e.enemy && !e.dead && !e.passive)) { Game.waiters.splice(Game.waiters.indexOf(w), 1); w.res(true); }
  }
}
function render(dt) {
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  Game.shake = Math.max(0, Game.shake - dt);
  const sx = Game.shake > 0 ? Math.round((Math.random() * 2 - 1) * 3) : 0, sy = Game.shake > 0 ? Math.round((Math.random() * 2 - 1) * 2) : 0;
  if (Game.trans) {
    const tr = Game.trans, p = 1 - Math.pow(1 - tr.t / tr.dur, 3);
    const [vx, vy] = { east: [-1, 0], west: [1, 0], north: [0, 1], south: [0, -1] }[tr.side];
    ctx.drawImage(tr.snap, 0, HUD_H, VW, 384, Math.round(vx * p * VW), HUD_H + Math.round(vy * p * 384), VW, 384);
    renderWorld(Math.round(-vx * (1 - p) * VW), Math.round(-vy * (1 - p) * 384));
  } else renderWorld(sx, sy);
  if (!Game.busy && !Game.modals.length && !Game.trans) drawPrompt(Game.prompt, 0, 0);
  drawHUD();
  drawCommand(Game.cmd);
  drawToasts(dt);
  drawFade();
  for (const m of Game.modals) m.draw();
}

// start once the pixel font is ready (fallback after 2 s)
const fontReady = document.fonts ? document.fonts.load('8px "Press Start 2P"') : Promise.resolve();
Promise.race([fontReady, new Promise(r => setTimeout(r, 2000))]).catch(() => {}).then(() => { toTitle(); requestAnimationFrame(frame); });
