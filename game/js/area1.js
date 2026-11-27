'use strict';
// ÁREA 1 — LA BIBLIOTECA. Screens: 1A biblioteca, 1B cocina, 1C patio y establo, 1D calle,
// 1E desván, S1 sótano (tutorial fight), 1F el camino (mojón, end of the area).
// Dialogue markup: {shown|wordId} = gold key word that goes into the journal.

const F = new Proxy({}, { get: (_, k) => Game.flags[k], set: (_, k, v) => { Game.flags[k] = v; return true; } });
const INV = new Proxy({}, { get: (_, k) => Game.inv[k], set: (_, k, v) => { Game.inv[k] = v; return true; }, deleteProperty: (_, k) => { delete Game.inv[k]; return true; } });
const who = () => (F.playSancho ? 'sancho' : F.named ? 'quijote' : 'alonso');

// ---------------- items, quest, combos ----------------
const ITEM_ORDER = ['lanza', 'escudo', 'espada', 'yelmo', 'carton', 'yelmoCarton', 'coraza', 'botas', 'guantes', 'llave', 'pan', 'balsamo', 'botella', 'romero', 'alforja', 'pez', 'bacia', 'peine', 'tijeras', 'jabon', 'navaja', 'toalla'];
const ITEM_WORD = { yelmoCarton: 'yelmo' };
const ITEM_NAME = k => k === 'yelmoCarton' ? 'el yelmo de cartón' : k === 'llave' ? 'la llave del desván' : k === 'balsamo' ? 'el bálsamo (' + Game.inv.balsamo + ')' : (VOCAB[k] ? VOCAB[k].es : k);
const QUESTS = {}, QUEST_TITLE = { 1: ['Vestirse de caballero', 'Dress as a knight'] };
const QUEST = QUESTS[1] = [
  { es: 'el yelmo (de cartón)', en: 'the (cardboard) helmet', done: () => !!INV.yelmoCarton },
  { es: 'la coraza', en: 'the breastplate', done: () => !!INV.coraza },
  { es: 'las botas', en: 'the boots', done: () => !!INV.botas },
  { es: 'los guantes', en: 'the gloves', done: () => !!INV.guantes },
  { es: 'la espada', en: 'the sword', done: () => !!INV.espada },
  { es: 'la lanza', en: 'the lance', done: () => !!INV.lanza },
  { es: 'el escudo', en: 'the shield', done: () => !!INV.escudo },
  { es: 'el nombre del caballo', en: "the horse's name", done: () => !!F.rocinante },
];
const COMBOS = [['yelmo', 'carton', async () => {
  delete INV.yelmo; delete INV.carton; INV.yelmoCarton = 1;
  await found('yelmoCarton', 'carton', 'el yelmo de cartón', 'the cardboard helmet');
  await say('narr', 'Alonso prueba el yelmo nuevo con la lanza... ¡CRAC! Se rompe.', 'Alonso tests the new helmet with the lance... CRACK! It breaks.');
  Game.shake = 0.3; Audio2.sfx('hit');
  await say('narr', 'Lo hace otra vez, con más cartón. Esta vez... no lo prueba.', "He makes it again, with more cardboard. This time... he doesn't test it.");
  await say('libro', '¡Es un {yelmo|yelmo} perfecto! Bueno... casi perfecto.', "It's a perfect helmet! Well... almost perfect.");
  starUp('yelmo'); starUp('carton');
}]];

// ---------------- shared look lines ----------------
const look = (es, en, w = 'alonso') => async () => { await say(w === 'alonso' ? who() : w, es, en); };

// ======================================================================
// 1A — LA BIBLIOTECA
// ======================================================================
const SCREENS = {};
const BOOKS = [
  { es: 'amarillo', en: 'yellow', c: '#e8b82a' }, { es: 'rojo', en: 'red', c: '#c43a2e' }, { es: 'negro', en: 'black', c: '#2a2a30' },
  { es: 'azul', en: 'blue', c: '#2f6ab0' }, { es: 'verde', en: 'green', c: '#3a8a3a' },
];
const BOOK_ORDER = [1, 3, 4];
async function introScript() {
  Game.fade = 1; Game.fadeTo = 1;
  Audio2.play('title');
  await say('narr', 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme...', 'In a village of La Mancha, whose name I do not care to remember...', { illus: storyPage(0) });
  await say('narr', '...vive un hidalgo: Alonso Quijano. Lee {libros|libro}. ¡Muchos libros!', '...lives a gentleman: Alonso Quijano. He reads books. Lots of books!', { illus: storyPage(1) });
  await say('narr', 'Lee de día y de noche: historias de {caballeros|caballero}, gigantes y princesas.', 'He reads day and night: stories of knights, giants and princesses.', { illus: storyPage(2) });
  Audio2.play('inside');
  await fadeIn(1);
  await say('alonso', '¡Ah, qué historia! Me gusta {leer|leer}. ¡Leo todos los días con mi {vela|vela}!', 'Ah, what a story! I like to read. I read every day by my candle!');
  F.libro = 1; Game.libro = makeLibro(); Game.libro.x = Game.player.x + 40; Game.libro.y = Game.player.y - 60;
  Audio2.sfx('secret'); Game.ents.push(sparkle(Game.libro.x, Game.libro.y + 40));
  await wait(0.6);
  await say('libro', '¡Hola, Alonso! Soy el {Libro de Caballerías|libro}.', 'Hello, Alonso! I am the Book of Chivalry.');
  await say('alonso', '¿Un libro... que habla?', 'A book... that talks?');
  await say('libro', 'Tú lees mucho. Tú sabes mucho. ¡Ahora tú {eres|ser} un {caballero|caballero}!', 'You read a lot. You know a lot. Now you are a knight!');
  await say('alonso', '¿Yo? ¿Un caballero? ¡Sí! ¡{Soy|ser} un caballero!', 'Me? A knight? Yes! I am a knight!');
  await say('libro', 'Pero un caballero necesita {una armadura|armadura}, {una lanza|lanza} y {un escudo|escudo}.', 'But a knight needs armour, a lance and a shield.');
  await note('HOW TO PLAY', ['Move with the ARROW KEYS (or WASD).', 'Walk up to things and press SPACE to examine them.', 'Words in GOLD are new: they go into El Cuaderno.', 'Open El Cuaderno with [C]: words, bag and quest.', '', 'Press [T] to hide or show the English.', 'Lost? Face El Libro and press [SPACE] for a hint.']);
  await say('libro', 'Mira la habitación. ¡Busca las cosas de un caballero!', "Look around the room. Find a knight's things!");
  F.quest = 1;
  await banner('Misión: Vestirse de caballero', 'Quest: Dress as a knight', 2.6);
}
// storybook pictures for the opening narration (180×100, drawn at 2×)
const STORY = memo(k => paint(180, 100, p => {
  if (k === 0) {
    for (let y = 0; y < 60; y++) p.rect(0, y, 180, 1, mix('#4a4a8a', '#f4a868', y / 60));
    p.ell(130, 58, 16, 12, '#ffe08a');
    for (let y = 56; y < 100; y++) for (let x = 0; x < 180; x++) p.px(x, y, hash(x >> 1, y >> 1, 3) > 0.6 ? '#c9a057' : '#b8904a');
    for (let y = 70; y < 100; y++) p.rect(84 - (y - 70) * 0.8, y, 10 + (y - 70) * 1.6, 1, '#e6d2a2');
    for (const [x, s] of [[14, 0], [52, 1], [150, 0]]) stamp(p, half(s ? SPR.bigHouse() : windmill()), x, s ? 34 : 18);
    stamp(p, half(half(windmill())), 120, 34);
  } else if (k === 1) {
    p.rect(0, 0, 180, 100, '#5a3a22');
    shelfFace(p, 6, 60, 3); shelfFace(p, 116, 58, 9);
    p.rect(72, 8, 36, 30, '#1e2a50'); p.ell(96, 18, 5, 5, '#f7f3d0'); p.rect(88, 8, 2, 30, '#6b4a2a'); p.rect(72, 22, 36, 2, '#6b4a2a');
    for (let y = 66; y < 100; y++) p.rect(0, y, 180, 1, y % 8 === 0 ? '#6b4528' : '#8b5a2b');
    stamp(p, SPR.armchair(), 60, 48); stamp(p, person({ ...playerParams({}, true), prop: 'book', propC: '#a8322d' }), 76, 46);
    stamp(p, SPR.table(64), 104, 62); stamp(p, SPR.candle(), 124, 56); stamp(p, SPR.bookPile(2), 10, 74); stamp(p, SPR.bookPile(4), 140, 76);
    p.px(128, 54, '#ffd84a'); p.px(128, 53, '#ff9a2a');
  } else {
    p.rect(0, 0, 180, 100, '#2a2340');
    for (let i = 0; i < 30; i++) p.px(hash(i, 1, 5) * 180, hash(i, 2, 5) * 100, '#c8d0f0');
    for (const [x, y, r] of [[90, 44, 46], [40, 60, 26], [140, 60, 26]]) p.ell(x, y, r, r * 0.7, '#f4efe2');
    stamp(p, half(giant()), 106, 6);
    stamp(p, person({ hat: 'helm', hatC: '#dde4ee', plume: '#c43a2e', armour: { c: '#dde4ee', dark: '#8a97ab', shine: true }, lower: '#8a97ab', prop: 'lance', pennant: '#c43a2e', shield: { c: '#2f6ab0', mark: 'cross', markC: GOLD, shape: 'heater' } }), 44, 32);
    stamp(p, person(NPC_PARAMS.dulcinea || { hat: 'flowers', hair: '#f5c542', hairStyle: 'long', top: '#f2b8c8', lower: '#f2b8c8', skirt: true }), 12, 34);
  }
}, false));
function storyPage(k) {
  return (boxY) => {
    const x = 70, y = HUD_H + 14, w = 372, h = Math.min(216, boxY - y - 10);
    ctx.fillStyle = '#efe4cc'; ctx.fillRect(x, y, w, h); ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 3; ctx.strokeRect(x + 1.5, y + 1.5, w - 3, h - 3); ctx.lineWidth = 1;
    const s = STORY(k), sc = 2; drawSprite(ctx, s, 256 - s.w * sc / 2, y + 8, sc);
  };
}
// El Libro can be talked to for a hint (Areas 1-2)
const _libroP = { kind: 'libroP', npc: false, z: -1, draw() {}, talk: () => talkLibro() };
function libroProxy() { const L = Game.libro; _libroP.x = L.x; _libroP.y = L.y + 40; _libroP.hit = { x: L.x - 22, y: L.y - 20, w: 44, h: 64 }; return _libroP; }
async function talkLibro() {
  const I = Game.inv, a = (Game.scr && Game.scr.area) || 1;
  const H = a === 1 ? (
    !I.lanza || !I.escudo ? ['La lanza y el escudo están en el patio, al este de la biblioteca.', 'The lance and the shield are in the courtyard, east of the library.'] :
    !F.atticOpen && !I.llave ? ['¿La llave del desván? Pregunta en la cocina, al oeste.', 'The attic key? Ask in the kitchen, to the west.'] :
    I.llave && !F.atticOpen ? ['¡Tienes la llave! La puerta del desván está arriba, en la biblioteca.', 'You have the key! The attic door is at the top of the library.'] :
    F.atticOpen && !F.chestOpen ? ['Sube al desván. ¡Hay un cofre!', 'Go up to the attic. There is a chest!'] :
    I.yelmo && !I.carton ? ['El yelmo no tiene visera. Busca cartón en el desván.', 'The helmet has no visor. Look for cardboard in the attic.'] :
    I.yelmo && I.carton ? ['Combina el yelmo y el cartón: [C] → Mochila.', 'Combine the helmet and the cardboard: [C] → Bag.'] :
    !F.rocinante ? ['Tu caballo necesita un nombre. Está en el establo, en el patio.', 'Your horse needs a name. He is in the stable, in the courtyard.'] :
    !F.secretOpen ? ['Lee la página del suelo... y mira los libros de la estantería, a la derecha.', 'Read the page on the floor... and look at the books on the shelf, on the right.'] :
    !F.cellarDone ? ['Baja al sótano por la puerta secreta. ¡Hay monstruos!', 'Go down to the cellar through the secret door. There are monsters!'] :
    !I.espada ? ['Abre el cofre del sótano.', 'Open the chest in the cellar.'] :
    !F.named ? ['Ve a la calle, al este del patio. Habla con el carro... digo, ¡míralo!', 'Go to the street, east of the courtyard. Look at the cart!'] :
    ['Sal al camino, al este. ¡La aventura empieza!', 'Go out to the road, to the east. The adventure begins!']
  ) : (
    !F.askedKnight && Game.scrId === '2A' ? ['Sigue el camino, al este. ¡Mira, un castillo!', 'Follow the road, to the east. Look, a castle!'] :
    !F.askedKnight ? ['El señor del castillo está en el comedor: entra por la puerta grande del patio.', 'The lord of the castle is in the dining hall: go in through the big gate of the courtyard.'] :
    !F.readMenu ? ['Lee la pizarra en la pared del comedor.', 'Read the board on the wall of the dining hall.'] :
    !F.dinner ? ['Pide la cena al ventero: «Quisiera...» y «por favor».', 'Order dinner from the innkeeper: "Quisiera..." and "por favor".'] :
    !F.vigilDone ? ['La capilla está al este del patio. ¡Vela tus armas!', 'The chapel is east of the courtyard. Keep vigil over your arms!'] :
    ['¡Al este, al camino!', 'To the east, to the road!']
  );
  await say('libro', H[0], H[1]);
}
function sparkle(x, y) { return { kind: 'fx', x, y, t: 0, z: 9998, update(dt) { this.t += dt; if (this.t > 1) this.dead = true; }, draw(ox, oy) { for (let i = 0; i < 6; i++) { const a = i * 1.05 + this.t * 3, r = 10 + this.t * 26; drawSprite(ctx, SPARK, this.x + Math.cos(a) * r - 4 + ox, this.y + Math.sin(a) * r - 4 + oy + HUD_H - 20, 1); } } }; }

async function lookPuzzle() {
  if (F.secretOpen) return say('libro', '¡La puerta secreta! Abajo está {el sótano|sotano}.', 'The secret door! Down below is the cellar.');
  const i = clamp(Math.round((Game.player.x - 393) / 18), 0, 4), b = BOOKS[i];
  const pushed = F.pushed || [];
  if (pushed.includes(i)) return say(who(), `El libro ${b.es} ya está dentro.`, `The ${b.en} book is already pushed in.`);
  const k = await choose([`Es el libro ${b.es}.`, `It's the ${b.en} book.`], [['Empujar el libro', 'Push the book'], ['Dejarlo', 'Leave it']]);
  if (k !== 0) return;
  if (!F.readPage) { await say('libro', 'Hmm... ¿qué libro? Busca una pista en el suelo.', 'Hmm... which book? Look for a clue on the floor.'); return; }
  Audio2.sfx('select'); pushed.push(i); F.pushed = pushed;
  const ok = pushed.every((v, j) => v === BOOK_ORDER[j]);
  if (!ok) { await wait(0.3); Audio2.sfx('wrong'); F.pushed = []; return say('narr', '¡Clic! ...Los libros vuelven a su sitio.', 'Click! ...The books slide back into place.'); }
  if (pushed.length < BOOK_ORDER.length) return;
  await wait(0.4); Audio2.sfx('secret'); Game.shake = 0.6; await wait(0.7);
  F.secretOpen = 1; F.pushed = [];
  await say('libro', '¡Una {puerta|puerta} secreta! Abajo está {el sótano|sotano}.', 'A secret door! Down below is the cellar.');
  await say('libro', '¡Cuidado! En el sótano hay monstruos. ¿Tienes {la lanza|lanza} y {el escudo|escudo}?', 'Careful! There are monsters in the cellar. Do you have the lance and the shield?');
  starUp('pagina');
}
async function lookAtticDoor() {
  if (F.atticOpen) return;
  if (INV.llave) {
    await say(who(), '¡{La llave|llave} abre {la puerta|puerta}!', 'The key opens the door!');
    Audio2.sfx('door'); delete INV.llave; F.atticOpen = 1; starUp('llave');
    return say('libro', '¡Arriba está {el desván|desvan}! ¡Y la armadura!', 'Up there is the attic! And the armour!');
  }
  await say(who(), 'Es {la puerta|puerta} del {desván|desvan}. Está cerrada.', "It's the attic door. It's locked.");
  await say('libro', '{La armadura|armadura} está en el desván, Alonso. Necesitas {la llave|llave}.', 'The armour is in the attic, Alonso. You need the key.');
  F.knowKey = 1;
}
SCREENS['1A'] = {
  name: 'La biblioteca', theme: 'library', music: 'inside',
  map: [
    '#SSSSSS#WW#XPPP#', '#SSSSSS#WW#XPPP#', '#..............#', '#..............#', '#..............#', 'd..............d',
    'd.....,,,,,....d', '#.....,,,,,....#', '#.....,,,,,....#', '#..............#', '#..............#', '################',
  ],
  exits: { west: '1B', east: '1C' },
  solidAt: (c, r) => (r <= 1 && c === 11 && F.atticOpen) ? false : (r <= 1 && c === 13 && F.secretOpen) ? false : undefined,
  make: () => [
    prop(sprite('door', 0), 352, 0, { z: 0, hidden: () => F.atticOpen }),
    prop(sprite('door', 1), 352, 0, { z: 0, hidden: () => !F.atticOpen }),
    { ...spot(352, 30, 32, 44, lookAtticDoor), hidden: () => F.atticOpen },
    zone(354, 40, 28, 30, () => goTo('1E', 248, 344, 'up'), { hidden: () => !F.atticOpen }),
    { kind: 'puzzle', x: 384, y: 0, z: 1, hit: { x: 384, y: 30, w: 96, h: 44 }, look: lookPuzzle, draw(ox, oy) {
      if (F.secretOpen) { drawSprite(ctx, sprite('secretDoor'), 416 + ox, oy + HUD_H, 1); return; }
      const glow = F.readPage && Math.floor(Game.time * 3) % 2;
      BOOKS.forEach((b, i) => { const x = 389 + i * 18 + ox, inn = (F.pushed || []).includes(i), y = 40 + oy + HUD_H + (inn ? 4 : 0), h = inn ? 16 : 22;
        ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.fillRect(x + 2, y + h, 8, 3);
        ctx.fillStyle = glow && !inn ? '#fff2a8' : OUT; ctx.fillRect(x - 1, y - 1, 10, h + 2);
        ctx.fillStyle = b.c; ctx.fillRect(x, y, 8, h); ctx.fillStyle = shade(b.c, 0.3); ctx.fillRect(x, y, 2, h); ctx.fillStyle = shade(b.c, -0.3); ctx.fillRect(x + 6, y, 2, h);
        ctx.fillStyle = GOLD; ctx.fillRect(x + 2, y + 4, 4, 2); ctx.fillRect(x + 2, y + h - 6, 4, 2); });
    } },
    zone(420, 40, 24, 30, async () => {
      if (!(INV.lanza && INV.escudo)) { Game.player.y += 18; await say('libro', '¡Espera! No tienes {la lanza|lanza} ni {el escudo|escudo}. Busca en el patio.', "Wait! You don't have the lance and the shield. Look in the courtyard."); return; }
      await goTo('S1', 256, 112, 'down');
    }, { hidden: () => !F.secretOpen }),
    spot(32, 30, 192, 44, look('Es {la estantería|estanteria}. ¡Hay cien libros!', "It's the bookshelf. There are a hundred books!")),
    spot(256, 30, 64, 44, look('{La ventana|ventana}... ¡Ya es {el amanecer|amanecer}!', "The window... It's already dawn!")),
    prop(sprite('candle'), 132, 80, { z: 125, hit: [-2, -2, 14, 20], look: look('Es {la vela|vela}. La vela da luz.', "It's the candle. The candle gives light.") }),
    { kind: 'fx', x: 137, y: 78, z: 126, draw(ox, oy) { const f = Math.floor(Game.time * 8) % 3; ctx.fillStyle = '#ff9a2a'; ctx.fillRect(this.x + ox, this.y + oy + HUD_H - 4 - f, 2, 4 + f); ctx.fillStyle = '#ffe08a'; ctx.fillRect(this.x + ox, this.y + oy + HUD_H - 2, 2, 2); ctx.globalAlpha = 0.12; ctx.fillStyle = '#ffd890'; ctx.beginPath(); ctx.arc(this.x + 1 + ox, this.y + oy + HUD_H, 40 + f, 0, 7); ctx.fill(); ctx.globalAlpha = 1; } },
    prop(sprite('table', 64), 112, 84, { box: [2, 6, 60, 22], look: look('Es {la mesa|mesa}. Hay una vela en la mesa.', "It's the table. There is a candle on the table.") }),
    prop(sprite('armchair'), 66, 74, { box: 'auto', look: look('Es mi {silla|silla}. Aquí leo por la noche.', "It's my chair. I read here at night.") }),
    prop(sprite('page'), 340, 262, { z: 0, hit: [-4, -4, 26, 22], look: async () => {
      await say(who(), 'Es una {página|pagina}. Dice: «Primero, el libro rojo. Después, el libro azul. Al final, el libro verde.»', 'It\'s a page. It says: "First, the red book. Then, the blue book. Finally, the green book."');
      if (!F.readPage) await say('libro', '¿Un orden secreto? ¡Mira la estantería, a la derecha!', 'A secret order? Look at the bookshelf, on the right!');
      F.readPage = 1;
    } }),
    ...[[40, 292, 1], [430, 300, 2], [190, 300, 3]].map(([x, y, s], i) => prop(sprite('bookPile', s), x, y, { box: 'auto', look: async () => {
      await say(who(), 'Son {libros|libro} de caballerías. ¡Me encanta {leer|leer}!', "They're books of chivalry. I love to read!");
      if (i === 0 && !F.coins1A) { F.coins1A = 1; Game.coins += 5; Audio2.sfx('pickup'); await say(who(), '¡Mira! Hay cinco {maravedís|maravedi} entre los libros.', 'Look! There are five maravedís (coins) between the books.'); }
    } })),
  ],
};

// ======================================================================
// 1B — LA COCINA
// ======================================================================
async function talkAma() {
  if (!F.metAma) {
    F.metAma = 1;
    await say('ama', '¡Señor Quijano! ¿{Usted|tuUsted} no duerme?', "Mr. Quijano! Don't you sleep?");
    await say('ama', 'Usted lee demasiado. ¡Esos {libros|libro} le hacen daño!', 'You read too much. Those books are bad for you!');
    await say('alonso', 'Señora, ¿dónde está {la llave|llave} del {desván|desvan}?', 'Ma\'am, where is the attic key?');
    await say('ama', '¿La llave? No sé, señor. ¡Y usted no va al desván! Usted necesita dormir.', "The key? I don't know, sir. And you are not going to the attic! You need to sleep.");
    if (!F.noteTu) { F.noteTu = 1; await note('Tú y usted (two ways to say "you")', ['El ama says USTED to Alonso: "¿Usted no duerme?"', 'USTED = polite "you" (for elders, bosses, strangers).', '', 'La sobrina says TÚ: "¿Tú tienes hambre?"', 'TÚ = friendly "you" (family, friends, children).', '', 'Notice the verb: usted lee  /  tú lees.']); }
    return;
  }
  if (INV.coraza) return say('ama', '¡Ay, señor! ¿Qué hace usted con esa armadura tan vieja?', 'Oh, sir! What are you doing with that old armour?');
  await say('ama', 'Señor, usted necesita dormir... ¡y comer! Yo limpio la casa con mi {escoba|escoba}.', 'Sir, you need to sleep... and eat! I clean the house with my broom.');
}
async function talkSobrina() {
  if (!F.metSobrina) {
    F.metSobrina = 1;
    await say('sobrina', '¡{Buenos días|buenosDias}, {tío|tio}! ¿Tú tienes hambre?', 'Good morning, uncle! Are you hungry?');
    await say('alonso', 'Sí, {sobrina|sobrina}. Tengo mucha hambre.', "Yes, niece. I'm very hungry.");
    await say('sobrina', 'Toma {el pan|pan}. ¡Está muy rico!', "Take the bread. It's delicious!");
    give('pan'); await found('pan', 'pan');
    await note('USING ITEMS', ['Open El Cuaderno [C] → Mochila (bag) to eat the bread.', 'El pan gives you back one heart ♥.']);
    await say('sobrina', 'Tío, ¿tú quieres ir al desván? El ama tiene miedo de tus libros.', 'Uncle, do you want to go to the attic? The housekeeper is afraid of your books.');
    await say('alonso', 'Sí. ¡Es muy importante! Necesito mi armadura.', 'Yes. It\'s very important! I need my armour.');
    await say('sobrina', 'Psst... {la llave|llave} está en una {tinaja|tinaja}. ¡Es un secreto!', "Psst... the key is in a jar. It's a secret!");
    F.hintJar = 1;
    if (!F.noteTu) { F.noteTu = 1; await note('Tú y usted (two ways to say "you")', ['La sobrina says TÚ to her uncle: "¿Tú tienes hambre?"', 'TÚ = friendly "you" (family, friends, children).', '', 'El ama says USTED: "¿Usted no duerme?"', 'USTED = polite "you" (for elders, bosses, strangers).']); }
    learn('tuUsted');
    return;
  }
  if (!INV.llave && !F.atticOpen) return say('sobrina', 'La llave está en una tinaja, tío. ¡Tú eres muy listo!', 'The key is in a jar, uncle. You are very clever!');
  if (F.named) return say('sobrina', '¿Don Quijote? ¡Tío, tú eres muy raro hoy!', "Don Quijote? Uncle, you're very strange today!");
  await say('sobrina', 'Tío, ¡tú eres muy valiente! Pero... ¿tú estás bien?', 'Uncle, you are very brave! But... are you okay?');
}
async function lookJar(n) {
  if (n === 0) return say(who(), 'Es una {tinaja|tinaja}. Hay {agua|agua}.', "It's a jar. There's water in it.");
  if (n === 1) return say(who(), 'Es una tinaja. Hay aceite de oliva.', "It's a jar. There's olive oil in it.");
  if (INV.llave || F.atticOpen) return say(who(), 'La tinaja está vacía.', 'The jar is empty.');
  await say(who(), '¡Hay algo en la {tinaja|tinaja}!', "There's something in the jar!");
  give('llave'); await found('llave', 'llave', 'la llave del desván', 'the attic key');
  if (F.metAma) await say('ama', '¡Señor! ¿Qué hace usted con esa llave?', 'Sir! What are you doing with that key?');
}
SCREENS['1B'] = {
  name: 'La cocina', theme: 'kitchen', music: 'inside', word: 'cocina',
  map: [
    '#FFF#HHHH#WW####', '#FFF#HHHH#WW####', '#..............#', '#..............#', '#..............#', '#..............d',
    '#..............d', '#..............#', '#..............#', '#..............#', '#..............#', '################',
  ],
  exits: { east: '1A' },
  make: () => [
    prop(sprite('pot'), 64, 32, { z: 70, hit: [0, 0, 32, 40], look: look('{La olla|olla} huele bien. ¡Hay sopa!', 'The pot smells good. There\'s soup!') }),
    { kind: 'fx', x: 56, y: 40, z: 69, draw(ox, oy) { drawSprite(ctx, sprite('fire', Math.floor(Game.time * 6) % 3), this.x + ox, this.y + oy + HUD_H, 1); } },
    spot(32, 30, 96, 44, look('Es {la cocina|cocina}. El fuego da calor.', "It's the kitchen. The fire gives warmth.")),
    spot(160, 30, 128, 44, look('Hay platos, tazas y tinajas.', 'There are plates, cups and jars.')),
    spot(320, 30, 64, 44, look('Por {la ventana|ventana} veo la calle.', 'Through the window I see the street.')),
    prop(sprite('bread'), 204, 150, { z: 191, hit: [-4, -4, 32, 20], look: look('{El pan|pan} es para el desayuno.', 'The bread is for breakfast.') }),
    prop(sprite('table', 96), 176, 150, { box: [2, 6, 92, 22], look: look('Es {la mesa|mesa} de la cocina.', "It's the kitchen table.") }),
    prop(sprite('stool'), 146, 172, { box: 'auto' }), prop(sprite('stool'), 280, 172, { box: 'auto' }),
    ...[[436, 66], [436, 252], [396, 290]].map(([x, y], n) => prop(sprite('jar'), x, y, { box: 'auto', look: () => lookJar(n) })),
    prop(sprite('barrel'), 38, 300, { box: 'auto' }), prop(sprite('barrel'), 70, 312, { box: 'auto' }),
    npc('ama', 150, 132, { talk: talkAma }),
    npc('sobrina', 330, 238, { talk: talkSobrina }),
  ],
};

// ======================================================================
// 1C — EL PATIO Y EL ESTABLO
// ======================================================================
const HOUSE_SIDE = paint(24, 384, p => { p.sRect(0, 0, 24, 384, '#f2ead8', 0.6); for (let i = 0; i < 40; i++) p.px(2 + hash(i, 1, 4) * 20, hash(i, 2, 4) * 380, '#e0d6c0'); p.rect(0, 156, 24, 72, '#c9bca0'); p.rect(0, 160, 18, 64, '#3a2a20'); p.rect(20, 0, 4, 384, '#c9bca0'); }, false);
function hen(x, y) {
  return { kind: 'hen', x, y, z: y, t: 0, vx: 0, vy: 0, dir: 1, look: async () => { Audio2.sfx('cluck'); await say(who(), '¡Es {una gallina|gallina}! «Coc, coc.»', 'It\'s a hen! "Cluck, cluck."'); },
    hit: null, update(dt) {
      this.t -= dt;
      if (this.t <= 0) { const a = Math.random() * 6.28, go = Math.random() < 0.6; this.vx = go ? Math.cos(a) * 30 : 0; this.vy = go ? Math.sin(a) * 30 : 0; this.t = 0.6 + Math.random() * 1.4; }
      const nx = clamp(this.x + this.vx * dt, 290, 470), ny = clamp(this.y + this.vy * dt, 140, 340);
      if (!blocked({ x: nx - 6, y: ny - 4, w: 12, h: 4 }, this)) { this.x = nx; this.y = ny; }
      if (this.vx) this.dir = this.vx > 0 ? 1 : -1;
      this.z = this.y; this.hit = { x: this.x - 10, y: this.y - 16, w: 20, h: 18 };
    },
    draw(ox, oy) { const s = sprite('hen', (this.vx || this.vy) ? Math.floor(Game.time * 8) % 2 : 0); shadow(this.x + ox, this.y + oy, 6); drawSprite(ctx, this.dir > 0 ? s : flipX(s), this.x - 9 + ox, this.y - 17 + oy + HUD_H, 1); },
  };
}
async function talkRocinante() {
  if (F.rocinante) { Audio2.sfx('neigh'); return say(who(), 'Rocinante come {heno|heno}. ¡Es un caballo muy bueno!', "Rocinante eats hay. He's a very good horse!"); }
  await say(who(), 'Es mi {caballo|caballo}. Es viejo y flaco... como yo.', "It's my horse. He's old and skinny... like me.");
  await say('libro', 'Un caballero famoso necesita un caballo famoso. ¡Con un {nombre|nombre} famoso!', 'A famous knight needs a famous horse. With a famous name!');
  await say('libro', 'Antes, este caballo era un {rocín|rocin}: un caballo viejo de trabajo.', 'Before, this horse was a "rocín": an old work horse.');
  const ok = await wordTiles({
    prompt: ['¿Cómo se llama el caballo? (2 palabras)', "What is the horse's name? (2 words)"],
    tiles: [['rocín', 'nag'], ['caballo', 'horse'], ['gigante', 'giant'], ['antes', 'before'], ['ahora', 'now'], ['Mancha', 'Mancha']],
    answer: [0, 3], hint: ['Piensa: «era un rocín antes».', 'Think: "he was a nag before".'],
  });
  if (!ok) return say('libro', 'Piensa un poco más. ¡Vuelve después!', 'Think a bit more. Come back later!');
  F.rocinante = 1; Audio2.sfx('neigh'); learn('antes'); starUp('rocin'); starUp('caballo');
  await banner('¡ROCINANTE!', 'rocín (nag) + antes (before)', 2.6);
  await say('libro', '«Rocín» + «{antes|antes}» = Rocinante. Antes era un rocín. ¡Ahora es el primer caballo del mundo!', '"Nag" + "before" = Rocinante. Before, he was a nag. Now he is the first horse in the world!');
}
SCREENS['1C'] = {
  name: 'El patio', ext: true, theme: ':', music: 'village', word: 'heno',
  map: ['................', '................', '................', '................', '................', '================', '================', '................', '................', '................', '................', '................'],
  exits: { west: '1A', east: '1D' },
  overlay: dawnTint(0.08),
  make: () => [
    prop(HOUSE_SIDE, 0, 0, { z: 0, box: [0, 0, 22, 158] }), { kind: 'wall', box: { x: 0, y: 226, w: 22, h: 160 }, z: -1 },
    prop(sprite('stable'), 40, -12, { box: [0, 0, 224, 100], z: 98 }),
    prop(S_ROCI(), 74, 46, { z: 99, hit: [-8, 4, 80, 56], talk: talkRocinante, look: talkRocinante }),
    prop(sprite('wallLance'), 212, 30, { z: 100, hit: [-6, 10, 26, 56], hidden: () => INV.lanza, look: async () => {
      await say(who(), '¡Es {la lanza|lanza} de mi abuelo!', "It's my grandfather's lance!");
      give('lanza'); await found('lanza', 'lanza');
      await note('LA LANZA', ['Press [Z] to thrust the lance.', 'It goes in the direction you are facing.', 'The [Z] slot at the top of the screen shows it.']);
    } }),
    prop(sprite('hay'), 300, 82, { box: 'auto', look: look('Es {el heno|heno}. Es la comida de Rocinante.', "It's hay. It's Rocinante's food.") }),
    prop(sprite('hay'), 352, 96, { box: 'auto', look: async () => {
      if (INV.escudo) return say(who(), 'Es el heno. Huele a campo.', 'It\'s the hay. It smells like the countryside.');
      await say(who(), '¡Hay algo en {el heno|heno}!', "There's something in the hay!");
      give('escudo'); await found('escudo', 'escudo');
      await note('EL ESCUDO', ['HOLD [X] to raise the shield.', 'You walk slower, but you block attacks from the front.', 'Turn to face the enemy before it hits you!']);
    } }),
    prop(sprite('hay'), 420, 280, { box: 'auto', look: look('Es el heno. No hay nada.', "It's the hay. There's nothing in it.") }),
    prop(sprite('trough'), 150, 290, { box: 'auto', look: look('Es {el agua|agua} de Rocinante.', "It's Rocinante's water.") }),
    prop(sprite('olive'), 440, -6, { box: [24, 50, 18, 10] }),
    prop(sprite('sign'), 466, 116, { box: [12, 22, 8, 8], look: look('El letrero dice: «{La calle|calle}».', 'The sign says: "The street".') }),
    prop(sprite('barrel'), 290, 300, { box: 'auto' }),
    ...Array.from({ length: 16 }, (_, i) => prop(sprite('fence'), i * 32, 358, { box: [0, 4, 32, 18] })),
    hen(330, 200), hen(400, 250), hen(360, 310),
  ],
};
function dawnTint(a) { return () => { ctx.globalAlpha = a; ctx.fillStyle = '#ff9a5a'; ctx.fillRect(0, HUD_H, VW, 384); ctx.globalAlpha = 1; }; }

// ======================================================================
// 1D — LA CALLE
// ======================================================================
async function talkCuraBarbero() {
  if (!F.metCura) {
    F.metCura = 1;
    await say(who(), 'Buenos días, señor {cura|cura}. Buenos días, maese Nicolás, {barbero|barbero}.', 'Good morning, father. Good morning, Master Nicolás, barber.');
  }
  if (F.named) {
    await say('cura', '¿Don... Quijote? Ay, ay, ay.', 'Don... Quijote? Oh dear, oh dear.');
    return say('barbero', 'Mañana hablamos con el ama y la sobrina. ¡Esos libros!', 'Tomorrow we talk with the housekeeper and the niece. Those books!');
  }
  if (!INV.coraza) {
    await say('cura', '¡Señor Quijano! ¿Usted sale a la calle en camisa de dormir?', 'Mr. Quijano! Are you going out into the street in your nightshirt?');
    return say('barbero', '¡Ja, ja! Señor Quijano, ¿usted está bien?', 'Ha ha! Mr. Quijano, are you all right?');
  }
  await say('cura', '¿Señor Quijano? ¿Qué es esa armadura tan vieja?', 'Mr. Quijano? What is that old armour?');
  await say(who(), '¡No soy Quijano! ¡{Soy|ser} un {caballero|caballero}!', "I'm not Quijano! I am a knight!");
  await say('barbero', 'Esos libros... son un problema, señor cura.', 'Those books... are a problem, father.');
  await say('cura', 'Sí. Mañana hablamos con el ama y la sobrina.', 'Yes. Tomorrow we will talk with the housekeeper and the niece.');
}
async function talkSanson() {
  if (!F.metSanson) {
    F.metSanson = 1;
    await say('sanson', 'Hola, señor Quijano. Soy Sansón Carrasco. Soy {estudiante|estudiante} en Salamanca.', "Hello, Mr. Quijano. I'm Sansón Carrasco. I'm a student in Salamanca.");
    return say('sanson', 'Yo también leo mucho. ¡Pero yo no soy un caballero, ja, ja!', "I read a lot too. But I'm not a knight, ha ha!");
  }
  await say('sanson', 'Un día, yo también voy a ser un caballero... ¡Un caballero blanco, como la luna!', "One day, I'll be a knight too... A white knight, like the moon!");
}
async function cartGate() {
  if (F.gateOpen) return say(who(), 'Es el carro del barbero.', "It's the barber's cart.");
  const missing = QUEST.filter(q => !q.done());
  if (missing.length) {
    await say('libro', 'Un caballero no sale así. ' + (missing.length === 1 && !/^l[oa]s /.test(missing[0].es) ? 'Te falta:' : 'Te faltan:'), "A knight doesn't go out like this. You're missing:");
    await say('libro', missing.map(q => '{' + q.es + '}').join(', ') + '.', missing.map(q => q.en).join(', ') + '.');
    if (missing.length > 3) await say('libro', 'Mira la misión en {el cuaderno|cuaderno}: [C] → Misión.', 'Check the quest in the notebook: [C] → Quest.');
    return;
  }
  await say('libro', 'Ahora sí. ¡Pero un caballero necesita un {nombre|nombre} de caballero!', 'Now you are ready. But a knight needs a knight\'s name!');
  await say('libro', '¿Cómo te llamas, caballero?', 'What is your name, knight?');
  learn('meLlamo');
  const ok = await wordTiles({
    prompt: ['Me llamo... (3 piezas)', 'My name is... (3 pieces)'],
    tiles: [['Don', 'Sir (title)'], ['Señor', 'Mister'], ['Quijano', '(his real surname)'], ['Quijote', '(a piece of armour)'], ['de Toledo', 'of Toledo'], ['de la Mancha', 'of La Mancha']],
    answer: [0, 3, 5], hint: ['Un caballero usa «Don»... y el nombre de su tierra.', 'A knight uses "Don"... and the name of his land.'],
  });
  if (!ok) return say('libro', 'Piensa en tu nombre. ¡Vuelve después!', 'Think about your name. Come back later!');
  await say('libro', '«Quijote» es una pieza de {la armadura|armadura}. ¡Perfecto para ti!', '"Quijote" is a piece of armour (for the thigh). Perfect for you!');
  await say('libro', 'Y «de la Mancha», como Amadís de Gaula. ¡Tu tierra va a ser famosa!', 'And "of La Mancha", like Amadís of Gaul. Your land is going to be famous!');
  F.named = 1; starUp('caballero'); starUp('ser');
  await fadeOut(0.6); Audio2.play('triumph'); Game.flags.sunrise = 1; await fadeIn(0.8);
  await banner('¡Soy Don Quijote de la Mancha!', 'I am Don Quijote of La Mancha!', 4);
  await say('barbero', '¿Don... Quijote? Bueno, bueno... Yo muevo el carro.', "Don... Quijote? Okay, okay... I'll move the cart.");
  Audio2.sfx('door'); F.gateOpen = 1; Audio2.play('village');
  await say('libro', '¡Adelante, Don Quijote! {El camino|camino} está al este.', 'Onward, Don Quijote! The road is to the east.');
}
SCREENS['1D'] = {
  name: 'La calle', ext: true, theme: 'c', music: 'village', word: 'calle',
  map: Array.from({ length: 12 }, (_, r) => r >= 10 ? 'gggggggggggggggg' : 'cccccccccccccccc'),
  exits: { west: '1C', east: () => F.gateOpen ? '1F' : null },
  overlay: () => dawnTint(F.sunrise ? 0.16 : 0.1)(),
  make: () => [
    prop(sprite('bigHouse', '#f2ead8', '#b5543a', 1), 4, -24, { box: [4, 36, 120, 64], look: look('Es {la casa|casa} de los vecinos.', "It's the neighbours' house.") }),
    prop(sprite('bigHouse', '#f4e4d0', '#c4644a', 2), 192, -28, { box: [4, 36, 120, 64], look: look('Es la casa del cura.', "It's the priest's house.") }),
    prop(sprite('bigHouse', '#efe6d4', '#a84a32', 3), 380, -24, { box: [4, 36, 120, 64], look: look('Es la casa del barbero.', "It's the barber's house.") }),
    prop(sprite('flowerpot'), 150, 92, { box: 'auto', look: look('Son flores. ¡Qué bonitas!', "They're flowers. How pretty!") }),
    prop(sprite('flowerpot'), 346, 90, { box: 'auto' }),
    prop(sprite('well'), 232, 196, { box: [4, 22, 40, 24], look: look('Es {el pozo|pozo} del pueblo.', "It's the village well.") }),
    npc('cura', 214, 262, { dir: 'right', talk: talkCuraBarbero }),
    npc('barbero', 300, 262, { dir: 'left', talk: talkCuraBarbero }),
    prop(sprite('bench'), 40, 300, { box: 'auto' }),
    npc('sanson', 122, 318, { dir: 'left', talk: talkSanson }),
    prop(sprite('cart'), 438, 152, { box: [0, 18, 72, 36], hidden: () => F.gateOpen, look: cartGate }),
    prop(sprite('cart'), 438, 262, { box: [0, 18, 72, 36], hidden: () => !F.gateOpen, look: cartGate }),
    { kind: 'wall', box: { x: 470, y: 228, w: 42, h: 30 }, z: -1, hidden: () => F.gateOpen },
    prop(sprite('olive'), 448, 300, { box: [24, 50, 18, 10] }),
    prop(sprite('olive'), -22, 270, { box: [24, 50, 18, 10] }),
    prop(sprite('bush'), 300, 350, { box: 'auto' }), prop(sprite('bush'), 140, 352, { box: 'auto' }),
  ],
};

// ======================================================================
// 1E — EL DESVÁN
// ======================================================================
async function openArmourChest() {
  if (F.chestOpen) return say(who(), 'El cofre está vacío.', 'The chest is empty.');
  await say(who(), '¡Es el cofre de mi bisabuelo!', "It's my great-grandfather's chest!");
  F.chestOpen = 1; Audio2.sfx('door'); await wait(0.3);
  await found('armadura', 'armadura');
  for (const k of ['yelmo', 'coraza', 'botas', 'guantes']) { give(k); await found(k, k); }
  learn('articulos');
  await note('EL · LA · LOS · LAS  (the)', ['Every Spanish noun is masculine or feminine:', '   el yelmo (m.)        la coraza (f.)', 'Plural:', '   los guantes (m.)     las botas (f.)', '', 'Look at Alonso: each piece is on him now!', 'Your quest list is in El Cuaderno [C] → Misión.']);
  await say('libro', 'Hmm... {el yelmo|yelmo} no tiene visera. ¡Necesitas {cartón|carton}!', 'Hmm... the helmet has no visor. You need cardboard!');
}
async function lookCardboard() {
  if (INV.carton || INV.yelmoCarton) return say(who(), 'Es una caja vieja.', "It's an old box.");
  await say(who(), 'Es una caja. ¡Hay {cartón|carton}!', "It's a box. There's cardboard!");
  give('carton'); await found('carton', 'carton');
  if (INV.yelmo) await say('libro', 'Abre {el cuaderno|cuaderno} [C], ve a «Mochila» y combina el yelmo + el cartón.', 'Open the notebook [C], go to "Bag" and combine the helmet + the cardboard.');
}
SCREENS['1E'] = {
  name: 'El desván', theme: 'attic', music: 'inside', word: 'desvan',
  map: [
    '#BBBBBBBWWBBBBB#', '#BBBBBBBWWBBBBB#', '#..............#', '#..............#', '#..............#', '#..............#',
    '#..............#', '#..............#', '#..............#', '#..............#', '#..............#', '#######vv#######',
  ],
  overlay: () => { ctx.globalAlpha = 0.1; ctx.fillStyle = '#ffe8b0'; ctx.beginPath(); ctx.moveTo(258, HUD_H + 40); ctx.lineTo(318, HUD_H + 40); ctx.lineTo(260, HUD_H + 300); ctx.lineTo(170, HUD_H + 300); ctx.fill(); ctx.globalAlpha = 1; },
  make: () => [
    spot(256, 30, 64, 44, look('Por {la ventana|ventana} veo el campo. ¡Qué grande es el mundo!', 'Through the window I see the countryside. How big the world is!')),
    prop(sprite('chestC'), 240, 150, { box: 'auto', hidden: () => F.chestOpen, look: openArmourChest }),
    prop(sprite('chestO'), 240, 150, { box: 'auto', hidden: () => !F.chestOpen, look: openArmourChest }),
    prop(sprite('box', '#c9a676'), 404, 272, { box: 'auto', look: lookCardboard }),
    prop(sprite('box'), 64, 96, { box: 'auto', look: look('Hay ropa vieja.', 'There are old clothes.') }),
    prop(sprite('crate'), 96, 290, { box: 'auto' }), prop(sprite('crate'), 420, 96, { box: 'auto' }), prop(sprite('box'), 60, 300, { box: 'auto' }),
    prop(sprite('web'), 32, 64, { z: 0 }), prop(flipX(sprite('web')), 448, 64, { z: 0 }),
    zone(226, 368, 60, 16, () => goTo('1A', 368, 104, 'down')),
  ],
};

// ======================================================================
// S1 — EL SÓTANO (tutorial fight)
// ======================================================================
function untilClear(token) { return new Promise(res => Game.waiters.push({ token, res })); }
async function cellarBattle() {
  if (F.cellarDone) return;
  const token = ++Game.battle;
  F.cellarLocked = 1; Audio2.play('battle');
  if (!F.cellarIntro) {   // the full intro only the first time; a retry after falling goes straight to the fight
    F.cellarIntro = 1;
    await say('libro', '¡Mira, Alonso! ¡{Ratones|raton} gigantes! ¡Son monstruos!', "Look, Alonso! Giant mice! They're monsters!");
    await say('alonso', '¿Monstruos? ¡No tengo miedo! ¡Soy un caballero!', "Monsters? I'm not afraid! I'm a knight!");
    await say('libro', 'Escucha mis órdenes, caballero. ¡Yo te ayudo!', "Listen to my orders, knight. I'll help you!");
  }
  const waves = [[['r', 256, 260]], [['r', 140, 250], ['r', 380, 250]], [['b', 150, 210], ['b', 370, 210]], [['r', 120, 290], ['r', 400, 290], ['b', 256, 190]]];
  for (let i = 0; i < waves.length; i++) {
    if (token !== Game.battle) return;
    waves[i].forEach(([k, x, y], j) => { const e = k === 'r' ? rat(x, y) : bookEnemy(x, y); e.seed = j * 2; Game.ents.push(e); Game.ents.push(puff(x, y)); });
    const ok = await untilClear(token); if (!ok || token !== Game.battle) return;
    await wait(0.8);
    if (i === 1) await say('libro', '¡Bien! Ahora... ¡{libros|libro} voladores! Son libros malos.', 'Good! Now... flying books! They are bad books.');
  }
  F.cellarDone = 1; F.cellarLocked = 0; Game.cmd = null; Audio2.play('inside'); Audio2.sfx('secret');
  Game.hearts = Game.maxHearts;
  await say('libro', '¡Bravo! ¡Eres un caballero de verdad!', 'Bravo! You are a real knight!');
  Game.ents.push(sparkle(256, 190));
}
SCREENS['S1'] = {
  name: 'El sótano', theme: 'cellar', music: 'inside', word: 'sotano', onEnterFree: true, replayOnLoad: true,
  respawn: [256, 112, 'down'], safe: [256, 112],
  map: [
    '#######uu#######', '#######uu#######', '#..............#', '#..............#', '#..............#', '#..............#',
    '#..............#', '#..............#', '#..............#', '#..............#', '#..............#', '################',
  ],
  onEnter: cellarBattle,
  overlay: (ox, oy) => {
    const P = Game.player, g = ctx.createRadialGradient(P.x + ox, P.y - 20 + oy + HUD_H, 50, P.x + ox, P.y - 20 + oy + HUD_H, 230);
    g.addColorStop(0, 'rgba(10,6,4,0)'); g.addColorStop(1, 'rgba(10,6,4,.7)'); ctx.fillStyle = g; ctx.fillRect(0, HUD_H, VW, 384);
  },
  make: () => [
    prop(sprite('bars'), 224, 32, { box: [0, 0, 64, 32], z: 2, hidden: () => !F.cellarLocked }),
    zone(228, 36, 56, 24, () => goTo('1A', 432, 104, 'down'), { hidden: () => F.cellarLocked }),
    ...[[40, 68], [72, 76], [438, 68], [438, 300], [40, 300]].map(([x, y]) => prop(sprite('barrel'), x, y, { box: 'auto' })),
    prop(sprite('crate'), 400, 74, { box: 'auto' }), prop(sprite('crate'), 72, 310, { box: 'auto' }),
    ...[[120, 20], [370, 20]].map(([x, y]) => prop(t => sprite('torch', Math.floor(Game.time * 6) % 2), x, y, { z: 0 })),
    prop(sprite('chestC'), 240, 176, { box: 'auto', hidden: () => !F.cellarDone || INV.espada, look: async () => {
      await say(who(), '¡Un cofre!', 'A chest!');
      give('espada'); await found('espada', 'espada');
      await say('libro', '¡Ahora tienes {la espada|espada}! Una espada vieja, pero de un caballero.', "Now you have the sword! An old sword, but a knight's sword.");
    } }),
    prop(sprite('chestO'), 240, 176, { box: 'auto', hidden: () => !INV.espada }),
  ],
};

// ======================================================================
// 1F — EL CAMINO (mojón, Cide Hamete, end of the area)
// ======================================================================
async function talkCide() {
  if (!F.metCide) {
    F.metCide = 1;
    await say('cide', 'Salam, caballero. Yo soy Cide Hamete Benengeli.', 'Greetings, knight. I am Cide Hamete Benengeli.');
    await say('cide', 'Yo escribo tu historia... y tu {cuaderno|cuaderno}.', 'I write your story... and your notebook.');
    await say('cide', 'Aquí, en {el mojón|mojon}, guardo tu historia. En cada mojón, ¡habla conmigo!', 'Here, at the milestone, I save your story. At every milestone, talk to me!');
    saveGame(); Game.ents.push(floatText(Game.player.x, Game.player.y - 70, 'Partida guardada', '#ffe08a'));
    await note('El mojón (save point)', ['Milestones are save points. Talk to Cide Hamete there.', 'The game also saves when you change screens.', '', 'Open El Cuaderno [C] to review your words.', 'Stars ★ grow when you use a word in a fight or puzzle.']);
  } else await say('cide', '¡Hola otra vez, caballero!', 'Hello again, knight!');
  if (Game.inv.balsamo !== undefined || Game.inv.botella) {
    if ((Game.inv.balsamo || 0) < 3) { Game.inv.balsamo = 3; delete Game.inv.botella; Audio2.sfx('drink'); await say('cide', 'Tu botella está vacía. Toma: más {bálsamo|balsamo}.', 'Your bottle is empty. Here: more balsam.'); }
  }
  Game.hearts = Game.maxHearts;
  const n = Game.wordOrder.length;
  await say('cide', `Mira tu cuaderno: ¡ya sabes ${n} palabras! ¿Quieres repasar?`, `Look at your notebook: you already know ${n} words! Do you want to review?`);
  const k = await choose(null, [['Sí, ¡vamos a repasar!', "Yes, let's review!"], ['No, gracias.', 'No, thanks.']]);
  if (k === 0) await review(AREA_CORE(curArea()));
  saveGame();
  await say('cide', 'Tu historia está guardada. ¡Buen viaje, caballero!', 'Your story is saved. Have a good trip, knight!');
}
async function review(CORE) {
  const pool = CORE.filter(id => Game.words[id]).sort(() => Math.random() - 0.5).slice(0, 5);
  if (pool.length < 3) return say('cide', 'Todavía sabes pocas palabras. ¡Explora más!', 'You still know few words. Explore more!');
  let right = 0;
  for (const id of pool) {
    const v = VOCAB[id];
    const wrong = CORE.filter(x => x !== id).sort(() => Math.random() - 0.5).slice(0, 2).map(x => VOCAB[x]);
    const opts = [v, ...wrong].sort(() => Math.random() - 0.5);
    const k = await choose([`¿Cómo se dice «${v.en}»?`, `How do you say "${v.en}"?`], opts.map(o => [o.es, '']));
    if (opts[k] === v) { right++; starUp(id); Audio2.sfx('pickup'); await say('cide', `¡Muy bien! «${v.es}».`, `Very good! "${v.es}".`); }
    else { Audio2.sfx('wrong'); await say('cide', `No. Se dice «${v.es}».`, `No. You say "${v.es}".`); }
  }
  await say('cide', `${right} de ${pool.length}. ${right === pool.length ? '¡Perfecto!' : '¡Practica más!'}`, `${right} out of ${pool.length}. ${right === pool.length ? 'Perfect!' : 'Keep practising!'}`);
}
// end-of-area summary card; returns 0 = continue, 1 = back to title
function areaEndCard(n, title, next) {
  const CORE = AREA_CORE(n);
  Audio2.play('triumph');
  return pushModal({
    sel: 0,
    update() { if (hit('up') || hit('down')) this.sel ^= 1; if (this.t > 1 && (hit('ok') || hit('attack'))) this.resolve(this.sel); },
    draw() {
      ctx.fillStyle = '#1a1410'; ctx.fillRect(0, 0, VW, VH);
      txt('Fin del Área ' + n, 256, 28, COL.gold, 16, 'center'); txt(title, 256, 52, COL.paper, 8, 'center');
      drawSprite(ctx, playerFrame(Game.inv, 'down', 0), 40, 90, 2);
      const core = CORE.filter(id => Game.words[id]);
      txt(`Palabras clave: ${core.length} / ${CORE.length}`, 130, 82, COL.paper, 8);
      const lh = CORE.length > 14 ? 12 : 14;
      CORE.forEach((id, i) => txt((Game.words[id] ? '✓ ' : '· ') + VOCAB[id].es.slice(0, 20), 130 + (i % 2) * 180, 98 + Math.floor(i / 2) * lh, Game.words[id] ? COL.green : COL.muted, 8));
      let y = 104 + Math.ceil(CORE.length / 2) * lh;
      const stars = Object.values(Game.words).reduce((a, w) => a + w.stars, 0);
      txt(`Palabras en total: ${Game.wordOrder.length}     Estrellas: ${stars} ★`, 130, y, COL.paper, 8);
      // this area's commands only (counts since the area started), wrapped to fit the card
      const base = (Game.flags.obeyArea === n && Game.flags.obeyBase) || {};
      const here = Object.keys(Game.obey).map(c => [c, Game.obey[c] - (base[c] || 0)]).filter(([c, k]) => k > 0 && VOCAB[c]);
      const nOb = here.reduce((a, [, k]) => a + k, 0);
      if (nOb) txt('Órdenes obedecidas: ' + nOb, 130, y + 16, COL.paper, 8);
      const lines = [''];
      for (const [c, k] of here) { const w = VOCAB[c].es + '×' + k, L = lines[lines.length - 1]; if (L && (L + '  ' + w).length > 44) lines.push(w); else lines[lines.length - 1] = L ? L + '  ' + w : w; }
      lines.slice(0, 3).forEach((L, i) => L && txt(L, 130, y + 30 + i * 12, COL.muted, 8));
      txt(next[0], 256, 270, COL.gold, 8, 'center');
      txt(next[1], 256, 284, COL.en, 8, 'center');
      [next[2] || 'Continuar (continue)', 'Volver al título (back to title)'].forEach((s, i) => txt((i === this.sel ? '▶ ' : '  ') + s, 120, 330 + i * 18, i === this.sel ? COL.paper : COL.muted, 8));
    },
  });
}
async function endArea1() {
  if (!F.metCide) { Game.player.x -= 20; return talkCide(); }
  Game.player.x -= 24;
  F.area1Done = 1; saveGame();
  const k = await areaEndCard(1, 'La Biblioteca', ['Siguiente: Área 2 — La Venta', 'Next: Area 2 — The Inn', 'Continuar al Área 2 (continue)']);
  if (k === 1) return toTitle();
  await goTo('2A', 24, 196, 'right');
}
SCREENS['1F'] = {
  name: 'El camino', ext: true, theme: 'g', music: 'village', word: 'camino',
  map: ['gggggggggggggggg', 'gggggggggggggggg', 'gg,gggggg,gggggg', 'gggggggggggg,ggg', 'g,gggg,ggggggggg', '================', '================', 'ggggg,ggggggg,gg', 'gggggggggggggggg', 'gg,ggggggg,ggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '1D', east: () => F.area1Done ? '2A' : null },
  overlay: dawnTint(0.12),
  onEnter: async () => { if (!F.metCide) { await wait(0.4); await say('cide', '¡Caballero! ¡Ven aquí, al {mojón|mojon}!', 'Knight! Come here, to the milestone!'); } },
  make: () => [
    prop(sprite('mojon'), 236, 98, { box: 'auto', look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «La Venta: 2 leguas».', 'It\'s the milestone. It says: "The Inn: 2 leagues".'); saveGame(); } }),
    npc('cide', 296, 140, { talk: talkCide }),
    prop(sprite('olive'), 10, 0, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 110, 250, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 380, 0, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 400, 260, { box: [24, 50, 18, 10] }),
    prop(sprite('bush'), 180, 40, { box: 'auto' }), prop(sprite('bush'), 300, 300, { box: 'auto' }), prop(sprite('rock'), 40, 300, { box: 'auto' }),
    prop(sprite('sign'), 444, 112, { box: [12, 22, 8, 8], look: look('El letrero dice: «La Venta →».', 'The sign says: "The Inn →".') }),
    zone(500, 150, 12, 80, endArea1, { hidden: () => F.area1Done }),
  ],
};