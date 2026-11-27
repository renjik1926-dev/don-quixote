'use strict';
// ÁREA 6 — LA DULCINEA ENCANTADA (Part II, ch. 9–10). No combat; you play as SANCHO.
// Screens: 6A afueras del Toboso · 6B calles de noche · 6C la plaza al amanecer · 6D el camino (mojón)

Object.assign(NPC_PARAMS, {
  dulcinea: { hat: 'flowers', hair: '#f5c542', hairStyle: 'long', blush: true, smile: true, top: '#f2b8c8', ruff: true, belt: GOLD, lower: '#f2b8c8', skirt: true, flare: 5, hem: GOLD },
  labr1: { hat: 'ribbon', hatC: '#e85a8a', hair: '#3b2a1e', hairStyle: 'braid', skin: '#d9a47a', blush: true, top: '#c9b48a', lower: '#8a6a3a', skirt: true, apron: '#e8dcc0', headRy: 6.6, torsoH: 10, legLen: 6 },
  labr2: { hat: 'scarf', hatC: '#c96f4a', hatQ: '#f2ead8', skin: '#d9a47a', top: '#8a6a3a', lower: '#6b5a3a', skirt: true, apron: '#e8dcc0' },
  labr3: { hair: '#5a3a22', hairStyle: 'bun', skin: '#d9a47a', smile: true, top: '#5b8a4a', lower: '#6b5a3a', skirt: true },
  vecinaVieja: { hat: 'scarf', hatC: '#4a3b5c', hatQ: '#f2ead8', old: true, top: '#4a3b5c', lower: '#4a3b5c', skirt: true },
  vecino: { hair: '#5a3a22', beard: '#5a3a22', beardStyle: 'short', top: '#7a5a3a', lower: '#4a3b2a' },
  nina: { headRx: 6.5, headRy: 6.5, top0: 4, torsoH: 8, legLen: 4, width: 5, armW: 3, hair: '#7a4a2a', hairStyle: 'pigtails', blush: true, smile: true, top: '#a0c8e8', lower: '#2f5d8a', skirt: true, flare: 2 },
});
Object.assign(SPEAKERS, {
  labradora: { name: 'LA LABRADORA', pitch: 1.3, face: () => portrait(npcFrame('labr1', 'down', 0)) },
  vecina: { name: 'LA VECINA', pitch: 1.05, face: () => portrait(npcFrame('vecinaVieja', 'down', 0)) },
  vecino: { name: 'EL VECINO', pitch: 0.8, face: () => portrait(npcFrame('vecino', 'down', 0)) },
  nina: { name: 'LA NIÑA', pitch: 1.7, face: () => portrait(npcFrame('nina', 'down', 0)) },
});
const night6 = (a = 0.55) => () => { ctx.fillStyle = `rgba(14,20,52,${a})`; ctx.fillRect(0, HUD_H, VW, 384); for (let i = 0; i < 30; i++) { const x = hash(i, 1, 66) * 512, y = hash(i, 2, 66) * 90; if (Math.floor(Game.time * 2 + i) % 6) { ctx.fillStyle = '#c8d0f0'; ctx.fillRect(x, y + HUD_H, 1, 1); } } };
const dawn6 = (a) => () => { ctx.fillStyle = `rgba(255,150,120,${a})`; ctx.fillRect(0, HUD_H, VW, 384); };

QUEST_TITLE[6] = ['Buscar a Dulcinea', 'Find Dulcinea'];
QUESTS[6] = [
  { es: 'escuchar cómo es Dulcinea', en: 'hear what Dulcinea is like', done: () => !!F.heardDulcinea },
  { es: 'preguntar a los vecinos (Sancho)', en: 'ask the neighbours (as Sancho)', done: () => !!F.familySolved },
  { es: 'llegar a la iglesia', en: 'reach the church', done: () => !!F.churchFound },
  { es: 'describir a «Dulcinea»', en: 'describe "Dulcinea"', done: () => !!F.trickDone },
];

// ======================================================================
// 6A — LAS AFUERAS DEL TOBOSO (night: Quijote describes Dulcinea)
// ======================================================================
SCREENS['6A'] = {
  area: 6, name: 'Las afueras del Toboso', ext: true, theme: 'g', music: 'night', views: true,
  map: ['gggggggggggggggg', 'gg,ggggggggg,ggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', '================', '================', 'gggggggggggggggg', 'ggg,gggggg,ggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: () => F.playSancho ? null : '5E', east: () => F.heardDulcinea ? '6B' : null },
  overlay: night6(0.5),
  onEnter: async () => {
    if (F.heardDulcinea) return;
    await wait(0.4);
    await say('narr', 'Es de noche. Don Quijote y Sancho llegan a El Toboso, el pueblo de Dulcinea.', "It's night. Don Quijote and Sancho arrive at El Toboso, Dulcinea's village.");
    await say('quijote', 'Sancho, ve al pueblo. Busca {el palacio|palacio} de mi señora Dulcinea.', 'Sancho, go into the village. Look for the palace of my lady Dulcinea.');
    await say('sancho', '(¡Ay! ¡Yo no conozco a Dulcinea! ¿Cómo es ella?) Señor... ¿cómo es su señora?', "(Oh! I don't know Dulcinea! What is she like?) Sir... what is your lady like?");
    DREAM.on = true;
    await say('quijote', 'Es {alta|alto} y muy {hermosa|hermoso}. Es {joven|joven}.', 'She is tall and very beautiful. She is young.');
    await say('quijote', 'Tiene {el pelo|pelo} {rubio|rubio}, ¡de oro! Y tiene {los ojos|ojos} verdes, como esmeraldas.', 'She has blonde hair, like gold! And she has green eyes, like emeralds.');
    learn('serTener');
    await say('quijote', '{Su|su} nombre es Dulcinea. Pero en el pueblo, se llama Aldonza Lorenzo: es la {hija|hija} de Lorenzo Corchuelo.', 'Her name is Dulcinea. But in the village, she is called Aldonza Lorenzo: she is the daughter of Lorenzo Corchuelo.');
    DREAM.on = false; F.heardDulcinea = 1;
    await say('quijote', 'Yo espero aquí, bajo los árboles. ¡Ve, Sancho!', 'I will wait here, under the trees. Go, Sancho!');
    F.playSancho = 1; F.quest6 = 1; placeFollowers(Game.player.x, Game.player.y);
    await banner('Ahora eres Sancho', 'Now you play as Sancho', 2.6);
    await note('Sancho Panza', ['You are SANCHO now. No lance, no fights: only words.', 'Go east into El Toboso and ask the neighbours.', 'Find where Lorenzo\'s family lives.']);
  },
  make: () => [
    { ...npc('quijoteN', 140, 230, { dir: 'right', talk: async () => { await say('quijote', '¿Qué haces aquí, Sancho? ¡Busca el palacio de Dulcinea!', 'What are you doing here, Sancho? Look for Dulcinea\'s palace!'); } }), hidden: () => !F.playSancho },
    prop(sprite('encina'), 60, 100, { box: [46, 86, 24, 12] }), prop(sprite('encina'), 200, 40, { box: [46, 86, 24, 12] }),
    prop(sprite('olive'), 420, 270, { box: [24, 50, 18, 10] }),
    prop(sprite('sign'), 444, 112, { box: [12, 22, 8, 8], look: look('El letrero dice: «El Toboso».', 'The sign says: "El Toboso".') }),
    { kind: 'dream', z: 9500, draw(ox, oy) { if (!DREAM.on) return; ctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.ellipse(320, HUD_H + 110, 60, 56, 0, 0, 7); ctx.fill(); for (const [x, y, r] of [[250, 170, 8], [232, 186, 5]]) { ctx.beginPath(); ctx.arc(x, y + HUD_H, r, 0, 7); ctx.fill(); } drawSprite(ctx, npcFrame('dulcinea', 'down', 0), 304, HUD_H + 68, 1); } },
  ],
};
const DREAM = { on: false };
NPC_PARAMS.quijoteN = { headRx: 6.2, headRy: 8, top0: 8, torsoH: 14, legLen: 15, width: 6, armW: 3, legW: 3, skin: '#e8c39e', hair: '#c9c4ba', hairStyle: 'bald', beard: '#c9c4ba', beardStyle: 'pointed', old: true, top: '#7a6a58', lower: '#6b5a48', feet: '#4a4a52', greavesC: '#a2a7ae', armour: { c: '#a2a7ae', dark: '#5c616b', rust: '#9a5a32' }, hat: 'basin', hatC: '#d9a441', prop: 'lance', shield: { c: '#8b5a2b', rim: '#5a3a22', mark: 'stitch', boss: '#a07a3a' } };

// ======================================================================
// 6B — LAS CALLES DE NOCHE (family clues)
// ======================================================================
const CLUES = [
  { k: 'c1', who: 'vecina', x: 40, lines: [['¿Quién es? ¡Es de noche! Aquí vivo yo, con mi {hijo|hijo} y mi {hija|hija}. Soy {vieja|viejo}... y soy la {madre|madre}.', "Who is it? It's night! I live here with my son and my daughter. I'm old... and I'm the mother."], ['Mi esposo se llama Juan, no Lorenzo.', 'My husband is called Juan, not Lorenzo.']] },
  { k: 'c2', who: 'vecino', x: 168, lines: [['¿Lorenzo Corchuelo? ¡Yo soy su {hermano|hermano}!', 'Lorenzo Corchuelo? I am his brother!'], ['Mi hermano vive en la última casa, al lado de {la iglesia|iglesia}.', 'My brother lives in the last house, next to the church.']] },
  { k: 'c3', who: 'nina', x: 296, lines: [['Yo vivo aquí con mi {hermana|hermana}, mi {abuelo|abuelo} y mi {abuela|abuela}.', 'I live here with my sister, my grandfather and my grandmother.'], ['¿Aldonza? ¡Es mi amiga! Su {padre|padre} es Lorenzo. ¡Es {morena|moreno} y muy fuerte!', "Aldonza? She's my friend! Her father is Lorenzo. She's dark-haired and very strong!"]] },
];
function windowNpc(C) {
  return { kind: 'window', x: C.x - 8, y: 80, z: 90, hit: { x: C.x - 32, y: 20, w: 48, h: 64 }, look: async () => {
    for (const [es, en] of C.lines) await say(C.who, es, en);
    if (!F[C.k]) { F[C.k] = 1; Audio2.sfx('pickup'); }
    if (CLUES.every(c => F[c.k]) && !F.familySolved) await solveFamily();
  }, draw(ox, oy) { const lit = !F[C.k] || Math.floor(Game.time) % 4 !== 0; if (!lit) return; const s = npcFrame(C.who === 'vecina' ? 'vecinaVieja' : C.who, 'down', 0), p = portrait(s); ctx.fillStyle = 'rgba(255,220,130,.55)'; ctx.fillRect(C.x - 24 + ox, 32 + oy + HUD_H, 20, 22); ctx.save(); ctx.beginPath(); ctx.rect(C.x - 24 + ox, 32 + oy + HUD_H, 20, 22); ctx.clip(); drawSprite(ctx, p, C.x - 30 + ox, 30 + oy + HUD_H, 1); ctx.restore(); } };
}
async function solveFamily() {
  for (;;) {
    const k = await choose(['Sancho: «¿Dónde vive Lorenzo, el padre de Aldonza?»', 'Sancho: "Where does Lorenzo, Aldonza\'s father, live?"'], [['En la casa de la vecina vieja.', "In the old neighbour's house."], ['En la casa de la niña y sus abuelos.', 'In the house of the girl and her grandparents.'], ['En la última casa, al lado de la iglesia.', 'In the last house, next to the church.']]);
    if (k === 2) break;
    Audio2.sfx('wrong'); await say('sancho', 'Hmm... no. Su hermano dice otra cosa. Piensa, Sancho, piensa.', 'Hmm... no. His brother says something else. Think, Sancho, think.');
  }
  F.familySolved = 1; starUp('hermano'); starUp('padre');
  await say('sancho', '¡Al lado de la iglesia! Vamos, al final de la calle... al este.', "Next to the church! Let's go, to the end of the street... to the east.");
}
SCREENS['6B'] = {
  area: 6, name: 'Las calles de noche', ext: true, theme: 'c', music: 'night',
  map: Array.from({ length: 12 }, () => 'cccccccccccccccc'),
  exits: { west: '6A', east: () => F.familySolved ? '6C' : null },
  overlay: night6(0.6),
  onEnter: async () => { if (F.intro6B) return; F.intro6B = 1; await wait(0.3); await say('sancho', 'Qué oscuro... Voy a preguntar por las ventanas: «¿Vive aquí la hija del señor Lorenzo?»', 'How dark... I will ask at the windows: "Does Mr. Lorenzo\'s daughter live here?"'); },
  make: () => [
    ...[0, 1, 2].map(i => prop(sprite('bigHouse', '#3a4668', '#2a2a4a', 10 + i), i * 128, -24, { box: [4, 36, 120, 64] })),
    ...CLUES.map(windowNpc),
    prop(sprite('bigHouse', '#3a4668', '#2a2a4a', 20), 384, 250, { box: [4, 36, 120, 64], look: look('Es la última casa. Está cerrada... La iglesia está más lejos, al este.', 'It is the last house. It is closed... The church is further, to the east.') }),
    ...[[100, 260], [300, 270]].map(([x, y]) => prop(paint(12, 46, p => { p.sRect(5, 10, 3, 36, '#2a2a3a'); p.sRect(2, 4, 9, 8, '#3a3a44'); p.rect(4, 6, 5, 4, '#ffd84a'); }), x, y, { box: [2, 38, 8, 6] })),
    { kind: 'wall', box: { x: 488, y: 140, w: 24, h: 100 }, z: -1, hidden: () => F.familySolved },
  ],
};

// ======================================================================
// 6C — LA PLAZA AL AMANECER (the church; Sancho invents)
// ======================================================================
SCREENS['6C'] = {
  area: 6, name: 'La plaza', ext: true, theme: 'c', music: 'night',
  map: Array.from({ length: 12 }, () => 'cccccccccccccccc'),
  exits: { west: '6B', east: () => F.churchFound ? '6D' : null },
  overlay: () => (F.churchFound ? dawn6(0.12) : night6(0.5))(),
  onEnter: async () => {
    if (F.churchFound) return;
    await wait(0.4);
    await say('sancho', '¡Una casa grande! ¿Es el palacio? ...No. ¡Es {la iglesia|iglesia}!', 'A big house! Is it the palace? ...No. It is the church!');
    await say('narr', '«Con la iglesia hemos dado, Sancho», dice Don Quijote en el libro. No hay palacio en El Toboso.', '"It is the church we have run into, Sancho," says Don Quijote in the book. There is no palace in El Toboso.');
    F.churchFound = 1; Audio2.play('village');
    await say('narr', '{Amanece|amanecer2}...', 'Day is breaking...');
    await say('sancho', '¿Y ahora? Mi señor espera a Dulcinea... ¡Ya sé! Voy a inventar.', "And now? My master is waiting for Dulcinea... I know! I'm going to invent something.");
    await say('sancho', 'Mira: tres {labradoras|labradora} en sus burros, por el camino del este. ¡Una de ellas va a ser «Dulcinea»!', "Look: three farm girls on their donkeys, along the east road. One of them is going to be \"Dulcinea\"!");
  },
  make: () => [
    prop(paint(160, 150, p => { p.sRect(10, 50, 140, 100, '#e8dcc4', 0.6); p.sRect(56, 0, 48, 80, '#e8dcc4', 0.6); p.sPoly([[50, 6], [110, 6], [80, -30]], '#b5543a'); p.sRect(76, 14, 8, 14, '#2a1d17'); p.sEll(80, 112, 16, 12, '#5a3a22'); p.sRect(64, 112, 32, 38, '#5a3a22'); p.sRect(78, -30, 4, 14, GOLD); p.rect(72, -24, 16, 3, GOLD); for (const x of [26, 120]) p.sRect(x, 80, 14, 24, '#3a4a5a', 0.5); }), 176, -24, { box: [10, 60, 140, 66], look: look('Es {la iglesia|iglesia} del Toboso.', 'It is the church of El Toboso.') }),
    prop(sprite('well'), 60, 230, { box: [4, 22, 40, 24] }),
    ...[[400, 230], [440, 280]].map(([x, y]) => prop(sprite('olive'), x, y, { box: [24, 50, 18, 10] })),
  ],
};

// ======================================================================
// 6D — EL CAMINO (the description duel, the ribbon, the vow, mojón)
// ======================================================================
const DUEL = [
  { final: ['¡Mire, señor! Dulcinea es alta y hermosa.', 'Look, sir! Dulcinea is tall and beautiful.'], prompt: ['Sancho: «¡Mire, señor! Dulcinea ____.»', 'Sancho: "Look, sir! Dulcinea is tall and beautiful."'], tiles: [['es', 'is (ser)'], ['tiene', 'has (tener)'], ['alta', 'tall'], ['baja', 'short'], ['y', 'and'], ['hermosa', 'beautiful']], slots: 4,
    check: p => p.join() === '0,2,4,5', hint: p => p[0] === 1 ? ['Para describir, usa «es»: es alta.', 'To describe, use "es" (ser): es alta.'] : ['Dulcinea es alta y hermosa.', 'Dulcinea is tall and beautiful.'],
    real: ['¿Alta? Sancho, yo veo una labradora {baja|bajo}...', 'Tall? Sancho, I see a short farm girl...'] },
  { final: ['¡Tiene el pelo rubio, de oro!', 'She has blonde hair, like gold!'], prompt: ['Sancho: «____, ¡de oro!»', 'Sancho: "She has blonde hair, like gold!"'], tiles: [['Es', 'is'], ['Tiene', 'has'], ['el pelo', 'the hair'], ['los ojos', 'the eyes'], ['rubio', 'blonde'], ['rubia', 'blonde (f.)']], slots: 3,
    check: p => p.join() === '1,2,4', hint: p => p[2] === 5 ? ['«El pelo» es masculino: «rubio».', '"El pelo" is masculine: "rubio".'] : ['Con el pelo, usa «tiene»: tiene el pelo rubio.', 'With hair, use "tiene": tiene el pelo rubio.'],
    real: ['¿Rubio? Yo veo el pelo {moreno|moreno}... y {una cinta|cinta} rosa.', 'Blonde? I see dark hair... and a pink ribbon.'] },
  { final: ['¡Y tiene los ojos verdes, como esmeraldas!', 'And she has green eyes, like emeralds!'], prompt: ['Sancho: «Y ____, ¡como esmeraldas!»', 'Sancho: "And she has green eyes, like emeralds!"'], tiles: [['es', 'is'], ['tiene', 'has'], ['los ojos', 'the eyes'], ['el pelo', 'the hair'], ['verdes', 'green (pl.)'], ['verde', 'green (sing.)']], slots: 3,
    check: p => p.join() === '1,2,4', hint: p => p[2] === 5 ? ['«Los ojos» es plural: «verdes».', '"Los ojos" is plural: "verdes".'] : ['Tiene los ojos verdes: «tiene» + «los ojos» + «verdes».', 'She has green eyes: "tiene" + "los ojos" + "verdes".'],
    real: ['Sancho... yo veo los ojos negros. ¡Y huele a ajo!', 'Sancho... I see black eyes. And she smells of garlic!'] },
];
async function theTrick() {
  if (F.trickDone) return;
  await wait(0.3);
  await say('sancho', '¡Señor, señor! ¡Vienen! ¡Dulcinea y sus damas vienen!', 'Sir, sir! They are coming! Dulcinea and her ladies are coming!');
  await say('quijote', '¿Dónde, Sancho? Yo solo veo tres labradoras en tres burros.', 'Where, Sancho? I only see three farm girls on three donkeys.');
  await note('¡Al revés! (Role reversal)', ['Now SANCHO invents and QUIJOTE sees reality.', 'Build Sancho\'s description with the tiles:', '   ser + adjective:  Dulcinea ES alta.', '   tener + feature:  TIENE el pelo rubio.']);
  for (const R of DUEL) {
    let got = null;
    while (!got) got = await wordTiles({ prompt: R.prompt, tiles: R.tiles, slots: R.slots, answer: [], check: R.check, hint: R.hint });
    Audio2.sfx('select');
    await say('sancho', R.final[0], R.final[1]);
    await say('quijote', R.real[0], R.real[1]);
  }
  starUp('serTener'); starUp('alto'); starUp('rubio'); starUp('ojos');
  await say('sancho', '¡Ay, señor! ¡Los encantadores! Usted ve una labradora... ¡pero es Dulcinea {encantada|encantada}!', 'Oh, sir! The enchanters! You see a farm girl... but it is Dulcinea, enchanted!');
  await say('narr', 'Don Quijote se arrodilla delante de la labradora.', 'Don Quijote kneels in front of the farm girl.');
  await say('labradora', '¡Apártense! ¡Qué hombres tan raros! ¡Arre, burro!', 'Get out of the way! What strange men! Giddy up, donkey!');
  LABR.go = true; await wait(1.2);
  await say('narr', 'La labradora se va... y pierde {su|su} cinta rosa.', 'The farm girl rides off... and loses her pink ribbon.');
  give('cinta'); await found('cinta', 'cinta', 'la cinta de Dulcinea', "Dulcinea's ribbon");
  await say('quijote', '¡Ay, Sancho! ¡Los encantadores me odian! Convierten a mi Dulcinea en una labradora... ¡solo para mí!', 'Oh, Sancho! The enchanters hate me! They turn my Dulcinea into a farm girl... just for me!');
  await say('quijote', 'Juro una cosa: voy a buscar la manera de liberar a Dulcinea. ¡A Barcelona!', 'I swear one thing: I am going to find the way to free Dulcinea. To Barcelona!');
  await say('sancho', '(Ay, ay, ay... ¿Qué hago yo ahora?) Sí, señor... a Barcelona.', '(Oh dear... What do I do now?) Yes, sir... to Barcelona.');
  F.trickDone = 1; F.playSancho = 0; placeFollowers(Game.player.x, Game.player.y);
  await banner('Otra vez eres Don Quijote', 'You are Don Quijote again', 2.4);
}
const LABR = { go: false, x: 600 };
async function endArea6() {
  if (!F.trickDone) return;
  if (!F.metCide6) { F.metCide6 = 1; Game.player.x -= 20; return talkCide(); }
  Game.player.x -= 24; F.area6Done = 1; saveGame();
  const k = await areaEndCard(6, 'La Dulcinea Encantada', ['Siguiente: Área 7 — El Caballero de la Blanca Luna', 'Next: Area 7 — The Knight of the White Moon', 'Continuar al Área 7 (continue)']);
  Audio2.play('village');
  if (k === 1) return toTitle();
  if (SCREENS['7A']) await goTo('7A', 24, 196, 'right');
}
SCREENS['6D'] = {
  area: 6, name: 'El camino de las labradoras', ext: true, theme: 'g', music: 'village', views: true,
  map: ['gggggggggggggggg', 'gg,ggggggg,ggggg', 'gggggggggggggggg', 'g,ggggggggggg,gg', 'gggggggggggggggg', '================', '================', 'gggggggggggggggg', 'ggg,ggggggg,gggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: () => F.trickDone ? '6C' : null, east: () => F.area6Done && SCREENS['7A'] ? '7A' : null },
  overlay: dawn6(0.1),
  onEnter: theTrick,
  make: () => [
    { ...npc('quijoteN', 160, 196, { dir: 'right', talk: async () => { await say('quijote', '¡Mi pobre Dulcinea, encantada!', 'My poor Dulcinea, enchanted!'); } }), hidden: () => !F.playSancho },
    ...[['labr1', 330, 186], ['labr2', 380, 170], ['labr3', 380, 214]].map(([k, x, y], i) => ({ kind: 'rider', x, y, z: y, look: async () => { await say(who(), ['Es baja y morena. Es {joven|joven}.', '¿Es {vieja|viejo}? No... es joven, con un pañuelo.', 'Es alta y está contenta.'][i], ["She's short and dark-haired. She's young.", 'Is she old? No... she\'s young, with a headscarf.', "She's tall and she's happy."][i]); }, hit: { x: x - 24, y: y - 70, w: 48, h: 72 },
      hidden: () => F.trickDone && LABR.x > 560,
      update(dt) { if (LABR.go) { LABR.x = Math.max(LABR.x, 0); this.x += 160 * dt; LABR.x = Math.max(LABR.x, this.x); } this.z = this.y; },
      draw(ox, oy) { if (F.trickDone && !LABR.go) return; const bob = Math.floor(Game.time * (LABR.go ? 10 : 2)) % 2; shadow(this.x + ox, this.y + oy, 18); drawSprite(ctx, BARBER_DONKEY_L, this.x - 24 + ox, this.y - 42 - bob + oy + HUD_H, 1); const f = npcFrame(k, 'left', 0); drawSprite(ctx, f, this.x - 16 + ox, this.y - f.h - 14 - bob + oy + HUD_H, 1); } })),
    prop(sprite('mojon'), 236, 98, { box: 'auto', hidden: () => !F.trickDone, look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «Barcelona: 60 leguas». ¡Muy lejos!', 'It\'s the milestone. It says: "Barcelona: 60 leagues". Very far!'); saveGame(); } }),
    { ...npc('cide', 296, 140, { talk: async () => { F.metCide6 = 1; await talkCide(); } }), hidden: () => !F.trickDone },
    prop(sprite('olive'), 30, 10, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 140, 260, { box: [24, 50, 18, 10] }),
    zone(500, 150, 12, 80, endArea6, { hidden: () => F.area6Done || !F.trickDone }),
  ],
};

// ---------------- journal icons for Area 6 ----------------
{
  const _prev = iconFor;
  const face = k => portrait(npcFrame(k, 'down', 0));
  const T6 = {
    madre: () => face('vecinaVieja'), padre: () => face('vecino'), hermano: () => face('vecino'), hermana: () => face('nina'), abuelo: () => face('preso4'), abuela: () => face('vecinaVieja'), hijo: () => face('andres'),
    alto: () => textIcon('ALTO'), bajo: () => textIcon('BAJO'), rubio: () => face('dulcinea'), moreno: () => face('labr1'), joven: () => face('nina'), viejo: () => face('vecinaVieja'), hermoso: () => face('dulcinea'),
    ojos: () => paint(32, 32, p => { for (const x of [10, 22]) { p.sEll(x, 16, 6, 4, '#ffffff', 0.3); p.ell(x, 16, 2.5, 2.5, '#3a8a3a'); p.px(x, 16, '#1a1a1a'); } }), pelo: () => paint(32, 32, p => { p.sEll(16, 14, 12, 10, '#f5c542'); p.rect(4, 14, 4, 14, '#f5c542'); p.rect(24, 14, 4, 14, '#f5c542'); }),
    serTener: () => textIcon('ES·TIENE'), su: () => textIcon('SU'), labradora: () => face('labr1'), palacio: () => half(SPR.castleFar()), iglesia: () => paint(32, 32, p => { p.sRect(4, 14, 24, 16, '#e8dcc4', 0.6); p.sRect(12, 4, 8, 12, '#e8dcc4', 0.6); p.sPoly([[11, 5], [21, 5], [16, -1]], '#b5543a'); p.rect(15, 0, 2, 4, GOLD); }),
    vecino: () => face('vecino'), cinta: () => ITEMS.cinta, encantada: () => half(FRESTON()), amanecer2: () => iconFor('amanecer'),
  };
  iconFor = function (id) { if (ICON[id]) return ICON[id]; if (T6[id]) { ICON[id] = T6[id](); return ICON[id]; } return _prev(id); };
}
