'use strict';
// ÁREA 7 — EL CABALLERO DE LA BLANCA LUNA (Part II, ch. 61–64). Barcelona.
// Screens: 7A la puerta de la ciudad (market) · 7B el puerto (print shop, mojón) · 7C la playa · 7D el duelo

Object.assign(NPC_PARAMS, {
  frutera: { hat: 'scarf', hatC: '#e8b84a', hatQ: '#c43a2e', blush: true, smile: true, top: '#5b8a4a', shirt: '#efe3c8', lower: '#8a5a3a', skirt: true, apron: '#f2ead8', prop: 'basket', basketFill: '#e8882a' },
  telero: { hat: 'cap', hatC: '#6b2a6b', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', top: '#2f5d8a', vest: '#c9a227', shirt: '#efe3c8', lower: '#3a3a44' },
  impresor: { hat: 'cap', hatC: '#5a4632', hair: '#5a3a22', glasses: true, top: '#efe3c8', cuffs: '#2a2a3a', lower: '#4a3b2a', apron: '#3a3a44', prop: 'inkballs' },
  marinero: { hat: 'cap', hatC: '#c43a2e', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'stubble', top: '#f2ead8', stripes: '#2f5d8a', apron: '#f2ead8', lower: '#2f5d8a' },
  ciudadano: { hat: 'brim', hatC: '#2a2a30', hair: '#3b2a1e', top: '#6b2f2f', ruff: true, lower: '#2a2a30' },
  ciudadana: { hair: '#2a1a10', hairStyle: 'bun', top: '#2c4a7a', ruff: true, lower: '#2c4a7a', skirt: true, flare: 3, hem: GOLD },
});
Object.assign(SPEAKERS, {
  frutera: { name: 'LA FRUTERA', pitch: 1.3, face: () => portrait(npcFrame('frutera', 'down', 0)) },
  telero: { name: 'EL VENDEDOR', pitch: 0.9, face: () => portrait(npcFrame('telero', 'down', 0)) },
  impresor: { name: 'EL IMPRESOR', pitch: 0.9, face: () => portrait(npcFrame('impresor', 'down', 0)) },
  marinero: { name: 'EL MARINERO', pitch: 0.8, face: () => portrait(npcFrame('marinero', 'down', 0)) },
  blancaLuna: { name: 'BLANCA LUNA', pitch: 0.75, face: () => portrait(blancaLuna()) },
  ciudadano: { name: 'UN SEÑOR', pitch: 0.85, face: () => portrait(npcFrame('ciudadano', 'down', 0)) },
  ciudadana: { name: 'UNA SEÑORA', pitch: 1.3, face: () => portrait(npcFrame('ciudadana', 'down', 0)) },
  sanson2: { name: 'SANSÓN', pitch: 1.1, face: () => portrait(npcFrame('sanson', 'down', 0)) },
});
Object.assign(CMD_STYLE, { defiendeYAtaca: ['rgba(90,50,130,.94)', '[X] → [Z]'], esquivaIzq: ['rgba(40,120,70,.94)', '◀ + [SHIFT]'], esquivaDer: ['rgba(40,120,70,.94)', '▶ + [SHIFT]'], cargaAzul: ['rgba(40,80,170,.94)', '[F]'], cargaRojo: ['rgba(170,40,30,.94)', '[F]'], cargaAmarillo: ['rgba(180,140,20,.94)', '[F]'] });
Object.assign(CMD_NOTES, {
  defiendeYAtaca: ['TWO-PART COMMANDS', ['Now Sancho combines orders:', '¡Defiende y luego ataca! = defend, THEN attack.', 'Block with [X], then strike with [Z] while he is stunned.', '', '¡Esquiva a la izquierda / derecha! = dodge LEFT / RIGHT:', 'hold the arrow and press [SHIFT].']],
  cargaAzul: ['¡CARGA AL AZUL!', ['The moon shield flashes red, yellow and blue.', 'Charge [F] when it shows the colour Sancho says.', 'Wrong colour: the shield throws you back.']],
});
QUEST_TITLE[7] = ['La Blanca Luna', 'The White Moon'];
QUESTS[7] = [
  { es: 'comprar en el mercado', en: 'buy at the market', done: () => !!F.boughtFruit },
  { es: 'visitar la imprenta', en: 'visit the print shop', done: () => !!F.sawPress },
  { es: 'aceptar el desafío', en: 'accept the challenge', done: () => !!F.challenge },
  { es: 'el duelo', en: 'the duel', done: () => !!F.duelDone },
  { es: 'la promesa (ir a / tener que)', en: 'the promise (ir a / tener que)', done: () => !!F.vowDone },
];
Object.assign(SPR, {
  stall: (c) => paint(80, 56, p => { p.sRect(4, 26, 72, 24, '#8b6a44'); for (const x of [6, 70]) p.sRect(x, 6, 4, 46, '#5a3a22'); p.sPoly([[0, 4], [80, 4], [76, 18], [4, 18]], c); for (let x = 4; x < 76; x += 12) p.sPoly([[x, 18], [x + 12, 18], [x + 6, 24]], c); }),
  oranges: () => paint(60, 16, p => { for (let i = 0; i < 9; i++) p.sEll(6 + (i % 5) * 12, 10 - Math.floor(i / 5) * 5, 5, 5, '#e8882a'); }),
  cloths: () => paint(60, 18, p => ['#c43a2e', '#2f6ab0', '#e8b82a', '#3a8a3a', '#f2ead8'].forEach((c, i) => p.sRect(2 + i * 12, 2, 10, 14, c, 0.6))),
  galley: () => paint(200, 80, p => { p.sPoly([[0, 40], [200, 40], [180, 64], [20, 64]], '#6b3f22'); p.rect(10, 44, 180, 3, '#c9a227'); for (let x = 24; x < 180; x += 12) p.line(x, 56, x - 10, 76, '#8b6a44'); p.sRect(96, 0, 4, 40, '#5a3a22'); p.sPoly([[100, 4], [150, 14], [100, 34]], '#f2ead8', 0.5); p.sRect(98, -2, 10, 5, '#c43a2e'); }),
  press: () => paint(48, 56, p => { for (const x of [4, 40]) p.sRect(x, 0, 6, 56, '#6b4a2a'); p.sRect(4, 0, 42, 8, '#6b4a2a'); p.sRect(18, 8, 4, 24, '#8a919c', 1.3); p.sRect(10, 30, 28, 8, '#5a4632'); p.sRect(2, 40, 44, 10, '#7a5a3a'); p.sRect(12, 36, 24, 4, '#f4efe2', 0.4); }),
  cityGate: () => paint(512, 150, p => { const st = '#d8ccb4', stD = '#a89878'; p.sRect(0, 50, 512, 100, st, 0.5); for (let y = 54; y < 150; y += 10) for (let x = ((y / 10) % 2) * 12; x < 512; x += 24) { p.line(x, y, x + 23, y, stD); p.line(x, y, x, y + 9, stD); } for (let x = 0; x < 512; x += 24) p.sRect(x + 4, 38, 14, 14, st, 0.6); for (const tx of [150, 300]) { p.sRect(tx, 20, 62, 130, '#e4d8c0', 0.6); for (let x = tx; x < tx + 62; x += 14) p.sRect(x + 2, 8, 9, 14, '#e4d8c0', 0.6); p.sRect(tx + 24, 50, 14, 24, '#3a3a4a'); } p.sEll(256, 96, 36, 28, '#2a1d17'); p.rect(220, 96, 72, 54, '#2a1d17'); for (const bx of [60, 440]) { p.sRect(bx, 64, 24, 50, '#c9a227', 0.7); for (let k = 0; k < 4; k++) p.rect(bx + 3 + k * 6, 64, 3, 50, '#c43a2e'); } }),
  shopFront: () => paint(160, 112, p => { p.sRect(4, 30, 152, 82, '#e8dcc4', 0.6); p.sPoly([[0, 34], [160, 34], [148, 6], [12, 6]], '#8a5a3a'); p.sRect(56, 64, 48, 48, '#5a3a22'); p.sRect(20, 40, 120, 18, '#2a1d17'); for (const x of [14, 116]) p.sRect(x, 64, 30, 26, '#3a4a5a', 0.5); }),
});
const seaOverlay = (moon) => () => {
  const t = Game.time;
  ctx.strokeStyle = 'rgba(255,255,255,.55)';
  for (let r = 0; r < 3; r++) { ctx.beginPath(); for (let x = 0; x <= 512; x += 8) ctx.lineTo(x, HUD_H + SEA_EDGE + Math.sin(x / 30 + t * 2 + r) * 3 + r * 5 - 4); ctx.stroke(); }
  if (moon) { ctx.fillStyle = 'rgba(14,20,52,.42)'; ctx.fillRect(0, HUD_H, VW, 384); ctx.fillStyle = '#f7f3d0'; ctx.beginPath(); ctx.arc(420, HUD_H + 30, 16, 0, 7); ctx.fill(); ctx.fillStyle = 'rgba(247,243,208,.18)'; ctx.fillRect(404, HUD_H + 50, 32, SEA_EDGE - 50); }
};
const SEA_EDGE = 128;
const SEA_MAP = (rest) => ['wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', 'wwwwwwwwwwwwwwww', ...rest];
const seaSolid = id => (c, r) => SCREENS[id].map[r][c] === 'w' ? true : undefined;

// ======================================================================
// 7A — LA PUERTA DE LA CIUDAD (the market: numbers and colours)
// ======================================================================
async function talkFrutera() {
  if (F.boughtFruit) return say('frutera', '¡Que aproveche, señor caballero!', 'Enjoy, sir knight!');
  await say('frutera', '¡Naranjas de Valencia! ¡Muy dulces! ¿Quiere usted {naranjas|naranja}?', 'Oranges from Valencia! Very sweet! Do you want some oranges?');
  await say(who(), '¿{Cuánto cuesta|cuesta} una naranja?', 'How much does an orange cost?');
  await say('frutera', 'Una naranja cuesta dos maravedís.', 'One orange costs two maravedís.');
  for (;;) {
    const k = await choose(['Tres naranjas... ¿cuánto es?', 'Three oranges... how much is it?'], [['cinco maravedís', 'five'], ['seis maravedís', 'six'], ['ocho maravedís', 'eight']]);
    if (k === 1) break;
    Audio2.sfx('wrong'); await say('frutera', '¡No, no! Tres por dos... ¡cuente usted otra vez!', 'No, no! Three times two... count again!');
  }
  starUp('cuesta');
  if (Game.coins >= 6) { Game.coins -= 6; await say('frutera', '¡Seis maravedís! Gracias, señor.', 'Six maravedís! Thank you, sir.'); }
  else await say('frutera', '¿No tiene usted dinero? ¡Ay! Pero... ¡usted es el {famoso|famoso} Don Quijote, el del libro! Es un regalo.', "You don't have money? Oh! But... you are the famous Don Quijote, from the book! It's a gift.");
  F.boughtFruit = 1; give('pan'); Game.hearts = Game.maxHearts; Audio2.sfx('pickup');
  await say('sancho', '¿El libro? ¿Hay un libro de nosotros, señor?', 'The book? Is there a book about us, sir?');
}
async function talkTelero() {
  await say('telero', '¡Telas de colores! ¿De qué color quiere usted {la tela|tela}?', 'Coloured cloth! What colour would you like the cloth?');
  const opts = [['rojo', 'roja'], ['azul', 'azul'], ['amarillo', 'amarilla'], ['verde', 'verde'], ['blanco', 'blanca']];
  const k = await choose(null, opts.map(o => ['La tela ' + o[1] + ', por favor.', 'The ' + VOCAB[o[0]].en + ' cloth, please.']));
  starUp(opts[k][0]);
  await say('telero', `¡La tela ${opts[k][1]}! Muy bonita. Para la señora Dulcinea, ¿verdad?`, `The ${VOCAB[opts[k][0]].en} cloth! Very pretty. For lady Dulcinea, right?`);
  await say('sancho', '(Todos conocen a mi señor... ¡Qué raro!)', '(Everybody knows my master... How strange!)');
}
SCREENS['7A'] = {
  area: 7, name: 'Barcelona: la puerta', ext: true, theme: 'c', music: 'inn',
  map: Array.from({ length: 12 }, () => 'cccccccccccccccc'),
  exits: { west: '6D', east: '7B' },
  onEnter: async () => {
    if (F.intro7) return;
    F.intro7 = 1; await wait(0.4);
    await say('narr', 'Después de muchos días, Don Quijote y Sancho llegan a Barcelona.', 'After many days, Don Quijote and Sancho arrive in Barcelona.');
    await say('sancho', '¡Qué {ciudad|ciudad} tan grande! ¡Y cuánta gente!', 'What a big city! And so many people!');
    await say('quijote', 'Y allí, Sancho... ¡el {mar|mar}! ¡Es la primera vez que veo el mar!', "And there, Sancho... the sea! It's the first time I've seen the sea!");
    F.quest7 = 1; await banner('Misión: La Blanca Luna', 'Quest: The White Moon', 2.4);
  },
  make: () => [
    prop(sprite('cityGate'), 0, -40, { z: 0, look: look('Es la puerta de {la ciudad|ciudad}. ¡Barcelona!', "It's the city gate. Barcelona!") }),
    { kind: 'wall', box: { x: 0, y: 0, w: 512, h: 106 }, z: -1 },
    prop(sprite('stall', '#c43a2e'), 40, 160, { box: [4, 30, 72, 20] }), prop(sprite('oranges'), 50, 176, { z: 215 }),
    npc('frutera', 80, 236, { talk: talkFrutera }),
    prop(sprite('stall', '#2f6ab0'), 360, 160, { box: [4, 30, 72, 20] }), prop(sprite('cloths'), 370, 178, { z: 215 }),
    npc('telero', 400, 236, { talk: talkTelero }),
    npc('ciudadano', 220, 300, { talk: async () => { await say('ciudadano', '¡Mira! ¡Es Don Quijote, el del libro! ¡Bienvenido a Barcelona!', "Look! It's Don Quijote, from the book! Welcome to Barcelona!"); } }),
    npc('ciudadana', 280, 320, { dir: 'left', talk: async () => { await say('ciudadana', '¿Usted es el famoso caballero? ¡Leo su libro todas las noches!', 'Are you the famous knight? I read your book every night!'); } }),
  ],
};

// ======================================================================
// 7B — EL PUERTO (galleys, the print shop, mojón)
// ======================================================================
SCREENS['7B'] = {
  area: 7, name: 'El puerto', ext: true, theme: 'c', music: 'inn', word: 'puerto',
  onEnter: async () => { if (F.intro7B) return; F.intro7B = 1; await wait(0.3); await say('sancho', '¡Mire, señor! ¡Qué {barcos|barco} tan grandes! Esto es {el puerto|puerto}.', 'Look, sir! What big ships! This is the port.'); },
  map: SEA_MAP(Array.from({ length: 8 }, () => 'cccccccccccccccc')),
  solidAt: seaSolid('7B'),
  exits: { west: '7A', east: '7C' },
  overlay: seaOverlay(false),
  make: () => [
    prop(sprite('galley'), 60, 50, { z: 1, hit: [40, 30, 140, 40], look: async () => { await say(who(), 'Es {un barco|barco}: una galera del rey.', "It's a ship: a galley of the king."); await say('sancho', '¿Una galera? ¡Como los galeotes! Uf...', 'A galley? Like the galley slaves! Phew...'); } }),
    npc('marinero', 300, 170, { talk: async () => { await say('marinero', '¡Bienvenidos al {puerto|puerto}! En el mar hay {olas|ola} grandes hoy.', 'Welcome to the port! There are big waves on the sea today.'); } }),
    prop(sprite('shopFront'), 330, 200, { box: [4, 40, 152, 60], look: async () => {
      if (!F.sawPress) {
        F.sawPress = 1;
        await say('impresor', '¡Pasen, pasen! Esta es {la imprenta|imprenta}. Hoy imprimo un libro muy famoso...', 'Come in, come in! This is the print shop. Today I am printing a very famous book...');
        await say('impresor', '«El ingenioso caballero Don Quijote de la Mancha».', '"The ingenious knight Don Quijote of La Mancha".');
        await say('quijote', '¡Es mi historia, Sancho! ¡Soy {famoso|famoso}!', "It's my story, Sancho! I'm famous!");
        await say('sancho', '¿Y yo? ¿Estoy en el libro también?', 'And me? Am I in the book too?');
        await say('impresor', '¡Claro! Sancho Panza... el escudero de los refranes.', 'Of course! Sancho Panza... the squire with the proverbs.');
      } else await say('impresor', 'Cien libros al día, señor. ¡Todo el mundo quiere leer su historia!', 'A hundred books a day, sir. The whole world wants to read your story!');
    } }),
    { kind: 'fx', z: 313, draw(ox, oy) { txt('IMPRENTA', 410 + ox, 244 + oy + HUD_H, '#e8b84a', 8, 'center'); } },
    prop(sprite('press'), 300, 262, { box: [2, 40, 44, 12], look: look('Es la prensa de la imprenta. ¡Qué máquina!', "It's the printing press. What a machine!") }),
    npc('impresor', 270, 300, { talk: async () => { await say('impresor', 'Hola, señor caballero. ¿Quiere ver la imprenta? Está aquí, a la derecha.', 'Hello, sir knight. Do you want to see the print shop? It is here, on the right.'); } }),
    prop(sprite('mojon'), 120, 220, { box: 'auto', look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «Barcelona».', 'It\'s the milestone. It says: "Barcelona".'); saveGame(); } }),
    npc('cide', 170, 260, { talk: async () => { await say('cide', 'Yo escribo tu historia... y él la imprime. ¡Ja, ja!', 'I write your story... and he prints it. Ha ha!'); await talkCide(); } }),
    ...[[20, 300], [460, 330]].map(([x, y]) => prop(sprite('barrel'), x, y, { box: 'auto' })),
  ],
};

// ======================================================================
// 7C — LA PLAYA (the challenge)
// ======================================================================
async function challenge() {
  if (F.challenge) return;
  await wait(0.4);
  await say('narr', 'Es de noche. Hay {luna|luna}. Las {olas|ola} llegan a {la arena|arena}.', 'It is night. There is a moon. The waves reach the sand.');
  MKC.show = true; Audio2.sfx('neigh'); await wait(1.2);
  await say('blancaLuna', '¡Famoso caballero Don Quijote de la Mancha! Yo soy el Caballero de la Blanca Luna.', 'Famous knight Don Quijote of La Mancha! I am the Knight of the White Moon.');
  await say('blancaLuna', 'Mi dama es más hermosa que su Dulcinea. Vamos a luchar en un {duelo|duelo}.', 'My lady is more beautiful than your Dulcinea. We are going to fight a duel.');
  await say('blancaLuna', 'Si yo {venzo|vencer}, usted {tiene que volver|tenerQue} a su casa y no ser caballero por un año.', 'If I win, you have to go back to your house and not be a knight for a year.');
  for (;;) {
    const k = await choose(['¿Qué contestas?', 'What do you answer?'], [['Acepto. ¡Vamos a luchar!', 'I accept. We are going to fight!'], ['No, gracias. Tengo sueño.', "No, thanks. I'm sleepy."]]);
    if (k === 0) break;
    await say('sancho', '¡Señor! Un caballero nunca dice «no» a un duelo... ¿verdad?', 'Sir! A knight never says "no" to a duel... right?');
  }
  learn('irA'); F.challenge = 1;
  await say('quijote', '¡Acepto! Y Dulcinea es la más hermosa del mundo. ¡A la playa!', 'I accept! And Dulcinea is the most beautiful in the world. To the beach!');
}
const MKC = { show: false };
SCREENS['7C'] = {
  area: 7, name: 'La playa', ext: true, theme: 'a', music: 'night', word: 'playa',
  map: SEA_MAP(Array.from({ length: 8 }, () => 'aaaaaaaaaaaaaaaa')),
  solidAt: seaSolid('7C'),
  exits: { west: '7B', east: () => F.challenge ? '7D' : null },
  overlay: seaOverlay(true),
  onEnter: challenge,
  make: () => [
    { kind: 'mk', x: 400, y: 230, z: 230, hidden: () => !MKC.show || F.challenge && F.duelDone, draw(ox, oy) { const s = BL_L(); drawSprite(ctx, s, this.x - 16 + ox, this.y - s.h + 3 + oy + HUD_H, 1); } },
    prop(sprite('rock'), 40, 300, { box: 'auto' }), prop(sprite('rock'), 470, 320, { box: 'auto' }),
    { kind: 'wall', box: { x: 488, y: 140, w: 24, h: 100 }, z: -1, hidden: () => F.challenge },
  ],
};

// ======================================================================
// 7D — EL DUELO (final boss)
// ======================================================================
const BL = memo((dir, step) => blancaLuna({ dir, step })), BL_L = memo(() => flipX(BL('side', 0)));
const MK = { x: 256, y: 220, hp: 6, st: 'idle', t: 0, color: 'azul', want: null, flash: 0, zone: null, blocked: false };
const MK_SHIELD = ['rojo', 'amarillo', 'azul'];
function moonKnight() {
  return {
    enemy: true, passive: true, kind: 'enemy', get x() { return MK.x; }, get y() { return MK.y; }, z: 0,
    hurt() { return { x: MK.x - 12, y: MK.y - 50, w: 24, h: 50 }; },
    chargeBox() { return { x: MK.x - 18, y: MK.y - 50, w: 36, h: 52 }; },
    update(dt) { MK.flash = Math.max(0, MK.flash - dt); this.z = MK.y; },
    onStrike() { if (MK.st === 'dazed') { MK.hp--; MK.flash = 0.4; Audio2.sfx('hit'); if (MK.blocked) { obeyDirect('defiendeYAtaca'); MK.score++; } MK.st = 'back'; } else Audio2.sfx('clank'); },
    onCharge() {
      if (MK.st !== 'shield') return;
      if (MK.color === MK.wantColor) { MK.hp--; MK.flash = 0.5; Audio2.sfx('hit'); Game.shake = 0.3; obeyDirect(MK.wantCmd); MK.score++; MK.st = 'hitShield'; }
      else { Audio2.sfx('block'); hurtPlayer(1, MK); MK.st = 'hitShield'; Game.ents.push(floatText(MK.x, MK.y - 70, '¡Color equivocado!', '#ff8a6a')); }
    },
    draw(ox, oy) {
      if (MK.flash > 0 && Math.floor(MK.flash * 20) % 2) return;
      const s = BL('down', MK.st === 'lunge' ? 1 : 0);
      shadow(MK.x + ox, MK.y + oy, 12);
      drawSprite(ctx, s, MK.x - 16 + ox + (MK.st === 'tele' || MK.st === 'sweepTele' ? (Math.random() - 0.5) * 2 : 0), MK.y - s.h + 3 + oy + HUD_H, 1);
      if (MK.st === 'shield') { ctx.fillStyle = COLORS[MK.color]; ctx.beginPath(); ctx.arc(MK.x + 9 + ox, MK.y - 26 + oy + HUD_H, 8, 0, 7); ctx.fill(); ctx.strokeStyle = '#f7f3d0'; ctx.lineWidth = 2; ctx.stroke(); ctx.lineWidth = 1; }
      if (MK.st === 'dazed') drawSprite(ctx, STARS, MK.x - 10 + ox, MK.y - 62 + oy + HUD_H, 1);
      if (MK.zone && MK.st === 'sweepTele') { const z = MK.zone, on = Math.floor(Game.time * 8) % 2; ctx.fillStyle = on ? 'rgba(220,60,40,.3)' : 'rgba(220,60,40,.15)'; ctx.fillRect(Math.max(0, z.x) + ox, z.y + oy + HUD_H, Math.min(512, z.x + z.w) - Math.max(0, z.x), z.h); }
      if (MK.zone && MK.st === 'sweep') { const z = MK.zone; ctx.fillStyle = 'rgba(232,238,245,.7)'; ctx.fillRect(Math.max(0, z.x) + ox, z.y + oy + HUD_H, Math.min(512, z.x + z.w) - Math.max(0, z.x), z.h); }
      // health bar of the duel
      ctx.fillStyle = 'rgba(20,14,10,.8)'; ctx.fillRect(176, HUD_H + 4, 160, 10); ctx.fillStyle = '#e8eef5'; ctx.fillRect(178, HUD_H + 6, 156 * Math.max(0, MK.hp) / 6, 6);
    },
  };
}
async function mkLunge(ok) {
  const P = Game.player;
  callCommand('defiendeYAtaca'); MK.st = 'tele'; MK.blocked = false; await wait(1.0); if (!ok()) return;
  MK.st = 'lunge'; const a = Math.atan2(P.y - MK.y, P.x - MK.x), sx = MK.x, sy = MK.y;
  for (let k = 0; k < 10; k++) { MK.x += Math.cos(a) * 14; MK.y = clamp(MK.y + Math.sin(a) * 14, 150, 360); await wait(0.02); }
  const Pn = Game.player, [fx, fy] = DIRV[Pn.dir], facing = fx * (MK.x - Pn.x) + fy * (MK.y - Pn.y) > 0;
  if (Math.hypot(Pn.x - MK.x, Pn.y - MK.y) < 60) { if (Pn.shield && facing) { Audio2.sfx('block'); MK.blocked = true; } else hurtPlayer(1, MK); }
  MK.st = 'dazed'; Game.cmd = null; await wait(MK.blocked ? 2.0 : 1.0); if (!ok()) return;
  MK.st = 'back'; for (let k = 0; k < 12; k++) { MK.x += (256 - MK.x) * 0.2; MK.y += (220 - MK.y) * 0.2; await wait(0.03); }
  MK.st = 'idle';
}
async function mkSweep(ok) {
  const P = Game.player, left = Math.random() < 0.5 ? P.x > 150 : P.x > 360;
  const cmd = left ? 'esquivaIzq' : 'esquivaDer';
  MK.zone = left ? { x: P.x - 50, y: 140, w: 600, h: 244 } : { x: -100, y: 140, w: P.x + 150, h: 244 };
  callCommand(cmd); MK.st = 'sweepTele'; const x0 = P.x; await wait(1.15); if (!ok()) return;
  MK.st = 'sweep'; Audio2.sfx('whip'); Game.shake = 0.2;
  const Pn = Game.player, z = MK.zone, inside = Pn.x > z.x && Pn.x < z.x + z.w;
  if (inside && !(Pn.dodge > 0)) hurtPlayer(1, { x: Pn.x + (left ? 30 : -30), y: Pn.y });
  else if (!inside) { const dodged = Game.time - (Pn.lastDodge ?? -9) < 1.3; if (dodged) { obeyDirect(cmd); MK.score++; } }
  await wait(0.3); MK.st = 'idle'; MK.zone = null; Game.cmd = null;
}
async function mkShield(ok) {
  const target = MK_SHIELD[Math.floor(Math.random() * 3)], cmd = { azul: 'cargaAzul', rojo: 'cargaRojo', amarillo: 'cargaAmarillo' }[target];
  MK.st = 'shield'; MK.wantColor = target; MK.wantCmd = cmd; callCommand(cmd); Game.cmd.hold = true;
  const t0 = Game.time; let i = 0;
  while (MK.st === 'shield' && Game.time - t0 < 6) { MK.color = MK_SHIELD[i++ % 3]; await wait(0.75); if (!ok()) return; }
  Game.cmd = null; MK.st = 'idle';
}
async function duel() {
  if (F.duelDone) return;
  const token = ++Game.battle, ok = () => token === Game.battle;
  Object.assign(MK, { x: 256, y: 220, hp: 6, st: 'idle', zone: null, score: 0 });
  Audio2.play('battle');
  await say('blancaLuna', '¡En guardia, Don Quijote!', 'On guard, Don Quijote!');
  if (!F.duelIntro) { F.duelIntro = 1; await say('sancho', '¡Señor! ¡Escuche mis órdenes! ¡Ahora son dos órdenes juntas!', 'Sir! Listen to my orders! Now there are two orders together!'); }
  while (MK.hp > 4 && ok()) { await mkLunge(ok); if (!ok()) return; if (MK.hp > 4) await mkSweep(ok); await wait(0.4); }
  if (!ok()) return;
  await say('blancaLuna', '¡Muy bien, caballero! Pero mira mi escudo de la luna...', 'Very good, knight! But look at my moon shield...');
  if (!F.noteShield) { F.noteShield = 1; await note(CMD_NOTES.cargaAzul[0], CMD_NOTES.cargaAzul[1]); }
  let tries = 0;
  while (MK.hp > 2 && ok() && tries < 8) { await mkShield(ok); tries++; await wait(0.4); if (MK.hp > 2 && Math.random() < 0.5) await mkSweep(ok); }
  if (!ok()) return;
  // phase 3: Sancho falls silent
  MK.hp = Math.min(MK.hp, 2); Game.cmd = null;
  await say('sancho', '...', '... (Sancho is speechless: the moon shield shines too much!)');
  await say('narr', 'La luna brilla en el escudo blanco. Sancho no puede ver. ¡No hay órdenes!', 'The moon shines on the white shield. Sancho cannot see. There are no orders!');
  for (let i = 0; i < 3 && ok(); i++) { await mkLunge(ok); await wait(0.3); }
  if (!ok()) return;
  // scripted end: the knight's horse knocks Quijote down
  Game.cmd = null; Audio2.sfx('neigh'); Game.shake = 0.8;
  await say('narr', 'El Caballero de la Blanca Luna corre con su caballo... ¡y Don Quijote cae en la arena!', 'The Knight of the White Moon gallops with his horse... and Don Quijote falls on the sand!');
  const P = Game.player; P.y = 330; P.dir = 'up'; Game.hearts = Math.max(1, Math.min(Game.hearts, 2));
  F.duelDone = 1; F.duelScore = MK.score; Audio2.play('night');
  await say('blancaLuna', '¡Usted pierde, caballero! Ahora tiene que cumplir su promesa.', 'You lose, knight! Now you have to keep your promise.');
  await say('quijote', 'Dulcinea del Toboso es la mujer más hermosa del mundo... y yo, el caballero más triste de la tierra.', 'Dulcinea del Toboso is the most beautiful woman in the world... and I, the saddest knight on earth.');
  await say('blancaLuna', '¡Viva la fama de Dulcinea! Solo quiero una cosa: que usted vuelva a su casa por un año.', 'Long live the fame of Dulcinea! I only want one thing: that you go back to your house for a year.');
  await vow();
}
async function vow() {
  if (F.vowDone) return;
  learn('prometer'); learn('volver'); learn('tenerQue'); learn('irA');
  await note('La promesa: ir a / tener que', ['ir a + verb = going to (near future):', '   Voy a volver a casa.  = I am going to go back home.', 'tener que + verb = have to:', '   Tengo que descansar.  = I have to rest.', '', 'Build Don Quijote\'s promise with the tiles.']);
  const ROUNDS7 = [
    { prompt: ['Quijote: «____ a casa.»', 'Quijote: "I am going to go back home."'], tiles: [['Voy', 'I go'], ['Vas', 'you go'], ['a', 'to'], ['volver', 'to return'], ['vuelvo', 'I return'], ['tengo', 'I have']], slots: 3, check: p => p.join() === '0,2,3', hint: ['Voy + a + infinitivo: «Voy a volver».', 'Voy + a + infinitive: "Voy a volver".'] },
    { prompt: ['Quijote: «No ____ caballero por un año.»', 'Quijote: "I am not going to be a knight for a year."'], tiles: [['voy', 'I go'], ['a', 'to'], ['ser', 'to be'], ['soy', 'I am'], ['estar', 'to be (state)'], ['que', 'that']], slots: 3, check: p => p.join() === '0,1,2', hint: ['«No voy a ser...»: ir a + ser.', '"No voy a ser...": ir a + ser.'] },
    { prompt: ['Quijote: «____ descansar en mi pueblo.»', 'Quijote: "I have to rest in my village."'], tiles: [['Tengo', 'I have'], ['Tienes', 'you have'], ['que', 'to (tener que)'], ['a', 'to'], ['voy', 'I go']], slots: 2, check: p => p.join() === '0,2', hint: ['Tener que + infinitivo: «Tengo que...».', 'Tener que + infinitive: "Tengo que...".'] },
  ];
  for (const R of ROUNDS7) { let got = null; while (!got) got = await wordTiles({ prompt: R.prompt, tiles: R.tiles, slots: R.slots, answer: [], check: R.check, hint: R.hint }); Audio2.sfx('select'); }
  starUp('irA'); starUp('tenerQue'); starUp('prometer'); starUp('volver');
  await say('quijote', '{Prometo|prometer}: voy a {volver|volver} a casa. No voy a ser caballero por un año. Tengo que descansar en mi pueblo.', 'I promise: I am going to go back home. I am not going to be a knight for a year. I have to rest in my village.');
  await say('narr', 'El caballero levanta su visera...', 'The knight lifts his visor...');
  await say('sanson2', '¡Soy yo, señor Quijano! Sansón Carrasco, su vecino. Solo quiero llevarlo a casa.', "It's me, Mr. Quijano! Sansón Carrasco, your neighbour. I only want to take you home.");
  await say('sancho', '¡Sansón! ¡El estudiante de Salamanca! ¡Un caballero blanco, como la luna!', 'Sansón! The student from Salamanca! A white knight, like the moon!');
  F.vowDone = 1; F.duelOver = 1;
  F.area7Done = 1; saveGame();
  const k = await areaEndCard(7, 'El Caballero de la Blanca Luna', ['Siguiente: Área 8 — El Regreso a Casa', 'Next: Area 8 — The Return Home', 'Continuar al Área 8 (continue)']);
  if (k === 1) return toTitle();
  if (SCREENS['8A']) await goTo('8A', 24, 196, 'right');
}
SCREENS['7D'] = {
  area: 7, name: 'El duelo', ext: true, theme: 'a', music: 'battle', onEnterFree: true, replayOnLoad: true,
  respawn: [256, 330, 'up'], safe: [256, 330],
  map: SEA_MAP(Array.from({ length: 8 }, () => 'aaaaaaaaaaaaaaaa')),
  solidAt: seaSolid('7D'),
  exits: { west: () => F.duelDone && !F.vowDone ? null : F.duelDone ? '7C' : null, east: () => F.area7Done && SCREENS['8A'] ? '8A' : null },
  overlay: seaOverlay(true),
  onEnter: async () => { if (F.duelDone && !F.vowDone) return vow(); return duel(); },
  make: () => [moonKnight()].map(e => ({ ...e, hidden: () => !!F.duelDone })).concat([prop(sprite('rock'), 30, 330, { box: 'auto' })]),
};

// ---------------- journal icons for Area 7 ----------------
{
  const _prev = iconFor;
  const T7 = {
    mar: () => paint(32, 32, p => groundWater(p, 0, 0, { water: '#2f6ab0' })), playa: () => paint(32, 32, p => { groundWater(p, 0, 0, { water: '#2f6ab0' }); p.rect(0, 16, 32, 16, '#e6d29c'); }), arena: () => paint(32, 32, p => { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p.px(x, y, hash(x, y, 4) > 0.8 ? '#c8b07a' : '#e6d29c'); }),
    ola: () => paint(32, 32, p => { p.rect(0, 14, 32, 18, '#2f6ab0'); for (let x = 0; x < 32; x++) p.px(x, 14 + Math.round(Math.sin(x / 4) * 3), '#ffffff'); }), barco: () => half(half(SPR.galley())), ciudad: () => half(SPR.castleFar()), puerto: () => half(half(SPR.galley())),
    prometer: () => textIcon('PROMETO'), volver: () => textIcon('VOLVER'), irA: () => textIcon('VOY A'), tenerQue: () => textIcon('TENGO QUE'),
    defiendeYAtaca: () => ITEMS.adarga, esquivaIzq: () => textIcon('◀'), esquivaDer: () => textIcon('▶'), cargaAzul: () => paint(32, 32, p => p.sEll(16, 16, 12, 12, COLORS.azul)), cargaRojo: () => paint(32, 32, p => p.sEll(16, 16, 12, 12, COLORS.rojo)), cargaAmarillo: () => paint(32, 32, p => p.sEll(16, 16, 12, 12, COLORS.amarillo)),
    naranja: () => paint(32, 32, p => { p.sEll(16, 18, 11, 11, '#e8882a'); p.sEll(18, 6, 4, 2, '#4f8a32'); }), cuesta: () => ITEMS.maravedi, tela: () => half(SPR.cloths()), imprenta: () => half(SPR.press()), marinero: () => portrait(npcFrame('marinero', 'down', 0)),
    vencer: () => textIcon('VENCER'), duelo: () => portrait(blancaLuna()), famoso: () => ITEMS.cuaderno,
  };
  iconFor = function (id) { if (ICON[id]) return ICON[id]; if (T7[id]) { ICON[id] = T7[id](); return ICON[id]; } return _prev(id); };
}
