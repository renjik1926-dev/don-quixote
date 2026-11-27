'use strict';
// ÁREA 5 — LOS GALEOTES (Part I, ch. 22). Prisoners in a chain, freeing them, a stone ambush,
// Ginés steals el Rucio. Screens: 5A camino real · 5B la cuerda de presos · 5C el barranco ·
// 5D Sierra Morena (chain swings) · 5E la guarida de Ginés (disguise boss, mojón)

// ---------------- people ----------------
const GAL = { top: '#9a8f7a', lower: '#7a6f5a', feet: '#6a5a48', belt: '#5a4a3a', chains: true, ironCollar: true };
Object.assign(NPC_PARAMS, {
  guardia: { hat: 'morion', hatC: '#8a8f98', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', top: '#2f4a7a', sash: '#c43a2e', belt: GOLD, lower: '#2a2a3a', feet: '#2a1d17', prop: 'musket' },
  preso1: { ...GAL, hair: '#1f1a16', hairStyle: 'curly' },
  preso2: { ...GAL, hair: '#7a4a2a', beard: '#7a4a2a', beardStyle: 'stubble' },
  preso3: { ...GAL, hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'full', angry: true },
  preso4: { ...GAL, hairStyle: 'bald', hair: '#c9c4ba', beard: '#e8e4da', beardStyle: 'long', old: true },
  preso5: { ...GAL, hair: '#c96f3a', smile: true, glasses: true },
  gines: { ...GAL, hair: '#1f1a16', hairStyle: 'curly', squint: true, smile: true, top: '#8a5a5a' },
  ginesFree: { hair: '#1f1a16', hairStyle: 'curly', squint: true, smile: true, top: '#8a5a5a', lower: '#5a4a3a', belt: '#3a2a20' },
});
Object.assign(SPEAKERS, {
  guardia: { name: 'EL GUARDIA', pitch: 0.7, face: () => portrait(npcFrame('guardia', 'down', 0)) },
  preso: { name: 'UN PRESO', pitch: 0.9, face: () => portrait(npcFrame('preso1', 'down', 0)) },
  gines: { name: 'GINÉS', pitch: 1.1, face: () => portrait(npcFrame('gines', 'down', 0)) },
});
Object.assign(CMD_STYLE, { cubrete: ['rgba(60,90,140,.94)', '[X]'], agachate: ['rgba(40,120,70,.94)', '[SHIFT]'], corre: ['rgba(170,60,40,.94)', '◀▲▶▼'], salta: ['rgba(150,110,30,.94)', '[ESPACIO]'] });
Object.assign(CMD_NOTES, {
  cubrete: ['¡CÚBRETE! = TAKE COVER!', ['A stone is falling on you from ABOVE (the ring on the ground).', 'HOLD [X]: the Helmet of Mambrino and the shield cover you.', 'It works in any direction you face.']],
  agachate: ['¡AGÁCHATE! = DUCK!', ['A low stone flies straight at you.', 'PRESS [SHIFT] to duck and roll under it.']],
  salta: ['¡SALTA! = JUMP!', ['A big rock is rolling along the ground.', 'PRESS [SPACE] to jump over it.']],
  corre: ['¡CORRE! = RUN!', ['A shower of stones will fall in the big circle.', 'RUN out of the circle before it lands!']],
});
const EMO = { triste: '#4a8ad8', enojado: '#e03a3a', contento: '#f5c542', asustado: '#b87ae0', cansado: '#8a9aa8' };
function drawEmote(emo, x, y) {
  ctx.fillStyle = 'rgba(255,255,255,.92)'; ctx.fillRect(x - 9, y - 9, 18, 16); ctx.fillStyle = '#1a1410'; ctx.fillRect(x - 3, y + 7, 6, 2);
  ctx.fillStyle = EMO[emo];
  if (emo === 'triste') { ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + 4, y + 1); ctx.arc(x, y + 1, 4, 0, Math.PI); ctx.lineTo(x, y - 6); ctx.fill(); }
  if (emo === 'enojado') { ctx.fillRect(x - 5, y - 5, 3, 3); ctx.fillRect(x + 2, y - 5, 3, 3); ctx.fillRect(x - 5, y + 1, 3, 3); ctx.fillRect(x + 2, y + 1, 3, 3); }
  if (emo === 'contento') { ctx.fillRect(x - 1, y - 6, 2, 9); ctx.fillRect(x + 1, y - 6, 4, 2); ctx.beginPath(); ctx.arc(x - 2, y + 3, 3, 0, 7); ctx.fill(); }
  if (emo === 'asustado') { ctx.fillRect(x - 1, y - 6, 3, 8); ctx.fillRect(x - 1, y + 4, 3, 2); }
  if (emo === 'cansado') { ctx.font = '8px "Press Start 2P", monospace'; ctx.textBaseline = 'top'; ctx.fillText('z', x - 6, y - 2); ctx.fillText('Z', x - 1, y - 7); }
}

// ---------------- quests ----------------
QUEST_TITLE[5] = ['Los galeotes', 'The galley slaves'];
QUESTS[5] = [
  { es: 'hablar con los seis presos', en: 'talk to the six prisoners', done: () => !!F.metAllPresos },
  { es: 'liberar a los presos', en: 'free the prisoners', done: () => !!F.freed },
  { es: 'sobrevivir a las piedras', en: 'survive the stones', done: () => !!F.ambushDone },
  { es: 'cruzar la sierra con la cadena', en: 'cross the mountains with the chain', done: () => !!F.gateOpen5 },
  { es: 'encontrar a Ginés y al Rucio', en: 'find Ginés and el Rucio', done: () => !!F.ginesDone },
];
const heat = () => { ctx.fillStyle = 'rgba(255,200,120,.08)'; ctx.fillRect(0, HUD_H, VW, 384); ctx.strokeStyle = 'rgba(255,240,200,.12)'; for (let y = 60; y < 384; y += 24) { ctx.beginPath(); for (let x = 0; x <= 512; x += 16) ctx.lineTo(x, y + HUD_H + Math.sin(x / 30 + Game.time * 3 + y) * 2); ctx.stroke(); } };

// ======================================================================
// 5A — EL CAMINO REAL
// ======================================================================
SCREENS['5A'] = {
  area: 5, name: 'El camino real', ext: true, theme: ':', music: 'village', word: 'sierra',
  map: ['::::::::::::::::', '::::::::::::::::', ':::::::::::::::: ', '::::::::::::::::', '::::::::::::::::', '================', '================', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::'].map(r => r.slice(0, 16)),
  exits: { west: '4D', east: '5B' },
  overlay: heat,
  onEnter: async () => {
    if (F.intro5) return;
    F.intro5 = 1; await wait(0.4);
    await say('sancho', '¡Qué calor, señor! Estamos cerca de Sierra Morena.', 'How hot it is, sir! We are near Sierra Morena.');
    await say('quijote', 'Escucha, Sancho... ¿Oyes las cadenas?', 'Listen, Sancho... Do you hear the chains?');
    F.quest5 = 1; await banner('Misión: Los galeotes', 'Quest: The galley slaves', 2.4);
  },
  make: () => [
    prop(sprite('sign'), 300, 108, { box: [12, 22, 8, 8], look: look('El letrero dice: «Camino real. Galeras del Rey».', 'The sign says: "Royal road. The King\'s galleys".') }),
    ...[[40, 40], [200, 30], [420, 60], [80, 290], [360, 300], [470, 250]].map(([x, y]) => prop(sprite('rock'), x, y, { box: 'auto' })),
    prop(sprite('bush'), 150, 290, { box: 'auto' }), prop(sprite('olive'), 260, 250, { box: [24, 50, 18, 10] }),
  ],
};

// ======================================================================
// 5B — LA CUERDA DE PRESOS (preterite stories, estar + emotion)
// ======================================================================
const PRESOS = [
  { id: 'preso1', emo: 'triste', x: 100, lines: [['¿Por qué estoy aquí? {Robé|robar} una cesta de ropa... ¡una cesta muy grande!', "Why am I here? I stole a basket of laundry... a very big basket!"]] },
  { id: 'preso2', emo: 'asustado', x: 160, lines: [['Yo... yo {canté|cantar}.', 'I... I sang.'], ['Aquí, «cantar» es confesar. ¡Y ahora todos me odian!', 'Here, "to sing" means to confess. And now everybody hates me!']] },
  { id: 'preso3', emo: 'enojado', x: 220, lines: [['¡No {tuve|preterito} diez ducados! Con dinero... ¡yo no estoy aquí!', "I didn't have ten ducats! With money... I wouldn't be here!"]] },
  { id: 'preso4', emo: 'cansado', x: 280, lines: [['Soy viejo, señor. {Fui|preterito} por un mal camino... y ahora estoy muy cansado.', "I'm old, sir. I went down a bad road... and now I'm very tired."]] },
  { id: 'preso5', emo: 'contento', x: 340, lines: [['¡{Engañé|preterito} a muchas personas con mis cartas! Soy muy listo, ¿no?', "I fooled many people with my letters! I'm very clever, aren't I?"]] },
  { id: 'gines', emo: 'contento', x: 410, lines: [['Me llamo Ginés de Pasamonte. Escribo un libro: ¡la historia de mi vida!', 'My name is Ginés de Pasamonte. I am writing a book: the story of my life!'], ['¿Está terminado? ¿Cómo va a estar terminado, si mi vida no está terminada?', 'Is it finished? How can it be finished, if my life is not finished?']] },
];
const EMO_ES = { triste: 'triste', enojado: 'enojado', contento: 'contento', asustado: 'asustado', cansado: 'cansado' };
async function talkPreso(P) {
  const done = F['preso_' + P.id];
  for (const [es, en] of P.lines) await say(P.id === 'gines' ? 'gines' : 'preso', es, en);
  if (done) return;
  const others = Object.keys(EMO_ES).filter(e => e !== P.emo).sort(() => Math.random() - 0.5).slice(0, 2);
  const opts = [P.emo, ...others].sort(() => Math.random() - 0.5);
  for (;;) {
    const k = await choose(['Sancho: «¿Cómo está él?»', 'Sancho: "How does he feel?"'], opts.map(e => ['Está ' + EMO_ES[e] + '.', '']));
    if (opts[k] === P.emo) break;
    Audio2.sfx('wrong'); await say('sancho', 'Hmm... no. Mire su cara, señor.', 'Hmm... no. Look at his face, sir.');
  }
  F['preso_' + P.id] = 1; Audio2.sfx('pickup'); learn('estarEmocion'); starUp(P.emo);
  await say('sancho', `Sí. Él {está ${EMO_ES[P.emo]}|${P.emo}}.`, `Yes. He is ${VOCAB[P.emo].en}.`);
  if (PRESOS.every(p => F['preso_' + p.id]) && !F.metAllPresos) {
    F.metAllPresos = 1;
    await say('quijote', '¡Es injusto! Estos hombres van a las galeras a la fuerza. ¡Voy a {liberar|liberar} a estos hombres!', 'It is unjust! These men are going to the galleys by force. I am going to free these men!');
    await say('sancho', '¡Señor, no! ¡Es la ley del rey! ...Ay. Los presos van al barranco, al este.', "Sir, no! It's the king's law! ...Oh dear. The prisoners are going to the ravine, to the east.");
  }
}
async function talkGuardia() {
  await say('guardia', 'Son {galeotes|galeote}, señor. Van a las {galeras|galeras} del {rey|rey}. Es {la ley|ley}.', 'They are galley slaves, sir. They are going to the king\'s galleys. It is the law.');
  if (!F.metAllPresos) await say('guardia', 'Hable usted con ellos, si quiere. Pregunte: «¿Por qué estás aquí?»', 'Talk to them, if you want. Ask: "Why are you here?"');
}
function presoNpc(P, y) { return { ...npc(P.id, P.x, y, { talk: () => talkPreso(P) }), draw(ox, oy) {
  const s = npcFrame(P.id, 'down', 0); shadow(this.x + ox, this.y + oy, 10); drawSprite(ctx, s, this.x - 16 + ox, this.y - s.h + 3 + oy + HUD_H, 1);
  if (F['preso_' + P.id] || Math.floor(Game.time * 1.5 + P.x) % 3 === 0) drawEmote(P.emo, this.x + ox, this.y - s.h - 8 + oy + HUD_H);
} }; }
const chainLine = (y, x0, x1) => ({ kind: 'fx', z: y - 1, draw(ox, oy) { for (let x = x0; x < x1; x += 4) { ctx.fillStyle = (x / 4) % 2 ? '#a9b0ba' : '#5c626c'; ctx.fillRect(x + ox, y + oy + HUD_H + Math.sin(x / 9) * 2, 3, 2); } } });
SCREENS['5B'] = {
  area: 5, name: 'La cuerda de presos', ext: true, theme: ':', music: 'night', word: 'preso',
  map: ['::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '================', '================', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::'],
  exits: { west: '5A', east: () => F.metAllPresos ? '5C' : null },
  overlay: heat,
  onEnter: async () => {
    if (F.intro5B) return;
    F.intro5B = 1; await wait(0.3);
    await say('quijote', '¿Qué es esto? ¡Hombres en {una cadena|cadena}!', 'What is this? Men in a chain!');
    await say('sancho', 'Son {presos|preso}, señor. Y esos son {guardias|guardia} del rey.', 'They are prisoners, sir. And those are the king\'s guards.');
    await say('quijote', 'Voy a preguntar a cada uno: «¿Por qué estás aquí?»', 'I am going to ask each one: "Why are you here?"');
  },
  make: () => [
    chainLine(232, 92, 420),
    ...PRESOS.map(P => presoNpc(P, 230)),
    npc('guardia', 40, 210, { dir: 'right', talk: talkGuardia }), npc('guardia', 470, 210, { dir: 'left', talk: talkGuardia }),
    ...[[40, 40], [420, 60], [80, 300], [360, 310]].map(([x, y]) => prop(sprite('rock'), x, y, { box: 'auto' })),
    { kind: 'wall', box: { x: 490, y: 140, w: 22, h: 100 }, z: -1, hidden: () => F.metAllPresos },
  ],
};

// ======================================================================
// 5C — EL BARRANCO (arguments, the guards, the stone ambush)
// ======================================================================
function guardFoe(x, y) {
  return {
    enemy: true, kind: 'enemy', x, y, hp: 2, st: 'walk', t: 1, dir: 'down', step: 0, anim: 0, flash: 0, vx: 0, vy: 0,
    hurt() { return { x: this.x - 11, y: this.y - 46, w: 22, h: 46 }; },
    want() { return this.st === 'tele' ? 'defiende' : this.st === 'dazed' ? 'ataca' : null; },
    update(dt) {
      const P = Game.player; this.t -= dt; this.flash = Math.max(0, this.flash - dt);
      const dx = P.x - this.x, dy = P.y - this.y, d = Math.hypot(dx, dy);
      if (this.st === 'walk') {
        if (d < 62 && this.t <= 0) { this.st = 'tele'; this.t = 0.85; }
        else if (d > 40) { this.x += dx / d * 52 * dt; this.y += dy / d * 52 * dt; this.anim += dt * 7; this.step = [-1, 0, 1, 0][Math.floor(this.anim) % 4]; }
        this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
      } else if (this.st === 'tele') {
        if (this.t <= 0) {
          const [fx, fy] = DIRV[P.dir], facing = fx * (this.x - P.x) + fy * (this.y - P.y) > 0;
          if (d < 74) { if (P.shield && facing) { Audio2.sfx('block'); obey('defiende'); this.st = 'dazed'; this.t = 2.2; } else { hurtPlayer(1, this); this.st = 'dazed'; this.t = 1.2; } }
          else { this.st = 'dazed'; this.t = 1.0; }
        }
      } else if (this.st === 'dazed') { if (this.t <= 0) { this.st = 'walk'; this.t = 0.8; } }
      else if (this.st === 'flee') { this.x += this.vx * dt; if (this.x < -40 || this.x > 552) this.dead = true; this.anim += dt * 10; this.step = [-1, 1][Math.floor(this.anim) % 2]; }
      this.z = this.y;
    },
    onStrike(P, a) {
      if (this.st !== 'dazed') { Audio2.sfx('clank'); return; }
      this.hp--; this.flash = 0.4; Audio2.sfx('hit'); obey('ataca'); this.x += Math.cos(a) * 14; this.y += Math.sin(a) * 10;
      if (this.hp <= 0) { this.st = 'flee'; this.vx = this.x < 256 ? -150 : 150; this.dir = this.vx < 0 ? 'left' : 'right'; Game.ents.push(puff(this.x, this.y - 20), floatText(this.x, this.y - 60, '¡Sin arma!', '#ffe08a')); }
    },
    draw(ox, oy) {
      if (this.flash > 0 && Math.floor(this.flash * 20) % 2) return;
      const s = npcFrame('guardia', this.dir, this.step); shadow(this.x + ox, this.y + oy, 11);
      drawSprite(ctx, s, this.x - 16 + ox + (this.st === 'tele' ? (Math.random() - 0.5) * 2 : 0), this.y - s.h + 3 + oy + HUD_H, 1);
      if (this.st === 'tele') txt('!', this.x - 4 + ox, this.y - s.h - 14 + oy + HUD_H, '#ff4a2a', 16);
      if (this.st === 'dazed') drawSprite(ctx, STARS, this.x - 10 + ox, this.y - s.h - 6 + oy + HUD_H, 1);
    },
  };
}
// hazards for the ambush
function hazardArc(x, y) { return { kind: 'fx', x, y, t: 1.25, z: 9001, update(dt) { this.t -= dt; if (this.t <= 0) { this.dead = true; const P = Game.player; if (Math.hypot(P.x - x, P.y - y) < 26) { if (P.shield) { Audio2.sfx('block'); obeyDirect('cubrete'); } else hurtPlayer(1, { x, y: y - 10 }); } Game.ents.push(puff(x, y)); } },
  draw(ox, oy) { const k = 1 - this.t / 1.25; ctx.strokeStyle = 'rgba(255,80,50,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x + ox, y + oy + HUD_H, 26 - k * 10, 9 - k * 3, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 1; const sy = y - 200 * (1 - k); ctx.fillStyle = '#8a8278'; ctx.fillRect(x - 4 + ox, sy - 4 + oy + HUD_H - 20, 8, 8); } }; }
function hazardLow(fromLeft, y) { const x0 = fromLeft ? -10 : 522; return { kind: 'fx', x: x0, y, vx: fromLeft ? 230 : -230, hitDone: false, z: 9001, update(dt) { this.x += this.vx * dt; const P = Game.player;
  if (!this.hitDone && Math.abs(this.x - P.x) < 14 && Math.abs(this.y - P.y) < 22) { this.hitDone = true; if (P.dodge > 0 || Game.time - (P.lastDodge ?? -9) < 0.5) obeyDirect('agachate'); else hurtPlayer(1, this); }  // a duck up to 0.5s early still counts
  if (this.x < -30 || this.x > 542) this.dead = true; }, draw(ox, oy) { ctx.fillStyle = '#8a8278'; ctx.fillRect(this.x - 5 + ox, this.y - 30 + oy + HUD_H, 10, 8); ctx.fillStyle = 'rgba(255,255,255,.4)'; ctx.fillRect(this.x - (this.vx > 0 ? 24 : -14) + ox, this.y - 27 + oy + HUD_H, 10, 2); } }; }
function hazardRoll(fromLeft, y) { return { kind: 'fx', x: fromLeft ? -20 : 532, y, vx: fromLeft ? 190 : -190, a: 0, hitDone: false, z: y, update(dt) { this.x += this.vx * dt; this.a += dt * 8; const P = Game.player;
  if (!this.hitDone && Math.abs(this.x - P.x) < 18 && Math.abs(this.y - P.y) < 16) { this.hitDone = true; if (P.jump > 0) obeyDirect('salta'); else hurtPlayer(1, this); }
  if (this.x < -40 || this.x > 552) this.dead = true; this.z = this.y; }, draw(ox, oy) { shadow(this.x + ox, this.y + oy, 14); ctx.save(); ctx.translate(this.x + ox, this.y - 14 + oy + HUD_H); ctx.rotate(this.a); ctx.fillStyle = '#7a6a5a'; ctx.fillRect(-13, -13, 26, 26); ctx.fillStyle = '#9a8a78'; ctx.fillRect(-13, -13, 26, 6); ctx.fillStyle = '#5a4a3a'; ctx.fillRect(-4, -2, 8, 4); ctx.restore(); } }; }
function hazardRain(x, y) { return { kind: 'fx', x, y, t: 1.7, z: 1, update(dt) { this.t -= dt; if (this.t <= 0) { this.dead = true; const P = Game.player; if (Math.hypot(P.x - x, (P.y - y) * 1.4) < 72) hurtPlayer(2, { x, y }); else obeyDirect('corre'); Game.shake = 0.3; for (let i = 0; i < 6; i++) Game.ents.push(puff(x + (Math.random() - 0.5) * 100, y + (Math.random() - 0.5) * 60)); } },
  draw(ox, oy) { const on = Math.floor(Game.time * 8) % 2; ctx.fillStyle = on ? 'rgba(220,60,40,.25)' : 'rgba(220,60,40,.12)'; ctx.beginPath(); ctx.ellipse(x + ox, y + oy + HUD_H, 72, 72 / 1.4, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,80,50,.8)'; ctx.stroke(); } }; }
async function freeing() {
  if (F.ambushDone) return;
  const token = ++Game.battle, ok = () => token === Game.battle;
  if (!F.freed) {
    if (!F.argued5) {
      await say('quijote', '¡Señores guardias! ¡Escuchen!', 'Gentlemen guards! Listen!');
      const ROUNDS5 = [
        { q: ['¿Qué dices a los guardias?', 'What do you say to the guards?'], good: ['Los hombres nacen libres. ¡Es la {libertad|libertad}!', 'Men are born free. It is freedom!'], bad: [['Los presos son mis amigos.', 'The prisoners are my friends.'], ['Tengo mucha hambre.', "I'm very hungry."]] },
        { q: ['¿Y ahora?', 'And now?'], good: ['No es {justicia|justicia} llevar a los hombres a la fuerza.', 'It is not justice to take men by force.'], bad: [['Las cadenas son feas.', 'Chains are ugly.'], ['Hace mucho calor.', "It's very hot."]] },
      ];
      for (const R of ROUNDS5) {
        const opts = [R.good, ...R.bad].sort(() => Math.random() - 0.5);
        for (;;) { const k = await choose(R.q, opts.map(o => [plainText(o[0]), o[1]])); if (opts[k] === R.good) break; Audio2.sfx('wrong'); await say('guardia', '¿Qué? ¡Eso no es un argumento, señor!', "What? That's not an argument, sir!"); }
        await say('quijote', R.good[0], R.good[1]);
        await say('guardia', 'No, señor. Es {la ley|ley} del rey. ¡Siga usted su camino!', 'No, sir. It is the king\'s law. Go on your way!');
      }
      F.argued5 = 1;
      await say('quijote', '¡Entonces, a la batalla!', 'Then, to battle!');
    }
    Audio2.play('battle');
    Game.ents.push(guardFoe(150, 190), guardFoe(360, 190));
    const cleared = await untilClear(token); if (!cleared || !ok()) return;
    F.freed = 1; Audio2.sfx('found'); Game.cmd = null;
    await say('narr', 'Los guardias corren. Los presos rompen la cadena... ¡y son libres!', 'The guards run away. The prisoners break the chain... and they are free!');
    give('cadena'); await found('cadena', 'cadena');
    await say('quijote', 'Ahora, amigos, vayan ustedes a El Toboso y saluden a mi señora Dulcinea.', 'Now, friends, go to El Toboso and greet my lady Dulcinea.');
    await say('gines', '¿A El Toboso? ¡Ja! ¡Nosotros no vamos a El Toboso! ¡Piedras, amigos!', "To El Toboso? Ha! We're not going to El Toboso! Stones, friends!");
  }
  // the stone ambush
  Audio2.play('battle'); F.ambushOn = 1;
  const seq = ['cubrete', 'agachate', 'salta', 'corre', 'cubrete', 'salta', 'agachate', 'corre', 'cubrete', 'salta', 'corre', 'agachate'];
  for (const cmd of seq) {
    await wait(0.9); if (!ok()) return;
    const P = Game.player;
    callCommand(cmd); learn({ corre: 'correr', salta: 'saltar' }[cmd]);
    if (cmd === 'cubrete') Game.ents.push(hazardArc(P.x, P.y));
    if (cmd === 'corre') Game.ents.push(hazardRain(P.x, P.y));
    if (cmd === 'agachate') { await wait(0.7); Game.ents.push(hazardLow(Math.random() < 0.5, Game.player.y)); }
    if (cmd === 'salta') { await wait(0.5); Game.ents.push(hazardRoll(Math.random() < 0.5, Game.player.y)); }
    await wait(1.6); if (!ok()) return;
  }
  F.ambushOn = 0; F.ambushDone = 1; Game.cmd = null; Audio2.play('night');
  await say('narr', 'Los galeotes corren a la sierra... ¡y Ginés de Pasamonte {roba|robar} el burro de Sancho!', 'The galley slaves run to the mountains... and Ginés de Pasamonte steals Sancho\'s donkey!');
  F.rucioStolen = 1;
  await say('sancho', '¡Mi Rucio! ¡Ginés tiene mi Rucio! ¡Estoy muy {asustado|asustado}, señor!', 'My Rucio! Ginés has my Rucio! I am very scared, sir!');
  await say('quijote', '¡Vamos a la sierra, Sancho! ¡Un caballero siempre ayuda a su escudero!', "Let's go to the mountains, Sancho! A knight always helps his squire!");
}
SCREENS['5C'] = {
  area: 5, name: 'El barranco', ext: true, theme: ':', music: 'night', onEnterFree: true, replayOnLoad: true, canJump: true,
  respawn: [256, 300, 'up'], safe: [256, 300],
  map: ['xxxxxxxxxxxxxxxx', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '================', '================', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::'],
  solidAt: (c, r) => r === 0 ? true : undefined,
  exits: { west: () => F.freed && !F.ambushOn ? '5B' : null, east: () => F.ambushDone ? '5D' : null },
  overlay: heat,
  onEnter: freeing,
  make: () => [
    ...PRESOS.map(P => ({ ...presoNpc(P, 92), talk: null, hidden: () => F.freed })),
    { ...chainLine(94, 92, 420), hidden: () => F.freed },
    ...[[80, 70], [200, 66], [320, 70], [440, 66]].map(([x, y], i) => ({ kind: 'fx', x, y, z: y, hidden: () => !F.freed || F.ambushDone, draw(ox, oy) { const s = npcFrame(['preso1', 'preso3', 'gines', 'preso2'][i], 'down', 0); drawSprite(ctx, s, x - 16 + ox, y - s.h + 3 + oy + HUD_H, 1); } })),
    ...[[30, 300], [470, 310]].map(([x, y]) => prop(sprite('rock'), x, y, { box: 'auto' })),
  ],
};

// ======================================================================
// 5D — SIERRA MORENA (swing across with the chain)
// ======================================================================
function swingSpot(x, y, toX, back) {
  return { kind: 'spot', x, y, w: 30, h: 70, hit: { x, y, w: 30, h: 70 }, z: -1, look: async () => {
    if (!Game.inv.cadena) return say(who(), 'No puedo saltar tan lejos.', "I can't jump that far.");
    if (!F.lanzarNote) { F.lanzarNote = 1; await say('quijote', '¡{Lanzo|lanzar} {la cadena|cadena} al poste!', 'I throw the chain to the post!'); }
    Audio2.sfx('whip'); const P = Game.player, x0 = P.x, y0 = P.y;
    for (let k = 0; k <= 16; k++) { P.x = x0 + (toX - x0) * k / 16; P.y = y0 - Math.sin(k / 16 * Math.PI) * 26; await wait(0.03); }
    P.y = y0; starUp('lanzar'); if (!back) starUp('saltar');
    // Sancho and el Rucio swing across too (they follow the trail, which would cross the gap in mid-air)
    const d = back ? -1 : 1; Game.trail = [];
    if (Game.sanchoF) { Object.assign(Game.sanchoF, { x: P.x + d * 16, y: P.y - 14 }); Object.assign(Game.rucioF, { x: P.x + d * 44, y: P.y + 10 }); }
  } };
}
const post = x => prop(paint(12, 40, p => { p.sRect(4, 6, 5, 34, '#6b4a2a'); p.sEll(6, 6, 5, 4, '#8a919c', 1.3); }), x, 150, { z: 190, box: [2, 30, 8, 8] });
SCREENS['5D'] = {
  area: 5, name: 'Sierra Morena', ext: true, theme: ':', music: 'night', word: 'sierra',
  map: ['xxxxxxxxxxxxxxxx', 'xxxxxxxxxxxxxxxx', '::::x:::::x:::::', '::::x:::::x:::::', '::::x:::::x:::::', '::::x:::::x:::::', '::::x:::::x:::::', '::::x:::::x:::::', '::::x:::::x:::::', '::::x:::::x:::::', 'xxxxxxxxxxxxxxxx', 'xxxxxxxxxxxxxxxx'],
  solidAt: (c, r) => SCREENS['5D'].map[r][c] === 'x' ? true : undefined,
  exits: { west: '5C', east: () => F.gateOpen5 ? '5E' : null },
  onEnter: async () => {
    if (F.intro5D) return;
    F.intro5D = 1; await wait(0.3);
    await say('sancho', 'Mire, señor: las huellas del Rucio... ¡y no hay puente!', "Look, sir: el Rucio's hoofprints... and there's no bridge!");
    await say('quijote', 'Tengo {la cadena|cadena}. La {lanzo|lanzar} al poste y... ¡salto!', 'I have the chain. I throw it to the post and... I jump!');
    await note('La cadena', ['Stand at the edge of a gap, facing the post on the other side.', 'Press [SPACE] to throw the chain and swing across.']);
  },
  make: () => [
    post(172), post(364),
    swingSpot(100, 150, 186, false), swingSpot(162, 150, 112, true),
    swingSpot(292, 150, 378, false), swingSpot(354, 150, 304, true),
    prop(paint(32, 128, p => { p.sRect(0, 0, 32, 128, '#7a6a5a', 0.7); for (let y = 8; y < 128; y += 16) p.line(2, y, 30, y + 3, '#5a4a3a'); }), 456, 96, { box: [0, 0, 32, 128], z: 224, hidden: () => F.gateOpen5, look: look('Una roca enorme bloquea el camino.', 'A huge rock blocks the way.') }),
    prop(paint(20, 40, p => { p.sRect(8, 10, 4, 30, '#6b4a2a'); p.sEll(10, 8, 6, 5, '#c43a2e', 1.2); p.sRect(2, 34, 16, 6, '#5a4a3a'); }), 410, 70, { box: [2, 30, 16, 8], look: async () => {
      if (F.gateOpen5) return say(who(), 'La palanca ya está abajo.', 'The lever is already down.');
      await say(who(), 'Es {una palanca|palanca}. Lanzo la cadena... ¡y tiro!', 'It is a lever. I throw the chain... and pull!');
      Audio2.sfx('door'); Game.shake = 0.5; F.gateOpen5 = 1; await wait(0.5);
      await say('sancho', '¡La roca se mueve! ¡El camino está libre!', 'The rock moves! The way is free!');
    } }),
    ...[[30, 80], [220, 300], [430, 300]].map(([x, y]) => prop(sprite('rock'), x, y, { box: 'auto' })),
  ],
};

// ======================================================================
// 5E — LA GUARIDA DE GINÉS (disguise boss, el Rucio, mojón)
// ======================================================================
const GINES_ROUNDS = [
  { clue: ['Ginés está {contento|contento}.', 'Ginés is happy.'], figs: [['preso1', 'triste'], ['preso3', 'enojado'], ['gines', 'contento', 1], ['preso4', 'cansado']] },
  { clue: ['Ginés está {asustado|asustado}... ¡y tiene un sombrero!', 'Ginés is scared... and he has a hat!'], figs: [['preso2', 'asustado'], ['ginesHat', 'asustado', 1], ['hat5', 'contento'], ['hat1', 'triste']] },
  { clue: ['Ginés no está triste. Está {cansado|cansado} y es alto.', "Ginés is not sad. He's tired and he's tall."], figs: [['preso4', 'cansado'], ['ginesTall', 'cansado', 1], ['tall1', 'triste'], ['tall3', 'enojado']] },
];
Object.assign(NPC_PARAMS, {
  ginesHat: { ...NPC_PARAMS.ginesFree, hat: 'brim', hatC: '#5a4632' }, hat5: { ...NPC_PARAMS.preso5, chains: false, ironCollar: false, hat: 'brim', hatC: '#8b6a44' }, hat1: { ...NPC_PARAMS.preso1, chains: false, ironCollar: false, hat: 'brim', hatC: '#3b2a1e' },
  ginesTall: { ...NPC_PARAMS.ginesFree, torsoH: 15, legLen: 13 }, tall1: { ...NPC_PARAMS.preso1, chains: false, ironCollar: false, torsoH: 15, legLen: 13 }, tall3: { ...NPC_PARAMS.preso3, chains: false, ironCollar: false, torsoH: 15, legLen: 13 },
});
const SPOTS = [[110, 220], [210, 250], [310, 220], [410, 250]];
const GB = { round: 0, clue: null };
function suspect(key, emo, isG, x, y) {
  return { enemy: true, kind: 'enemy', x, y, z: y, key, emo, isG, flash: 0,
    hurt() { return { x: this.x - 12, y: this.y - 50, w: 24, h: 50 }; },
    update(dt) { this.flash = Math.max(0, this.flash - dt); this.z = this.y; },
    onStrike(P) {
      if (GB.done || this.dead) return;
      if (this.isG) { Audio2.sfx('hit'); Game.shake = 0.3; GB.hitG = true; obeyDirect('estarEmocion'); starUp(this.emo); }
      else { Audio2.sfx('wrong'); this.flash = 0.4; Game.ents.push(floatText(this.x, this.y - 64, '¡Ja, ja! ¡No soy Ginés!', '#ff8a6a'), hazardArc(Game.player.x, Game.player.y)); callCommand('cubrete'); }
    },
    draw(ox, oy) { if (this.flash > 0 && Math.floor(this.flash * 20) % 2) return; const s = npcFrame(this.key === 'gines' ? 'ginesFree' : this.key, 'down', 0); shadow(this.x + ox, this.y + oy, 11); drawSprite(ctx, s, this.x - 16 + ox, this.y - s.h + 3 + oy + HUD_H, 1); drawEmote(this.emo, this.x + ox, this.y - s.h - 8 + oy + HUD_H); },
  };
}
async function ginesBoss() {
  if (F.ginesDone) return;
  const token = ++Game.battle, ok = () => token === Game.battle;
  if (!F.ginesIntro) {
    F.ginesIntro = 1;
    await say('gines', '¡Ja, ja! ¿Me buscan? Aquí hay muchos presos... ¿Quién es Ginés? ¡Adivina!', 'Ha ha! Looking for me? There are many prisoners here... Who is Ginés? Guess!');
    await say('sancho', '¡Ginés lleva un {disfraz|disfraz}! Señor, yo digo cómo es él. ¡Usted ataca al Ginés de verdad!', "Ginés is wearing a disguise! Sir, I'll say what he's like. You attack the real Ginés!");
  }
  Audio2.play('battle');
  for (let r = 0; r < GINES_ROUNDS.length; r++) {
    if (!ok()) return;
    GB.round = r; GB.hitG = false;
    const R = GINES_ROUNDS[r], spots = SPOTS.slice().sort(() => Math.random() - 0.5);
    Game.ents = Game.ents.filter(e => !e.key);
    R.figs.forEach(([k, emo, g], i) => Game.ents.push(suspect(k, emo, !!g, ...spots[i])));
    Game.ents.push(...spots.map(([x, y]) => puff(x, y - 20)));
    await say('sancho', R.clue[0], R.clue[1]); GB.clue = R.clue;
    while (!GB.hitG && ok()) await wait(0.05);
    if (!ok()) return;
    GB.clue = null; Game.ents = Game.ents.filter(e => !e.key); Game.ents.push(...spots.map(([x, y]) => puff(x, y - 20)));
    if (r < GINES_ROUNDS.length - 1) await say('gines', '¡Ay! ¡Me encuentra! ¡Pero tengo más disfraces!', 'Ouch! He finds me! But I have more disguises!');
  }
  GB.done = true; F.ginesDone = 1; Audio2.play('village'); Game.cmd = null;
  await say('gines', '¡Uf! ¡Me voy! ¡Pero mi libro va a ser famoso! ¡Adiós, caballero!', "Phew! I'm off! But my book is going to be famous! Goodbye, knight!");
  await say('narr', 'Ginés corre a la sierra... y deja al Rucio.', 'Ginés runs into the mountains... and leaves el Rucio.');
  F.rucioStolen = 0; placeFollowers(Game.player.x, Game.player.y); Audio2.sfx('neigh');
  await say('sancho', '¡Rucio mío! ¡{Burro|burro} de mis ojos! ¡{Contento|contento} estoy, muy contento!', 'My Rucio! Donkey of my eyes! I am happy, very happy!');
  await say('quijote', 'Sancho, ¿lo ves? La {justicia|justicia} siempre gana... al final.', 'Sancho, do you see? Justice always wins... in the end.');
}
async function endArea5() {
  if (!F.ginesDone) return;
  if (!F.metCide5) { F.metCide5 = 1; Game.player.x -= 20; return talkCide(); }
  Game.player.x -= 24; F.area5Done = 1; saveGame();
  const k = await areaEndCard(5, 'Los Galeotes', ['Siguiente: Área 6 — La Dulcinea Encantada', 'Next: Area 6 — Dulcinea Enchanted', 'Continuar al Área 6 (continue)']);
  Audio2.play('village');
  if (k === 1) return toTitle();
  if (SCREENS['6A']) await goTo('6A', 24, 196, 'right');
}
SCREENS['5E'] = {
  area: 5, name: 'La guarida de Ginés', ext: true, theme: ':', music: 'night', onEnterFree: true, replayOnLoad: true,
  respawn: [256, 340, 'up'], safe: [256, 340],
  map: ['xxxxxxxxxxxxxxxx', 'xxxxxxxxxxxxxxxx', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '================', '================', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::', '::::::::::::::::'],
  solidAt: (c, r) => r <= 1 ? true : undefined,
  exits: { west: () => F.ginesDone ? '5D' : null, east: () => F.area5Done && SCREENS['6A'] ? '6A' : null },
  onEnter: ginesBoss,
  overlay: () => { if (GB.clue && !F.ginesDone) { ctx.fillStyle = 'rgba(20,14,10,.85)'; ctx.fillRect(56, HUD_H + 6, 400, 28); txt(plainText(GB.clue[0]), 256, HUD_H + 10, '#ffe08a', 8, 'center'); if (SETTINGS.english) txt(GB.clue[1], 256, HUD_H + 22, COL.en, 8, 'center'); } },
  make: () => [
    prop(paint(96, 64, p => { p.sEll(48, 40, 48, 30, '#5a4a3a'); p.ell(48, 46, 30, 20, '#120c08'); }), 208, 40, { z: 0, look: look('Es la cueva de Ginés. ¡Qué oscura!', "It's Ginés's cave. How dark!") }),
    prop(sprite('mojon'), 120, 120, { box: 'auto', hidden: () => !F.ginesDone, look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «El Toboso: 5 leguas».', 'It\'s the milestone. It says: "El Toboso: 5 leagues".'); saveGame(); } }),
    { ...npc('cide', 170, 160, { talk: async () => { F.metCide5 = 1; await talkCide(); } }), hidden: () => !F.ginesDone },
    ...[[30, 300], [470, 300], [40, 120]].map(([x, y]) => prop(sprite('rock'), x, y, { box: 'auto' })),
    zone(500, 150, 12, 80, endArea5, { hidden: () => F.area5Done || !F.ginesDone }),
  ],
};

// ---------------- journal icons for Area 5 ----------------
{
  const _prev = iconFor;
  const emoIcon = e => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const save = window.ctx; return textIcon({ triste: ':(', enojado: '>:(', contento: ':)', asustado: ':O', cansado: 'zZ' }[e]); };
  const T5 = {
    justicia: () => textIcon('LEY'), libertad: () => paint(32, 32, p => { p.sLine(4, 24, 14, 14, '#a9b0ba', 3); p.sLine(18, 12, 28, 4, '#a9b0ba', 3); p.sEll(16, 13, 3, 3, '#ffd84a'); }), ley: () => ITEMS.cuaderno,
    guardia: () => portrait(npcFrame('guardia', 'down', 0)), preso: () => portrait(npcFrame('preso1', 'down', 0)), galeote: () => portrait(npcFrame('preso3', 'down', 0)),
    cadena: () => ITEMS.cadena, triste: () => emoIcon('triste'), enojado: () => emoIcon('enojado'), contento: () => emoIcon('contento'), asustado: () => emoIcon('asustado'), cansado: () => emoIcon('cansado'),
    correr: () => textIcon('CORRER'), saltar: () => textIcon('SALTAR'), lanzar: () => textIcon('LANZAR'), liberar: () => textIcon('LIBRE'), robar: () => textIcon('ROBAR'),
    cubrete: () => ITEMS.yelmo, agachate: () => textIcon('▼'), corre: () => textIcon('»»'), salta: () => textIcon('▲'),
    estarEmocion: () => textIcon('ESTÁ'), preterito: () => textIcon('-É'), galeras: () => textIcon('BARCO'), rey: () => paint(32, 32, p => { p.sRect(6, 12, 20, 12, GOLD, 1.2); for (const x of [6, 14, 22]) p.sPoly([[x, 12], [x + 4, 12], [x + 2, 4]], GOLD, 1.2); p.px(16, 18, '#c43a2e'); }),
    piedra: () => ITEMS.piedra, burro: () => half(RUCIO_R), sierra: () => paint(32, 32, p => { p.sPoly([[0, 30], [12, 8], [22, 30]], '#8a7058'); p.sPoly([[12, 30], [24, 12], [32, 30]], '#9a8068'); }),
    palanca: () => textIcon('PALANCA'), disfraz: () => portrait(npcFrame('ginesHat', 'down', 0)), cantar: () => textIcon('♪'),
  };
  iconFor = function (id) { if (ICON[id]) return ICON[id]; if (T5[id]) { ICON[id] = T5[id](); return ICON[id]; } return _prev(id); };
}
