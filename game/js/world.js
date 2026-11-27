'use strict';
// World: game state, screens, entities, player, combat, transitions, scripts, saving.

const Game = {
  state: 'title', time: 0, timers: [], modals: [], toasts: [], busy: 0,
  scrId: null, scr: null, ents: [], player: null, libro: null, cmd: null, battle: 0, waiters: [],
  flags: {}, inv: {}, words: {}, wordOrder: [], obey: {}, hearts: 6, maxHearts: 6, coins: 0,
  fade: 0, fadeTo: 0, shake: 0, trans: null, prompt: null,
};
const FL = () => Game.flags;

// ---------------- scripts ----------------
async function runScript(fn, block = true) {
  if (block) Game.busy++;
  try { await fn(); } catch (e) { console.error(e); } finally { if (block) Game.busy--; if (!Game.busy && !Game.modals.length) saveGame(); }
}
async function fadeOut(s = 0.35) { Game.fadeTo = 1; await wait(s); }
async function fadeIn(s = 0.35) { Game.fadeTo = 0; await wait(s); }
function give(k, n = 1) { Game.inv[k] = (Game.inv[k] || 0) + n; }

// ---------------- entities ----------------
// prop: static thing with a sprite, optional solid box and an examine script
function prop(spr, x, y, o = {}) {
  const e = { kind: 'prop', spr, x, y, ...o };
  const s = typeof spr === 'function' ? spr(0) : spr;
  e.w = s ? s.w : (o.w || 32); e.h = s ? s.h : (o.h || 32);
  if (o.box === 'auto') e.box = { x: x + 2, y: y + e.h - Math.min(18, e.h / 2), w: e.w - 4, h: Math.min(18, e.h / 2) - 2 };
  else if (Array.isArray(o.box)) e.box = { x: x + o.box[0], y: y + o.box[1], w: o.box[2], h: o.box[3] };
  if (Array.isArray(o.hit)) e.hit = { x: x + o.hit[0], y: y + o.hit[1], w: o.hit[2], h: o.hit[3] };
  e.z = o.z ?? (y + e.h);
  return e;
}
// spot: invisible examinable area (wall features)
function spot(x, y, w, h, look) { return { kind: 'spot', x, y, w, h, hit: { x, y, w, h }, look, z: -1 }; }
// zone: walking into it runs a script (doors, stairs)
function zone(x, y, w, h, onEnter, o = {}) { return { kind: 'zone', x, y, w, h, rect: { x, y, w, h }, onEnter, z: -1, ...o }; }
function npc(id, x, y, o = {}) {
  return { kind: 'npc', npc: true, id, x, y, dir: o.dir || 'down', step: 0, anim: 0, h: 48, z: y, box: { x: x - 10, y: y - 10, w: 20, h: 10 }, ...o };
}

// ---------------- player ----------------
function makePlayer(x, y, dir) {
  return { x, y, dir, step: 0, anim: 0, atk: 0, atkHit: null, shield: false, inv: 0, kb: { x: 0, y: 0 }, h: 56, moving: false };
}
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const pBox = (x, y) => ({ x: x - 7, y: y - 8, w: 14, h: 8 });
const pBody = P => ({ x: P.x - 9, y: P.y - 34, w: 18, h: 34 });

function tileSolid(c, r) {
  const S = Game.scr;
  if (c < 0 || r < 0 || c > 15 || r > 11) return false;
  if (S.solidAt) { const v = S.solidAt(c, r); if (v !== undefined) return v; }
  if (S.ext) return false;
  const ch = S.map[r][c];
  if (r <= 1) return !(ch === 'u');
  return '#SWFHBPX'.includes(ch);
}
function blocked(rect, self) {
  const c0 = Math.floor(rect.x / T), c1 = Math.floor((rect.x + rect.w - 1) / T), r0 = Math.floor(rect.y / T), r1 = Math.floor((rect.y + rect.h - 1) / T);
  for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) if (tileSolid(c, r)) return true;
  for (const e of Game.ents) {
    if (e === self || e.ghost || e.hidden && e.hidden()) continue;
    const b = e.npc ? { x: e.x - 10, y: e.y - 10, w: 20, h: 10 } : e.box;
    if (b && rectsOverlap(rect, b)) return true;
  }
  return false;
}
function moveBody(o, dx, dy, boxFn) {
  if (dx) { const nb = boxFn(o.x + dx, o.y); if (!blocked(nb, o)) o.x += dx; }
  if (dy) { const nb = boxFn(o.x, o.y + dy); if (!blocked(nb, o)) o.y += dy; }
}

function updatePlayer(dt) {
  const P = Game.player;
  P.inv = Math.max(0, P.inv - dt); P.atk = Math.max(0, P.atk - dt);
  if (P.kb.x || P.kb.y) { moveBody(P, P.kb.x * dt, P.kb.y * dt, pBox); P.kb.x *= 0.85; P.kb.y *= 0.85; if (Math.abs(P.kb.x) + Math.abs(P.kb.y) < 8) P.kb = { x: 0, y: 0 }; }
  const asSancho = !!Game.flags.playSancho;
  P.shield = !!(held.shield && Game.inv.escudo && P.atk <= 0 && !asSancho);
  if (hit('attack') && Game.inv.lanza && P.atk <= 0 && !asSancho) { P.atk = 0.3; P.atkDone = false; Audio2.sfx('swing'); }
  let mx = (held.right ? 1 : 0) - (held.left ? 1 : 0), my = (held.down ? 1 : 0) - (held.up ? 1 : 0);
  if (P.atk > 0) { mx = 0; my = 0; }
  P.moving = !!(mx || my);
  if (P.moving && !P.shield) {
    if (mx && !my) P.dir = mx > 0 ? 'right' : 'left';
    else if (my && !mx) P.dir = my > 0 ? 'down' : 'up';
    else if (!(DIRV[P.dir][0] === mx || DIRV[P.dir][1] === my)) P.dir = my > 0 ? 'down' : 'up';
  }
  const spd = (P.shield ? 50 : 100) * (mx && my ? 0.71 : 1);
  moveBody(P, mx * spd * dt, my * spd * dt, pBox);
  // dodge roll (¡Esquiva!) and the balsam (heal)
  P.dodge = Math.max(0, (P.dodge || 0) - dt); P.dcd = Math.max(0, (P.dcd || 0) - dt);
  if (hit('dodge') && P.dcd <= 0 && P.atk <= 0) {
    const v = (mx || my) ? [mx, my] : DIRV[P.dir], n = Math.hypot(v[0], v[1]) || 1;
    P.dodge = 0.26; P.dcd = 0.65; P.dv = [v[0] / n, v[1] / n]; P.inv = Math.max(P.inv, 0.32); P.lastDodge = Game.time; Audio2.sfx('dodge');
  }
  if (P.dodge > 0) moveBody(P, P.dv[0] * 340 * dt, P.dv[1] * 340 * dt, pBox);
  if (hit('heal')) drinkBalsamo();
  updateCharge(P, dt);
  if (P.moving) { P.anim += dt * (P.shield ? 5 : 8); P.step = [-1, 0, 1, 0][Math.floor(P.anim) % 4]; } else { P.step = 0; P.anim = 0; }
  // attack hitbox (active in the middle of the thrust)
  if (P.atk > 0 && P.atk < 0.24 && !P.atkDone) {
    const [dx, dy] = DIRV[P.dir];
    const hb = dx ? { x: dx > 0 ? P.x + 6 : P.x - 42, y: P.y - 26, w: 36, h: 16 } : { x: P.x - 8, y: dy > 0 ? P.y - 8 : P.y - 66, w: 16, h: 40 };
    for (const e of Game.ents) if (e.enemy && !e.dead && rectsOverlap(hb, e.hurt())) { P.atkDone = true; enemyHit(e, P); break; }
  }
  // edge exits
  const S = Game.scr, ex = S.exits || {};
  const leave = (side, nx, ny) => { if (ex[side] && !Game.trans) { const t = typeof ex[side] === 'function' ? ex[side]() : ex[side]; if (t) startSlide(side, t, nx, ny); } };
  if (P.x < 4) { leave('west', 500, P.y); P.x = Math.max(P.x, 4); }
  if (P.x > 508) { leave('east', 12, P.y); P.x = Math.min(P.x, 508); }
  if (P.y < 20) { leave('north', P.x, 376); P.y = Math.max(P.y, 20); }
  if (P.y > 382) { leave('south', P.x, 40); P.y = Math.min(P.y, 382); }
  // zones
  if (!Game.trans) for (const e of Game.ents) if (e.kind === 'zone' && !(e.hidden && e.hidden()) && rectsOverlap(pBox(P.x, P.y), e.rect)) { runScript(e.onEnter); break; }
  // interaction
  Game.prompt = findInteract();
  if (Game.prompt && hit('ok')) { const e = Game.prompt; if (e.npc) faceTo(e, P); runScript(e.talk || e.look); }
  else if (S.canJump && hit('ok') && !(P.jump > 0)) { P.jump = 0.55; Audio2.sfx('dodge'); }
  if (P.jump > 0) P.jump = Math.max(0, P.jump - dt);
}
function findInteract() {
  const P = Game.player, [dx, dy] = DIRV[P.dir];
  const px = P.x + dx * 18, py = P.y - 8 + dy * 20;
  let best = null, bd = 1e9;
  for (const e of [...Game.ents, ...followers()]) {
    if (!(e.look || e.talk) || (e.hidden && e.hidden())) continue;
    const b = e.box && { x: e.box.x - 6, y: e.box.y - 10, w: e.box.w + 12, h: e.box.h + 16 };
    const r = e.hit || (e.npc ? { x: e.x - 12, y: e.y - 40, w: 24, h: 42 } : b || { x: e.x, y: e.y, w: e.w, h: e.h });
    const ddx = Math.max(r.x - px, 0, px - (r.x + r.w)), ddy = Math.max(r.y - py, 0, py - (r.y + r.h)), d = Math.hypot(ddx, ddy) + (e.hit ? 0 : 1) + (e.kind === 'libroP' ? 9.5 : 0); // El Libro only when nothing else is there
    if (d < 10 && d < bd) { bd = d; best = e; }
  }
  return best;
}
function faceTo(e, P) { const dx = P.x - e.x, dy = P.y - e.y; e.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
function hurtPlayer(n, from) {
  const P = Game.player;
  if (P.inv > 0) return;
  Game.hearts -= n; P.inv = 1.1; Audio2.sfx('hurt'); Game.shake = 0.25;
  const a = Math.atan2(P.y - from.y, P.x - from.x); P.kb = { x: Math.cos(a) * 260, y: Math.sin(a) * 260 };
  if (Game.hearts <= 0) runScript(onDeath);
}
async function onDeath() {
  Game.battle++; Game.cmd = null;
  Audio2.sfx('die');
  await fadeOut(0.6);
  Game.hearts = Game.maxHearts;
  const r = Game.scr.respawn || [Game.player.x, Game.player.y, 'down'];
  loadScreen(Game.scrId, ...r);
  await fadeIn(0.4);
  if (Game.flags.sancho && !Game.flags.playSancho) await say('sancho', '¡Ay, señor! ¡Hoy gana el encantador Frestón! ¡Otra vez!', 'Oh, sir! Today the enchanter Frestón wins! Again!');
  else await say('libro', '¡Ay! ¡Hoy gana el encantador Frestón! Otra vez, caballero.', 'Ouch! Today the enchanter Frestón wins! Again, knight.');
  if (Game.scr.onEnter) runScript(Game.scr.onEnter, false);
}

// ---------------- enemies ----------------
// Area 1 is the tutorial: enemies telegraph longer and stay stunned longer
function tutorialSlow() { return ((Game.scr && Game.scr.area) || 1) === 1 ? 1.35 : 1; }
function rat(x, y) {
  return {
    enemy: true, kind: 'enemy', x, y, hp: 2, st: 'wander', t: 1 + Math.random(), vx: 0, vy: 0, flash: 0, dir: 1,
    hurt() { return { x: this.x - 18, y: this.y - 24, w: 36, h: 24 }; },
    want() { return this.st === 'tele' ? 'defiende' : this.st === 'dazed' ? 'ataca' : null; },
    update(dt) {
      const P = Game.player; this.t -= dt; this.flash = Math.max(0, this.flash - dt);
      const toP = Math.atan2(P.y - this.y, P.x - this.x);
      if (this.st === 'wander') {
        if (this.t <= 0) {
          if (Math.hypot(P.x - this.x, P.y - this.y) < 230 && Math.random() < 0.75) { this.st = 'tele'; this.t = 0.85 * tutorialSlow(); this.aim = toP; }
          else { const a = Math.random() * 6.28; this.vx = Math.cos(a) * 40; this.vy = Math.sin(a) * 40; this.t = 0.8 + Math.random(); }
        }
        moveBody(this, this.vx * dt, this.vy * dt, (x, y) => ({ x: x - 10, y: y - 8, w: 20, h: 8 }));
      } else if (this.st === 'tele') {
        this.aim = Math.atan2(P.y - this.y, P.x - this.x);
        if (this.t <= 0) { this.st = 'lunge'; this.t = 0.42; this.vx = Math.cos(this.aim) * 270; this.vy = Math.sin(this.aim) * 270; }
      } else if (this.st === 'lunge') {
        const ox = this.x, oy = this.y;
        moveBody(this, this.vx * dt, this.vy * dt, (x, y) => ({ x: x - 10, y: y - 8, w: 20, h: 8 }));
        if (rectsOverlap(this.hurt(), pBody(P))) contact(this, 1);
        if (this.t <= 0 || (ox === this.x && oy === this.y)) { this.st = 'dazed'; this.t = 1.5 * tutorialSlow(); }
      } else if (this.st === 'dazed' || this.st === 'kb') {
        moveBody(this, this.vx * dt, this.vy * dt, (x, y) => ({ x: x - 10, y: y - 8, w: 20, h: 8 })); this.vx *= 0.85; this.vy *= 0.85;
        if (this.t <= 0) { this.st = 'wander'; this.t = 1.2 + Math.random() * 1.2; this.vx = this.vy = 0; }
      }
      if (Math.abs(this.vx) > 1) this.dir = this.vx > 0 ? 1 : -1;
      this.z = this.y;
    },
    onHit(P) { enemyHit(this, P); },
    draw(ox, oy) {
      const f = Math.floor(Game.time * (this.st === 'wander' ? 8 : 16)) % 2, s = (this.dir > 0 ? RAT : RAT_L)[f];
      const shake = this.st === 'tele' ? (Math.random() * 2 - 1) * 1.5 : 0;
      if (this.flash > 0 && Math.floor(this.flash * 20) % 2) return;
      shadow(this.x + ox, this.y + oy, 16);
      drawSprite(ctx, s, this.x - 23 + ox + shake, this.y - 29 + oy + HUD_H, 1);
      if (this.st === 'tele') txt('!', this.x + ox - 2, this.y + oy + HUD_H - 44, '#ff4a2a', 16);
      if (this.st === 'dazed') drawSprite(ctx, STARS, this.x - 10 + ox, this.y - 36 + oy + HUD_H + Math.sin(Game.time * 8), 1);
    },
  };
}
function bookEnemy(x, y) {
  return {
    enemy: true, kind: 'enemy', x, y, alt: 28, hp: 2, st: 'hover', t: 1.2 + Math.random(), vx: 0, vy: 0, flash: 0,
    hurt() { return { x: this.x - 16, y: this.y - 14 - this.alt, w: 32, h: 20 + (this.alt < 6 ? 6 : 0) }; },
    want() { return this.st === 'tele' ? 'defiende' : this.st === 'dazed' ? 'ataca' : null; },
    update(dt) {
      const P = Game.player; this.t -= dt; this.flash = Math.max(0, this.flash - dt);
      if (this.st === 'hover') {
        const a = Game.time * 0.9 + (this.seed || 0), tx = P.x + Math.cos(a) * 90, ty = P.y + Math.sin(a) * 60;
        this.x += (tx - this.x) * dt * 1.6; this.y += (clamp(ty, 90, 360) - this.y) * dt * 1.6; this.alt += (28 - this.alt) * dt * 4;
        if (this.t <= 0) { this.st = 'tele'; this.t = 0.95 * tutorialSlow(); }
      } else if (this.st === 'tele') {
        this.alt += (40 - this.alt) * dt * 5;
        if (this.t <= 0) { const a = Math.atan2(P.y - this.y, P.x - this.x); this.st = 'swoop'; this.t = 0.55; this.vx = Math.cos(a) * 300; this.vy = Math.sin(a) * 300; }
      } else if (this.st === 'swoop') {
        this.x += this.vx * dt; this.y += this.vy * dt; this.alt += (14 - this.alt) * dt * 8;
        this.x = clamp(this.x, 40, 472); this.y = clamp(this.y, 80, 360);
        if (rectsOverlap({ x: this.x - 14, y: this.y - 20, w: 28, h: 20 }, pBody(P))) contact(this, 1);
        if (this.t <= 0) { this.st = 'hover'; this.t = 1.6 + Math.random(); }
      } else if (this.st === 'dazed' || this.st === 'kb') {
        this.alt += (0 - this.alt) * dt * 8; this.x += this.vx * dt; this.y += this.vy * dt; this.vx *= 0.85; this.vy *= 0.85;
        if (this.t <= 0) { this.st = 'hover'; this.t = 1.4 + Math.random(); }
      }
      this.z = this.y + 4;
    },
    onHit(P) { enemyHit(this, P); },
    draw(ox, oy) {
      if (this.flash > 0 && Math.floor(this.flash * 20) % 2) return;
      shadow(this.x + ox, this.y + oy, 12);
      const flap = this.st === 'dazed' ? 1 : Math.floor(Game.time * (this.st === 'tele' ? 18 : 7)) % 2;
      drawSprite(ctx, BOOKF[flap], this.x - 18 + ox, this.y - 24 - this.alt + oy + HUD_H, 1);
      if (this.st === 'tele') txt('!', this.x + ox - 4, this.y - this.alt + oy + HUD_H - 46, '#ff4a2a', 16);
      if (this.st === 'dazed') drawSprite(ctx, STARS, this.x - 10 + ox, this.y - 32 + oy + HUD_H + Math.sin(Game.time * 8), 1);
    },
  };
}
// enemy touches the player during an attack: shield (facing it) blocks, otherwise it hurts
function contact(e, dmg) {
  const P = Game.player;
  if (e.st === 'dazed') return;
  const [dx, dy] = DIRV[P.dir], facing = dx * (e.x - P.x) + dy * (e.y - P.y) > 0;
  const a = Math.atan2(e.y - P.y, e.x - P.x);
  if (P.shield && facing) {
    Audio2.sfx('block'); e.st = 'dazed'; e.t = 2.2; e.vx = Math.cos(a) * 160; e.vy = Math.sin(a) * 160; Game.shake = 0.1;
    obey('defiende');
  } else {
    hurtPlayer(dmg, e); e.st = 'dazed'; e.t = 1.0; e.vx = Math.cos(a) * 80; e.vy = Math.sin(a) * 80;
  }
}
function enemyHit(e, P) {
  const a = Math.atan2(e.y - P.y, e.x - P.x);
  if (e.onStrike) return e.onStrike(P, a);
  if (e.st !== 'dazed') {
    Audio2.sfx('clank'); e.vx = Math.cos(a) * 120; e.vy = Math.sin(a) * 120; if (e.st === 'wander' || e.st === 'hover') e.t = Math.max(e.t, 0.3);
    if (!Game.flags.tipWait) { Game.flags.tipWait = 1; runScript(() => say('libro', '¡Ahora no! ¡Espera la orden: «{¡Ataca!|ataca}»!', 'Not now! Wait for the order: "Attack!"')); }
    return;
  }
  e.hp--; e.flash = 0.4; Audio2.sfx('hit'); Game.shake = 0.08;
  e.vx = Math.cos(a) * 220; e.vy = Math.sin(a) * 220; e.t = Math.max(e.t, 0.5);
  obey('ataca');
  if (e.hp <= 0) {
    e.dead = true; Audio2.sfx('die');
    Game.ents.push(puff(e.x, e.y));
    const r = Math.random();
    if (r < 0.35) Game.ents.push(pickup('corazon', e.x, e.y));
    else if (r < 0.7) Game.ents.push(pickup('maravedi', e.x, e.y));
  }
}
function obeyDirect(id) {
  Game.obey[id] = (Game.obey[id] || 0) + 1; if (Game.obey[id] % 3 === 0) starUp(id);
  Game.ents.push(floatText(Game.player.x, Game.player.y - 64, '¡Bien!', '#ffe08a'));
}
function drinkBalsamo() {
  if (!Game.inv.balsamo) return;
  if (Game.hearts >= Game.maxHearts) { Game.ents.push(floatText(Game.player.x, Game.player.y - 64, 'Vida llena', '#b8c8d8')); return; }
  Game.inv.balsamo--; if (Game.inv.balsamo <= 0) { delete Game.inv.balsamo; Game.inv.botella = 1; }
  Game.hearts = Math.min(Game.maxHearts, Game.hearts + 4); Audio2.sfx('drink'); starUp('balsamo');
  Game.ents.push(floatText(Game.player.x, Game.player.y - 64, '¡Bálsamo! +2 ♥', '#ff8a8a'));
}
function obey(id) {
  if (Game.cmd && Game.cmd.id === id && !Game.cmd.done) {
    Game.cmd.done = true; Game.obey[id] = (Game.obey[id] || 0) + 1;
    if (Game.obey[id] % 3 === 0) starUp(id);
    Game.ents.push(floatText(Game.player.x, Game.player.y - 64, '¡Bien!', '#ffe08a'));
  }
}
function puff(x, y) { return { kind: 'fx', x, y, t: 0, z: y, update(dt) { this.t += dt; if (this.t > 0.4) this.dead = true; }, draw(ox, oy) { const r = 4 + this.t * 40; ctx.globalAlpha = 1 - this.t / 0.4; ctx.fillStyle = '#f2ead8'; for (let i = 0; i < 6; i++) { const a = i * 1.05; ctx.fillRect(this.x + ox + Math.cos(a) * r - 2, this.y + oy + HUD_H - 10 + Math.sin(a) * r - 2, 4, 4); } ctx.globalAlpha = 1; } }; }
function floatText(x, y, s, c) { return { kind: 'fx', x, y, t: 0, z: 9999, update(dt) { this.t += dt; this.y -= dt * 20; if (this.t > 0.9) this.dead = true; }, draw(ox, oy) { txt(s, this.x + ox, this.y + oy + HUD_H, c, 8, 'center'); } }; }
function pickup(id, x, y) {
  return { kind: 'pickup', x, y, t: 0, z: y, update(dt) {
    this.t += dt; if (this.t > 10) this.dead = true;
    if (rectsOverlap(pBox(Game.player.x, Game.player.y), { x: this.x - 10, y: this.y - 12, w: 20, h: 14 })) {
      this.dead = true; Audio2.sfx('pickup');
      if (id === 'corazon') { Game.hearts = Math.min(Game.maxHearts, Game.hearts + 2); learn('corazon'); }
      else { Game.coins += 1; }
    }
  }, draw(ox, oy) { if (this.t > 7 && Math.floor(this.t * 8) % 2) return; drawSprite(ctx, half(iconFor(id)), this.x - 8 + ox, this.y - 16 + oy + HUD_H + Math.sin(this.t * 5) * 2, 1); } };
}
function shadow(x, y, r) { ctx.fillStyle = 'rgba(30,15,10,.25)'; ctx.beginPath(); ctx.ellipse(x, y + HUD_H - 1, r, r * 0.32, 0, 0, 7); ctx.fill(); }

// combat director: El Libro (and later Sancho) calls commands that match what enemies do
const CMD_PRIORITY = ['esquiva', 'defiende', 'espera', 'ataca'];
function updateCommands(dt) {
  if (Game.cmd) { Game.cmd.t += dt; if (Game.cmd.t > 1.5 && !Game.cmd.hold) Game.cmd = null; }
  if (!Game.flags.libro && !Game.flags.sancho) return;
  const wants = new Set(Game.ents.filter(e => !e.dead && e.want).map(e => e.want()).filter(Boolean));
  const want = CMD_PRIORITY.find(c => wants.has(c));
  if (want && (!Game.cmd || (Game.cmd.id !== want && Game.cmd.t > 0.35))) callCommand(want);
}
const CMD_NOTES = {
  defiende: ['¡DEFIENDE! = DEFEND!', ['The enemy is about to attack (look for the red "!").', 'HOLD [X] to raise your shield toward it.', 'A perfect block stuns the enemy.', '', 'The command is shouted in Spanish.', 'Listen, read, react!']],
  ataca: ['¡ATACA! = ATTACK!', ['The enemy is stunned (stars over its head).', 'PRESS [Z] to strike with your lance NOW.', 'Enemies only take damage when stunned.', '', 'Hitting at the wrong time just goes "¡Clanc!"']],
  esquiva: ['¡ESQUIVA! = DODGE!', ['A whip attack is coming. The shield can NOT stop it!', 'PRESS [SHIFT] (or [L]) to roll out of the way.', 'Roll with the arrow keys to choose the direction.', '', 'A dodged whip leaves the enemy stunned.']],
  espera: ['¡ESPERA! = WAIT!', ['Something harmless is coming: a mule!', "DON'T attack. Just wait and let it pass.", 'Hitting a friendly animal hurts you.', '', 'Not every order means "fight".']],
};
function callCommand(id) {
  Game.cmd = { id, t: 0 }; Audio2.sfx('command'); Voice.say(VOCAB[id].es, Game.flags.sancho ? 0.9 : 1.35, 1.1);
  if (!Game.words[id]) { learn(id); const N = CMD_NOTES[id]; if (N) runScript(() => note(N[0], N[1])); }
}

// ---------------- screens & transitions ----------------
function loadScreen(id, x, y, dir) {
  const S = SCREENS[id];
  Game.scrId = id; Game.scr = S; Game.cmd = null;
  // remember the command counts when a new area starts, so the end card can show this area's commands only
  if (S.area && Game.flags.obeyArea !== S.area && S.area > (Game.flags.obeyArea || 0)) { Game.flags.obeyArea = S.area; Game.flags.obeyBase = { ...Game.obey }; }
  if (!S._ground) S._ground = S.ext ? buildExterior(S.map, S.theme, S.views ? VIEW_PAL.Q : undefined) : buildInterior(S.map, THEMES[S.theme]);
  if (S.views && !S._groundS) S._groundS = buildExterior(S.map, S.theme, VIEW_PAL.S);
  Game.ents = S.make();
  if (!Game.player) Game.player = makePlayer(x, y, dir);
  Object.assign(Game.player, { x, y, dir: dir || Game.player.dir, kb: { x: 0, y: 0 }, atk: 0 });
  if (Game.libro) { Game.libro.x = x - 30; Game.libro.y = y - 40; }
  placeFollowers(x, y);
  Audio2.play(S.music);
  Game.flags.visited = Game.flags.visited || {};
  const first = !Game.flags.visited[id]; Game.flags.visited[id] = 1;
  if (S.word && first) learn(S.word);
  saveGame();
}
function startSlide(side, target, nx, ny) {
  const snap = document.createElement('canvas'); snap.width = VW; snap.height = VH;
  const g = snap.getContext('2d'); g.drawImage(cv, 0, 0);
  const P = Game.player, dir = P.dir;
  loadScreen(target, nx, ny, dir);
  Audio2.sfx('door');
  Game.trans = { side, snap, t: 0, dur: 0.55 };
}
async function goTo(id, x, y, dir) {
  Audio2.sfx('door');
  await fadeOut(0.3); loadScreen(id, x, y, dir); await fadeIn(0.3);
  const S = Game.scr; if (S.onEnter) runScript(S.onEnter, !S.onEnterFree);
}

// ---------------- saving ----------------
function saveGame() {
  if (Game.state !== 'play' || !Game.player) return;
  writeLS('dq-save-v1', { scr: Game.scrId, x: Game.player.x, y: Game.player.y, dir: Game.player.dir, flags: Game.flags, inv: Game.inv, words: Game.words, order: Game.wordOrder, obey: Game.obey, hearts: Game.hearts, max: Game.maxHearts, coins: Game.coins });
}
function hasSave() { return !!readLS('dq-save-v1'); }
function loadSave() {
  const s = readLS('dq-save-v1'); if (!s) return false;
  Object.assign(Game, { flags: s.flags || {}, inv: s.inv || {}, words: s.words || {}, wordOrder: s.order || [], obey: s.obey || {}, hearts: s.hearts || 6, maxHearts: s.max || 6, coins: s.coins || 0, modals: [], toasts: [], busy: 0, battle: Game.battle + 1 });
  Game.player = null; Game.libro = Game.flags.libro ? makeLibro() : null;
  Game.state = 'play';
  const S = SCREENS[s.scr] ? s.scr : '1A';
  const r = SCREENS[S].safe || [s.x, s.y];
  loadScreen(S, r[0], r[1], s.dir);
  if (Game.scr.onEnter && SCREENS[S].replayOnLoad) runScript(Game.scr.onEnter, false);
  return true;
}
function makeLibro() { return { x: 0, y: 0, t: 0 }; }
function updateLibro(dt) {
  const L = Game.libro, P = Game.player; if (!L) return;
  L.t += dt;
  const side = P.dir === 'left' ? 1 : -1, tx = P.x + side * 30, ty = P.y - 44;
  L.x += (tx - L.x) * Math.min(1, dt * 4); L.y += (ty - L.y) * Math.min(1, dt * 4);
}

// ---------------- render ----------------
function renderWorld(ox, oy) {
  const S = Game.scr, P = Game.player;
  drawSprite(ctx, (Game.view === 'S' && S._groundS) || S._ground, ox, oy + HUD_H, 1);
  const list = [];
  for (const e of Game.ents) if (!(e.hidden && e.hidden()) && e.kind !== 'zone' && e.kind !== 'spot') list.push(e);
  list.push({ kind: 'player', z: P.y });
  if (Game.libro) list.push({ kind: 'libro', z: Game.libro.y + 60 });
  for (const f of followers()) list.push(f);
  list.sort((a, b) => (a.z ?? 0) - (b.z ?? 0));
  for (const e of list) {
    if (e.kind === 'player') drawPlayer(ox, oy);
    else if (e.kind === 'libro') { const L = Game.libro; shadow(L.x + ox, L.y + 40 + oy, 8); drawSprite(ctx, LIBRO_FRAMES[Math.floor(L.t * 3) % 2], L.x - 18 + ox, L.y - 17 + Math.sin(L.t * 3) * 3 + oy + HUD_H, 1); }
    else if (e.draw) e.draw(ox, oy);
    else if (e.kind === 'npc') {
      if (e.update0) e.update0();
      const s = npcFrame(e.id, e.dir, e.step || 0); shadow(e.x + ox, e.y + oy, 11);
      drawSprite(ctx, s, e.x - 16 + ox, e.y - s.h + 3 + oy + HUD_H, 1);
    }
    else if (e.draw) e.draw(ox, oy);
    else if (e.spr) { const s = typeof e.spr === 'function' ? e.spr(Game.time) : e.spr; if (s) drawSprite(ctx, s, e.x + ox, e.y + oy + HUD_H, 1); }
  }
  if (S.overlay) S.overlay(ox, oy);
}
// during the vigil the armour lies on the trough (he keeps the helmet: it is tied on with ribbons)
function viewInv() { return Game.flags.vigilOn ? { ...Game.inv, coraza: 0, botas: 0, guantes: 0 } : Game.inv; }
function drawPlayer(ox, oy) {
  const P = Game.player;
  if (P.charge > 0) return drawCharge(ox, oy);
  if (Game.flags.playSancho) { if (P.inv > 0 && Math.floor(P.inv * 16) % 2) return; const s = npcFrame('sancho', P.dir, P.step); shadow(P.x + ox, P.y + oy, 11); drawSprite(ctx, s, P.x - 16 + ox, P.y - s.h + 3 + oy + HUD_H, 1); return; }
  if (P.inv > 0 && Math.floor(P.inv * 16) % 2) return;
  const attacking = P.atk > 0;
  const s = playerFrame(viewInv(), P.dir, attacking ? 0 : P.step, attacking || P.shield);
  const jy = P.jump > 0 ? Math.round(Math.sin((0.55 - P.jump) / 0.55 * Math.PI) * 18) : 0;
  const sx = P.x - 16 + ox, sy = P.y - s.h + 3 + oy + HUD_H - jy;
  shadow(P.x + ox, P.y + oy, 11);
  const [dx, dy] = DIRV[P.dir];
  const thrust = attacking ? Math.sin(Math.min(1, (0.3 - P.atk) / 0.15) * Math.PI / 2) * 14 : 0;
  const drawLance = () => {
    const L = LANCE[P.dir];
    if (dx) drawSprite(ctx, L, dx > 0 ? P.x + ox + thrust - 4 : P.x + ox - 32 - thrust, P.y - 26 + oy + HUD_H, 1);
    else drawSprite(ctx, L, P.x - 3 + ox + (dy > 0 ? -6 : 6), dy > 0 ? P.y - 20 + oy + HUD_H + thrust : P.y - 66 + oy + HUD_H - thrust, 1);
  };
  const drawShield = () => {
    if (dx) drawSprite(ctx, dx > 0 ? BIG_SHIELD : flipX(BIG_SHIELD), dx > 0 ? P.x + ox + 4 : P.x + ox - 26, P.y - 34 + oy + HUD_H, 1);
    else drawSprite(ctx, BIG_SHIELD, P.x - 11 + ox, P.y - (dy > 0 ? 30 : 40) + oy + HUD_H, 1);
  };
  if (attacking && P.dir === 'up') drawLance();
  if (P.shield && P.dir === 'up') drawShield();
  drawSprite(ctx, s, sx, sy, 1);
  if (attacking && P.dir !== 'up') drawLance();
  if (P.shield && P.dir !== 'up') drawShield();
}
