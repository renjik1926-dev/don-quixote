'use strict';
// ÁREA 8 — EL REGRESO A CASA (Part II, ch. 73–74). No combat: a review of the whole journey.
// Screens: 8A camino de otoño (memories) · 8B el pueblo (give things back) · 8C la habitación (the end)

QUEST_TITLE[8] = ['Volver a casa', 'Go back home'];
const RETURNS = [
  { npc: 'barbero', item: 'la bacía', thanks: ['¡Mi bacía! Bueno... es de otro barbero, pero ¡gracias, señor Quijano!', "My basin! Well... it's another barber's, but thank you, Mr. Quijano!"], q: ['¿De qué color es la bacía?', 'What colour is the basin?'], opts: [['Es dorada.', "It's golden."], ['Es azul.', "It's blue."], ['Es verde.', "It's green."]], a: 0 },
  { npc: 'sobrina', item: 'la cinta', thanks: ['¡Qué cinta tan bonita, tío! ¿Es para mí?', 'What a pretty ribbon, uncle! Is it for me?'], q: ['¿De quién es la cinta, tío?', 'Whose ribbon is it, uncle?'], opts: [['De una labradora del Toboso.', 'A farm girl from El Toboso.'], ['De una princesa de oro.', 'A golden princess.'], ['Del cura.', "The priest's."]], a: 0 },
  { npc: 'cura', item: 'la cadena', thanks: ['¿Una cadena? ¿De los galeotes? ¡Ay, señor Quijano!', 'A chain? From the galley slaves? Oh, Mr. Quijano!'], q: ['Sin cadenas, ¿cómo están los presos?', 'Without chains, how do the prisoners feel?'], opts: [['Están contentos.', 'They are happy.'], ['Están cansados.', 'They are tired.'], ['Están tristes.', 'They are sad.']], a: 0 },
  { npc: 'teresa', item: 'el Rucio', thanks: ['¡Sancho! ¡Y el Rucio! ¡Qué contenta estoy!', "Sancho! And el Rucio! How happy I am!"], q: ['Sancho, ¿dónde están los molinos de Criptana?', 'Sancho, where are the windmills of Criptana?'], opts: [['Están al norte.', 'They are to the north.'], ['Están en el mar.', 'They are in the sea.'], ['Están en la cocina.', 'They are in the kitchen.']], a: 0 },
  { npc: 'ama', item: 'la lanza', thanks: ['¡Por fin! Ya no hay lanzas en esta casa. ¿Tiene usted hambre?', 'At last! No more lances in this house. Are you hungry?'], q: ['¿Cómo pide usted la cena, con educación?', 'How do you order dinner politely?'], opts: [['Quisiera el queso, por favor.', "I'd like the cheese, please."], ['¡Dame queso, ya!', 'Give me cheese, now!'], ['¡Oye! ¡Queso!', 'Hey! Cheese!']], a: 0 },
  { npc: 'sanson', item: 'el libro', thanks: ['¡El libro de Barcelona! «Don Quijote de la Mancha»... ¡Lo voy a leer!', "The book from Barcelona! \"Don Quijote de la Mancha\"... I'm going to read it!"], q: ['¿Y qué promete usted, señor Quijano?', 'And what do you promise, Mr. Quijano?'], opts: [['Voy a volver a casa y descansar.', 'I am going to come home and rest.'], ['Voy a luchar con gigantes.', 'I am going to fight giants.'], ['Tengo que ir a la luna.', 'I have to go to the moon.']], a: 0 },
];
const ITEMS_BACK = RETURNS.map(r => r.item);
QUESTS[8] = [
  { es: 'recordar el camino (4 recuerdos)', en: 'remember the journey (4 memories)', done: () => (F.memories || 0) >= 4 },
  ...RETURNS.map(r => ({ es: `devolver ${r.item}`, en: `give back ${r.item}`, done: () => !!F['ret_' + r.npc] })),
  { es: 'volver a la habitación', en: 'go back to the bedroom', done: () => !!F.finale },
];
Object.assign(SPEAKERS, {
  alonsoB: { name: 'ALONSO QUIJANO', pitch: 0.7, face: () => portrait(playerFrame({}, 'down', 0, true)) },
});

// autumn leaves; the two views blend as Quijote remembers what things really were
const autumn = (blend) => () => {
  const b = blend();
  ctx.fillStyle = `rgba(230,120,40,${0.12 + 0.05 * b})`; ctx.fillRect(0, HUD_H, VW, 384);
  if (b > 0) { ctx.fillStyle = `rgba(150,130,110,${0.04 * b})`; ctx.fillRect(0, HUD_H, VW, 384); }
  for (let i = 0; i < 26; i++) {
    const x = (hash(i, 1, 8) * 560 + Game.time * 30 + Math.sin(Game.time + i) * 20) % 540 - 14, y = (hash(i, 2, 8) * 420 + Game.time * (24 + i % 5 * 6)) % 400;
    ctx.fillStyle = ['#d9772a', '#e8a03a', '#c4502a', '#a8322d'][i % 4]; ctx.fillRect(x, y + HUD_H, 4, 3); ctx.fillRect(x + 1, y + HUD_H - 1, 2, 1);
  }
};

// ======================================================================
// 8A — EL CAMINO DE OTOÑO (four memories)
// ======================================================================
const MEMS = [
  { k: 'mem1', x: 90, y: 130, pic: () => half(SPR.castleFar()), q: ['¿Recuerdas la venta, Sancho? ¿Es un castillo o una venta?', 'Do you remember the inn, Sancho? Is it a castle or an inn?'], opts: [['Es una venta.', "It's an inn."], ['Es un castillo.', "It's a castle."]], line: ['Es una {venta|venta}... un castillo pobre, pero una venta.', "It's an inn... a poor castle, but an inn."] },
  { k: 'mem2', x: 200, y: 280, pic: () => half(MILL()), q: ['Y en el campo... ¿son gigantes o molinos?', 'And in the countryside... are they giants or windmills?'], opts: [['Son gigantes.', 'They are giants.'], ['Son molinos.', 'They are windmills.']], a: 1, line: ['Son {molinos|molino} de viento, Sancho. Tú tienes razón.', 'They are windmills, Sancho. You are right.'] },
  { k: 'mem3', x: 320, y: 130, pic: () => ITEMS.bacia, q: ['Mi yelmo... ¿es un yelmo de oro o una bacía?', 'My helmet... is it a golden helmet or a basin?'], opts: [['Es una bacía de barbero.', "It's a barber's basin."], ['Es el yelmo de Mambrino.', "It's the Helmet of Mambrino."]], line: ['Es una {bacía|bacia}. De latón, no de oro.', "It's a basin. Brass, not gold."] },
  { k: 'mem4', x: 430, y: 280, pic: () => SHEEP_S('#c43a2e'), q: ['Y los ejércitos... ¿eran ejércitos u ovejas?', 'And the armies... were they armies or sheep?'], opts: [['Eran ovejas.', 'They were sheep.'], ['Eran ejércitos.', 'They were armies.']], line: ['Eran {ovejas|oveja}... con pintura roja y azul.', 'They were sheep... with red and blue paint.'] },
];
function memoryStone(M) {
  return prop(sprite('mojon'), M.x, M.y, { box: 'auto', look: async () => {
    if (F[M.k]) return say('quijote', plainText(M.line[0]), M.line[1]);
    MEMPIC.pic = M.pic(); await say('sancho', '¿Se acuerda usted, señor? Mire este {recuerdo|recuerdo}...', 'Do you remember, sir? Look at this memory...');
    for (;;) { const k = await choose(M.q, M.opts); if (k === (M.a ?? 0)) break; Audio2.sfx('wrong'); await say('sancho', 'Hmm... ¿de verdad, señor? Mire bien.', 'Hmm... really, sir? Look carefully.'); }
    MEMPIC.pic = null; F[M.k] = 1; F.memories = (F.memories || 0) + 1; Audio2.sfx('word');
    await say('quijote', M.line[0], M.line[1]);
    if (F.memories >= 4) {
      F.sane = 1; Game.view = 'Q'; Audio2.sfx('secret');
      await say('quijote', 'Ahora veo el mundo como tú, Sancho. Ya no hay gigantes... solo molinos, ventas y ovejas.', 'Now I see the world like you, Sancho. There are no giants any more... only windmills, inns and sheep.');
      await say('sancho', 'Señor... ¿está usted bien?', 'Sir... are you all right?');
      await say('quijote', 'Estoy cansado, amigo. Vamos a casa.', "I'm tired, my friend. Let's go home.");
    }
  } });
}
const MEMPIC = { pic: null };
SCREENS['8A'] = {
  area: 8, name: 'El camino de otoño', ext: true, theme: 'g', music: 'inside', views: true, word: 'otono',
  map: ['gggggggggggggggg', 'gg,ggggggggg,ggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', '================', '================', 'gggggggggggggggg', 'ggg,gggggg,ggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '7D', east: () => (F.memories || 0) >= 4 ? '8B' : null },
  overlay: () => { autumn(() => F.memories || 0)(); if (MEMPIC.pic) { ctx.fillStyle = 'rgba(255,248,230,.95)'; ctx.fillRect(196, HUD_H + 40, 120, 100); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 3; ctx.strokeRect(196, HUD_H + 40, 120, 100); ctx.lineWidth = 1; const p = MEMPIC.pic, sc = p.w > 40 ? 2 : 3; drawSprite(ctx, p, 256 - p.w * sc / 2, HUD_H + 90 - p.h * sc / 2, sc); } },
  onEnter: async () => {
    if (F.intro8) return;
    F.intro8 = 1; Game.view = 'Q'; await wait(0.5);
    await say('narr', 'Es {otoño|otono}. Don Quijote y Sancho vuelven a casa. Caen {las hojas|hoja}.', 'It is autumn. Don Quijote and Sancho are going back home. The leaves are falling.');
    await say('sancho', 'Señor, en el camino hay piedras con recuerdos. ¡Mire!', 'Sir, on the road there are stones with memories. Look!');
    F.quest8 = 1; await banner('Misión: Volver a casa', 'Quest: Go back home', 2.4);
  },
  make: () => [
    ...MEMS.map(memoryStone),
    ...[[30, 20], [420, 30], [30, 260], [470, 230]].map(([x, y]) => prop(sprite('olive'), x, y, { box: [24, 50, 18, 10] })),
    { kind: 'wall', box: { x: 488, y: 140, w: 24, h: 100 }, z: -1, hidden: () => (F.memories || 0) >= 4 },
  ],
};

// ======================================================================
// 8B — EL PUEBLO (give things back; every return is a review question)
// ======================================================================
async function giveBack(r) {
  if (F['ret_' + r.npc]) return say(r.npc === 'teresa' ? 'teresa' : r.npc, plainText(r.thanks[0]).split('!')[0] + '!', r.thanks[1].split('!')[0] + '!');
  const left = ITEMS_BACK.filter(it => !RETURNS.some(x => x.item === it && F['ret_' + x.npc]));
  const k = await choose(['¿Qué devuelves? (devolver)', 'What do you give back?'], left.map(it => [it, '']));
  if (left[k] !== r.item) { Audio2.sfx('wrong'); return say(r.npc, `¿${left[k][0].toUpperCase() + left[k].slice(1)}? ¿Para mí? No, gracias.`, `${left[k]}? For me? No, thanks.`); }
  learn('devolver'); Audio2.sfx('pickup');
  await say(r.npc, r.thanks[0], r.thanks[1]);
  for (;;) { const a = await choose(r.q, r.opts); if (a === r.a) break; Audio2.sfx('wrong'); await say(r.npc, 'Hmm... ¿seguro? Piense un poco.', 'Hmm... are you sure? Think a little.'); }
  Audio2.sfx('word'); F['ret_' + r.npc] = 1; await say(r.npc, '¡Muy bien!', 'Very good!');
  if (RETURNS.every(x => F['ret_' + x.npc]) && !F.returned) {
    F.returned = 1;
    await say('ama', 'Y ahora, señor... la armadura, el yelmo, las botas... ¡todo al desván!', 'And now, sir... the armour, the helmet, the boots... everything to the attic!');
    for (const it of ['coraza', 'botas', 'guantes', 'mambrino', 'yelmoCarton', 'lanza', 'escudo', 'espada', 'cadena', 'cinta', 'bacia']) delete Game.inv[it];
    Audio2.sfx('door');
    await say('sobrina', 'Tío, estás muy cansado. Vamos a tu habitación.', "Uncle, you're very tired. Let's go to your room.");
  }
}
SCREENS['8B'] = {
  area: 8, name: 'El pueblo', ext: true, theme: 'c', music: 'inside',
  map: Array.from({ length: 12 }, (_, r) => r >= 10 ? 'gggggggggggggggg' : 'cccccccccccccccc'),
  exits: { west: '8A' },
  overlay: autumn(() => 4),
  onEnter: async () => { if (F.intro8B) return; F.intro8B = 1; await wait(0.4); await say('sobrina', '¡Tío! ¡Tío! ¡Estás en casa!', "Uncle! Uncle! You're home!"); await say('sancho', 'Señor, tenemos muchas cosas. ¡Vamos a {devolver|devolver} todo!', "Sir, we have lots of things. Let's give everything back!"); },
  make: () => [
    prop(sprite('bigHouse', '#f2ead8', '#b5543a', 1), 4, -24, { box: [4, 36, 120, 64] }),
    prop(sprite('bigHouse', '#f4e4d0', '#c4644a', 2), 192, -28, { box: [4, 36, 120, 64], look: async () => { if (!F.returned) return say('sancho', 'Primero, devolvemos las cosas, señor.', "First, we give the things back, sir."); await goTo('8C', 256, 330, 'up'); } }),
    zone(240, 80, 32, 14, async () => { if (F.returned) await goTo('8C', 256, 330, 'up'); else { Game.player.y += 14; await say('sancho', 'Primero, devolvemos las cosas, señor.', "First, we give the things back, sir."); } }),
    prop(sprite('bigHouse', '#efe6d4', '#a84a32', 3), 380, -24, { box: [4, 36, 120, 64] }),
    prop(sprite('well'), 232, 196, { box: [4, 22, 40, 24] }),
    npc('barbero', 120, 170, { talk: () => giveBack(RETURNS[0]) }),
    npc('sobrina', 340, 170, { talk: () => giveBack(RETURNS[1]) }),
    npc('cura', 190, 290, { talk: () => giveBack(RETURNS[2]) }),
    npc('teresa', 420, 290, { talk: () => giveBack(RETURNS[3]) }),
    npc('sanchica', 456, 300, { talk: async () => { await say('sanchica', '¡Papá! ¡A la izquierda! ¡A la derecha! ¡Ja, ja!', 'Dad! To the left! To the right! Ha ha!'); } }),
    npc('ama', 60, 290, { talk: () => giveBack(RETURNS[4]) }),
    npc('sanson', 300, 330, { talk: () => giveBack(RETURNS[5]) }),
    prop(sprite('olive'), 448, 300, { box: [24, 50, 18, 10] }),
  ],
};

// ======================================================================
// 8C — LA HABITACIÓN (the end)
// ======================================================================
Object.assign(SPR, { bigBed: () => paint(64, 80, p => { p.sRect(0, 0, 64, 16, '#6b3f22'); p.sRect(2, 10, 60, 66, '#7a4a28'); p.sRect(6, 14, 52, 58, '#f2ead8', 0.5); p.sEll(32, 22, 18, 7, '#ffffff', 0.3); p.sRect(6, 34, 52, 38, '#a8322d', 0.7); for (let y = 40; y < 70; y += 8) p.line(8, y, 56, y, '#8a2a2a'); }) });
async function finale() {
  if (F.finale) return;
  await wait(0.5);
  await say('narr', 'Alonso Quijano está en su cama. Está muy cansado. Todos están con él.', 'Alonso Quijano is in his bed. He is very tired. Everyone is with him.');
  BED.on = true; Game.player.y = 360; Game.player.x = 140;
  await say('alonsoB', 'Ya no soy Don Quijote de la Mancha. Soy Alonso Quijano, «{el Bueno|bueno}».', 'I am no longer Don Quijote of La Mancha. I am Alonso Quijano, "the Good".');
  await say('alonsoB', 'Ya no leo libros de caballerías. Ahora veo el mundo como es.', 'I no longer read books of chivalry. Now I see the world as it is.');
  await say('sancho', '¡No, señor! ¡No esté triste! ¡Vamos a ser pastores en el campo! ¡Usted, yo, el Rucio...!', "No, sir! Don't be sad! Let's be shepherds in the countryside! You, me, el Rucio...!");
  await say('sancho', 'Y si no... ¡vamos a buscar a Dulcinea otra vez!', "And if not... let's go and look for Dulcinea again!");
  await say('alonsoB', 'Gracias, Sancho. Eres mi mejor {amigo|amigo}. Y tú vas a tener tu ínsula... en mi corazón.', 'Thank you, Sancho. You are my best friend. And you will have your island... in my heart.');
  await say('sobrina', 'Tío, descansa. Estamos aquí.', 'Uncle, rest. We are here.');
  await say('alonsoB', '{Adiós|adios}, amigos. Gracias por todo.', 'Goodbye, friends. Thank you for everything.');
  await fadeOut(2.0); Audio2.play('title');
  F.finale = 1; F.gameDone = 1; saveGame();
  await say('cide', 'Y así termina la historia de Don Quijote de la Mancha... y de su escudero, Sancho Panza.', 'And so ends the story of Don Quijote of La Mancha... and of his squire, Sancho Panza.');
  await say('cide', 'Yo cierro el cuaderno. Pero tú, lector, ahora sabes muchas palabras. ¡Este no es {el fin|fin} de tu español!', 'I close the notebook. But you, reader, now know many words. This is not the end of your Spanish!');
  await finalCard();
  await fadeIn(1.0);
}
const BED = { on: false };
function finalCard() {
  Audio2.play('triumph');
  return pushModal({
    sel: 0,
    update() { if (hit('up') || hit('down')) this.sel ^= 1; if (this.t > 1.5 && (hit('ok') || hit('attack'))) { this.resolve(this.sel); if (this.sel === 1) toTitle(); } },
    draw() {
      ctx.fillStyle = '#efe4cc'; ctx.fillRect(0, 0, VW, VH); ctx.fillStyle = '#2a1f18'; ctx.fillRect(10, 10, VW - 20, VH - 20); ctx.fillStyle = '#efe4cc'; ctx.fillRect(16, 16, VW - 32, VH - 32);
      const ink = '#2a1d17', mut = '#6b5a48';
      txt('FIN', 256, 30, '#a8322d', 32, 'center');
      txt('El Cuaderno de Cide Hamete', 256, 72, ink, 8, 'center');
      let total = 0, have = 0; for (let a = 1; a <= 7; a++) { const C = AREA_CORE(a); total += C.length; have += C.filter(k => Game.words[k]).length; }
      const stars = Object.values(Game.words).reduce((s, w) => s + w.stars, 0), obeyed = Object.values(Game.obey).reduce((s, n) => s + n, 0);
      [['Palabras clave', `${have} / ${total}`], ['Palabras en total', String(Game.wordOrder.length)], ['Estrellas', stars + ' ★'], ['Órdenes obedecidas', String(obeyed)], ['Duelo con la Blanca Luna', (F.duelScore || 0) + ' aciertos'], ['Corazones', String(Game.maxHearts / 2)]].forEach(([a, b], i) => { txt(a, 90, 100 + i * 18, mut, 8); txt(b, 420, 100 + i * 18, ink, 8, 'right'); });
      for (let a = 1; a <= 7; a++) { const C = AREA_CORE(a), n = C.filter(k => Game.words[k]).length; txt(`Área ${a}`, 90 + ((a - 1) % 4) * 90, 224 + Math.floor((a - 1) / 4) * 26, mut, 8); txt(`${n}/${C.length}`, 90 + ((a - 1) % 4) * 90, 235 + Math.floor((a - 1) / 4) * 26, n === C.length ? '#3a7a3a' : ink, 8); }
      txt('Basado en «Don Quijote de la Mancha»,', 256, 284, mut, 8, 'center');
      txt('de Miguel de Cervantes (1605, 1615).', 256, 297, mut, 8, 'center');
      txt('Un proyecto de la clase de español · ASU', 256, 314, mut, 8, 'center');
      ['Seguir explorando (keep exploring)', 'Volver al título (back to title)'].forEach((s, i) => txt((i === this.sel ? '▶ ' : '  ') + s, 120, 340 + i * 18, i === this.sel ? ink : mut, 8));
    },
  });
}
SCREENS['8C'] = {
  area: 8, name: 'La habitación', theme: 'library', music: 'inside', onEnterFree: false,
  map: [
    '#SSSS#WW#SSSSSS#', '#SSSS#WW#SSSSSS#', '#..............#', '#..............#', '#..............#', '#..............#',
    '#..............#', '#..............#', '#..............#', '#..............#', '#..............#', '#######oo#######',
  ],
  onEnter: finale,
  overlay: () => { ctx.fillStyle = 'rgba(255,170,90,.1)'; ctx.fillRect(0, HUD_H, VW, 384); },
  make: () => [
    prop(sprite('bigBed'), 224, 96, { box: [0, 10, 64, 70], z: 170 }),
    { kind: 'fx', z: 171, draw(ox, oy) { const s = portrait(playerFrame({}, 'down', 0, true)); drawSprite(ctx, s, 240 + ox, 98 + oy + HUD_H, 1); } },
    npc('sobrina', 200, 230, { dir: 'up' }), npc('ama', 330, 230, { dir: 'up' }), npc('cura', 170, 270, { dir: 'up' }),
    { ...npc('sancho', 300, 270, { dir: 'up', talk: async () => { await say('sancho', 'Señor... ¡Vamos a ser pastores!', "Sir... let's be shepherds!"); } }), hidden: () => !F.sancho },
    prop(sprite('candle'), 300, 106, { z: 200 }),
    { kind: 'fx', z: 201, draw(ox, oy) { const f = Math.floor(Game.time * 8) % 3; ctx.fillStyle = '#ff9a2a'; ctx.fillRect(304 + ox, 100 + oy + HUD_H - f, 2, 4 + f); } },
    zone(226, 370, 60, 14, () => goTo('8B', 256, 110, 'down')),
  ],
};

// ---------------- journal icons for Area 8 ----------------
{
  const _prev = iconFor;
  const T8 = {
    otono: () => paint(32, 32, p => { p.sRect(14, 18, 4, 12, '#5a3a22'); p.sEll(16, 13, 12, 10, '#d9772a'); }), hoja: () => paint(32, 32, p => { p.sEll(16, 16, 9, 12, '#d9772a'); p.line(16, 4, 16, 28, '#8a3a1a'); }),
    recuerdo: () => PROP.mojon(), devolver: () => textIcon('⟲'), amigo: () => portrait(npcFrame('sancho', 'down', 0)), adios: () => iconFor('hola'), bueno: () => portrait(playerFrame({}, 'down', 0, true)), fin: () => textIcon('FIN'),
  };
  iconFor = function (id) { if (ICON[id]) return ICON[id]; if (T8[id]) { ICON[id] = T8[id](); return ICON[id]; } return _prev(id); };
}
