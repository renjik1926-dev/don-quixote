'use strict';
// ÁREA 2 — LA VENTA (Quijote's view: the inn is a castle). Screens:
// 2A el camino · 2S el bosque ★ (Andrés) · 2B el patio del castillo · 2C el comedor · 2D la cocina
// 2E la capilla (night vigil) · 2F el camino al amanecer (mojón, end of the area)

// ---------------- people ----------------
Object.assign(NPC_PARAMS, {
  ventero: { hairStyle: 'bald', hair: '#5a4632', beard: '#5a4632', beardStyle: 'short', belly: 1.4, hat: 'crown', top: '#6b2a6b', cape: '#a8322d', chainGold: true, lower: '#3a1a3a', belt: GOLD, prop: 'ledger' },
  tolosa: { hair: '#f5c542', hairStyle: 'long', hat: 'flowers', blush: true, smile: true, top: '#d8a0c8', ruff: true, belt: GOLD, lower: '#d8a0c8', skirt: true, flare: 4, hem: GOLD },
  molinera: { hair: '#c96f3a', hairStyle: 'bun', hat: 'ribbon', hatC: '#2f6ab0', blush: true, smile: true, top: '#a0c8e8', ruff: true, belt: GOLD, lower: '#a0c8e8', skirt: true, flare: 4, hem: GOLD },
  arriero: { hat: 'helm', hatC: '#5c616b', plume: '#a8322d', armour: { c: '#6f7680', dark: '#3a3f48', tabard: { c: '#6b2f2f', mark: '#2a1d17' } }, lower: '#3a3a44', prop: 'whip' },
  arriero2: { hat: 'helm', hatC: '#4a5048', plume: '#2f6ab0', armour: { c: '#6a7068', dark: '#363c34', tabard: { c: '#2f5a3a', mark: '#f5c542' } }, lower: '#3a3a34', prop: 'whip' },
  cocinera: { hat: 'scarf', hatC: '#f2ead8', hatQ: '#c43a2e', belly: 1, blush: true, smile: true, top: '#a8322d', shirt: '#efe3c8', lower: '#5a3a2a', skirt: true, apron: '#f2ead8' },
  porquero: { hat: 'brim', hatC: '#8b6a44', beard: '#3b2a1e', beardStyle: 'stubble', top: '#8a7a5a', vest: '#5a4632', vestFur: true, shirt: '#d9ccb0', lower: '#5a4a3a', prop: 'crook' },
  andres: { headRy: 6.8, torsoH: 10, legLen: 7, width: 6, hair: '#5a3a22', hairStyle: 'curly', top: '#c9b48a', lower: '#7a6a4a', feet: '#8b6a44', belt: '#6b4a2a' },
  haldudo: { hat: 'brim', hatC: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', angry: true, belly: 1, top: '#6b2f2f', vest: '#3b2a1e', lower: '#3b2a1e', prop: 'whip' },
});
Object.assign(SPEAKERS, {
  ventero: { name: 'EL VENTERO', pitch: 0.8, face: () => portrait(npcFrame('ventero', 'down', 0)) },
  tolosa: { name: 'LA TOLOSA', pitch: 1.4, face: () => portrait(npcFrame('tolosa', 'down', 0)) },
  molinera: { name: 'LA MOLINERA', pitch: 1.5, face: () => portrait(npcFrame('molinera', 'down', 0)) },
  arriero: { name: 'EL ARRIERO', pitch: 0.7, face: () => portrait(npcFrame('arriero', 'down', 0)) },
  cocinera: { name: 'LA COCINERA', pitch: 1.2, face: () => portrait(npcFrame('cocinera', 'down', 0)) },
  porquero: { name: 'EL PORQUERO', pitch: 0.85, face: () => portrait(npcFrame('porquero', 'down', 0)) },
  andres: { name: 'Andrés', pitch: 1.5, face: () => portrait(npcFrame('andres', 'down', 0)) },
  haldudo: { name: 'JUAN HALDUDO', pitch: 0.7, face: () => portrait(npcFrame('haldudo', 'down', 0)) },
});

// ---------------- art ----------------
THEMES.hall = { floor: '#9a8a78', wall: '#8a7a68', panel: '#6a5444', top: '#2e2620', kind: 'stone', rug: '#2c4a7a' };
WALL_FEATURES.T = (p, ox, w) => {
  p.sRect(ox + 4, 4, w - 8, 52, '#8a2a3a', 0.6);
  p.rect(ox + 6, 6, w - 12, 2, GOLD); p.rect(ox + 6, 50, w - 12, 2, GOLD);
  for (let x = ox + 6; x < ox + w - 6; x += 4) p.rect(x, 56, 2, 4, GOLD);
  const cx = ox + w / 2; p.sPoly([[cx - 10, 16], [cx + 10, 16], [cx + 10, 30], [cx, 42], [cx - 10, 30]], '#2c4a7a');
  p.sEll(cx, 27, 4, 5, GOLD, 1.2); p.rect(ox + 2, 2, w - 4, 3, '#5a3a22');
};
Object.assign(SPR, {
  castleFar: () => paint(200, 100, p => {
    p.sEll(100, 104, 110, 34, '#8a9a4a', 0.5);
    const st = '#e8d8b8';
    p.sRect(40, 40, 120, 46, st, 0.6); for (let x = 40; x < 160; x += 10) p.sRect(x, 34, 6, 7, st, 0.6);
    for (const tx of [24, 152]) { p.sRect(tx, 24, 24, 62, st, 0.7); p.sPoly([[tx - 3, 26], [tx + 27, 26], [tx + 12, 2]], '#2c4a7a'); p.line(tx + 12, 2, tx + 12, -6, '#3a2a20'); p.sRect(tx + 13, -6, 8, 5, '#c43a2e'); p.sRect(tx + 9, 40, 5, 8, '#3a3a4a'); }
    p.sRect(88, 16, 26, 70, st, 0.7); p.sPoly([[85, 18], [117, 18], [101, -4]], '#c43a2e'); p.sEll(101, 70, 10, 8, '#3a2a20'); p.rect(91, 70, 21, 16, '#3a2a20');
    for (let i = 0; i < 12; i++) p.px(46 + hash(i, 1, 6) * 108, 46 + hash(i, 2, 6) * 30, '#d4c4a0');
  }),
  pig: (f = 0) => paint(30, 20, p => { for (const x of [7, 11, 18, 22]) p.sRect(x, 12 + (x % 2 ? f : -f) * 0, 3, 6, '#c98a8a'); p.sEll(14, 10, 11, 6.5, '#e8a8a8', 0.8); p.sEll(24, 9, 5, 4.5, '#e8a8a8', 0.8); p.sEll(28, 10, 2.4, 2, '#d98a8a'); p.px(28, 10, '#8a4a4a'); p.px(25, 7, '#1a1a1a'); p.sPoly([[21, 5], [24, 1], [25, 6]], '#d98a8a'); p.line(3, 8, 1, 6, '#c98a8a'); p.px(0, 7, '#c98a8a'); }),
  castleFront: () => paint(512, 150, p => {
    const st = '#c4b8a0', stD = '#968a74';
    p.sRect(0, 56, 512, 94, st, 0.5);
    for (let y = 60; y < 150; y += 10) for (let x = ((y / 10) % 2) * 12; x < 512; x += 24) { p.line(x, y, x + 23, y, stD); p.line(x, y, x, y + 9, stD); }
    for (let x = 0; x < 512; x += 24) p.sRect(x + 4, 44, 14, 14, st, 0.6);
    for (const tx of [0, 432]) {
      p.sRect(tx, 40, 80, 110, '#d4c8b0', 0.6);
      for (let y = 46; y < 150; y += 10) p.line(tx, y, tx + 79, y, stD);
      p.sPoly([[tx - 6, 44], [tx + 86, 44], [tx + 40, 0]], '#2c4a7a');
      for (let y = 10; y < 44; y += 6) p.line(tx + 40 - (y * 0.95), y, tx + 40 + (y * 0.95), y, '#24406a');
      p.sRect(tx + 34, 70, 12, 20, '#2a2a3a'); p.sEll(tx + 40, 70, 6, 5, '#2a2a3a');
      p.sRect(tx + 30, 100, 20, 4, '#a8322d');
    }
    p.sEll(256, 86, 34, 26, '#3a2a20'); p.rect(222, 86, 68, 64, '#1e1410');
    for (let x = 226; x < 290; x += 8) p.line(x, 64, x, 80, '#6f7680');
    p.sRect(214, 60, 84, 8, stD, 0.8);
    for (const bx of [120, 370]) { p.sRect(bx, 66, 26, 54, '#a8322d', 0.7); p.sPoly([[bx, 118], [bx + 26, 118], [bx + 13, 128]], '#a8322d'); p.sEll(bx + 13, 88, 7, 8, GOLD, 1.2); p.rect(bx - 2, 64, 30, 3, '#5a3a22'); }
    for (const wx of [60, 180, 320, 450]) p.sRect(wx, 76, 6, 14, '#2a2a3a');
  }),
  encina: () => paint(112, 104, p => {
    p.sPoly([[48, 102], [64, 102], [62, 70], [72, 54], [60, 58], [56, 66], [50, 54], [44, 58], [52, 72]], '#4a3a2a');
    for (const [x, y, r] of [[28, 40, 22], [56, 26, 26], [86, 40, 22], [40, 58, 18], [74, 58, 18]]) p.sEll(x, y, r, r * 0.78, '#3f5a2a');
    for (let i = 0; i < 40; i++) { const x = 8 + hash(i, 1, 13) * 96, y = 6 + hash(i, 2, 13) * 60; if (p.get(x, y)) p.px(x, y, i % 3 ? '#5f7a3a' : '#7a5a2a'); }
  }),
  longTable: () => paint(256, 58, p => {
    p.sRect(0, 8, 256, 34, '#f2ead8', 0.5); p.rect(0, 40, 256, 4, '#c9bca0');
    for (const x of [6, 244]) p.sRect(x, 42, 6, 14, '#5a3418');
    for (let x = 24; x < 240; x += 34) { p.sEll(x, 22, 7, 4, '#ffffff', 0.4); p.ell(x, 22, 4, 2, '#e8dcc4'); p.sRect(x + 10, 14, 4, 8, GOLD, 1.2); }
    p.sEll(60, 30, 7, 4, '#dba050'); p.sEll(190, 30, 6, 4, '#e8c050');
    p.sRect(126, 6, 4, 22, GOLD, 1.2); p.sRect(116, 12, 24, 3, GOLD, 1.2); for (const x of [116, 127, 138]) { p.sRect(x, 2, 3, 10, '#f4efe2', 0.5); p.px(x + 1, 0, '#ffd84a'); }
  }),
  benchLong: () => paint(256, 16, p => { p.sRect(0, 2, 256, 8, '#7a4a28'); for (const x of [8, 124, 244]) p.sRect(x, 9, 5, 7, '#5a3418'); }),
  counter: () => paint(96, 44, p => { p.sRect(0, 10, 96, 34, '#7a4a28'); p.sRect(0, 6, 96, 6, '#9a6a3a'); for (const x of [14, 34, 70]) { p.sEll(x, 4, 6, 6, '#c46a3a'); p.sRect(x - 2, -2, 4, 4, '#a8582a'); } p.sRect(52, 0, 8, 7, '#f2ead8', 0.5); }),
  menuBoard: () => paint(124, 58, p => { p.sRect(0, 0, 124, 58, '#7a4a28', 0.6); p.rect(4, 4, 116, 50, '#22302a'); for (let i = 0; i < 8; i++) p.px(10 + hash(i, 1, 2) * 100, 8 + hash(i, 2, 2) * 40, '#3a4a42'); }, false),
  strawBed: () => paint(64, 34, p => { p.sRect(0, 8, 64, 24, '#d8b25a'); for (let i = 0; i < 16; i++) p.line(2 + hash(i, 1) * 58, 10 + hash(i, 2) * 18, 6 + hash(i, 1) * 58, 9 + hash(i, 2) * 18, '#b8923a'); p.sRect(24, 10, 40, 20, '#6b4a8a', 0.7); p.sEll(10, 16, 8, 5, '#efe3c8', 0.5); }),
  bottle: () => paint(14, 24, p => { p.sRect(5, 0, 4, 3, '#8b6a44'); p.sRect(5, 3, 4, 5, '#a8c8c0', 0.5); p.sEll(7, 16, 6, 8, '#a8c8c0', 0.5); p.px(4, 13, '#ffffff'); }),
  cod: () => paint(24, 34, p => { p.line(12, 0, 12, 6, '#5a3a22'); p.sPoly([[6, 6], [18, 6], [16, 26], [12, 32], [8, 26]], '#d9ccb0', 0.7); p.sPoly([[8, 26], [16, 26], [19, 33], [5, 33]], '#c9bca0'); for (const y of [12, 18]) p.line(9, y, 15, y, '#a89a80'); }),
  rosemary: () => paint(34, 30, p => { for (let i = 0; i < 9; i++) p.sLine(17, 29, 4 + i * 3.4, 6 + (i % 3) * 3, '#4f7a4a', 2); for (let i = 0; i < 14; i++) p.px(4 + hash(i, 1, 8) * 26, 5 + hash(i, 2, 8) * 16, i % 2 ? '#9a7ac8' : '#b89ae0'); }),
  altar: () => paint(112, 50, p => { p.sRect(2, 14, 108, 34, '#8a8278', 0.7); p.rect(8, 16, 96, 10, '#3a6aa0'); p.line(12, 18, 40, 18, '#8ab4ff'); p.sPoly([[0, 12], [112, 12], [108, 30], [4, 30]], '#f2ead8', 0.4); p.rect(4, 28, 104, 2, GOLD); for (const x of [4, 104]) { p.sRect(x, 0, 4, 12, '#f4efe2', 0.5); p.px(x + 1, -1, '#ffd84a'); } }),
  torchPost: (f = 0) => paint(14, 46, p => { p.sRect(5, 14, 4, 32, '#5a3a22'); p.sRect(3, 12, 8, 4, '#6f7680'); p.sEll(7, 8 - f, 4, 6 + f, '#ff9a2a', 0.6); p.ell(7, 9 - f, 2, 3, '#ffe08a'); }, false),
  gateWood: () => paint(32, 72, p => { p.sRect(0, 0, 32, 72, '#7a4a28'); for (const x of [8, 16, 24]) p.line(x, 0, x, 71, '#5a3418'); for (const y of [14, 56]) p.sRect(0, y, 32, 4, '#5c626c', 1.2); }),
  sack: () => paint(26, 26, p => { p.sEll(13, 16, 11, 10, '#c9b48a'); p.sRect(9, 2, 8, 6, '#b8a478'); p.line(8, 8, 18, 8, '#8a7a5a'); }),
});
// a few new icons for the journal
Object.assign(ICON, {});
const _iconFor = iconFor;
iconFor = function (id) {
  if (ICON[id]) return ICON[id];
  const mk = fn => paint(32, 32, fn);
  const T2 = {
    venta: () => half(SPR.castleFar()), castillo: () => half(SPR.castleFar()), habitacion: () => half(SPR.strawBed()), cama: () => SPR.strawBed(),
    cena: () => mk(p => { p.sEll(16, 20, 14, 8, '#ffffff', 0.4); p.ell(16, 20, 9, 5, '#e8dcc4'); p.sEll(12, 18, 5, 3, '#d9ccb0'); p.sEll(20, 19, 4, 3, '#e8c050'); }), queso: () => ITEMS.queso,
    sopa: () => mk(p => { p.sEll(16, 20, 13, 8, '#c46a3a'); p.ell(16, 17, 10, 4, '#e8a050'); for (const x of [10, 16, 22]) p.line(x, 10, x + 1, 4, '#d9d0c0'); }),
    establo: () => half(SPR.stable()), buenasNoches: () => mk(p => { p.rect(0, 0, 32, 32, '#1e2a50'); p.ell(20, 12, 7, 7, '#f7f3d0'); p.ell(23, 10, 6, 6, '#1e2a50'); for (const [x, y] of [[6, 6], [10, 20], [26, 24], [4, 26]]) p.px(x, y, '#ffffff'); }),
    porFavor: () => textIcon('POR'), quisiera: () => textIcon('QUI'), mePuede: () => textIcon('USTED'), comoSeLlama: () => textIcon('¿...?'), gracias: () => textIcon('GRA'), numeros: () => textIcon('63'), hay: () => textIcon('HAY'),
    esquiva: () => mk(p => { for (let i = 0; i < 3; i++) p.line(4 + i * 4, 8 + i * 6, 14 + i * 4, 8 + i * 6, '#8ad07a', 2); p.sEll(24, 16, 6, 8, '#a2a7ae', 1.2); }),
    espera: () => mk(p => { p.sRect(6, 4, 20, 24, '#e8b84a'); p.sRect(10, 8, 12, 16, '#c9a227'); for (const x of [12, 16, 20]) p.rect(x, 10, 2, 10, '#5a3a1a'); }),
    ventero: () => portrait(npcFrame('ventero', 'down', 0)), doncella: () => portrait(npcFrame('tolosa', 'down', 0)), arriero: () => portrait(npcFrame('arriero', 'down', 0)),
    cocinera: () => portrait(npcFrame('cocinera', 'down', 0)), porquero: () => portrait(npcFrame('porquero', 'down', 0)), criado: () => portrait(npcFrame('andres', 'down', 0)),
    mula: () => half(donkey({ coat: '#7a5a3a', belly: '#b89a7a', mane: '#3a2a1a' })), cerdo: () => SPR.pig(), cuerno: () => mk(p => { p.sPoly([[4, 22], [8, 18], [26, 6], [28, 12], [10, 26]], '#e8dcc0'); p.sEll(27, 8, 3, 5, '#c9bca0'); }),
    trompeta: () => mk(p => { p.sLine(4, 24, 22, 10, GOLD, 3); p.sPoly([[20, 6], [30, 2], [30, 18]], GOLD, 1.2); }), bacalao: () => SPR.cod(), botella: () => SPR.bottle(),
    balsamo: () => ITEMS.balsamo, aceite: () => mk(p => { p.sEll(16, 20, 10, 10, '#c9a227', 0.8); p.sRect(13, 4, 6, 8, '#a08a30'); }), sal: () => mk(p => { p.sEll(16, 22, 11, 7, '#8b6a44'); p.sEll(16, 18, 9, 4, '#ffffff', 0.3); }),
    romero: () => SPR.rosemary(), noche: () => mk(p => { p.rect(0, 0, 32, 32, '#1e2a50'); for (let i = 0; i < 10; i++) p.px(hash(i, 1, 5) * 32, hash(i, 2, 5) * 32, '#ffffff'); }),
    luna: () => mk(p => { p.ell(16, 16, 12, 12, '#f7f3d0'); p.ell(21, 13, 10, 10, null); }), estrellas: () => mk(p => { for (const [x, y] of [[8, 8], [22, 10], [14, 22], [26, 26]]) { p.px(x, y, '#ffffff'); p.px(x - 1, y, '#ffe08a'); p.px(x + 1, y, '#ffe08a'); p.px(x, y - 1, '#ffe08a'); p.px(x, y + 1, '#ffe08a'); } }),
    velar: () => SPR.altar && half(SPR.altar()), pagar: () => ITEMS.maravedi, arbol: () => half(SPR.encina()),
  };
  if (T2[id]) { ICON[id] = T2[id](); return ICON[id]; }
  return _iconFor(id);
};

// ---------------- quests ----------------
QUEST_TITLE[2] = ['Armar caballero', 'Get knighted'];
QUESTS[2] = [
  { es: 'saludar: «Buenas noches»', en: 'greet: "Good evening"', done: () => !!F.greeted },
  { es: 'leer la pizarra', en: 'read the menu board', done: () => !!F.readMenu },
  { es: '«¿Me puede armar caballero?»', en: 'ask (politely) to be knighted', done: () => !!F.askedKnight },
  { es: 'pedir la cena con educación', en: 'order dinner politely', done: () => !!F.dinner },
  { es: 'velar las armas toda la noche', en: 'keep vigil over your arms', done: () => !!F.vigilDone },
  { es: '★ el bálsamo de Fierabrás', en: '(optional) make the balsam', done: () => !!F.gotBalsamo },
  { es: '★ ayudar a Andrés', en: '(optional) help Andrés', done: () => !!F.andresFreed },
];

// ---------------- enemies: arrieros, mules, stones ----------------
function altarDist(e) { const A = Game.altar, b = A.box; return Math.hypot(Math.max(b.x - e.x, 0, e.x - (b.x + b.w)), Math.max(b.y - e.y, 0, e.y - (b.y + b.h))); }
function arriero(x, y, look = 'arriero') {
  return {
    enemy: true, kind: 'enemy', look2: look, x, y, hp: 3, st: 'walk', t: 0, cool: 1.2 + Math.random(), dir: x < 256 ? 'right' : 'left', step: 0, anim: 0, flash: 0, vx: 0, vy: 0,
    hurt() { return { x: this.x - 11, y: this.y - 46, w: 22, h: 46 }; },
    want() { return this.st === 'teleW' ? 'esquiva' : this.st === 'teleT' ? 'defiende' : ['dazed', 'steal', 'flee'].includes(this.st) ? 'ataca' : null; },
    go(tx, ty, spd) { const a = Math.atan2(ty - this.y, tx - this.x); this.vx = Math.cos(a) * spd; this.vy = Math.sin(a) * spd; },
    move(dt, free) { if (free || this.x < 16 || this.x > 496) { this.x += this.vx * dt; this.y += this.vy * dt; } else moveBody(this, this.vx * dt, this.vy * dt, (x, y) => ({ x: x - 8, y: y - 6, w: 16, h: 6 })); },
    update(dt) {
      const P = Game.player, A = Game.altar; this.t -= dt; this.cool -= dt; this.flash = Math.max(0, this.flash - dt);
      const dP = Math.hypot(P.x - this.x, P.y - this.y);
      if (this.st === 'walk') {
        if (this.cool <= 0 && dP < 70) { this.st = 'teleW'; this.t = 0.85; this.vx = this.vy = 0; }
        else if (this.cool <= 0 && dP > 90 && dP < 240 && Math.random() < dt * 0.9) { this.st = 'teleT'; this.t = 0.85; this.vx = this.vy = 0; }
        else if (A.pieces > 0) { if (altarDist(this) < 14) { this.st = 'steal'; this.t = 2.4; this.vx = this.vy = 0; } else this.go(A.cx, A.cy, 46); this.move(dt); }
        else { this.st = 'flee'; }
      } else if (this.st === 'teleW') {
        if (this.t <= 0) {
          Audio2.sfx('whip'); this.st = 'whip'; this.t = 0.25;
          const dodged = Game.time - (P.lastDodge ?? -9) < 0.6;
          if (dP < 72 && !(P.dodge > 0)) hurtPlayer(1, this);
          if (dodged) obeyDirect('esquiva');
        }
      } else if (this.st === 'whip') { if (this.t <= 0) { this.st = 'dazed'; this.t = 1.7; } }
      else if (this.st === 'teleT') {
        if (this.t <= 0) { Game.ents.push(stone(this.x, this.y - 30, P.x, P.y - 22, this)); this.st = 'walk'; this.cool = 2.6 + Math.random(); }
      } else if (this.st === 'steal') {
        if (this.t <= 0) { A.pieces--; this.carry = true; Audio2.sfx('wrong'); Game.ents.push(floatText(A.cx, A.cy - 60, '¡Se lleva una pieza!', '#ff8a6a')); this.st = 'flee'; }
      } else if (this.st === 'flee') {
        this.go(this.x < 256 ? -80 : 600, this.y, 62); this.move(dt, true);
        if (this.x < -30 || this.x > 542) { this.dead = true; this.escaped = true; }
      } else if (this.st === 'dazed') {
        this.move(dt); this.vx *= 0.85; this.vy *= 0.85;
        if (this.t <= 0) { this.st = this.carry ? 'flee' : 'walk'; this.cool = 1.0 + Math.random(); }
      }
      if (this.st === 'walk' || this.st === 'flee') {
        this.anim += dt * 7; this.step = [-1, 0, 1, 0][Math.floor(this.anim) % 4];
        if (Math.abs(this.vx) + Math.abs(this.vy) > 5) this.dir = Math.abs(this.vx) > Math.abs(this.vy) ? (this.vx > 0 ? 'right' : 'left') : (this.vy > 0 ? 'down' : 'up');
      } else this.step = 0;
      if (this.st === 'teleW' || this.st === 'teleT' || this.st === 'whip') { const dx = P.x - this.x, dy = P.y - this.y; this.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); }
      this.z = this.y;
    },
    onStrike(P, a) {
      if (!['dazed', 'steal', 'flee'].includes(this.st)) {
        Audio2.sfx('clank'); this.vx = Math.cos(a) * 80; this.vy = Math.sin(a) * 80;
        if (!F.tipWait2) { F.tipWait2 = 1; runScript(() => say('libro', '¡Ahora no! Escucha la orden.', 'Not now! Listen for the order.')); }
        return;
      }
      this.hp--; this.flash = 0.4; Audio2.sfx('hit'); Game.shake = 0.08; this.vx = Math.cos(a) * 220; this.vy = Math.sin(a) * 220;
      obey('ataca'); this.st = 'dazed'; this.t = Math.max(this.t, 0.7);
      if (this.hp <= 0) {
        this.dead = true; Audio2.sfx('die'); Game.ents.push(puff(this.x, this.y - 10));
        if (this.carry) { Game.altar.pieces++; Game.ents.push(floatText(this.x, this.y - 60, '¡Recuperas la pieza!', '#8ad07a')); }
        if (Math.random() < 0.5) Game.ents.push(pickup(Math.random() < 0.5 ? 'corazon' : 'maravedi', this.x, this.y));
      }
    },
    draw(ox, oy) {
      if (this.flash > 0 && Math.floor(this.flash * 20) % 2) return;
      const s = npcFrame(this.look2, this.dir, this.step);
      shadow(this.x + ox, this.y + oy, 11);
      const shake = this.st === 'teleW' || this.st === 'teleT' ? (Math.random() * 2 - 1) * 1.5 : 0;
      drawSprite(ctx, s, this.x - 16 + ox + shake, this.y - s.h + 3 + oy + HUD_H, 1);
      if (this.carry) drawSprite(ctx, half(iconFor('coraza')), this.x - 8 + ox, this.y - s.h - 10 + oy + HUD_H, 1);
      if (this.st === 'teleW') { ctx.strokeStyle = 'rgba(255,80,50,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(this.x + ox, this.y - 16 + oy + HUD_H, 72 * (1 - this.t / 0.85) + 8, 0, 7); ctx.stroke(); txt('!', this.x + ox - 4, this.y - s.h - 14 + oy + HUD_H, '#ff4a2a', 16); }
      if (this.st === 'teleT') { drawSprite(ctx, half(ITEMS.piedra), this.x + 6 + ox, this.y - 64 + oy + HUD_H, 1); txt('!', this.x + ox - 4, this.y - s.h - 14 + oy + HUD_H, '#ff4a2a', 16); }
      if (this.st === 'whip') { ctx.strokeStyle = '#3a2a20'; ctx.lineWidth = 2; const a0 = (0.25 - this.t) / 0.25 * Math.PI * 2; ctx.beginPath(); ctx.arc(this.x + ox, this.y - 16 + oy + HUD_H, 66, a0 - 1.2, a0); ctx.stroke(); }
      if (this.st === 'dazed') drawSprite(ctx, STARS, this.x - 10 + ox, this.y - s.h - 6 + oy + HUD_H + Math.sin(Game.time * 8), 1);
      if (this.st === 'steal') { ctx.fillStyle = '#ff6a4a'; ctx.fillRect(this.x - 14 + ox, this.y - s.h - 8 + oy + HUD_H, 28 * (this.t / 2.4), 3); }
    },
  };
}
function stone(x, y, tx, ty, from) {
  const a = Math.atan2(ty - y, tx - x);
  return {
    kind: 'fx', x, y, vx: Math.cos(a) * 185, vy: Math.sin(a) * 185, t: 0, z: 9000,
    update(dt) {
      this.t += dt; this.x += this.vx * dt; this.y += this.vy * dt;
      const P = Game.player;
      if (rectsOverlap({ x: this.x - 4, y: this.y - 4, w: 8, h: 8 }, { x: P.x - 10, y: P.y - 46, w: 20, h: 46 })) {
        const [dx, dy] = DIRV[P.dir], facing = dx * (from.x - P.x) + dy * (from.y - P.y) > 0;
        if (P.shield && facing) { Audio2.sfx('block'); obey('defiende'); if (!from.dead && from.st === 'walk') { from.st = 'dazed'; from.t = 3.2; } Game.ents.push(floatText(P.x, P.y - 70, '¡Bloqueado!', '#8ab4ff')); }
        else hurtPlayer(1, this);
        this.dead = true;
      }
      if (this.t > 2.6 || this.x < -20 || this.x > 532 || this.y < 0 || this.y > 400) this.dead = true;
    },
    draw(ox, oy) { shadow(this.x + ox, this.y + 26 + oy, 4); ctx.fillStyle = '#4a4238'; ctx.fillRect(this.x - 4 + ox, this.y - 4 + oy + HUD_H, 8, 8); ctx.fillStyle = '#8a8278'; ctx.fillRect(this.x - 3 + ox, this.y - 3 + oy + HUD_H, 6, 6); ctx.fillStyle = '#c9c2b8'; ctx.fillRect(this.x - 2 + ox, this.y - 2 + oy + HUD_H, 2, 2); },
  };
}
const MULE_R = donkey({ coat: '#7a5a3a', belly: '#b89a7a', mane: '#3a2a1a', pack: '#5a4632', packStripe: '#a08860' }), MULE_L = flipX(MULE_R);
function mule(fromLeft) {
  const y = 262 + Math.random() * 50;
  return {
    enemy: true, passive: true, kind: 'mule', x: fromLeft ? -30 : 542, y, st: 'in', t: 0, dir: fromLeft ? 1 : -1, harmed: false,
    hurt() { return { x: this.x - 22, y: this.y - 34, w: 44, h: 34 }; },
    want() { return (this.st === 'in' && this.t < 3) && !this.harmed ? 'espera' : null; },
    update(dt) {
      const A = Game.altar; this.t += dt;
      if (this.st === 'in') {
        const tx = A.cx + (this.dir > 0 ? -86 : 86), ty = A.cy + 34, d = Math.hypot(tx - this.x, ty - this.y);
        if (d < 6) { this.st = 'drink'; this.t = 0; } else { this.x += (tx - this.x) / d * 44 * dt; this.y += (ty - this.y) / d * 44 * dt; }
      } else if (this.st === 'drink') { if (this.t > 3) { this.st = 'out'; } }
      else { this.x += this.dir * (this.st === 'run' ? 150 : 48) * dt; if (this.x < -50 || this.x > 562) { this.dead = true; if (!this.harmed) obeyDirect('espera'); } }
      this.z = this.y;
    },
    onStrike(P) {
      if (this.harmed) return;
      this.harmed = true; Audio2.sfx('neigh'); hurtPlayer(1, this); this.st = 'run'; this.dir = this.x < P.x ? -1 : 1;
      runScript(() => say('libro', '¡No! ¡{Espera|espera}! {La mula|mula} no es mala.', "No! Wait! The mule isn't bad."));
    },
    draw(ox, oy) {
      const moving = this.st !== 'drink', bob = moving ? Math.floor(Game.time * 8) % 2 : 0;
      shadow(this.x + ox, this.y + oy, 18);
      drawSprite(ctx, this.dir > 0 ? MULE_R : MULE_L, this.x - 24 + ox, this.y - 42 - bob + oy + HUD_H, 1);
    },
  };
}

// ---------------- wanderers (pigs) ----------------
function pig(x, y) {
  return { kind: 'pig', x, y, z: y, t: 0, vx: 0, vy: 0, dir: 1, look: async () => { Audio2.sfx('oink'); await say(who(), '¡Es {un cerdo|cerdo}! «Oinc, oinc.»', 'It\'s a pig! "Oink, oink."'); },
    update(dt) {
      this.t -= dt;
      if (this.t <= 0) { const a = Math.random() * 6.28, go = Math.random() < 0.6; this.vx = go ? Math.cos(a) * 22 : 0; this.vy = go ? Math.sin(a) * 22 : 0; this.t = 0.8 + Math.random() * 1.5; }
      this.x = clamp(this.x + this.vx * dt, 40, 210); this.y = clamp(this.y + this.vy * dt, 96, 150);
      if (this.vx) this.dir = this.vx > 0 ? 1 : -1;
      this.z = this.y; this.hit = { x: this.x - 14, y: this.y - 18, w: 28, h: 20 };
    },
    draw(ox, oy) { const s = sprite('pig'); shadow(this.x + ox, this.y + oy, 10); drawSprite(ctx, this.dir > 0 ? s : flipX(s), this.x - 15 + ox, this.y - 19 + oy + HUD_H, 1); },
  };
}
const duskTint = a => () => { ctx.globalAlpha = a; ctx.fillStyle = '#b05a6a'; ctx.fillRect(0, HUD_H, VW, 384); ctx.globalAlpha = 1; };

// ======================================================================
// 2A — EL CAMINO (the "castle" on the horizon)
// ======================================================================
async function talkPorquero() {
  if (!F.metPorquero) {
    F.metPorquero = 1;
    await say('porquero', '¡{Buenas noches|buenasNoches}, señor!', 'Good evening, sir!');
    const k = await choose(['¿Qué contestas?', 'What do you answer?'], [['Buenas noches, señor.', 'Good evening, sir.'], ['¡Buenos días!', 'Good morning!']]);
    if (k === 1) await say('porquero', '¿Buenos días? ¡Pero ya es de noche, señor! Se dice «buenas noches».', 'Good morning? But it\'s already night, sir! You say "buenas noches".');
    else F.greeted = 1;
    await say('quijote', '¿Usted toca {la trompeta|trompeta} para mí?', 'Do you play the trumpet for me?');
    await say('porquero', '¿La trompeta? No, señor. Es mi {cuerno|cuerno}. Llamo a mis {cerdos|cerdo}.', "The trumpet? No, sir. It's my horn. I'm calling my pigs.");
    await say('quijote', '¿Y ese {castillo|castillo}?', 'And that castle?');
    await say('porquero', '¿Castillo? Señor, eso es {una venta|venta}.', 'Castle? Sir, that is an inn.');
    await say('quijote', '¿Una venta? ¡Ja! ¡Usted no sabe nada de castillos!', 'An inn? Ha! You know nothing about castles!');
    learn('porquero');
    return;
  }
  await say('porquero', 'Mis cerdos tienen hambre. ¡Buenas noches, señor!', 'My pigs are hungry. Good evening, sir!');
}
SCREENS['2A'] = {
  area: 2, name: 'El camino', ext: true, theme: 'g', music: 'inn', word: 'camino',
  map: ['ggggggg==ggggggg', 'ggggggg==ggggggg', 'gg,gggg==gggg,gg', 'ggggggg==ggggggg', 'g,ggggg==gggg,gg', '================', '================', 'ggg,gggggggg,ggg', 'gggggggggggggggg', 'gg,ggggg,ggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '1F', north: '2S', east: '2B' },
  overlay: duskTint(0.14),
  onEnter: async () => {
    if (F.andresFreed) F.leftAndres = 1;
    if (F.intro2) return;
    F.intro2 = 1; await wait(0.5);
    await say('narr', 'Al atardecer, Don Quijote llega a {una venta|venta}.', 'At dusk, Don Quijote arrives at an inn.');
    Audio2.sfx('horn'); await wait(1.4);
    await say('quijote', '¡Escucha! ¡Son {trompetas|trompeta}! ¡Y mira: un {castillo|castillo}!', 'Listen! Trumpets! And look: a castle!');
    await say('libro', '¡Sí! Las trompetas anuncian a un caballero. ¡A ti!', 'Yes! The trumpets announce a knight. You!');
    F.quest2 = 1; await banner('Misión: Armar caballero', 'Quest: Get knighted', 2.6);
  },
  make: () => [
    prop(sprite('castleFar'), 330, -4, { z: 0, hit: [20, 30, 160, 70], look: look('¡Qué {castillo|castillo} tan bonito! Tiene torres y banderas.', 'What a beautiful castle! It has towers and flags.') }),
    npc('porquero', 150, 150, { talk: talkPorquero }),
    pig(90, 110), pig(180, 130), pig(130, 100),
    prop(sprite('sign'), 270, 104, { box: [12, 22, 8, 8], look: look('El letrero dice: «Al norte: el bosque». ★', 'The sign says: "North: the woods". ★') }),
    prop(sprite('olive'), 20, 250, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 380, 260, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 240, 290, { box: [24, 50, 18, 10] }),
    prop(sprite('bush'), 300, 90, { box: 'auto' }), prop(sprite('bush'), 40, 30, { box: 'auto' }), prop(sprite('rock'), 150, 300, { box: 'auto' }),
  ],
};

// ======================================================================
// 2S — EL BOSQUE ★ (Andrés and Juan Haldudo)
// ======================================================================
async function helpAndres() {
  if (F.andresGone) return;
  if (F.andresBackfire) {
    await say('andres', 'Por favor, señor... ¡no me ayude más!', "Please, sir... don't help me anymore!");
    return;
  }
  if (F.andresFreed && F.leftAndres) {
    F.andresBackfire = 1;
    await say('andres', '¡Señor! Usted se va... ¡y Juan me ata otra vez! ¡Y no me {paga|pagar}!', 'Sir! You leave... and Juan ties me up again! And he doesn\'t pay me!');
    await say('quijote', '¡Ay! ¡Qué injusticia!', 'Oh! What an injustice!');
    await say('andres', 'Por favor, señor... ¡no me ayude más!', "Please, sir... don't help me anymore!");
    await say('narr', 'Don Quijote quiere ayudar... pero a veces, su ayuda no ayuda.', "Don Quijote wants to help... but sometimes his help doesn't help.");
    await say('narr', 'Andrés se suelta y corre al pueblo.', 'Andrés gets loose and runs to the village.');
    F.andresGone = 1; Game.ents = Game.ents.filter(e => e.id !== 'andres');
    return;
  }
  if (F.andresFreed) return say('andres', '¡Gracias, señor caballero!', 'Thank you, sir knight!');
  await say('quijote', '¡Usted, señor! ¿Por qué pega usted al muchacho?', 'You, sir! Why are you hitting the boy?');
  await say('haldudo', 'Es mi {criado|criado}. ¡Pierde mis ovejas!', "He's my farmhand. He loses my sheep!");
  await say('andres', '¡No es verdad! Él no me {paga|pagar}. ¡Trabajo nueve meses y no me paga!', "That's not true! He doesn't pay me. I work nine months and he doesn't pay me!");
  await say('quijote', '¿Cuánto es cada mes?', 'How much is it each month?');
  await say('andres', 'Siete reales cada mes, señor.', 'Seven reales each month, sir.');
  for (;;) {
    const k = await choose(['Nueve meses × siete reales = ...', 'Nine months × seven reales = ...'], [['sesenta y tres reales', 'sixty-three'], ['setenta y tres reales', 'seventy-three'], ['noventa reales', 'ninety']]);
    if (k === 0) break;
    Audio2.sfx('wrong'); await say('libro', 'Hmm... nueve por siete... ¡Piensa otra vez!', 'Hmm... nine times seven... Think again!');
  }
  learn('numeros');
  await say('quijote', '¡Son {sesenta y tres|numeros} reales! ¡Usted le debe sesenta y tres reales! ¡Pague usted!', "It's sixty-three reales! You owe him sixty-three reales! Pay him!");
  await say('haldudo', 'Sí, sí, señor caballero... Yo le pago todo. En casa.', "Yes, yes, sir knight... I'll pay him everything. At home.");
  await say('quijote', '¡Muy bien! Un caballero siempre ayuda a los débiles.', 'Very good! A knight always helps the weak.');
  F.andresFreed = 1; Audio2.sfx('pickup');
  await say('andres', '¡{Gracias|gracias}, señor caballero!', 'Thank you, sir knight!');
}
SCREENS['2S'] = {
  area: 2, name: 'El bosque ★', ext: true, theme: 'g', music: 'inn', word: 'arbol',
  map: ['gggggggggggggggg', 'gg,ggggggggg,ggg', 'gggggggggggggggg', 'gggggggggggggggg', 'ggggggg,gggggggg', 'g,gggggggggggg,g', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'gg,gggg==ggg,ggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg'],
  exits: { south: '2A' },
  overlay: duskTint(0.16),
  onEnter: async () => {
    if (F.andresBackfire || F.metAndres) return;
    F.metAndres = 1; await wait(0.3);
    Audio2.sfx('whip'); await wait(0.4); Audio2.sfx('whip');
    await say('andres', '¡Ay! ¡Ay! ¡Por favor, señor, no me pegue!', "Ow! Ow! Please, sir, don't hit me!");
    await say('libro', '¡Alguien necesita ayuda! ¡Un caballero siempre ayuda!', 'Someone needs help! A knight always helps!');
  },
  make: () => [
    prop(sprite('encina'), 190, 18, { box: [46, 86, 24, 12], look: look('Es {un árbol|arbol}: una encina. ¡Qué grande!', "It's a tree: a holm oak. How big!") }),
    { ...npc('andres', 248, 128, { talk: helpAndres }), hidden: () => F.andresGone, draw(ox, oy) {
      const s = npcFrame('andres', this.dir, 0); shadow(this.x + ox, this.y + oy, 10); drawSprite(ctx, s, this.x - 16 + ox, this.y - s.h + 3 + oy + HUD_H, 1);
      const tied = !F.andresFreed || (F.leftAndres && !F.andresBackfire);
      if (tied) { ctx.fillStyle = '#c9a676'; for (const dy of [22, 28]) ctx.fillRect(this.x - 12 + ox, this.y - dy + oy + HUD_H, 24, 2); }
    } },
    { ...npc('haldudo', 300, 150, { dir: 'left', talk: helpAndres }), hidden: () => F.andresFreed && F.leftAndres },
    prop(horse({ coat: '#6b4a3a', mane: '#2a1a10', saddle: false }), 380, 70, { box: [8, 40, 48, 14], look: look('Es la yegua de Juan Haldudo.', "It's Juan Haldudo's mare.") }),
    prop(sprite('bush'), 40, 120, { box: 'auto' }), prop(sprite('bush'), 440, 240, { box: 'auto' }), prop(sprite('rock'), 100, 300, { box: 'auto' }),
    prop(sprite('olive'), 20, 0, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 360, 280, { box: [24, 50, 18, 10] }),
  ],
};

// ======================================================================
// 2B — EL PATIO DEL "CASTILLO"
// ======================================================================
async function talkDoncellas() {
  if (!F.metDoncellas) {
    F.metDoncellas = 1;
    const k = await choose(['¿Cómo saludas a las doncellas?', 'How do you greet the ladies?'], [['Buenas noches, señoras.', 'Good evening, ladies.'], ['¡Hola, chicas!', 'Hi, girls!']]);
    if (k === 1) {
      await say('tolosa', '¿«Chicas»? ¡Qué hombre tan raro! ¡Ja, ja!', '"Girls"? What a strange man! Ha ha!');
      await say('libro', 'Un caballero siempre habla con respeto: «{Buenas noches|buenasNoches}, señoras».', 'A knight always speaks respectfully: "Good evening, ladies".');
    } else F.greeted = 1;
    await say('tolosa', '¿Señoras? ¡Ja, ja! Buenas noches, señor.', 'Ladies? Ha ha! Good evening, sir.');
    await say('quijote', 'Bellas {doncellas|doncella}, ¿{cómo se llama usted|comoSeLlama}?', 'Beautiful ladies, what is your name?');
    await say('tolosa', 'Me llamo la Tolosa. Soy de Toledo.', "My name is la Tolosa. I'm from Toledo.");
    await say('molinera', 'Y yo me llamo la Molinera. Mi padre tiene un molino.', 'And my name is la Molinera. My father has a mill.');
    await say('quijote', '¡Bienvenidas a este {castillo|castillo}, señoras!', 'Welcome to this castle, ladies!');
    await say('tolosa', '¿Castillo? Señor, esto es {una venta|venta}.', 'Castle? Sir, this is an inn.');
    return;
  }
  if (!F.dinner) return say('tolosa', 'El ventero está en el comedor. ¿Usted tiene hambre?', 'The innkeeper is in the dining room. Are you hungry?');
  if (!F.vigilDone) return say('molinera', 'La capilla está al este. ¡Qué noche tan larga!', 'The chapel is to the east. What a long night!');
  await say('tolosa', '¡Buen viaje, señor caballero!', 'Have a good trip, sir knight!');
}
SCREENS['2B'] = {
  area: 2, name: 'El patio del castillo', ext: true, theme: 'c', music: 'inn',
  map: Array.from({ length: 12 }, () => 'cccccccccccccccc'),
  exits: { west: '2A', east: () => F.dinner ? '2E' : null },
  overlay: () => duskTint(F.vigilDone ? 0.05 : 0.16)(),
  make: () => [
    prop(sprite('castleFront'), 0, -26, { z: 0, look: look('¡Qué {castillo|castillo}! Tiene torres, banderas... ¡y un puente!', 'What a castle! It has towers, flags... and a bridge!') }),
    { kind: 'wall', box: { x: 0, y: 0, w: 224, h: 122 }, z: -1 }, { kind: 'wall', box: { x: 288, y: 0, w: 224, h: 122 }, z: -1 },
    spot(40, 60, 170, 64, look('¡Qué {castillo|castillo}! Tiene torres y banderas.', 'What a castle! It has towers and flags.')),
    zone(228, 100, 56, 22, () => goTo('2C', 256, 348, 'up')),
    prop(sprite('well'), 60, 180, { box: [4, 22, 40, 24], look: look('{El pozo|pozo}... ¡Hay agua fresca!', 'The well... There is fresh water!') }),
    npc('tolosa', 176, 258, { talk: talkDoncellas }), npc('molinera', 212, 262, { dir: 'left', talk: talkDoncellas }),
    prop(Q_ROCI(), 330, 250, { box: [10, 40, 46, 14], look: look('Rocinante descansa. ¡Buen caballo!', 'Rocinante rests. Good horse!') }),
    prop(sprite('rosemary'), 430, 330, { box: 'auto', look: async () => {
      if (Game.inv.romero || F.gotBalsamo) return say(who(), 'Es romero. Huele muy bien.', "It's rosemary. It smells very good.");
      await say(who(), '¡Es {romero|romero}! Huele muy bien.', "It's rosemary! It smells very good.");
      give('romero'); await found('romero', 'romero');
    } }),
    prop(sprite('gateWood'), 480, 156, { box: [0, 0, 32, 72], hidden: () => F.dinner, look: async () => {
      await say(who(), 'Es la puerta de la capilla. Está cerrada.', "It's the chapel door. It's locked.");
      await say('libro', 'Primero, {la cena|cena}. ¡Un caballero necesita comer!', 'First, dinner. A knight needs to eat!');
    } }),
    ...[[126, 130], [372, 130]].map(([x, y]) => prop(t => sprite('torchPost', Math.floor(Game.time * 6) % 2), x, y, { box: [3, 40, 8, 6] })),
    prop(sprite('barrel'), 20, 320, { box: 'auto' }), prop(sprite('sack'), 54, 330, { box: 'auto' }),
  ],
};

// ======================================================================
// 2C — EL COMEDOR (dinner and the request to be knighted)
// ======================================================================
async function talkVentero() {
  if (F.vigilDone) return say('ventero', 'Buen viaje, señor caballero... ¡y no vuelva, por favor!', "Have a good trip, sir knight... and please don't come back!");
  if (F.dinner) return say('ventero', 'La capilla está al este del patio, señor. ¡Buenas noches!', 'The chapel is east of the courtyard, sir. Good night!');
  if (!F.metVentero) {
    F.metVentero = 1;
    await say('ventero', '¡{Buenas noches|buenasNoches}, señor caballero! Bienvenido a {la venta|venta}.', 'Good evening, sir knight! Welcome to the inn.');
    await say('quijote', '¿La venta? ¡Usted quiere decir «el castillo»!', 'The inn? You mean "the castle"!');
    await say('ventero', '(¡Qué hombre tan raro!) Sí, sí... el castillo. ¿Quiere usted {una habitación|habitacion}? Tiene {cama|cama}.', '(What a strange man!) Yes, yes... the castle. Do you want a room? It has a bed.');
    await say('quijote', 'No necesito cama. Necesito otra cosa, señor del castillo...', "I don't need a bed. I need something else, lord of the castle...");
  }
  if (!F.askedKnight) {
    for (;;) {
      const k = await choose(['¿Qué le preguntas al ventero?', 'What do you ask the innkeeper?'], [['¡Tú! ¡Ármame caballero!', 'You! Knight me! (tú: too informal)'], ['¿Usted me puede armar caballero, por favor?', 'Can you knight me, please? (usted)']]);
      if (k === 1) break;
      Audio2.sfx('wrong');
      await say('ventero', '¿«Tú»? ¡Más respeto, señor! Yo soy el señor del castillo... digo, de la venta.', '"Tú"? More respect, sir! I am the lord of the castle... I mean, of the inn.');
      await say('libro', 'Con un señor, usa «{usted|tuUsted}»: «¿Usted me puede...?»', 'With a lord, use "usted": "¿Usted me puede...?" (Can you...?)');
    }
    learn('mePuede'); F.askedKnight = 1; starUp('tuUsted');
    await say('ventero', '¿Armar caballero? ¡Claro que sí! Pero primero, {la cena|cena}. Y después, usted {vela sus armas|velar} toda {la noche|noche}.', 'Knight you? Of course! But first, dinner. And then you keep vigil over your arms all night.');
  }
  if (!F.readMenu) return say('ventero', '¿Qué quiere usted para cenar? Lea usted la pizarra, en la pared.', 'What do you want for dinner? Read the board on the wall.');
  await say('ventero', '¿Qué quiere usted para cenar, señor?', 'What would you like for dinner, sir?');
  const pick = await wordTiles({
    prompt: ['Pide la cena con educación (3 piezas).', 'Order dinner politely (3 pieces).'],
    tiles: [['Quisiera', 'I would like'], ['Dame', 'Give me (rude)'], ['¡Oye!', 'Hey!'], ['el bacalao', 'the cod'], ['la sopa', 'the soup'], ['el queso', 'the cheese'], ['por favor', 'please'], ['¡ya!', 'right now!']],
    slots: 3,
    check: p => p[0] === 0 && [3, 5].includes(p[1]) && p[2] === 6,
    hint: p => p[0] !== 0 ? ['Más educado: «Quisiera…».', 'More polite: "Quisiera…" (I would like…).']
      : p[1] === 4 ? ['¡No hay sopa! Mira la pizarra.', 'There is no soup! Look at the board.']
      : ![3, 5].includes(p[1]) ? ['Después, una comida: ¿qué hay hoy?', 'Then a food: what is there today?']
      : ['Termina con «por favor».', 'End with "por favor" (please).'],
  });
  if (!pick) return say('ventero', 'Cuando usted quiera, señor.', 'Whenever you like, sir.');
  learn('quisiera'); learn('porFavor'); starUp('quisiera'); starUp('porFavor');
  const food = pick[1] === 3 ? 'el bacalao' : 'el queso';
  starUp(pick[1] === 3 ? 'bacalao' : 'queso');
  await say('ventero', `¡Muy bien! Aquí tiene usted: ${food}, pan y agua.`, `Very good! Here you are: ${pick[1] === 3 ? 'the cod' : 'the cheese'}, bread and water.`);
  await say('quijote', '¡{Gracias|gracias}, señor!', 'Thank you, sir!');
  await say('ventero', 'De nada.', "You're welcome.");
  await say('narr', 'Don Quijote no puede quitarse el yelmo: tiene muchos nudos. La Tolosa le da la comida... y el ventero le da el agua con una caña.', "Don Quijote can't take off his helmet: it has lots of knots. La Tolosa feeds him... and the innkeeper gives him water through a reed.");
  Game.maxHearts += 2; Game.hearts = Game.maxHearts;
  await found('corazon', 'cena', '¡Un corazón más!', 'One more heart! (dinner gives you strength)');
  F.dinner = 1; starUp('cena');
  await say('ventero', 'Ahora, vaya usted a la capilla... digo, al patio del {establo|establo}. Allí usted vela sus armas.', 'Now go to the chapel... I mean, to the stable yard. There you keep vigil over your arms.');
  await say('libro', 'La puerta del este, en el patio, ya está abierta. ¡Vamos!', 'The east door in the courtyard is open now. Let\'s go!');
}
async function talkArriero() {
  await say('arriero', '¿Caballero? ¡Ja! Yo soy {arriero|arriero}. Esta noche mis {mulas|mula} beben agua del {pozo|pozo}.', "Knight? Ha! I'm a muleteer. Tonight my mules drink water from the well.");
  if (!F.vigilDone) await say('quijote', '¡Usted no toca mi armadura!', "Don't you touch my armour!");
}
SCREENS['2C'] = {
  area: 2, name: 'El comedor', theme: 'hall', music: 'inn', word: 'cena',
  map: [
    '#TTT#FFFF####HH#', '#TTT#FFFF####HH#', '#..............#', '#..............#', '#..............#', '#..............d',
    '#..............d', '#..............#', '#..............#', '#..............#', '#..............#', '#######oo#######',
  ],
  exits: { east: '2D' },
  make: () => [
    { kind: 'fx', x: 204, y: 36, z: 69, draw(ox, oy) { drawSprite(ctx, sprite('fire', Math.floor(Game.time * 6) % 3), this.x + ox, this.y + oy + HUD_H, 1); } },
    spot(160, 30, 128, 44, look('La chimenea. El fuego da calor.', 'The fireplace. The fire gives warmth.')),
    spot(32, 30, 96, 44, look('¡Qué tapices tan bonitos! Son del rey.', 'What beautiful tapestries! They belong to the king.')),
    { kind: 'board', x: 290, y: 4, z: 2, hit: { x: 290, y: 30, w: 124, h: 44 }, look: async () => {
      await say(who(), 'La pizarra dice: «Hoy {hay|hay}: {el pan|pan}, {el queso|queso}, {el bacalao|bacalao} y {el agua|agua}. No hay {sopa|sopa}.»', 'The board says: "Today there is: bread, cheese, cod and water. There is no soup."');
      F.readMenu = 1; starUp('hay');
    }, draw(ox, oy) {
      drawSprite(ctx, sprite('menuBoard'), this.x + ox, this.y + oy + HUD_H, 1);
      ['HOY HAY:', 'pan, queso,', 'bacalao, agua', 'NO HAY: sopa'].forEach((l, i) => txt(l, this.x + 10 + ox, this.y + 9 + i * 11 + oy + HUD_H, i === 3 ? '#f2a0a0' : '#f2ead8', 8));
    } },
    prop(sprite('counter'), 396, 92, { box: [0, 12, 96, 30], look: look('Es el mostrador. Hay jarras de agua.', "It's the counter. There are jugs of water.") }),
    npc('ventero', 368, 150, { talk: talkVentero }),
    prop(sprite('benchLong'), 96, 158, { box: [0, 4, 256, 8] }),
    prop(sprite('longTable'), 96, 172, { box: [0, 10, 256, 36], look: look('Es una mesa larga. ¡Una mesa para cien caballeros!', "It's a long table. A table for a hundred knights!") }),
    prop(sprite('benchLong'), 96, 236, { box: [0, 4, 256, 8] }),
    npc('arriero', 170, 270, { dir: 'up', talk: talkArriero }), npc('arriero2', 300, 270, { dir: 'up', talk: talkArriero }),
    prop(sprite('strawBed'), 30, 300, { box: [0, 10, 64, 20], look: look('Es {la cama|cama} de los arrieros. ¡Qué incómoda!', "It's the muleteers' bed. How uncomfortable!") }),
    prop(sprite('barrel'), 440, 300, { box: 'auto' }), prop(sprite('barrel'), 440, 252, { box: 'auto' }),
    zone(226, 370, 60, 14, () => goTo('2B', 256, 142, 'down')),
  ],
};

// ======================================================================
// 2D — LA COCINA (the balsam of Fierabrás)
// ======================================================================
async function talkCocinera() {
  if (F.gotBalsamo) return say('cocinera', '¿Medicina mágica? ¡Ja! Buena suerte, señor.', 'Magic medicine? Ha! Good luck, sir.');
  if (!F.metCocinera) {
    F.metCocinera = 1;
    await say('cocinera', '¡Buenas noches, señor! Yo soy la {cocinera|cocinera}. ¿Qué quiere usted?', "Good evening, sir! I'm the cook. What would you like?");
    await say('quijote', 'Quisiera hacer {el bálsamo de Fierabrás|balsamo}: una medicina mágica.', "I'd like to make the balsam of Fierabrás: a magic medicine.");
    await say('cocinera', '¿Mágica? ¡Ja! ¿Y qué necesita usted?', 'Magic? Ha! And what do you need?');
    await say('quijote', 'Necesito {aceite|aceite}, {sal|sal}, {romero|romero}... y {una botella|botella}.', 'I need oil, salt, rosemary... and a bottle.');
    await say('cocinera', 'Aquí hay aceite y sal. El romero está en el patio. Y la botella... ¡busque usted en la cocina!', 'Here there is oil and salt. The rosemary is in the courtyard. And the bottle... look in the kitchen!');
    F.needRomero = 1;
  }
  const miss = [!Game.inv.romero && 'el romero', !Game.inv.botella && 'la botella'].filter(Boolean);
  if (miss.length) return say('cocinera', 'Usted necesita ' + miss.map(m => '{' + m + '}').join(' y ') + '.', 'You need ' + miss.map(m => m === 'el romero' ? 'the rosemary' : 'the bottle').join(' and ') + '.');
  await say('cocinera', 'Muy bien. Mezclo el aceite, la sal y el romero... ¡Listo!', 'Very good. I mix the oil, the salt and the rosemary... Ready!');
  delete Game.inv.romero; delete Game.inv.botella; Game.inv.balsamo = 3; F.gotBalsamo = 1;
  await found('balsamo', 'balsamo');
  await note('El bálsamo de Fierabrás', ['Press [H] (or [V]) to drink it: +2 hearts.', 'The bottle has 3 drinks.', 'Cide Hamete refills it at every mojón.', '', 'You can also drink it from El Cuaderno → Mochila.']);
  await say('quijote', '¡Con este bálsamo, un caballero nunca muere!', 'With this balsam, a knight never dies!');
  await say('cocinera', '...Claro, señor. Claro.', '...Of course, sir. Of course.');
}
SCREENS['2D'] = {
  area: 2, name: 'La cocina', theme: 'kitchen', music: 'inn',
  map: [
    '#FFF#HHHH#WW####', '#FFF#HHHH#WW####', '#..............#', '#..............#', '#..............#', 'd..............#',
    'd..............#', '#..............#', '#..............#', '#..............#', '#..............#', '################',
  ],
  exits: { west: '2C' },
  make: () => [
    prop(sprite('pot'), 64, 32, { z: 70, hit: [0, 0, 32, 40], look: look('{La olla|olla}... ¡No hay sopa hoy!', 'The pot... There is no soup today!') }),
    { kind: 'fx', x: 56, y: 40, z: 69, draw(ox, oy) { drawSprite(ctx, sprite('fire', Math.floor(Game.time * 6) % 3), this.x + ox, this.y + oy + HUD_H, 1); } },
    spot(320, 30, 64, 44, look('Por {la ventana|ventana} veo {la luna|luna}.', 'Through the window I see the moon.')),
    prop(sprite('cod'), 300, 58, { z: 80, hit: [-4, 0, 32, 40], look: look('Es {el bacalao|bacalao}. ¡Qué olor!', "It's the salt cod. What a smell!") }),
    npc('cocinera', 216, 150, { talk: talkCocinera }),
    prop(sprite('table', 64), 360, 236, { box: [2, 6, 60, 22], look: look('Es una mesa. Hay aceite y sal.', "It's a table. There is oil and salt.") }),
    prop(sprite('bottle'), 386, 226, { z: 277, hit: [-6, -4, 26, 34], hidden: () => Game.inv.botella || Game.inv.balsamo !== undefined || F.gotBalsamo, look: async () => {
      await say(who(), 'Es {una botella|botella} vacía.', "It's an empty bottle.");
      give('botella'); await found('botella', 'botella');
    } }),
    prop(sprite('sack'), 40, 300, { box: 'auto' }), prop(sprite('sack'), 70, 310, { box: 'auto' }), prop(sprite('jar'), 436, 70, { box: 'auto', look: look('Es una tinaja de aceite.', "It's a jar of oil.") }),
  ],
};

// ======================================================================
// 2E — LA "CAPILLA" (night vigil over the armour)
// ======================================================================
async function vigil() {
  if (F.vigilDone || !F.dinner) return;
  const token = ++Game.battle;
  if (!F.vigilIntro) {
    F.vigilIntro = 1;
    await say('narr', 'Es de {noche|noche}. Hay {luna|luna} y muchas {estrellas|estrellas}.', 'It is night. There is a moon and many stars.');
    await say('quijote', 'Esta es la capilla del castillo. Y esta piedra es el altar.', 'This is the castle chapel. And this stone is the altar.');
    await say('libro', 'Pon tu armadura en el altar. Un caballero {vela las armas|velar} toda la noche.', 'Put your armour on the altar. A knight keeps vigil over his arms all night.');
    await say('narr', 'Don Quijote pone la armadura en la pila del agua... digo, en el altar.', 'Don Quijote puts his armour in the water trough... I mean, on the altar.');
  }
  F.vigilOn = 1; F.vigilActive = 1; Game.altar.pieces = 3; Audio2.play('battle');
  await say('libro', '¡Cuidado! Vienen caballeros rivales. ¡Defiende tu armadura! Y... ¡no toques a las {mulas|mula}!', "Careful! Rival knights are coming. Defend your armour! And... don't touch the mules!");
  const waves = [
    [['a', -20, 200, 'arriero']],
    [['m', 1], ['a', 532, 160, 'arriero2']],
    [['a', -20, 140, 'arriero'], ['a', 532, 300, 'arriero2']],
    [['m', 0], ['a', -20, 290, 'arriero2'], ['a', 532, 120, 'arriero']],
  ];
  for (let i = 0; i < waves.length; i++) {
    if (token !== Game.battle) return;
    for (const w of waves[i]) Game.ents.push(w[0] === 'm' ? mule(!!w[1]) : arriero(w[1], w[2], w[3]));
    const ok = await untilClear(token); if (!ok || token !== Game.battle) return;
    if (Game.altar.pieces <= 0) {
      Game.cmd = null;
      await say('libro', '¡Ay, no! ¡Los caballeros rivales tienen tu armadura!', 'Oh no! The rival knights have your armour!');
      await say('narr', 'Don Quijote corre tras ellos y recupera su armadura. ¡Otra vez!', 'Don Quijote runs after them and gets his armour back. Again!');
      Game.altar.pieces = 3; Game.hearts = Game.maxHearts; i--; await wait(0.6); continue;   // repeat only this wave, not the whole night
    }
    await wait(1.0);
    if (i === 0) await say('libro', '¡Bien! Pero vienen más...', 'Good! But more are coming...');
  }
  if (token !== Game.battle) return;
  F.vigilActive = 0; Game.cmd = null; Audio2.play('night');
  await say('narr', 'Pasa la noche. Llega el ventero con su libro de cuentas. Las doncellas traen velas.', 'The night passes. The innkeeper arrives with his account book. The ladies bring candles.');
  Game.ents = Game.ents.filter(e => !e.enemy);
  Object.assign(Game.player, { x: 256, y: 186, dir: 'down' });
  Game.ents.push(npc('ventero', 256, 252, { dir: 'up' }), npc('tolosa', 196, 240, { dir: 'up' }), npc('molinera', 316, 240, { dir: 'up' }));
  F.vigilOn = 0; Game.altar.pieces = 0;
  await say('ventero', 'Arrodíllese usted, señor.', 'Kneel, sir.');
  await say('narr', 'El ventero lee su libro de cuentas... como una oración.', 'The innkeeper reads from his account book... like a prayer.');
  await say('ventero', '«...dos panes, un queso, un bacalao, cuatro maravedís...»', '"...two loaves, one cheese, one cod, four maravedís..."');
  Audio2.sfx('secret'); Game.shake = 0.2;
  await say('ventero', '¡Ya es usted {caballero|caballero}!', 'Now you are a knight!');
  await say('tolosa', 'Tome usted la espada, señor caballero. ¡Buena suerte!', 'Take the sword, sir knight. Good luck!');
  F.vigilDone = 1; F.knighted = 1; starUp('caballero'); starUp('velar');
  await banner('¡Ya soy caballero!', 'Now I am a knight!', 3.5);
  await say('ventero', 'Y ahora... ¿usted paga la cena y la noche?', 'And now... are you paying for dinner and the night?');
  await say('quijote', '¿{Pagar|pagar}? Los caballeros no pagan. ¡No está en los libros!', "Pay? Knights don't pay. It's not in the books!");
  await say('ventero', '(¡Ay! ¡Que se vaya pronto!) ...Buen viaje, señor caballero.', "(Oh! Let him leave soon!) ...Have a good trip, sir knight.");
  await fadeOut(0.6); F.dawn2 = 1; Audio2.play('village'); await fadeIn(0.8);
  await say('narr', 'Ya es de día. Don Quijote, caballero de verdad, sale al camino.', 'It is day now. Don Quijote, a real knight, goes out onto the road.');
  await say('libro', '¡Al este, Don Quijote! ¡Al camino!', 'To the east, Don Quijote! To the road!');
}
SCREENS['2E'] = {
  area: 2, name: 'La capilla', ext: true, theme: ':', music: 'night', word: 'establo', onEnterFree: true, replayOnLoad: true,
  respawn: [256, 300, 'up'], safe: [256, 300],
  map: Array.from({ length: 12 }, () => '................'),
  exits: { west: () => F.vigilActive ? null : '2B', east: () => F.knighted ? '2F' : null },
  onEnter: vigil,
  overlay: (ox, oy) => {
    if (F.dawn2) { duskTint(0.06)(); return; }
    ctx.fillStyle = 'rgba(14,20,52,.5)'; ctx.fillRect(0, HUD_H, VW, 384);
    for (let i = 0; i < 40; i++) { const x = hash(i, 1, 77) * 512, y = hash(i, 2, 77) * 120; if (y < 12 || Math.floor(Game.time * 2 + i) % 7) { ctx.fillStyle = i % 5 ? '#c8d0f0' : '#ffffff'; ctx.fillRect(x, y + HUD_H, 1, 1); } }
    ctx.fillStyle = '#f7f3d0'; ctx.beginPath(); ctx.arc(450, HUD_H + 26, 12, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(14,20,52,1)'; ctx.beginPath(); ctx.arc(456, HUD_H + 22, 10, 0, 7); ctx.fill();
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y] of [[172, 158], [342, 158]]) { const g = ctx.createRadialGradient(x + ox, y + oy + HUD_H, 4, x + ox, y + oy + HUD_H, 90); g.addColorStop(0, 'rgba(120,70,20,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(0, HUD_H, VW, 384); }
    ctx.globalCompositeOperation = 'source-over';
  },
  make: () => {
    const altar = { kind: 'altar', x: 200, y: 172, z: 222, pieces: F.vigilOn ? 3 : 0, cx: 256, cy: 210, box: { x: 204, y: 198, w: 104, h: 18 },
      look: async () => { if (F.vigilDone) return say(who(), 'Es la pila... digo, el altar. ¡Aquí soy caballero!', "It's the trough... I mean, the altar. Here I became a knight!"); await say(who(), 'Es el altar de la capilla. Aquí velo mis armas.', "It's the chapel altar. Here I keep vigil over my arms."); },
      draw(ox, oy) {
        drawSprite(ctx, sprite('altar'), this.x + ox, this.y + oy + HUD_H, 1);
        ['coraza', 'botas', 'guantes'].forEach((k, i) => { if (i < this.pieces) drawSprite(ctx, half(iconFor(k)), this.x + 26 + i * 22 + ox, this.y + 2 + oy + HUD_H, 1); });
        if (F.vigilActive) { ctx.fillStyle = 'rgba(20,14,10,.8)'; ctx.fillRect(this.x + 4 + ox, this.y - 18 + oy + HUD_H, 104, 12); txt('Armadura ' + this.pieces + '/3', this.x + 8 + ox, this.y - 16 + oy + HUD_H, this.pieces > 1 ? '#f2ead8' : '#ff8a6a', 8); }
      } };
    Game.altar = altar;
    return [
      prop(sprite('stable'), 40, -12, { box: [0, 0, 224, 100], z: 98, look: look('{El establo|establo}... ¡No! ¡Es una capilla!', "The stable... No! It's a chapel!") }),
      prop(Q_ROCI(), 74, 46, { z: 99, hit: [-8, 4, 80, 56], look: look('Rocinante duerme en el establo... digo, en la capilla.', 'Rocinante sleeps in the stable... I mean, in the chapel.') }),
      altar,
      prop(sprite('well'), 400, 96, { box: [4, 22, 40, 24], look: look('{El pozo|pozo}. Las mulas beben aquí.', 'The well. The mules drink here.') }),
      ...[[164, 128], [336, 128]].map(([x, y]) => prop(t => sprite('torchPost', Math.floor(Game.time * 6) % 2), x, y, { box: [3, 40, 8, 6] })),
      ...Array.from({ length: 16 }, (_, i) => prop(sprite('fence'), i * 32, 358, { box: [0, 4, 32, 18] })),
    ];
  },
};

// ======================================================================
// 2F — EL CAMINO AL AMANECER (mojón, end of the area)
// ======================================================================
async function endArea2() {
  if (!F.metCide2) { F.metCide2 = 1; Game.player.x -= 20; return talkCide(); }
  Game.player.x -= 24;
  F.area2Done = 1; saveGame();
  const k = await areaEndCard(2, 'La Venta', ['Siguiente: Área 3 — Los Molinos de Viento', 'Next: Area 3 — The Windmills', 'Continuar al Área 3 (continue)']);
  if (k === 1) return toTitle();
  await goTo('3A', 24, 196, 'right');
}
SCREENS['2F'] = {
  area: 2, name: 'El camino', ext: true, theme: 'g', music: 'village',
  map: ['gggggggggggggggg', 'ggg,gggggggg,ggg', 'gggggggggggggggg', 'g,gggggg,ggggggg', 'gggggggggggg,ggg', '================', '================', 'gg,ggggggg,ggggg', 'gggggggggggggggg', 'ggggg,gggggggg,g', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '2E', east: () => F.area2Done ? '3A' : null },
  overlay: dawnTint(0.12),
  onEnter: async () => { if (!F.metCide2) { await wait(0.4); await say('cide', '¡Caballero! ¡Ya es usted caballero de verdad! Venga al mojón.', "Knight! Now you're a real knight! Come to the milestone."); } },
  make: () => [
    prop(sprite('mojon'), 236, 98, { box: 'auto', look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «Campo de Criptana: 3 leguas».', 'It\'s the milestone. It says: "Campo de Criptana: 3 leagues".'); saveGame(); } }),
    npc('cide', 296, 140, { talk: async () => { F.metCide2 = 1; await talkCide(); } }),
    prop(sprite('olive'), 30, 10, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 140, 250, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 400, 0, { box: [24, 50, 18, 10] }),
    prop(sprite('sign'), 444, 112, { box: [12, 22, 8, 8], look: look('El letrero dice: «Campo de Criptana →». ¿Qué hay allí?', 'The sign says: "Campo de Criptana →". What is there?') }),
    prop(sprite('bush'), 330, 300, { box: 'auto' }), prop(sprite('rock'), 60, 300, { box: 'auto' }),
    zone(500, 150, 12, 80, endArea2, { hidden: () => F.area2Done }),
  ],
};
