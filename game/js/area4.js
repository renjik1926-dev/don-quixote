'use strict';
// ÁREA 4 — EL YELMO DE MAMBRINO (Part I, ch. 18 and 21). Rain, sheep "armies", the barber's basin.
// Screens: 4A camino con lluvia · 4B los rebaños · 4C el encuentro · 4D la discusión (mojón) · 4E cueva del pastor ★

// ---------------- people ----------------
Object.assign(NPC_PARAMS, {
  barberoR: { hat: 'basin', hatC: '#d9a441', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'stubble', top: '#efe3c8', lower: '#5a4632', apron: '#f2ead8', stripes: '#2f5d8a' },
  barberoQ: { hat: 'basin', hatC: '#f5c542', glint: true, hair: '#3b2a1e', angry: true, armour: { c: '#dde4ee', dark: '#8a97ab', shine: true }, lower: '#5c616b', prop: 'lance', pennant: '#2f5d8a' },
  pastor: { hat: 'brim', hatC: '#c9b48a', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'stubble', top: '#c9b48a', vest: '#e8dcc0', vestFur: true, shirt: '#c9b48a', lower: '#6b5a3a', prop: 'sling' },
  pastorViejo: { hat: 'brim', hatC: '#8b6a44', hair: '#c9c4ba', beard: '#e8e4da', beardStyle: 'long', old: true, top: '#8a7a5a', vest: '#e8dcc0', vestFur: true, shirt: '#c9b48a', lower: '#5a4a3a', prop: 'crook' },
});
Object.assign(SPEAKERS, {
  barbero2: { name: 'EL BARBERO', pitch: 1.2, face: () => portrait(npcFrame('barberoR', 'down', 0)) },
  pastor: { name: 'EL PASTOR', pitch: 0.75, face: () => portrait(npcFrame('pastorViejo', 'down', 0)) },
});
const COLORS = { rojo: '#c43a2e', azul: '#2f6ab0', amarillo: '#e8b82a', verde: '#3a8a3a', blanco: '#f2ead8', negro: '#2a2a30' };
Object.assign(CMD_STYLE, { alRojo: ['rgba(170,40,30,.94)', '!'], alAzul: ['rgba(40,80,170,.94)', '!'], alAmarillo: ['rgba(180,140,20,.94)', '!'], alMasGrande: ['rgba(90,70,120,.94)', '▲▲'], alMasPequeno: ['rgba(90,70,120,.94)', '▼'] });
const baa = () => { Audio2.tone(420, 0.22, 'sawtooth', 0.05); Audio2.tone(390, 0.28, 'sawtooth', 0.05, 0.08); };

// ---------------- art ----------------
Object.assign(SPR, {
  comb: () => paint(26, 14, p => { p.sRect(1, 2, 24, 5, '#2a2a30', 1.2); for (let x = 2; x < 25; x += 2) p.rect(x, 7, 1, 5, '#3a3a40'); }),
  scissors: () => paint(22, 22, p => { p.sLine(4, 18, 18, 4, '#c9d0d8', 2); p.sLine(4, 4, 18, 18, '#c9d0d8', 2); p.ell(4, 18, 3, 3, '#5c626c'); p.ell(18, 18, 3, 3, '#5c626c'); p.ell(4, 18, 1.4, 1.4, null); p.ell(18, 18, 1.4, 1.4, null); }),
  soap: () => paint(20, 14, p => { p.sRect(1, 2, 18, 10, '#f4efe2', 0.5); p.px(4, 4, '#ffffff'); p.ell(14, 9, 2, 1.4, '#e0dcd0'); }),
  razor: () => paint(24, 12, p => { p.sRect(1, 3, 12, 6, '#2a2a30', 1.2); p.sPoly([[12, 3], [23, 4], [23, 8], [12, 9]], '#c9d0d8', 1.2); }),
  towel: () => paint(26, 18, p => { p.sRect(1, 2, 24, 14, '#f2ead8', 0.5); p.rect(1, 12, 24, 2, '#2f5d8a'); for (let x = 2; x < 25; x += 3) p.px(x, 16, '#d9ccb0'); }),
  basinGround: () => ITEMS.bacia,
  wool: (c) => paint(34, 24, p => { for (const [x, y, r] of [[9, 14, 7], [17, 10, 8], [25, 14, 7], [17, 17, 7]]) p.sEll(x, y, r, r * 0.8, c, 0.6); }),
  campfire: (f) => paint(34, 26, p => { for (const [x, y] of [[6, 22], [28, 22]]) p.sLine(x, y, 17, 16, '#5a3a22', 3); for (let i = 0; i < 3; i++) { const x = 11 + i * 6, h = 8 + ((i + f) % 3) * 3; p.sEll(x, 18 - h / 2, 3.4, h / 2, '#ff8a2a', 0.5); p.ell(x, 19 - h / 3, 1.6, h / 3, '#ffe08a'); } }, false),
});
THEMES.cave = { floor: '#5a4a3a', wall: '#3e342a', panel: '#2e2620', top: '#16100c', kind: 'stone' };

// rain: darker sky, streaks; in Sancho's view everything is greyer
function rainOverlay(on = () => true) {
  return () => {
    if (!on()) return;
    const S = Game.view === 'S';
    ctx.fillStyle = S ? 'rgba(60,62,72,.26)' : 'rgba(40,52,96,.2)'; ctx.fillRect(0, HUD_H, VW, 384);
    ctx.strokeStyle = 'rgba(205,218,236,.55)'; ctx.lineWidth = 1; ctx.beginPath();
    for (let i = 0; i < 110; i++) { const x = (hash(i, 1, 3) * 600 + Game.time * 90) % 560 - 30, y = (hash(i, 2, 3) * 420 + Game.time * 430) % 420 - 20; ctx.moveTo(x, y + HUD_H); ctx.lineTo(x - 3, y + HUD_H + 9); }
    ctx.stroke();
  };
}
function puddle(x, y, rx = 22, ry = 8) {
  return { kind: 'puddle', x, y, z: 0, hit: { x: x - rx, y: y - ry - 4, w: rx * 2, h: ry * 2 + 8 },
    look: async () => {
      if (Game.view === 'S') return say('sancho', 'Es {un charco|charco}, señor. ¡Mis pies están mojados!', "It's a puddle, sir. My feet are wet!");
      await say('quijote', '¡Mira, Sancho! ¡Un lago de plata!', 'Look, Sancho! A silver lake!');
      await say('sancho', 'Pulse [R], señor... Es un charco.', "Press [R], sir... It's a puddle.");
    },
    draw(ox, oy) {
      const S = Game.view === 'S';
      ctx.fillStyle = S ? '#6a6458' : '#b8c8e0'; ctx.beginPath(); ctx.ellipse(x + ox, y + oy + HUD_H, rx, ry, 0, 0, 7); ctx.fill();
      ctx.fillStyle = S ? '#7a7466' : '#e8f0ff'; ctx.beginPath(); ctx.ellipse(x - rx * 0.3 + ox, y - 2 + oy + HUD_H, rx * 0.4, ry * 0.3, 0, 0, 7); ctx.fill();
      const r = (Game.time * 20 + x) % 14; ctx.strokeStyle = S ? 'rgba(90,86,76,.8)' : 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.ellipse(x + rx * 0.3 + ox, y + oy + HUD_H, r, r * 0.35, 0, 0, 7); ctx.stroke();
    } };
}

// ---------------- quests ----------------
QUEST_TITLE[4] = ['El yelmo de Mambrino', 'The Helmet of Mambrino'];
QUESTS[4] = [
  { es: 'luchar contra los «ejércitos»', en: 'fight the "armies"', done: () => !!F.flocksDone },
  { es: 'cargar contra el caballero del yelmo', en: 'charge the knight with the helmet', done: () => !!F.barberFell },
  { es: 'recoger las cosas del barbero', en: "collect the barber's things", done: () => !!F.kitDone },
  { es: '¿Oro o latón? (la discusión)', en: 'Gold or brass? (the argument)', done: () => !!F.argued },
  { es: '★ la lana del pastor', en: "(optional) the shepherd's wool", done: () => !!F.woolDone },
];

// ======================================================================
// 4A — EL CAMINO CON LLUVIA
// ======================================================================
SCREENS['4A'] = {
  area: 4, name: 'El camino con lluvia', ext: true, theme: 'g', music: 'night', views: true,
  map: ['gggggggggggggggg', 'gg,ggggggggg,ggg', 'gggggggggggggggg', 'ggggg,gggggggggg', 'gggggggggggggggg', '================', '================', 'gggggggggggggggg', 'ggg,gggggg,ggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '3C', east: '4B' },
  overlay: rainOverlay(),
  onEnter: async () => {
    if (F.intro4) return;
    F.intro4 = 1; await wait(0.5);
    await say('sancho', '¡Uf! {Llueve|llueve} mucho, señor. ¡Mi sombrero está mojado!', "Ugh! It's raining a lot, sir. My hat is wet!");
    await say('quijote', 'Un caballero no tiene miedo de la lluvia, Sancho.', "A knight isn't afraid of the rain, Sancho.");
    F.quest4 = 1; await banner('Misión: El yelmo de Mambrino', 'Quest: The Helmet of Mambrino', 2.4);
  },
  make: () => [
    puddle(120, 260), puddle(300, 140, 26, 9), puddle(400, 300, 18, 7), puddle(220, 320),
    prop(sprite('olive'), 30, 30, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 400, 40, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 60, 280, { box: [24, 50, 18, 10] }),
    prop(sprite('rock'), 260, 60, { box: 'auto' }), prop(sprite('bush'), 460, 230, { box: 'auto' }),
    prop(sprite('sign'), 150, 116, { box: [12, 22, 8, 8], look: look('El letrero dice: «Cuidado: rebaños de {ovejas|oveja}».', 'The sign says: "Careful: flocks of sheep".') }),
  ],
};

// ======================================================================
// 4B — LOS REBAÑOS (the sheep armies)
// ======================================================================
const FLOCK = { target: null };
const SIZE_K = { grande: 1.8, mediano: 1, pequeno: 0.6 };
function knightKey(color, size) {
  const k = `k_${color}_${size}`;
  if (!NPC_PARAMS[k]) {
    const c = COLORS[color], b = size === 'grande' ? { width: 9, torsoH: 15, legLen: 11, headRx: 8, headRy: 8 } : size === 'pequeno' ? { width: 5, torsoH: 9, legLen: 6, headRx: 6, headRy: 6.5, top0: 4 } : {};
    const ac = mix(c, '#9aa0a8', 0.35); NPC_PARAMS[k] = { hat: 'helm', hatC: ac, plume: c, armour: { c: ac, dark: shade(ac, -0.4), tabard: { c, mark: '#f5c542' } }, lower: shade(c, -0.3), prop: 'lance', pennant: c, shield: { c, rim: '#f5c542', mark: 'band', markC: '#f5c542', shape: 'heater' }, ...b };
  }
  return k;
}
const SHEEP_S = memo(c => sheep(c));
const _flipW = new WeakMap(); const flipC = s => { if (!_flipW.has(s)) _flipW.set(s, flipX(s)); return _flipW.get(s); };
function flockMember(x, y, color, size = 'mediano') {
  return {
    enemy: true, kind: 'enemy', flock: true, x, y, color, size, st: 'wander', t: Math.random() * 2, vx: 0, vy: 0, flash: 0, face: 1,
    hurt() { const s = SIZE_K[this.size]; return { x: this.x - 15 * s, y: this.y - 26 * s, w: 30 * s, h: 26 * s }; },
    update(dt) {
      this.t -= dt; this.flash = Math.max(0, this.flash - dt);
      if (this.st === 'flee') { this.x += this.vx * dt; this.y += this.vy * dt; if (this.x < -60 || this.x > 572) this.dead = true; }
      else {
        if (this.t <= 0) { const a = Math.random() * 6.28, go = Math.random() < 0.7; this.vx = go ? Math.cos(a) * 34 : 0; this.vy = go ? Math.sin(a) * 26 : 0; this.t = 0.6 + Math.random() * 1.4; }
        this.x = clamp(this.x + this.vx * dt, 50, 462); this.y = clamp(this.y + this.vy * dt, 160, 350);
      }
      if (Math.abs(this.vx) > 2) this.face = this.vx > 0 ? 1 : -1;
      this.z = this.y;
    },
    onStrike(P, a) {
      const T = FLOCK.target; if (!T || this.st === 'flee') return;
      const live = Game.ents.filter(e => e.flock && !e.dead && e.st !== 'flee');
      const sz = e => SIZE_K[e.size];
      const match = T.color ? this.color === T.color : T.size === 'max' ? sz(this) === Math.max(...live.map(sz)) : sz(this) === Math.min(...live.map(sz));
      if (!match) { Audio2.sfx('wrong'); baa(); this.flash = 0.3; this.vx = Math.cos(a) * 60; this.vy = Math.sin(a) * 40; Game.ents.push(floatText(this.x, this.y - 50, '¡Ese no!', '#ff8a6a')); return; }
      Audio2.sfx('hit'); baa(); Game.shake = 0.15; obeyDirect(T.cmd);
      const group = T.color ? live.filter(e => e.color === T.color) : [this];
      for (const e of group) { e.st = 'flee'; const dir = e.x < 256 ? -1 : 1; e.vx = dir * (150 + Math.random() * 40); e.vy = (Math.random() - 0.5) * 40; Game.ents.push(dust(e.x, e.y)); }
      FLOCK.target = null; Game.cmd = null;
    },
    draw(ox, oy) {
      if (this.flash > 0 && Math.floor(this.flash * 20) % 2) return;
      const s = SIZE_K[this.size];
      shadow(this.x + ox, this.y + oy, 12 * s);
      if (Game.view === 'S') {
        const sp = SHEEP_S(COLORS[this.color]), sc = this.size === 'grande' ? 2 : 1, spr = this.size === 'pequeno' ? half(sp) : sp, fl = this.face < 0;
        const img = fl ? flipC(spr) : spr;
        drawSprite(ctx, img, this.x - img.w * sc / 2 + ox, this.y - img.h * sc + 2 + oy + HUD_H, sc);
      } else {
        const f = npcFrame(knightKey(this.color, this.size), this.face > 0 ? 'right' : 'left', this.st === 'flee' || this.vx ? [-1, 1][Math.floor(Game.time * 6) % 2] : 0);
        drawSprite(ctx, f, this.x - 16 + ox, this.y - f.h + 3 + oy + HUD_H, 1);
      }
    },
  };
}
function slinger(x, y) {
  return { kind: 'slinger', x, y, z: y, st: 'idle', t: 1 + Math.random(),
    want() { return this.st === 'tele' ? 'defiende' : null; },
    update(dt) {
      if (this.gone) { this.y -= 60 * dt; if (this.y < -40) this.dead = true; return; }
      this.t -= dt;
      if (this.st === 'idle' && this.t <= 0) { this.st = 'tele'; this.t = 0.8; }
      else if (this.st === 'tele' && this.t <= 0) { const P = Game.player; Game.ents.push(stone(this.x, this.y - 30, P.x, P.y - 22, this)); this.st = 'idle'; this.t = 1.4 + Math.random() * 1.2; }
      this.z = this.y;
    },
    draw(ox, oy) { const f = npcFrame('pastor', 'down', 0); shadow(this.x + ox, this.y + oy, 10); drawSprite(ctx, f, this.x - 16 + ox + (this.st === 'tele' ? (Math.random() - 0.5) * 2 : 0), this.y - f.h + 3 + oy + HUD_H, 1); if (this.st === 'tele') txt('!', this.x - 4 + ox, this.y - f.h - 12 + oy + HUD_H, '#ff4a2a', 16); } };
}
async function flockBattle() {
  if (F.flocksDone) return;
  const token = ++Game.battle; F.flockOn = 1;
  const ok = () => token === Game.battle;
  if (!F.flockIntro) {
    F.flockIntro = 1;
    await say('quijote', '¡Mira, Sancho! ¡Dos {ejércitos|ejercito}! Con banderas rojas, azules y amarillas.', 'Look, Sancho! Two armies! With red, blue and yellow flags.');
    await say('sancho', '¿Ejércitos? Pulse [R], señor... ¡Son {ovejas|oveja}! Ovejas con pintura de colores.', 'Armies? Press [R], sir... They are sheep! Sheep with coloured paint.');
    await say('quijote', '¡No! ¡Es una gran batalla! ¡Vamos!', 'No! It is a great battle! Let\'s go!');
    await say('sancho', 'Ay, ay, ay... Bueno, yo digo cuál: «¡Ataca al {rojo|rojo}!», «¡Al más {grande|grande}!»...', 'Oh dear... Well, I\'ll say which one: "Attack the red one!", "The biggest one!"...');
    await note('Colores y tamaños', ['Sancho shouts WHICH one to attack:', '  ¡Ataca al rojo!     — the red one', '  ¡Ataca al azul!     — the blue one', '  ¡Ataca al amarillo! — the yellow one', '  ¡Al más grande! / ¡Al más pequeño! — biggest / smallest', 'Hit the right one and its squad runs away. [Z] to attack.']);
  }
  Audio2.play('battle');
  const waves = [
    { spawn: [['rojo', 3], ['azul', 3]], calls: ['alRojo', 'alAzul'] },
    { spawn: [['rojo', 2], ['azul', 2], ['amarillo', 2]], calls: ['alAmarillo', 'alAzul', 'alRojo'].sort(() => Math.random() - 0.5) },
    { sizes: true, calls: ['alMasGrande', 'alMasPequeno', 'alMasGrande', 'alMasPequeno'] },
  ];
  for (const w of waves) {
    if (!ok()) return;
    if (w.sizes) [['grande', 150, 220], ['mediano', 360, 240], ['pequeno', 250, 320], ['mediano', 120, 330]].forEach(([s, x, y], i) => Game.ents.push(flockMember(x, y, ['amarillo', 'rojo', 'azul', 'amarillo'][i], s)));
    else for (const [c, n] of w.spawn) for (let i = 0; i < n; i++) Game.ents.push(flockMember(80 + Math.random() * 350, 170 + Math.random() * 170, c));
    for (const cmd of w.calls) {
      await wait(0.8); if (!ok()) return;
      FLOCK.target = { cmd, color: { alRojo: 'rojo', alAzul: 'azul', alAmarillo: 'amarillo' }[cmd], size: { alMasGrande: 'max', alMasPequeno: 'min' }[cmd] };
      learn(cmd); learn({ alRojo: 'rojo', alAzul: 'azul', alAmarillo: 'amarillo', alMasGrande: 'grande', alMasPequeno: 'pequeno' }[cmd]); callCommand(cmd); Game.cmd.hold = true;
      while (FLOCK.target && ok()) await wait(0.05);
      if (!ok()) return;
    }
    const cleared = await untilClear(token); if (!cleared) return;
  }
  // the shepherds are angry: stones!
  Game.cmd = null;
  await say('sancho', '¡Cuidado, señor! ¡Los {pastores|pastor} tiran piedras! ¡Defiéndase!', 'Careful, sir! The shepherds are throwing stones! Defend yourself!');
  const sl = [slinger(110, 150), slinger(400, 150)]; Game.ents.push(...sl);
  await wait(12); if (!ok()) return;
  sl.forEach(s => s.gone = true); Game.cmd = null;
  F.flocksDone = 1; F.flockOn = 0; Audio2.play('night');
  await say('narr', 'Los pastores se van con sus ovejas. Don Quijote está en el suelo, muy mojado.', 'The shepherds leave with their sheep. Don Quijote is on the ground, very wet.');
  await say('sancho', '¡Señor! ¡Eran ovejas! ¡{Se lo dije|seLoDije}!', 'Sir! They were sheep! I told you so!');
  await say('quijote', '¡Es el encantador Frestón otra vez! Él convierte los ejércitos en ovejas.', 'It is the enchanter Frestón again! He turns armies into sheep.');
  Game.hearts = Math.max(Game.hearts, 2);
}
SCREENS['4B'] = {
  area: 4, name: 'Los rebaños', ext: true, theme: 'g', music: 'night', views: true, onEnterFree: true, replayOnLoad: true,
  respawn: [60, 200, 'right'], safe: [60, 200],
  map: ['gggggggggggggggg', 'gg,ggggggggggg,g', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', '================', '================', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'gggg,gg==gg,gggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg'],
  exits: { west: () => F.flockOn ? null : '4A', east: () => F.flocksDone ? '4C' : null },
  overlay: rainOverlay(),
  onEnter: flockBattle,
  make: () => [
    prop(sprite('olive'), 20, 0, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 440, -4, { box: [24, 50, 18, 10] }),
    prop(sprite('rock'), 30, 300, { box: 'auto' }), prop(sprite('rock'), 460, 290, { box: 'auto' }),
    zone(226, 370, 60, 14, () => goTo('4E', 256, 340, 'up'), { hidden: () => F.flockOn }),
    { kind: 'wall', box: { x: 480, y: 140, w: 32, h: 100 }, z: -1, hidden: () => F.flocksDone },
  ],
};

// ======================================================================
// 4C — EL ENCUENTRO (the barber and his basin)
// ======================================================================
const BARBER_DONKEY_R = donkey(), BARBER_DONKEY_L = flipX(BARBER_DONKEY_R);
const KIT = [
  { k: 'bacia', spr: 'basinGround', x: 250, y: 200, line: ['¡Es {la bacía|bacia}! Es {dorada|dorado} y muy {brillante|brillante}.', "It's the basin! It's golden and very shiny."] },
  { k: 'peine', spr: 'comb', x: 120, y: 160, line: ['Es {el peine|peine}. Es {negro|negro}.', "It's the comb. It's black."] },
  { k: 'tijeras', spr: 'scissors', x: 380, y: 170, line: ['Son {las tijeras|tijeras}. Son {grandes|grande}.', "They're the scissors. They're big."] },
  { k: 'jabon', spr: 'soap', x: 170, y: 300, line: ['Es {el jabón|jabon}. Es {blanco|blanco}.', "It's the soap. It's white."] },
  { k: 'navaja', spr: 'razor', x: 330, y: 310, line: ['Es {la navaja|navaja}. Es {negra|negro}: «negra», con -a.', "It's the razor. It's black: \"negra\", with -a."] },
  { k: 'toalla', spr: 'towel', x: 420, y: 250, line: ['Es {la toalla|toalla}. Es {blanca|blanco}: «blanca», con -a.', "It's the towel. It's white: \"blanca\", with -a."] },
];
function kitItem(it) {
  return prop(sprite(it.spr), it.x, it.y, { z: it.y + 16, hit: [-8, -8, 40, 32], hidden: () => !F.barberFell || F['kit_' + it.k], look: async () => {
    const wrong = KIT.filter(o => o.k !== it.k).sort(() => Math.random() - 0.5).slice(0, 2);
    const opts = [it, ...wrong].sort(() => Math.random() - 0.5);
    const k = await choose(['¿Qué es esto?', 'What is this?'], opts.map(o => [VOCAB[o.k].es, '']));
    if (opts[k] !== it) { Audio2.sfx('wrong'); return say('sancho', `No, señor. No es ${VOCAB[opts[k].k].es}. ¡Mire bien!`, `No, sir. It's not ${VOCAB[opts[k].k].en}. Look carefully!`); }
    F['kit_' + it.k] = 1; give(it.k); Audio2.sfx('pickup');
    await say(who(), it.line[0], it.line[1]); starUp(it.k);
    const n = KIT.filter(o => F['kit_' + o.k]).length;
    if (n === 2 && !F.noteAgree) { F.noteAgree = 1; learn('concordancia'); await note('Adjectives agree (concordancia)', ['el peine negro   —  la navaja negra', 'el jabón blanco  —  la toalla blanca', '', 'Masculine nouns take -o adjectives, feminine nouns -a.', 'Adjectives ending in -e (verde, grande) do not change.']); }
    if (n === KIT.length) { F.kitDone = 1; Audio2.sfx('found'); await say('sancho', '¡Ya tenemos todas las cosas del barbero! Vamos al este, señor.', "We have all the barber's things now! Let's go east, sir."); }
  } });
}
function barberEnt() {
  return {
    kind: 'barber', x: 120, y: 240, z: 240, t: 0, dir: 1, ang: 0,
    hidden: () => F.barberFell,
    update(dt) {
      this.ang += dt * 0.55; const tx = 256 + Math.cos(this.ang) * 170, ty = 250 + Math.sin(this.ang) * 70;
      this.dir = tx > this.x ? 1 : -1; this.x = tx; this.y = ty; this.z = this.y;
    },
    chargeBox() { return { x: this.x - 26, y: this.y - 50, w: 52, h: 50 }; },
    onCharge() {
      if (F.barberFell) return;
      F.barberFell = 1; Audio2.sfx('hit'); Game.shake = 0.4; Game.cmd = null;
      Game.ents.push(puff(this.x, this.y), runner(this.x, this.y));
      runScript(async () => {
        await say('barbero2', '¡Ay! ¡Socorro! ¡Un loco!', 'Ow! Help! A madman!');
        await say('narr', 'El barbero salta del burro y corre al campo. ¡Sus cosas caen al suelo!', 'The barber jumps off his donkey and runs into the field. His things fall to the ground!');
        await say('quijote', '¡Victoria! ¡El {yelmo de Mambrino|yelmoMambrino} es mío!', 'Victory! The Helmet of Mambrino is mine!');
        await say('sancho', 'Señor, vamos a recoger todo. Pero... ¿qué es cada cosa?', 'Sir, let\'s pick everything up. But... what is each thing?');
      });
    },
    draw(ox, oy) {
      const bob = Math.floor(Game.time * 8) % 2;
      shadow(this.x + ox, this.y + oy, 18);
      drawSprite(ctx, this.dir > 0 ? BARBER_DONKEY_R : BARBER_DONKEY_L, this.x - 24 + ox, this.y - 42 - bob + oy + HUD_H, 1);
      const f = npcFrame(Game.view === 'S' ? 'barberoR' : 'barberoQ', this.dir > 0 ? 'right' : 'left', 0);
      drawSprite(ctx, f, this.x - 16 + ox, this.y - f.h - 14 - bob + oy + HUD_H, 1);
      if (Game.view !== 'S') { const gx = this.x + (this.dir > 0 ? 8 : -10) + ox, gy = this.y - f.h - 10 + oy + HUD_H; ctx.fillStyle = '#fff6c8'; if (Math.floor(Game.time * 4) % 2) { ctx.fillRect(gx, gy - 3, 1, 7); ctx.fillRect(gx - 3, gy, 7, 1); } }
    },
  };
}
function runner(x, y) { return { kind: 'fx', x, y, z: y, update(dt) { this.x -= 140 * dt; if (this.x < -40) this.dead = true; this.z = this.y; }, draw(ox, oy) { const f = npcFrame('barberoR', 'left', [-1, 1][Math.floor(Game.time * 10) % 2]); drawSprite(ctx, f, this.x - 16 + ox, this.y - f.h + 3 + oy + HUD_H, 1); } }; }
SCREENS['4C'] = {
  area: 4, name: 'El encuentro', ext: true, theme: 'g', music: 'night', views: true,
  map: ['gggggggggggggggg', 'ggg,gggggggg,ggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', '================', '================', 'gggggggggggggggg', 'gg,ggggggggg,ggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '4B', east: () => F.kitDone ? '4D' : null },
  overlay: rainOverlay(),
  onEnter: async () => {
    if (F.barberFell) return;
    if (!F.intro4C) {
      F.intro4C = 1; await wait(0.4);
      await say('quijote', '¡Mira, Sancho! ¡Un caballero con un {yelmo|yelmoMambrino} de {oro|oro}! ¡Es el famoso yelmo de Mambrino!', 'Look, Sancho! A knight with a golden helmet! It is the famous Helmet of Mambrino!');
      await say('sancho', 'Pulse [R], señor. Es un {barbero|barbero} en su burro, con {una bacía|bacia} en la cabeza. ¡Por la lluvia!', "Press [R], sir. It's a barber on his donkey, with a basin on his head. Because of the rain!");
      await say('quijote', '¡Ese yelmo es para mí! ¡Rocinante, carga!', 'That helmet is for me! Rocinante, charge!');
    }
    callCommand('carga'); Game.cmd.hold = true;
  },
  make: () => [
    barberEnt(), ...KIT.map(kitItem),
    puddle(80, 120), puddle(440, 130, 18, 7),
    prop(sprite('olive'), 20, 290, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 440, 300, { box: [24, 50, 18, 10] }),
    { kind: 'wall', box: { x: 480, y: 140, w: 32, h: 100 }, z: -1, hidden: () => F.kitDone },
  ],
};

// ======================================================================
// 4D — LA DISCUSIÓN (¿oro o latón?), the rainbow, the mojón
// ======================================================================
const ROUNDS = [
  { who: 'quijote', prompt: ['Quijote: «El yelmo es ____ el sol.»', 'Quijote: "The helmet is shinier than the sun."'], tiles: [['más', 'more'], ['menos', 'less'], ['brillante', 'shiny'], ['barata', 'cheap'], ['que', 'than'], ['el sol', 'the sun']], slots: 4,
    check: p => p.join() === '0,2,4,5', hint: ['Usa «más» + adjetivo + «que» + el sol.', 'Use "más" + adjective + "que" + el sol.'], say: ['¡El yelmo es más brillante que el sol!', 'The helmet is shinier than the sun!'] },
  { who: 'sancho', prompt: ['Sancho: «La bacía es ____ un yelmo.»', 'Sancho: "The basin is cheaper than a helmet."'], tiles: [['más', 'more'], ['barato', 'cheap (m.)'], ['barata', 'cheap (f.)'], ['que', 'than'], ['un yelmo', 'a helmet'], ['dorada', 'golden']], slots: 4,
    check: p => p.join() === '0,2,3,4', hint: p => p[1] === 1 ? ['«La bacía» es femenina: «barata».', '"La bacía" is feminine: "barata".'] : ['Usa «más» + adjetivo + «que» + un yelmo.', 'Use "más" + adjective + "que" + un yelmo.'], say: ['¡La bacía es más barata que un yelmo!', 'The basin is cheaper than a helmet!'] },
  { who: 'quijote', prompt: ['Quijote: «Rocinante es ____ el Rucio.»', 'Quijote: "Rocinante is bigger than el Rucio."'], tiles: [['menos', 'less'], ['más', 'more'], ['pequeño', 'small'], ['grande', 'big'], ['que', 'than'], ['negro', 'black']], slots: 3,
    check: p => p.join() === '1,3,4', hint: ['Rocinante es alto: «más grande que».', 'Rocinante is tall: "más grande que".'], say: ['¡Rocinante es más grande que el Rucio!', 'Rocinante is bigger than el Rucio!'] },
  { who: 'sancho', prompt: ['Sancho: «El Rucio es ____ Rocinante.» (2 respuestas)', 'Sancho: "El Rucio is smaller / less big than Rocinante." (2 answers)'], tiles: [['más', 'more'], ['menos', 'less'], ['pequeño', 'small'], ['pequeña', 'small (f.)'], ['grande', 'big'], ['que', 'than']], slots: 3,
    check: p => ['0,2,5', '1,4,5'].includes(p.join()), hint: p => p[1] === 3 ? ['«El Rucio» es masculino: «pequeño».', '"El Rucio" is masculine: "pequeño".'] : ['«más pequeño que» o «menos grande que».', '"más pequeño que" or "menos grande que".'], say: ['Sí, el Rucio es más pequeño que Rocinante... ¡pero es más simpático!', 'Yes, el Rucio is smaller than Rocinante... but he is nicer!'] },
];
async function argument() {
  if (F.argued) return;
  await say('sancho', 'Señor, ¿de verdad es un yelmo? Es {una bacía|bacia} de {latón|laton}.', 'Sir, is it really a helmet? It\'s a brass basin.');
  await say('quijote', '¡Es de {oro|oro}, Sancho! ¡Es el yelmo de Mambrino!', 'It is gold, Sancho! It is the Helmet of Mambrino!');
  await say('sancho', 'Bueno... ¡vamos a discutir! Usted dice una cosa, yo digo otra.', "Well... let's argue! You say one thing, I say another.");
  learn('masQue'); learn('menosQue');
  await note('Comparatives: más / menos … que', ['más + adjective + que  = more ... than (-er than)', '   El yelmo es MÁS brillante QUE el sol.', 'menos + adjective + que = less ... than', '   El Rucio es MENOS grande QUE Rocinante.', '', 'Build each argument with the tiles!']);
  for (const R of ROUNDS) {
    let got = null;
    while (!got) { got = await wordTiles({ prompt: R.prompt, tiles: R.tiles, slots: R.slots, answer: [], check: R.check, hint: R.hint }); if (!got) await say('sancho', '¿Ya no discute, señor? ¡Vamos, otra vez!', "Not arguing any more, sir? Come on, again!"); }
    await say(R.who, R.say[0], R.say[1]);
  }
  starUp('masQue'); starUp('menosQue');
  await say('quijote', 'Escucha, Sancho: es el yelmo de Mambrino. Un encantador funde la mitad del oro... ¡y por eso parece una bacía!', 'Listen, Sancho: it is the Helmet of Mambrino. An enchanter melted half of the gold... and that is why it looks like a basin!');
  await say('sancho', '(Ay, ay, ay...) Sí, señor. Es un yelmo... de barbero.', '(Oh dear...) Yes, sir. It is a helmet... a barber\'s one.');
  delete Game.inv.bacia; delete Game.inv.yelmoCarton; Game.inv.mambrino = 1; F.argued = 1;
  await found('yelmoMambrino', 'yelmoMambrino', 'el yelmo de Mambrino', 'the Helmet of Mambrino');
  await note('El yelmo de Mambrino', ['Quijote now wears the basin as his helmet.', 'It protects him from things thrown from ABOVE (Area 5).', 'In Quijote\'s view it shines gold; press [R] to see the brass basin.']);
  F.rainStop = 1; Audio2.play('village');
  await say('sancho', '¡Mire, señor! ¡Ya no llueve! ¡Hay {un arco iris|arcoiris}!', "Look, sir! It's not raining any more! There's a rainbow!");
  await say('quijote', 'Rojo, amarillo, {verde|verde}, azul... ¡Todos {los colores|colores}! Es una señal: ¡el yelmo es mágico!', 'Red, yellow, green, blue... All the colours! It is a sign: the helmet is magic!');
}
async function endArea4() {
  if (!F.argued) return;
  if (!F.metCide4) { F.metCide4 = 1; Game.player.x -= 20; return talkCide(); }
  Game.player.x -= 24;
  F.area4Done = 1; saveGame();
  const k = await areaEndCard(4, 'El Yelmo de Mambrino', ['Siguiente: Área 5 — Los Galeotes', 'Next: Area 5 — The Galley Slaves', 'Continuar al Área 5 (continue)']);
  Audio2.play('village');
  if (k === 1) return toTitle();
  if (SCREENS['5A']) await goTo('5A', 24, 196, 'right');
}
SCREENS['4D'] = {
  area: 4, name: 'La discusión', ext: true, theme: 'g', music: 'night', views: true,
  map: ['gggggggggggggggg', 'gg,gggggg,gggggg', 'gggggggggggg,ggg', 'g,gggggggggggggg', 'gggggggggggggggg', '================', '================', 'gggggggggggggggg', 'ggg,gggggg,ggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '4C', east: () => F.area4Done && SCREENS['5A'] ? '5A' : null },
  overlay: () => {
    rainOverlay(() => !F.rainStop)();
    if (F.rainStop) { ctx.lineWidth = 4; ['#c43a2e', '#e8882a', '#e8b82a', '#3a8a3a', '#2f6ab0', '#6b2a8a'].forEach((c, i) => { ctx.strokeStyle = c; ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.arc(256, HUD_H + 250, 230 - i * 5, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke(); }); ctx.globalAlpha = 1; ctx.lineWidth = 1; }
  },
  onEnter: async () => { if (!F.argued) { await wait(0.4); await argument(); } },
  make: () => [
    prop(sprite('mojon'), 236, 98, { box: 'auto', look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «Sierra Morena: 4 leguas».', 'It\'s the milestone. It says: "Sierra Morena: 4 leagues".'); saveGame(); } }),
    npc('cide', 296, 140, { talk: async () => { F.metCide4 = 1; await talkCide(); } }),
    prop(sprite('olive'), 30, 10, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 140, 250, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 400, 0, { box: [24, 50, 18, 10] }),
    prop(sprite('sign'), 444, 112, { box: [12, 22, 8, 8], look: look('El letrero dice: «Sierra Morena →».', 'The sign says: "Sierra Morena →".') }),
    puddle(330, 300), prop(sprite('rock'), 60, 300, { box: 'auto' }),
    zone(500, 150, 12, 80, endArea4, { hidden: () => F.area4Done || !F.argued }),
  ],
};

// ======================================================================
// 4E — LA CUEVA DEL PASTOR ★ (colours of wool)
// ======================================================================
const WOOL_ASK = ['rojo', 'verde', 'blanco', 'negro'];
const WOOL_FEM = { rojo: 'roja', verde: 'verde', blanco: 'blanca', negro: 'negra', azul: 'azul', amarillo: 'amarilla' };
async function talkPastor() {
  if (F.woolDone) return say('pastor', 'Con esta lana hago una manta. ¡Gracias, señor caballero!', 'With this wool I make a blanket. Thank you, sir knight!');
  if (!F.metPastor) {
    F.metPastor = 1;
    await say('pastor', '¡Pasen, pasen! Aquí no llueve. Yo soy {pastor|pastor}. Estas son mis {ovejas|oveja}... digo, su {lana|lana}.', 'Come in, come in! It doesn\'t rain here. I\'m a shepherd. These are my sheep... I mean, their wool.');
    await say('pastor', 'Quiero hacer una manta de colores. ¿Usted me trae la lana?', 'I want to make a colourful blanket. Will you bring me the wool?');
  }
  const i = F.woolStep || 0, c = WOOL_ASK[i];
  await say('pastor', `Necesito la lana {${WOOL_FEM[c]}|${c}}, por favor.`, `I need the ${VOCAB[c].en} wool, please.`);
}
function woolPile(color, x, y) {
  return prop(sprite('wool', COLORS[color]), x, y, { box: 'auto', look: async () => {
    if (F.woolDone || !F.metPastor) return say(who(), `Es lana ${WOOL_FEM[color]}.`, `It's ${VOCAB[color].en} wool.`);
    const want = WOOL_ASK[F.woolStep || 0];
    if (color !== want) { Audio2.sfx('wrong'); return say('sancho', `No, señor. Esta lana es ${WOOL_FEM[color]}. El pastor quiere la lana ${WOOL_FEM[want]}.`, `No, sir. This wool is ${VOCAB[color].en}. The shepherd wants the ${VOCAB[want].en} wool.`); }
    Audio2.sfx('pickup'); starUp(color); F.woolStep = (F.woolStep || 0) + 1;
    await say(who(), `¡La lana {${WOOL_FEM[color]}|${color}}! Para el pastor.`, `The ${VOCAB[color].en} wool! For the shepherd.`);
    if (F.woolStep >= WOOL_ASK.length) {
      F.woolDone = 1; await say('pastor', '¡Toda la lana! Usted es un buen caballero. Tome: un poco de queso de oveja... ¡y fuerza!', 'All the wool! You are a good knight. Take: a bit of sheep\'s cheese... and strength!');
      Game.maxHearts += 2; Game.hearts = Game.maxHearts; await found('corazon', 'corazon', '¡Un corazón más!', 'One more heart!');
    } else await say('pastor', `¡Gracias! Ahora... la lana {${WOOL_FEM[WOOL_ASK[F.woolStep]]}|${WOOL_ASK[F.woolStep]}}.`, `Thanks! Now... the ${VOCAB[WOOL_ASK[F.woolStep]].en} wool.`);
  } });
}
SCREENS['4E'] = {
  area: 4, name: 'La cueva del pastor ★', theme: 'cave', music: 'inside', word: 'lana',
  map: [
    '################', '################', '#..............#', '#..............#', '#..............#', '#..............#',
    '#..............#', '#..............#', '#..............#', '#..............#', '#..............#', '#######oo#######',
  ],
  overlay: (ox, oy) => { const g = ctx.createRadialGradient(256 + ox, 200 + oy + HUD_H, 40, 256 + ox, 200 + oy + HUD_H, 300); g.addColorStop(0, 'rgba(255,170,80,.08)'); g.addColorStop(1, 'rgba(10,6,4,.55)'); ctx.fillStyle = g; ctx.fillRect(0, HUD_H, VW, 384); },
  make: () => [
    { kind: 'fx', x: 240, y: 186, z: 210, draw(ox, oy) { drawSprite(ctx, sprite('campfire', Math.floor(Game.time * 6) % 3), this.x + ox, this.y + oy + HUD_H, 1); } },
    { kind: 'wall', box: { x: 240, y: 200, w: 34, h: 12 }, z: -1 },
    npc('pastorViejo', 300, 190, { talk: talkPastor }),
    woolPile('rojo', 60, 90), woolPile('azul', 140, 80), woolPile('amarillo', 380, 84), woolPile('verde', 440, 160), woolPile('blanco', 60, 260), woolPile('negro', 420, 290),
    prop(sprite('sack'), 200, 300, { box: 'auto' }), prop(sprite('barrel'), 40, 160, { box: 'auto' }),
    zone(226, 370, 60, 14, () => goTo('4B', 256, 350, 'up')),
  ],
};

// ---------------- journal icons for Area 4 ----------------
{
  const _prev = iconFor;
  const swatch = c => paint(32, 32, p => { p.sRect(4, 4, 24, 24, c, 0.8); });
  const T4 = {
    rojo: () => swatch(COLORS.rojo), azul: () => swatch(COLORS.azul), amarillo: () => swatch(COLORS.amarillo), verde: () => swatch(COLORS.verde), blanco: () => swatch(COLORS.blanco), negro: () => swatch(COLORS.negro),
    dorado: () => swatch('#f5c542'), brillante: () => ITEMS.yelmo, grande: () => textIcon('+++'), pequeno: () => textIcon('-'), masQue: () => textIcon('MÁS'), menosQue: () => textIcon('MENOS'), concordancia: () => textIcon('-O -A'),
    bacia: () => ITEMS.bacia, peine: () => SPR.comb(), tijeras: () => SPR.scissors(), jabon: () => SPR.soap(), navaja: () => SPR.razor(), toalla: () => SPR.towel(),
    alRojo: () => swatch(COLORS.rojo), alAzul: () => swatch(COLORS.azul), alAmarillo: () => swatch(COLORS.amarillo), alMasGrande: () => textIcon('▲▲'), alMasPequeno: () => textIcon('▼'),
    llueve: () => paint(32, 32, p => { p.sEll(16, 10, 12, 6, '#8a94a8'); for (let i = 0; i < 5; i++) p.line(6 + i * 5, 18, 4 + i * 5, 28, '#5c8ab0'); }), charco: () => paint(32, 32, p => { p.ell(16, 20, 14, 6, '#8aa0c0'); p.ell(12, 18, 5, 2, '#c8d8f0'); }),
    oveja: () => sheep('#f2ead8'), pastor: () => portrait(npcFrame('pastorViejo', 'down', 0)), lana: () => SPR.wool('#f2ead8'), ejercito: () => portrait(npcFrame(knightKey('rojo', 'mediano'), 'down', 0)),
    yelmoMambrino: () => ITEMS.yelmo, oro: () => swatch('#f5c542'), laton: () => swatch('#b98a3a'), barato: () => ITEMS.maravedi,
    arcoiris: () => paint(32, 32, p => { ['#c43a2e', '#e8882a', '#e8b82a', '#3a8a3a', '#2f6ab0'].forEach((c, i) => { for (let a = 0; a < 180; a += 3) { const r = a * Math.PI / 180; p.px(16 + Math.cos(r) * (14 - i * 2), 26 - Math.sin(r) * (14 - i * 2), c); } }); }),
    colores: () => paint(32, 32, p => { Object.values(COLORS).forEach((c, i) => p.sRect(2 + (i % 3) * 10, 6 + Math.floor(i / 3) * 12, 8, 10, c, 0.6)); }),
  };
  iconFor = function (id) { if (ICON[id]) return ICON[id]; if (T4[id]) { ICON[id] = T4[id](); return ICON[id]; } return _prev(id); };
}
