'use strict';
// ÁREA 3 — LOS MOLINOS DE VIENTO. New systems: Sancho (and el Rucio) follow you and shout the
// commands, Vista de Sancho ([R] toggles), Rocinante's charge ([F]), direction commands, the giant.
// Screens: 3A casa de Sancho · 3B la llanura · 3C el cruce (mojón) · 3D la colina · 3E la batalla · 3F el río ★

// ---------------- people ----------------
Object.assign(NPC_PARAMS, {
  sancho: { headRx: 7.5, headRy: 7, top0: 6, torsoH: 11, legLen: 5, width: 7, belly: 1.3, legW: 4, skin: '#eec39a', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'full', blush: true, top: '#8b5a2b', shirt: '#efe3c8', belt: '#5a3a22', lower: '#6b5a3a', feet: '#5a3a22', stockings: '#d9ccb0', hat: 'straw', hatC: '#e0bb62', hatQ: '#8b5a2b', satchel: '#a0703a' },
  teresa: { hair: '#3b2a1e', hairStyle: 'bun', blush: true, top: '#efe3c8', shawl: '#6b2f2f', belt: '#8b5a2b', lower: '#a8322d', skirt: true, prop: 'bucket' },
  sanchica: { headRx: 6.5, headRy: 6.5, top0: 4, torsoH: 8, legLen: 4, width: 5, armW: 3, hair: '#3b2a1e', hairStyle: 'pigtails', blush: true, smile: true, top: '#d8b25a', lower: '#a8322d', skirt: true, flare: 2 },
  pescador: { hat: 'brim', hatC: '#5a4a3a', beard: '#9a9a9a', beardStyle: 'short', old: true, top: '#5a7a8a', lower: '#4a4a3a', feet: '#3a2a20', prop: 'crook' },
  pescadorSin: { hairStyle: 'bald', hair: '#9a9a9a', beard: '#9a9a9a', beardStyle: 'short', old: true, top: '#5a7a8a', lower: '#4a4a3a', feet: '#3a2a20', prop: 'crook' },
});
Object.assign(SPEAKERS, {
  sancho: { name: 'SANCHO', pitch: 0.95, face: () => portrait(npcFrame('sancho', 'down', 0)) },
  teresa: { name: 'TERESA', pitch: 1.2, face: () => portrait(npcFrame('teresa', 'down', 0)) },
  sanchica: { name: 'SANCHICA', pitch: 1.7, face: () => portrait(npcFrame('sanchica', 'down', 0)) },
  pescador: { name: 'EL PESCADOR', pitch: 0.7, face: () => portrait(npcFrame(F.hatFound ? 'pescador' : 'pescadorSin', 'down', 0)) },
});
Object.assign(CMD_STYLE, { aLaIzquierda: ['rgba(40,110,120,.92)', '◀'], aLaDerecha: ['rgba(40,110,120,.92)', '▶'], arriba: ['rgba(40,110,120,.92)', '▲'], abajo: ['rgba(40,110,120,.92)', '▼'], carga: ['rgba(170,120,20,.94)', '[F]'] });
Object.assign(CMD_NOTES, {
  carga: ['¡CARGA! = CHARGE!', ['Press [F]: Rocinante gallops forward.', 'He breaks hay bales and hits big targets.', 'In the battle, charge into the giant\'s low arm.']],
});

// ---------------- art ----------------
Object.assign(SPR, {
  millBody: () => paint(48, 64, p => { p.sPoly([[14, 22], [34, 22], [38, 62], [10, 62]], '#f1ead8', 0.7); p.sPoly([[11, 24], [37, 24], [24, 6]], '#7a4a3a'); p.sRect(20, 46, 8, 16, '#6b4a2a'); p.sEll(24, 46, 4, 3, '#6b4a2a'); p.sRect(22, 32, 4, 6, '#2a1d17'); p.sRect(8, 60, 32, 4, '#b8ad96'); }),
  onions: () => paint(18, 44, p => { p.line(9, 0, 9, 40, '#a8843a'); for (let i = 0; i < 6; i++) p.sEll(9 + (i % 2 ? 3 : -3), 8 + i * 6, 4, 4, '#c8783a'); }),
  cheese: () => half(ITEMS.queso), breadSmall: () => sprite('bread'),
  marker: (c) => paint(24, 14, p => { p.sEll(12, 7, 11, 6, '#c9c0b0', 0.7); p.ell(12, 7, 5, 3, c); }),
  postBroken: () => paint(12, 48, p => { p.sRect(4, 10, 5, 38, '#6b4a2a'); p.sPoly([[3, 10], [10, 10], [7, 4]], '#6b4a2a'); }),
  signArm: (flip) => paint(52, 14, p => { if (flip) p.sPoly([[0, 7], [8, 0], [52, 0], [52, 14], [8, 14]], '#a0703a'); else p.sPoly([[0, 0], [44, 0], [52, 7], [44, 14], [0, 14]], '#a0703a'); }),
  hat: () => paint(26, 14, p => { p.sEll(13, 10, 12, 3.5, '#d8b25a'); p.sEll(13, 6, 7, 5, '#d8b25a'); p.rect(7, 8, 13, 1, '#8b5a2b'); }),
  fish: () => paint(20, 12, p => { p.sEll(9, 6, 8, 4, '#8aa0b8'); p.sPoly([[15, 6], [20, 1], [20, 11]], '#6a8098'); p.px(4, 5, '#1a1a1a'); }),
  reeds: () => paint(24, 30, p => { for (let i = 0; i < 6; i++) p.sLine(4 + i * 3.5, 30, 2 + i * 4, 4 + (i % 3) * 4, '#6b8a3a', 2); for (const x of [6, 14]) p.sEll(x, 6, 1.6, 4, '#6b4a2a'); }),
});
const GIANT = memo(() => giant()), MILL = memo(() => windmill()), FRESTON = memo(() => freston());
const RUCIO_R = donkey({ pack: '#a8322d', packStripe: '#e8b84a' }), RUCIO_L = flipX(RUCIO_R);

// ======================================================================
// FOLLOWERS: Sancho and el Rucio walk behind you
// ======================================================================
function followers() { if (Game.libro && Game.flags.libro) return [libroProxy()]; if (!(Game.flags.sancho && Game.sanchoF)) return []; if (Game.flags.playSancho) return Game.flags.rucioStolen ? [] : [Game.rucioF]; return Game.flags.rucioStolen ? [Game.sanchoF] : [Game.sanchoF, Game.rucioF]; }
function ensureFollowers() {
  if (Game.flags.sancho && !Game.sanchoF) {
    Game.sanchoF = { kind: 'follower', npc: true, id: 'sancho', x: 0, y: 0, dir: 'down', step: 0, anim: 0, z: 0, talk: talkSancho,
      draw(ox, oy) { const s = npcFrame('sancho', this.dir, this.step); shadow(this.x + ox, this.y + oy, 11); drawSprite(ctx, s, this.x - 16 + ox, this.y - s.h + 3 + oy + HUD_H, 1); } };
    Game.rucioF = { kind: 'follower', x: 0, y: 0, dir: 'right', step: 0, anim: 0, z: 0, faceR: true,
      draw(ox, oy) { const bob = this.step ? 1 : 0; shadow(this.x + ox, this.y + oy, 16); drawSprite(ctx, this.faceR ? RUCIO_R : RUCIO_L, this.x - 24 + ox, this.y - 42 - bob + oy + HUD_H, 1); } };
  }
  if (!Game.flags.sancho) { Game.sanchoF = null; Game.rucioF = null; }
}
function placeFollowers(x, y) {
  ensureFollowers(); Game.trail = [];
  if (Game.sanchoF) { Object.assign(Game.sanchoF, { x: x - 28, y: y + 2 }); Object.assign(Game.rucioF, { x: x - 64, y: y + 6 }); }
}
function pointBack(tr, dist) {
  let acc = 0;
  for (let i = tr.length - 1; i > 0; i--) { acc += Math.hypot(tr[i].x - tr[i - 1].x, tr[i].y - tr[i - 1].y); if (acc >= dist) return tr[i - 1]; }
  return null;
}
function followStep(f, pt, dt) {
  if (!pt) { f.step = 0; return; }
  const dx = pt.x - f.x, dy = pt.y - f.y, d = Math.hypot(dx, dy);
  if (d > 1.5) {
    const v = Math.min(d, 130 * dt); f.x += dx / d * v; f.y += dy / d * v;
    f.anim += dt * 8; f.step = [-1, 0, 1, 0][Math.floor(f.anim) % 4];
    if (Math.abs(dx) > 0.5) f.faceR = dx > 0;
    f.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
  } else f.step = 0;
  f.z = f.y;
}
function updateFollowers(dt) {
  ensureFollowers();
  const P = Game.player; if (!P || !Game.sanchoF || Game.state !== 'play') return;
  if (Game.sanchoF.scripted) return;
  const tr = Game.trail || (Game.trail = []), last = tr[tr.length - 1];
  if (!last || Math.hypot(last.x - P.x, last.y - P.y) > 3) tr.push({ x: P.x, y: P.y });
  if (tr.length > 90) tr.shift();
  followStep(Game.sanchoF, pointBack(tr, 34), dt);
  followStep(Game.rucioF, pointBack(tr, Game.flags.playSancho ? 40 : 74), dt);
}
const REFRANES = [
  ['Más vale pájaro en mano que ciento volando.', 'A bird in the hand is worth a hundred flying. (proverb)'],
  ['Donde una puerta se cierra, otra se abre.', 'Where one door closes, another opens. (proverb)'],
  ['Dime con quién andas, y te diré quién eres.', 'Tell me who you walk with, and I will tell you who you are. (proverb)'],
  ['Al pan, pan, y al vino, vino.', 'Call bread "bread" and wine "wine": say things as they are. (proverb)'],
];
async function talkSancho() {
  const S = Game.scrId;
  const hint =
    S === '3B' && !F.hayBroken ? ['Señor, hay heno en el camino. ¡Pulse [F] y cargue con Rocinante!', 'Sir, there is hay on the road. Press [F] and charge with Rocinante!'] :
    S === '3C' && !F.signFixed ? ['El letrero está roto. Mire: los molinos están allí, al norte. ¡Arregle el letrero!', 'The sign is broken. Look: the windmills are there, to the north. Fix the sign!'] :
    S === '3D' && !F.millsStopped ? ['Hoy el viento viene del norte. Si el molino mira al sur, las aspas paran. ¡Pulse [R] y mire con mis ojos!', 'Today the wind comes from the north. If the windmill faces south, the sails stop. Press [R] and look through my eyes!'] :
    S === '3E' && !F.bossDone ? ['¡Son molinos, señor! ¡No son gigantes!', "They're windmills, sir! They're not giants!"] :
    sanchoHintLater();
  if (hint) return say('sancho', hint[0], hint[1]);
  const r = REFRANES[Math.floor(Math.random() * REFRANES.length)];
  await say('sancho', 'Señor, ya sabe usted: «' + r[0] + '»', 'Sir, you know: "' + r[1] + '"');
}
// Sancho's hints for Areas 4-8 (what to do next, from the quest flags)
function sanchoHintLater() {
  const a = (Game.scr && Game.scr.area) || 0;
  if (a === 4) return !F.flocksDone ? ['Los «ejércitos» están al este. Yo grito: «¡Ataca al rojo!»... ¡Escuche bien!', 'The "armies" are to the east. I shout: "Attack the red one!"... Listen carefully!']
    : !F.barberFell ? ['El «caballero del yelmo» está al este. Cuando grito «¡Carga!», pulse [F].', 'The "knight with the helmet" is to the east. When I shout "Charge!", press [F].']
    : !F.kitDone ? ['Las cosas del barbero están en el suelo. Mírelas: ¿qué es cada cosa?', "The barber's things are on the ground. Look at them: what is each thing?"]
    : !F.argued ? ['Vamos al este, señor. Allí discutimos: ¿oro o latón?', "Let's go east, sir. There we argue: gold or brass?"]
    : !F.area4Done ? ['Cide Hamete está en el mojón. ¡Y el camino sigue al este!', 'Cide Hamete is at the milestone. And the road continues east!'] : null;
  if (a === 5) return !F.metAllPresos ? ['Hable con los seis presos, señor. Mire sus caras: ¿cómo están?', 'Talk to the six prisoners, sir. Look at their faces: how do they feel?']
    : !F.ambushDone ? ['Los presos van al barranco, al este.', 'The prisoners are going to the ravine, to the east.']
    : !F.gateOpen5 ? ['Mire el poste del otro lado y pulse [ESPACIO]: ¡la cadena! Después, la palanca.', 'Face the post on the other side and press [SPACE]: the chain! Then, the lever.']
    : !F.ginesDone ? ['¡Ginés está al este, con mi Rucio! ¡Vamos!', "Ginés is to the east, with my Rucio! Let's go!"]
    : !F.area5Done ? ['Cide Hamete está en el mojón. ¡Y El Toboso está al este!', 'Cide Hamete is at the milestone. And El Toboso is to the east!'] : null;
  if (a === 7) return !F.boughtFruit ? ['Tengo hambre, señor. La frutera vende naranjas.', "I'm hungry, sir. The fruit seller sells oranges."]
    : !F.sawPress ? ['En el puerto, al este, hay una imprenta. ¡Vamos a ver!', "At the port, to the east, there is a print shop. Let's go and see!"]
    : !F.challenge ? ['La playa está al este del puerto, señor.', 'The beach is east of the port, sir.'] : null;
  if (a === 8) return (F.memories || 0) < 4 ? ['Mire las piedras del camino, señor. Son recuerdos.', 'Look at the stones on the road, sir. They are memories.']
    : !F.returned ? ['Vamos a devolver las cosas. Hable con cada persona del pueblo.', "Let's give the things back. Talk to each person in the village."]
    : !F.finale ? ['Su casa está allí, señor: la casa grande, en el centro.', 'Your house is there, sir: the big house, in the middle.'] : null;
  return null;
}
// a script that lets the player move while it waits (the Sanchica game)
async function freePlay(fn) { Game.busy--; try { await fn(); } finally { Game.busy++; } }

// ======================================================================
// ROCINANTE'S CHARGE ([F])
// ======================================================================
function updateCharge(P, dt) {
  if (hit('charge') && Game.flags.canCharge && !Game.flags.playSancho && !(P.charge > 0) && P.atk <= 0) {
    P.charge = 0.7; P.cdir = P.dir; P.inv = Math.max(P.inv, 0.75); P.chargeHit = new Set(); Audio2.sfx('neigh'); Game.shake = 0.1;
    if (Game.cmd && Game.cmd.id === 'carga') obey('carga');
  }
  if (!(P.charge > 0)) return;
  P.charge -= dt;
  const [dx, dy] = DIRV[P.cdir], ox = P.x, oy = P.y;
  const hb = { x: P.x - 26 + dx * 22, y: P.y - 44 + dy * 14, w: 52, h: 48 };
  for (const e of Game.ents) {
    if (e.dead || (e.hidden && e.hidden()) || !e.onCharge || P.chargeHit.has(e)) continue;
    if (rectsOverlap(hb, e.chargeBox ? e.chargeBox() : e.box)) { P.chargeHit.add(e); e.onCharge(); }
  }
  moveBody(P, dx * 320 * dt, dy * 320 * dt, pBox);
  if (Math.floor(P.charge * 20) % 3 === 0) Game.ents.push(dust(P.x - dx * 20, P.y));
  if (ox === P.x && oy === P.y && P.charge < 0.62) P.charge = 0;
  if (P.charge <= 0) P.charge = 0;
}
const _mount = {};
function mountSprite(view, left) {
  const k = view + left + (Game.inv.mambrino ? 'm' : 'v');
  if (!_mount[k]) { const s = mounted(view === 'S' ? S_ROCI() : Q_ROCI(), quijote({ dir: 'side', helmet: Game.inv.mambrino ? 'mambrino' : 'visor', view }), RIDER_LEG); _mount[k] = left ? flipX(s) : s; }
  return _mount[k];
}
function drawCharge(ox, oy) {
  const P = Game.player, left = P.cdir === 'left', s = mountSprite(Game.view, left), bob = Math.floor(Game.time * 14) % 2 * 2;
  shadow(P.x + ox, P.y + oy, 22);
  drawSprite(ctx, s, P.x - 32 + ox, P.y - s.h + 4 - bob + oy + HUD_H, 1);
}
function dust(x, y) { return { kind: 'fx', x, y, t: 0, z: y - 1, update(dt) { this.t += dt; if (this.t > 0.4) this.dead = true; }, draw(ox, oy) { ctx.globalAlpha = 0.5 * (1 - this.t / 0.4); ctx.fillStyle = '#d8c490'; const r = 4 + this.t * 20; ctx.fillRect(this.x - r / 2 + ox, this.y - r / 2 + oy + HUD_H - 4, r, r * 0.6); ctx.globalAlpha = 1; } }; }

// breakable hay bale (persists through a flag)
function hayBale(x, y, flag) {
  return prop(sprite('hay'), x, y, { box: 'auto', breakable: true, hidden: () => F[flag], look: look('Es {el heno|heno}. ¡Rocinante puede romperlo con una carga!', "It's hay. Rocinante can break it with a charge!"),
    onCharge() { F[flag] = 1; F.hayBroken = 1; Audio2.sfx('hit'); Game.ents.push(puff(x + 20, y + 20)); for (let i = 0; i < 6; i++) Game.ents.push(dust(x + 8 + i * 5, y + 26)); } });
}

// view-aware sprite helper: Quijote's view vs Sancho's view
const byView = (q, s) => () => Game.view === 'S' ? s() : q();
const viewTint = (q, s) => () => { ctx.globalAlpha = Game.view === 'S' ? s[1] : q[1]; ctx.fillStyle = Game.view === 'S' ? s[0] : q[0]; ctx.fillRect(0, HUD_H, VW, 384); ctx.globalAlpha = 1; };
function cloudsOverlay() {
  ctx.fillStyle = 'rgba(40,30,60,.12)';
  for (let i = 0; i < 3; i++) { const x = ((Game.time * 18 + i * 200) % 760) - 120, y = 60 + i * 110; ctx.beginPath(); ctx.ellipse(x, y + HUD_H, 90, 34, 0, 0, 7); ctx.fill(); }
}

// ---------------- quests ----------------
QUEST_TITLE[3] = ['Los gigantes', 'The giants'];
QUESTS[3] = [
  { es: 'preparar la alforja de Sancho', en: "pack Sancho's saddlebag", done: () => !!F.packed },
  { es: 'jugar con Sanchica', en: 'play with Sanchica', done: () => !!F.sanchicaGame },
  { es: 'romper el heno: ¡carga!', en: 'break the hay: charge!', done: () => !!F.hayBroken },
  { es: 'arreglar el letrero del cruce', en: 'fix the crossroads sign', done: () => !!F.signFixed },
  { es: 'parar las aspas (Vista de Sancho)', en: "stop the sails (Sancho's view)", done: () => !!F.millsStopped },
  { es: 'luchar con el gigante', en: 'fight the giant', done: () => !!F.bossDone },
  { es: '★ el sombrero del pescador', en: "(optional) the fisherman's hat", done: () => !!F.hatFound },
];

// ======================================================================
// 3A — LA CASA DE SANCHO
// ======================================================================
async function talkSanchoHome() {
  if (!F.metSancho) {
    F.metSancho = 1;
    await say('quijote', '¡Sancho, amigo! Necesito un {escudero|escudero}.', 'Sancho, my friend! I need a squire.');
    await say('sancho', '¿Un escudero? ¿Yo? Señor, yo soy labrador. Trabajo en el {campo|campo}.', "A squire? Me? Sir, I'm a farmer. I work in the fields.");
    await say('quijote', 'Si tú vienes conmigo, un día vas a gobernar {una ínsula|insula}.', 'If you come with me, one day you will govern an island.');
    await say('sancho', '¿Una ínsula? ¿Para mí? ...¡Vale! ¡Voy con usted!', 'An island? For me? ...Okay! I\'m going with you!');
    await say('sancho', 'Pero primero, mi {alforja|alforja}. Necesito {pan|pan}, {queso|queso} y {cebolla|cebolla}.', 'But first, my saddlebag. I need bread, cheese and onion.');
    F.needPack = 1; return;
  }
  if (!F.packed) {
    const have = ['pan', 'queso', 'cebolla'].filter(k => F['pack_' + k]);
    if (!Game.inv.alforja) return say('sancho', 'Mi esposa, Teresa, tiene la alforja.', 'My wife, Teresa, has the saddlebag.');
    if (have.length < 3) return say('sancho', `Tengo ${have.length} de 3 cosas. Necesito pan, queso y cebolla.`, `I have ${have.length} of 3 things. I need bread, cheese and onion.`);
    F.packed = 1; delete Game.inv.alforja; starUp('alforja');
    await say('sancho', '¡Listo! Pan, queso y cebolla en la alforja. ¡Y mi Rucio viene también!', 'Ready! Bread, cheese and onion in the saddlebag. And my Rucio is coming too!');
  }
  if (!F.sanchicaGame) return say('sancho', 'Antes de salir... ¡Sanchica quiere jugar! Ella grita como yo en las batallas.', 'Before we go... Sanchica wants to play! She shouts like I do in battles.');
  await sanchoJoins();
}
async function sanchoJoins() {
  if (F.sancho) return;
  await say('libro', 'Ahora tienes un escudero de verdad, Don Quijote. ¡Adiós! Yo vuelvo a la biblioteca.', 'Now you have a real squire, Don Quijote. Goodbye! I am going back to the library.');
  if (Game.libro) Game.ents.push(sparkle(Game.libro.x, Game.libro.y + 40)); Audio2.sfx('secret');
  F.libro = 0; Game.libro = null; await wait(0.6);
  F.sancho = 1; placeFollowers(Game.player.x, Game.player.y);
  Game.ents = Game.ents.filter(e => e.id !== 'sancho');
  learn('escudero');
  await banner('¡Sancho Panza se une a ti!', 'Sancho Panza joins you!', 3);
  await note("Vista de Sancho  [R]", ['Press [R] to see the world through SANCHO\'s eyes.', 'Quijote sees giants and castles. Sancho sees what is really there.', 'Press [R] again to go back to Quijote\'s view.', '', 'Talk to Sancho [SPACE] any time for a hint.', 'In fights, SANCHO shouts the commands now.']);
}
async function talkTeresa() {
  if (!F.metTeresa) {
    F.metTeresa = 1;
    await say('teresa', '¡Buenos días, señor Quijano! ¿Usted busca a mi marido?', "Good morning, Mr. Quijano! Are you looking for my husband?");
    await say('quijote', '¡No soy Quijano! Soy Don Quijote de la Mancha.', "I'm not Quijano! I am Don Quijote of La Mancha.");
  }
  if (F.needPack && !Game.inv.alforja && !F.packed) {
    await say('teresa', '¿Una ínsula? ¡Ja! Sancho, tú estás loco. Pero... toma {la alforja|alforja}.', "An island? Ha! Sancho, you're crazy. But... take the saddlebag.");
    give('alforja'); await found('alforja', 'alforja');
    await say('teresa', 'El pan y el queso están en la mesa. La cebolla está en la pared de la casa.', 'The bread and cheese are on the table. The onion is on the wall of the house.');
    return;
  }
  await say('teresa', 'Sancho, tu {hija|hija} y yo, tu {esposa|esposa}, te esperamos. ¡Vuelve pronto!', 'Sancho, your daughter and I, your wife, are waiting for you. Come back soon!');
}
function packItem(k, es, en) {
  return async () => {
    if (F['pack_' + k]) return say(who(), 'Ya está en la alforja.', "It's already in the saddlebag.");
    if (!Game.inv.alforja) return say(who(), es, en);
    F['pack_' + k] = 1; Audio2.sfx('pickup'); learn(k); starUp(k);
    await say(who(), '¡' + VOCAB[k].es[0].toUpperCase() + VOCAB[k].es.slice(1) + ' a la alforja!', VOCAB[k].en[0].toUpperCase() + VOCAB[k].en.slice(1) + ' into the saddlebag!');
  };
}
// Sanchica's game: she shouts a direction, you run to the stone on that side of her
const SG = { cx: 256, cy: 276, marks: { aLaIzquierda: [176, 276], aLaDerecha: [336, 276], arriba: [256, 222], abajo: [256, 334] } };
async function talkSanchica() {
  if (F.sanchicaGame) return say('sanchica', '¡A la izquierda! ¡A la derecha! ¡Ja, ja! ¡Adiós, papá!', 'To the left! To the right! Ha ha! Bye, dad!');
  if (!F.metSancho) return say('sanchica', '¡Hola! Yo soy Sanchica. ¿Usted es un caballero de verdad?', 'Hi! I\'m Sanchica. Are you a real knight?');
  if (SG.running) return;
  SG.running = true;
  try { await sanchicaGame(); } finally { SG.running = false; }
}
async function sanchicaGame() {
  await say('sanchica', '¡Vamos a jugar! Yo digo... ¡y usted va! ¡Rápido!', "Let's play! I say... and you go! Quick!");
  await note('El juego de Sanchica', ['Sanchica shouts a direction. Run to the stone', 'on THAT side of her (left, right, up or down).', '', '  ¡A la izquierda! = to the left   ◀', '  ¡A la derecha!   = to the right  ▶', '  ¡Arriba!         = up            ▲', '  ¡Abajo!          = down          ▼']);
  const order = ['aLaIzquierda', 'arriba', 'aLaDerecha', 'abajo', 'aLaDerecha', 'aLaIzquierda'];
  Object.assign(Game.player, { x: SG.cx, y: SG.cy + 20 });
  await freePlay(async () => {
    let i = 0;
    while (i < order.length) {
      const id = order[i]; learn(id);
      Game.cmd = { id, t: 0, hold: true }; Audio2.sfx('command'); Voice.say(VOCAB[id].es, 1.7, 1.1);
      let res = null; const t0 = Game.time;
      while (!res) {
        await wait(0.05);
        const P = Game.player;
        for (const [k, [mx, my]] of Object.entries(SG.marks)) if (Math.hypot(P.x - mx, P.y - my) < 18) res = k;
        if (Game.time - t0 > 6) res = 'late';
      }
      Game.cmd = null;
      if (res === id) { Audio2.sfx('pickup'); obeyDirect(id); i++; }
      else { Audio2.sfx('wrong'); Game.ents.push(floatText(SG.cx, SG.cy - 70, res === 'late' ? '¡Más rápido!' : '¡No! Otra vez.', '#ff8a6a')); }
      Object.assign(Game.player, { x: SG.cx, y: SG.cy + 20 }); await wait(0.5);
    }
  });
  F.sanchicaGame = 1;
  await say('sanchica', '¡Muy bien! ¡Usted gana! ¡Papá, el caballero es muy rápido!', 'Very good! You win! Dad, the knight is very fast!');
  if (F.packed) await sanchoJoins();
}
SCREENS['3A'] = {
  area: 3, name: 'La casa de Sancho', ext: true, theme: 'g', music: 'village', views: true,
  map: ['gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gg,gggggggg,gggg', '================', '================', 'ggggggg==ggggggg', 'ggggg,g==g,ggggg', 'ggggggg==ggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { west: '2F', east: () => F.sancho ? '3B' : null },
  onEnter: async () => {
    if (F.intro3) return;
    F.intro3 = 1; await wait(0.4);
    await say('narr', 'Don Quijote busca un {escudero|escudero}: su vecino, Sancho Panza.', 'Don Quijote looks for a squire: his neighbour, Sancho Panza.');
    F.quest3 = 1; await banner('Misión: Los gigantes', 'Quest: The giants', 2.4);
  },
  make: () => [
    prop(sprite('bigHouse', '#f2ead8', '#b5543a', 4), 30, -20, { box: [4, 36, 120, 64], look: look('Es {la casa|casa} de Sancho. Es pequeña y blanca.', "It's Sancho's house. It's small and white.") }),
    prop(sprite('onions'), 160, 48, { z: 100, hit: [-4, 0, 26, 50], look: packItem('cebolla', 'Es {una cebolla|cebolla}. ¡Huele mucho!', "It's an onion. It smells strong!") }),
    prop(sprite('table', 64), 180, 156, { box: [2, 6, 60, 22], look: look('Es la mesa de Teresa.', "It's Teresa's table.") }),
    prop(sprite('bread'), 188, 150, { z: 197, hit: [-4, -4, 30, 22], hidden: () => F.pack_pan, look: packItem('pan', 'Es {el pan|pan} de Teresa.', "It's Teresa's bread.") }),
    prop(sprite('cheese'), 214, 146, { z: 197, hit: [-4, -4, 24, 24], hidden: () => F.pack_queso, look: packItem('queso', 'Es {el queso|queso}: queso manchego.', "It's the cheese: Manchego cheese.") }),
    { ...npc('sancho', 150, 146, { talk: talkSanchoHome }), hidden: () => F.sancho },
    npc('teresa', 280, 150, { talk: talkTeresa }),
    npc('sanchica', SG.cx, SG.cy, { talk: talkSanchica, ghost: true }),
    ...Object.entries(SG.marks).map(([k, [x, y]]) => ({ kind: 'mark', x, y, z: 0, draw(ox, oy) { drawSprite(ctx, sprite('marker', { aLaIzquierda: '#c43a2e', aLaDerecha: '#2f6ab0', arriba: '#3a8a3a', abajo: '#e8b82a' }[k]), x - 12 + ox, y - 7 + oy + HUD_H, 1); } })),
    prop(RUCIO_R, 384, 70, { box: [8, 30, 32, 12], hidden: () => F.sancho, look: look('Es el Rucio, el burro de Sancho.', "It's el Rucio, Sancho's donkey.") }),
    ...[0, 1, 2, 3].map(i => prop(sprite('fence'), 360 + i * 32, 118, { box: [0, 4, 32, 18] })),
    prop(sprite('olive'), 440, 250, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 30, 270, { box: [24, 50, 18, 10] }),
    prop(sprite('well'), 420, 160, { box: [4, 22, 40, 24], look: look('{El pozo|pozo} de Sancho.', "Sancho's well.") }),
  ],
};

// ======================================================================
// 3B — LA LLANURA (wind, clouds, the charge)
// ======================================================================
SCREENS['3B'] = {
  area: 3, name: 'La llanura', ext: true, theme: 'g', music: 'village', views: true, word: 'campo',
  map: ['gggg,ggggggggggg', 'gggggggggg,ggggg', 'gg,ggggggggggggg', 'gggggggg,ggggggg', 'g,gggggggggggg,g', '================', '================', 'ggggg,gggggggggg', 'gggggggggg,ggggg', 'g,gggggggggggggg', 'gggggggg,ggggg,g', 'gggggggggggggggg'],
  exits: { west: '3A', east: '3C' },
  overlay: () => { cloudsOverlay(); viewTint(['#fff2a8', 0.06], ['#b89060', 0.1])(); const G = SCREENS['3B']; if (G.gust > 0) { ctx.strokeStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 14; i++) { const x = (512 - ((Game.time * 500 + i * 97) % 600)), y = 40 + i * 25; ctx.beginPath(); ctx.moveTo(x, y + HUD_H); ctx.lineTo(x + 30, y + HUD_H); ctx.stroke(); } } },
  gust: 0, gt: 4,
  tick(dt) {
    if (Game.busy || Game.modals.length) return;
    this.gt -= dt;
    if (this.gt <= 0 && !(this.gust > 0)) { this.gust = 1.6; this.gt = 5 + Math.random() * 3; if (!F.gustSeen) { F.gustSeen = 1; runScript(async () => { await say('sancho', '¡Uf! ¡Mire, una {nube|nube}! Y {hace viento|haceTiempo}: ¡mucho {viento|viento}!', "Phew! Look, a cloud! And it's windy: very windy!"); }); } }
    if (this.gust > 0) { this.gust -= dt; const P = Game.player; if (!(P.charge > 0)) moveBody(P, -60 * dt, 0, pBox); }
  },
  onEnter: async () => {
    if (F.intro3B) return;
    F.intro3B = 1; await wait(0.3);
    await say('quijote', '¡Qué {campo|campo} tan grande, Sancho!', 'What a big countryside, Sancho!');
    await say('sancho', 'Sí, señor. Hoy hace {sol|sol}... y hace mucho viento.', "Yes, sir. Today it's sunny... and it's very windy.");
    await say('sancho', 'Pero, señor... ¡hay {heno|heno} en el camino!', 'But, sir... there is hay on the road!');
    await say('quijote', '¡Rocinante! ¡{Carga|carga}!', 'Rocinante! Charge!');
    F.canCharge = 1; learn('carga');
    await note(CMD_NOTES.carga[0], CMD_NOTES.carga[1]);
  },
  make: () => [
    ...Array.from({ length: 12 }, (_, i) => hayBale(410 + (i % 2) * 6, i * 32 - 6, 'hay3B_' + i)),
    prop(sprite('olive'), 60, 20, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 200, 260, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 300, 10, { box: [24, 50, 18, 10] }),
    prop(sprite('bush'), 120, 300, { box: 'auto' }), prop(sprite('rock'), 330, 290, { box: 'auto' }),
    spot(120, 80, 60, 40, look('Hace {sol|sol}. El {sol|sol} está muy alto.', "It's sunny. The sun is very high.")),
  ],
};

// ======================================================================
// 3C — EL CRUCE (signpost, mojón)
// ======================================================================
const ARMS = [
  { k: 'molinos', label: 'MOLINOS', ans: 0, line: ['Los molinos {están|estar} al {norte|norte}. Están {cerca|cerca}.', 'The windmills are to the north. They are close.'] },
  { k: 'rio', label: 'RÍO', ans: 1, line: ['{El río|rio} está al {sur|sur}.', 'The river is to the south.'] },
  { k: 'toboso', label: 'EL TOBOSO', ans: 2, line: ['El Toboso está al {este|este}. ¡Está muy {lejos|lejos}!', 'El Toboso is to the east. It is very far!'] },
  { k: 'casa', label: 'CASA DE SANCHO', ans: 3, line: ['La casa de Sancho está al {oeste|oeste}.', "Sancho's house is to the west."] },
];
const DIRS = [['al norte', 'north ▲'], ['al sur', 'south ▼'], ['al este', 'east ▶'], ['al oeste', 'west ◀']];
async function fixSign() {
  if (F.signFixed) return say(who(), 'El letrero dice: Molinos al norte, río al sur, El Toboso al este, casa de Sancho al oeste.', 'The sign says: windmills north, river south, El Toboso east, Sancho\'s house west.');
  if (!F.signIntro) { F.signIntro = 1; await say('sancho', '¡Ay! El viento rompe el letrero. ¿Usted lo arregla, señor?', 'Oh! The wind breaks the sign. Will you fix it, sir?'); await say('quijote', 'Claro. Mira: allí, arriba, hay molinos... y abajo, agua.', 'Of course. Look: up there, there are windmills... and down below, water.'); }
  for (const a of ARMS) {
    if (F['arm_' + a.k]) continue;
    for (;;) {
      const k = await choose([`¿Dónde ${a.k === 'molinos' ? 'están' : 'está'} «${a.label}»?`, `Where does "${a.label}" go?`], DIRS);
      if (k === a.ans) break;
      Audio2.sfx('wrong'); await say('sancho', 'Hmm... no, señor. Mire bien: ¿dónde está?', 'Hmm... no, sir. Look carefully: where is it?');
    }
    F['arm_' + a.k] = 1; Audio2.sfx('select'); starUp(['norte', 'sur', 'este', 'oeste'][a.ans]);
    await say(who(), a.line[0], a.line[1]);
  }
  F.signFixed = 1; learn('estar'); Audio2.sfx('secret');
  await say('sancho', '¡Bien! Ahora sabemos el camino: ¡al norte, a los molinos!', 'Good! Now we know the way: north, to the windmills!');
}
SCREENS['3C'] = {
  area: 3, name: 'El cruce', ext: true, theme: 'g', music: 'village', views: true,
  map: ['ggggggg==ggggggg', 'ggggggg==ggggggg', 'gg,gggg==ggg,ggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg', '================', '================', 'ggggggg==ggggggg', 'gg,gggg==gggg,gg', 'ggggggg==ggggggg', 'wwwwwwwbbwwwwwww', 'wwwwwwwbbwwwwwww'],
  exits: { west: '3B', north: () => F.signFixed ? '3D' : null, south: '3F', east: () => F.area3Done ? '4A' : null },
  solidAt: (c, r) => SCREENS['3C'].map[r] && SCREENS['3C'].map[r][c] === 'w' ? true : undefined,
  overlay: () => { cloudsOverlay(); viewTint(['#fff2a8', 0.05], ['#b89060', 0.1])(); },
  make: () => [
    prop(byView(() => half(GIANT()), () => half(MILL())), 120, 0, { z: 0 }), prop(byView(() => half(GIANT()), () => half(MILL())), 340, -4, { z: 0 }),
    { kind: 'sign', x: 296, y: 108, z: 160, hit: { x: 290, y: 120, w: 40, h: 50 }, look: fixSign, draw(ox, oy) {
      const X = this.x + ox, Y = this.y + oy + HUD_H;
      drawSprite(ctx, sprite('postBroken'), X, Y, 1);
      if (!F.signFixed) ARMS.forEach((a, i) => { if (!F['arm_' + a.k]) drawSprite(ctx, sprite('signArm', i % 2), X - 30 + i * 18, Y + 44 + (i % 2) * 6, 1); });
      const pos = { molinos: [-2, 2, 0], rio: [-2, 22, 0], toboso: [8, 12, 0], casa: [-44, 12, 1] };
      ARMS.forEach(a => { if (!F['arm_' + a.k] && !F.signFixed) return; const [dx, dy, fl] = pos[a.k]; drawSprite(ctx, sprite('signArm', fl), X + dx + (fl ? 0 : 2), Y + dy, 1); });
    } },
    zone(224, 0, 64, 20, async () => { Game.player.y += 16; await say('sancho', '¿Adónde vamos, señor? Primero, el letrero.', 'Where are we going, sir? First, the sign.'); }, { hidden: () => F.signFixed }),
    { kind: 'wall', box: { x: 480, y: 150, w: 32, h: 80 }, z: -1, hidden: () => F.area3Done },
    prop(sprite('sign'), 470, 112, { box: [12, 22, 8, 8], look: async () => { await say(who(), 'El camino del este va a El Toboso... ¡y a muchas aventuras!', 'The east road goes to El Toboso... and to many adventures!'); if (!F.area3Done) await say('sancho', 'Primero, los molinos, señor. Después, el este.', 'First, the windmills, sir. Then, the east.'); } }),
    prop(sprite('mojon'), 120, 120, { box: 'auto', look: async () => { await say(who(), 'Es {el mojón|mojon}. Dice: «Campo de Criptana».', 'It\'s the milestone. It says: "Campo de Criptana".'); saveGame(); } }),
    npc('cide', 170, 160, { talk: talkCide }),
    prop(sprite('olive'), 20, 220, { box: [24, 50, 18, 10] }), prop(sprite('olive'), 400, 220, { box: [24, 50, 18, 10] }),
  ],
};

// ======================================================================
// 3D — LA COLINA (stop the sails, in Sancho's view)
// ======================================================================
const MILLS = [{ id: 'A', hub: [196, 300], cap: 'norte' }, { id: 'B', hub: [316, 210], cap: 'norte' }, { id: 'C', hub: [196, 120], cap: 'norte' }];
const capOf = m => F['cap' + m.id] || m.cap;
const spinning = m => capOf(m) !== 'sur';
function drawSails(cx, cy, r, ang, giantArms) {
  ctx.save(); ctx.translate(cx, cy);
  for (let i = 0; i < 4; i++) {
    const a = ang + i * Math.PI / 2; ctx.save(); ctx.rotate(a);
    if (giantArms) { ctx.fillStyle = '#d08f5e'; ctx.fillRect(0, -4, r - 8, 8); ctx.fillStyle = '#6b4a3a'; ctx.fillRect(r * 0.6, -5, 8, 10); ctx.fillStyle = '#c47f4e'; ctx.beginPath(); ctx.arc(r - 6, 0, 7, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#e2d6bc'; ctx.fillRect(8, 0, r - 8, 12); ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 1; for (let d = 14; d < r; d += 8) { ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d, 12); ctx.stroke(); } ctx.fillStyle = '#7a5a3a'; ctx.fillRect(0, -1, r, 3); }
    ctx.restore();
  }
  ctx.fillStyle = '#4a3020'; ctx.beginPath(); ctx.arc(0, 0, 4, 0, 7); ctx.fill();
  ctx.restore();
}
function millEnt(m) {
  const [hx, hy] = m.hub;
  return {
    kind: 'mill', x: hx - 24, y: hy - 14, z: hy + 48, ang: 0,
    box: { x: hx - 14, y: hy + 34, w: 28, h: 12 },
    hit: { x: hx - 22, y: hy - 10, w: 44, h: 62 },
    update(dt) { if (spinning(this.m)) this.ang += dt * 3.2; },
    m,
    look: async () => {
      if (Game.view !== 'S') { await say('quijote', '¡Es un {gigante|gigante}! ¡No hablo con gigantes!', "It's a giant! I don't talk to giants!"); return say('sancho', 'Señor, pulse [R]: ¡mire con mis ojos! Es un {molino|molino}.', "Sir, press [R]: look through my eyes! It's a windmill."); }
      if (!spinning(m)) return say('sancho', 'Este molino mira al sur. Sus aspas no giran.', "This windmill faces south. Its sails don't turn.");
      const k = await choose([`El molino mira al ${capOf(m)}. ¿Adónde lo giras?`, `The windmill faces ${{ norte: 'north', sur: 'south', este: 'east', oeste: 'west' }[capOf(m)]}. Where do you turn it?`], DIRS);
      const d = ['norte', 'sur', 'este', 'oeste'][k];
      F['cap' + m.id] = d; Audio2.sfx('door');
      if (d === 'sur') { Audio2.sfx('secret'); await say('sancho', '¡Muy bien! El molino mira al sur. ¡Las {aspas|aspas} paran!', 'Very good! The windmill faces south. The sails stop!'); starUp('sur'); }
      else if (d === 'norte') await say('sancho', 'Mira al norte, al viento... ¡Las aspas giran rápido!', 'It faces north, into the wind... The sails turn fast!');
      else await say('sancho', `Mira al ${d}... Las aspas giran más despacio, pero giran.`, `It faces ${d === 'este' ? 'east' : 'west'}... The sails turn slower, but they turn.`);
      if (MILLS.every(x => !spinning(x)) && !F.millsStopped) {
        F.millsStopped = 1; Audio2.sfx('found');
        await say('sancho', '¡Las aspas no giran! El camino de {la colina|colina} está libre.', "The sails don't turn! The path up the hill is free.");
        await say('quijote', 'Allí arriba, en la colina... ¡el gigante más grande de todos!', 'Up there, on the hill... the biggest giant of all!');
      }
    },
    draw(ox, oy) {
      const X = hx + ox, Y = hy + oy + HUD_H;
      if (Game.view === 'S') {
        drawSprite(ctx, sprite('millBody'), X - 24, Y - 14, 1);
        const v = { norte: [0, -1], sur: [0, 1], este: [1, 0], oeste: [-1, 0] }[capOf(m)];
        ctx.fillStyle = spinning(m) ? '#c43a2e' : '#3a8a3a'; ctx.beginPath(); ctx.moveTo(X + v[0] * 14, Y - 22 + v[1] * 8); ctx.lineTo(X - v[1] * 5, Y - 22 + v[0] * 5); ctx.lineTo(X + v[1] * 5, Y - 22 - v[0] * 5); ctx.fill();
        drawSails(X, Y + 6, 58, this.ang, false);
      } else { drawSprite(ctx, half(GIANT()), X - 24, Y - 20, 1); drawSails(X, Y + 2, 52, this.ang, true); }
    },
  };
}
SCREENS['3D'] = {
  area: 3, name: 'La colina', ext: true, theme: 'g', music: 'village', views: true, word: 'colina',
  map: ['ggggggg==ggggggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'g,ggggg==ggggg,g', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg', 'gg,gggg==gggg,gg', 'ggggggg==ggggggg', 'ggggggg==ggggggg'],
  exits: { south: '3C', north: () => F.millsStopped ? '3E' : null },
  overlay: () => { cloudsOverlay(); viewTint(['#fff2a8', 0.05], ['#b89060', 0.1])(); if (Game.view === 'S') { ctx.fillStyle = 'rgba(20,14,10,.8)'; ctx.fillRect(4, HUD_H + 4, 150, 14); txt('Vista de Sancho', 10, HUD_H + 7, '#e8b84a', 8); } },
  onEnter: async () => {
    if (F.intro3D) return;
    F.intro3D = 1; await wait(0.3);
    await say('quijote', '¡Mira, amigo Sancho! ¡{Gigantes|gigante}! ¡Con brazos muy largos!', 'Look, friend Sancho! Giants! With very long arms!');
    await say('sancho', '¿Qué gigantes, señor? Son {molinos|molino} de viento. Y los «brazos» son las {aspas|aspas}.', 'What giants, sir? They are windmills. And the "arms" are the sails.');
    await say('sancho', 'Las aspas giran y no podemos pasar. El letrero dice: «Hoy el viento viene del {norte|norte}».', "The sails turn and we can't pass. The sign says: \"Today the wind comes from the north\".");
    await say('sancho', 'Si el molino mira al norte, las aspas giran. Si mira al {sur|sur}... ¡paran!', 'If the windmill faces north, the sails turn. If it faces south... they stop!');
    await say('sancho', 'Pulse [R] y mire con mis ojos. Así ve usted los molinos de verdad.', 'Press [R] and look through my eyes. That way you see the real windmills.');
  },
  make: () => [
    ...MILLS.map(millEnt),
    ...MILLS.map(m => ({ kind: 'wall', z: -1, get box() { return spinning(m) ? { x: 224, y: m.hub[1] - 24, w: 64, h: 44 } : null; } })),
    prop(sprite('sign'), 300, 330, { box: [12, 22, 8, 8], look: look('El letrero dice: «Hoy el {viento|viento} viene del {norte|norte}».', 'The sign says: "Today the wind comes from the north".') }),
    prop(sprite('rock'), 60, 60, { box: 'auto' }), prop(sprite('bush'), 420, 320, { box: 'auto' }), prop(sprite('rock'), 420, 80, { box: 'auto' }),
  ],
};

// ======================================================================
// 3E — LA BATALLA (El Gigante Briareo / el molino)
// ======================================================================
const BOSS = { hp: 3, phase: 'idle', zone: null, lane: 0, ang: 0, flash: 0 };
function dangerFor(cmd, P) {
  // the safe side starts ~70px away: about 0.7s of walking, so there's time to read the command and react
  if (cmd === 'aLaIzquierda') return { x: P.x - 70, y: 140, w: 700, h: 260 };
  if (cmd === 'aLaDerecha') return { x: -200, y: 140, w: P.x + 270, h: 260 };
  if (cmd === 'arriba') return { x: 0, y: P.y - 56, w: 512, h: 400 };
  return { x: 0, y: 140, w: 512, h: P.y + 56 - 140 };
}
function inRect(P, r) { return P.x > r.x && P.x < r.x + r.w && P.y > r.y && P.y < r.y + r.h; }
async function bossFight() {
  if (F.bossDone) return;
  const token = ++Game.battle; F.bossOn = 1; BOSS.hp = 3; BOSS.phase = 'idle'; BOSS.zone = null;
  if (!F.bossIntro) {
    F.bossIntro = 1;
    await say('quijote', '¡Allí está, Sancho! ¡El {gigante|gigante} Briareo! ¡Voy a luchar con él!', "There he is, Sancho! The giant Briareus! I'm going to fight him!");
    await say('sancho', '¡Señor, mire bien! ¡Es un molino! Pulse [R] y... ¡ay, no escucha!', "Sir, look carefully! It's a windmill! Press [R] and... oh, he isn't listening!");
    await say('sancho', 'Bueno... yo grito adónde ir: «¡A la izquierda!», «¡Arriba!»... Y cuando un brazo está abajo: «¡{Carga|carga}!»', 'Well... I shout where to go: "To the left!", "Up!"... And when an arm is down: "Charge!"');
  }
  Audio2.play('battle');
  const ok = () => token === Game.battle;
  let misses = 0;
  while (BOSS.hp > 0) {
    const n = BOSS.hp === 3 ? 3 : 2;
    for (let i = 0; i < n; i++) {
      await wait(0.7); if (!ok()) return;
      const P = Game.player, opts = [];
      if (P.x > 170) opts.push('aLaIzquierda'); if (P.x < 340) opts.push('aLaDerecha'); if (P.y > 236) opts.push('arriba'); if (P.y < 300) opts.push('abajo');
      const cmd = opts[Math.floor(Math.random() * opts.length)];
      BOSS.zone = dangerFor(cmd, P); BOSS.phase = 'tele'; BOSS.cmdId = cmd; callCommand(cmd);
      await wait(BOSS.hp === 1 ? 1.25 : 1.45); if (!ok()) return;
      BOSS.phase = 'hit'; Audio2.sfx('whip'); Game.shake = 0.3;
      const Pn = Game.player;
      if (inRect(Pn, BOSS.zone) && !(Pn.dodge > 0)) hurtPlayer(2, { x: Pn.x + (BOSS.zone.x > Pn.x - 50 ? 40 : -40), y: Pn.y });
      else obeyDirect(cmd);
      await wait(0.35); if (!ok()) return;
      BOSS.phase = 'idle'; BOSS.zone = null; Game.cmd = null;
    }
    await wait(0.5); if (!ok()) return;
    BOSS.lane = 210 + Math.random() * 90; BOSS.phase = 'low'; BOSS.struck = false; callCommand('carga');
    const t0 = Game.time;
    while (!BOSS.struck && Game.time - t0 < 3.2) { await wait(0.05); if (!ok()) return; }
    BOSS.phase = 'idle'; Game.cmd = null;
    if (BOSS.struck) { BOSS.hp--; Game.ents.push(floatText(256, BOSS.lane - 40, BOSS.hp ? '¡Golpe!' : '¡¡Golpe final!!', '#ffe08a')); }
    else if (++misses === 1) await say('sancho', '¡Rápido, señor! Cuando grito «¡Carga!», pulse [F] hacia el brazo.', 'Quick, sir! When I shout "Charge!", press [F] towards the arm.');
  }
  if (!ok()) return;
  // scripted ending: the sail catches the lance and throws him across the field
  F.bossOn = 0; Game.cmd = null; Audio2.sfx('whip'); Game.shake = 0.8;
  await say('narr', 'La lanza entra en un aspa. El viento mueve el aspa... ¡y Don Quijote vuela por el campo!', 'The lance gets caught in a sail. The wind turns the sail... and Don Quijote flies across the field!');
  const P = Game.player, sx = P.x, sy = P.y;
  for (let k = 0; k <= 20; k++) { P.x = sx + (100 - sx) * k / 20; P.y = sy + (340 - sy) * k / 20 - Math.sin(k / 20 * Math.PI) * 120; await wait(0.03); }
  Audio2.sfx('hurt'); Game.shake = 0.5; Game.hearts = Math.min(Game.hearts, 1); P.dir = 'down';
  F.oneView = 1; Audio2.play('night');
  Game.sanchoF.scripted = true; for (let k = 0; k < 20; k++) { followStep(Game.sanchoF, { x: 140, y: 340 }, 0.05); await wait(0.03); } Game.sanchoF.scripted = false;
  await say('sancho', '¡Señor! ¿Está usted bien? ¡{Se lo dije|seLoDije}! ¡Son molinos de viento!', "Sir! Are you all right? I told you so! They're windmills!");
  await say('quijote', 'Calla, amigo Sancho. Es el {encantador|encantador} Frestón.', 'Quiet, friend Sancho. It is the enchanter Frestón.');
  BOSS.freston = 1; Audio2.sfx('secret');
  await say('quijote', 'Él convierte los gigantes en molinos... ¡para quitarme la victoria!', 'He turns the giants into windmills... to take my victory away from me!');
  BOSS.freston = 0;
  await say('sancho', 'Sí, sí, señor... Ahora, ¡a comer! Tengo pan, queso y cebolla en la alforja.', 'Yes, yes, sir... Now, let\'s eat! I have bread, cheese and onion in the saddlebag.');
  Game.hearts = Game.maxHearts; F.bossDone = 1; starUp('molino'); starUp('gigante');
  await banner('Los molinos de viento', 'The windmills (Chapter 8 of the book)', 3);
  F.area3Done = 1; saveGame();
  const k = await areaEndCard(3, 'Los Molinos de Viento', ['Siguiente: Área 4 — El Yelmo de Mambrino', 'Next: Area 4 — The Helmet of Mambrino', 'Continuar al Área 4 (continue)']);
  Audio2.play('village');
  if (k === 1) return toTitle();
  await goTo('4A', 24, 196, 'right');
}
SCREENS['3E'] = {
  area: 3, name: 'La batalla', ext: true, theme: 'g', music: 'battle', views: true, onEnterFree: true, replayOnLoad: true,
  respawn: [256, 330, 'up'], safe: [256, 330],
  map: ['gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg', 'gg,gggggggggg,gg', 'gggggggggggggggg', 'gggggg,ggggggggg', 'gggggggggggggggg', 'ggg,gggggggg,ggg', 'gggggggggggggggg', 'ggggggg==ggggggg', 'ggggggg==ggggggg'],
  exits: { south: () => F.bossOn ? null : '3D' },
  onEnter: bossFight,
  overlay: () => { viewTint(['#fff2a8', 0.05], ['#b89060', 0.1])(); },
  make: () => [
    { kind: 'wall', box: { x: 0, y: 0, w: 512, h: 138 }, z: -1 },
    { kind: 'boss', x: 160, y: -120, z: 1, look: async () => { if (F.bossDone) return say(who(), 'El molino... o el gigante encantado.', 'The windmill... or the enchanted giant.'); },
      hit: { x: 200, y: 100, w: 112, h: 40 },
      update(dt) { BOSS.ang += dt * (BOSS.phase === 'tele' ? 6 : F.bossDone ? 0.6 : 2); },
      draw(ox, oy) {
        const real = Game.view === 'S' || F.oneView;
        drawSprite(ctx, real ? MILL() : GIANT(), this.x + ox, this.y + oy + HUD_H, 2);
        if (real) drawSails(256 + ox, -32 + oy + HUD_H, 110, BOSS.ang, false);
        if (BOSS.zone && BOSS.phase === 'tele') {
          const z = BOSS.zone, on = Math.floor(Game.time * 8) % 2;
          ctx.fillStyle = on ? 'rgba(220,60,40,.32)' : 'rgba(220,60,40,.18)'; ctx.fillRect(Math.max(0, z.x) + ox, Math.max(138, z.y) + oy + HUD_H, Math.min(512, z.x + z.w) - Math.max(0, z.x), Math.min(384, z.y + z.h) - Math.max(138, z.y));
        }
        if (BOSS.zone && BOSS.phase === 'hit') {
          const z = BOSS.zone; ctx.fillStyle = real ? 'rgba(226,214,188,.85)' : 'rgba(208,143,94,.85)';
          ctx.fillRect(Math.max(0, z.x) + ox, Math.max(138, z.y) + oy + HUD_H, Math.min(512, z.x + z.w) - Math.max(0, z.x), Math.min(384, z.y + z.h) - Math.max(138, z.y));
        }
        if (BOSS.phase === 'low') {
          const y = BOSS.lane + oy + HUD_H, g = 0.5 + 0.5 * Math.sin(Game.time * 12);
          ctx.fillStyle = `rgba(255,220,120,${0.25 + 0.25 * g})`; ctx.fillRect(84 + ox, y - 20, 344, 40);
          if (real) { ctx.fillStyle = '#e2d6bc'; ctx.fillRect(96 + ox, y - 10, 320, 20); ctx.strokeStyle = '#7a5a3a'; for (let x = 100; x < 416; x += 10) { ctx.beginPath(); ctx.moveTo(x + ox, y - 10); ctx.lineTo(x + ox, y + 10); ctx.stroke(); } }
          else { ctx.fillStyle = '#d08f5e'; ctx.fillRect(96 + ox, y - 8, 300, 16); ctx.fillStyle = '#6b4a3a'; ctx.fillRect(330 + ox, y - 10, 20, 20); ctx.fillStyle = '#c47f4e'; ctx.beginPath(); ctx.arc(404 + ox, y, 14, 0, 7); ctx.fill(); }
        }
        if (BOSS.freston) drawSprite(ctx, FRESTON(), 392 + ox, 30 + oy + HUD_H + Math.sin(Game.time * 3) * 4, 1);
      },
      chargeBox() { return BOSS.phase === 'low' ? { x: 84, y: BOSS.lane - 20, w: 344, h: 40 } : { x: -999, y: -999, w: 1, h: 1 }; },
      onCharge() { if (BOSS.phase !== 'low' || BOSS.struck) return; BOSS.struck = true; Audio2.sfx('hit'); Game.shake = 0.4; Game.player.chargeHit = new Set(); },
    },
  ],
};

// ======================================================================
// 3F — EL RÍO Y EL OLIVAR ★ (the fisherman's hat)
// ======================================================================
async function talkPescador() {
  if (F.hatFound && F.fishGiven) return say('pescador', '¡Gracias otra vez! Buen viaje, señores.', 'Thanks again! Have a good trip, gentlemen.');
  if (F.hatFound) {
    await say('pescador', '¡Mi sombrero! ¡Muchas gracias, señor caballero! Tome usted {un pez|pez}.', 'My hat! Thank you very much, sir knight! Take a fish.');
    F.fishGiven = 1; give('pez'); await found('pez', 'pez');
    return say('sancho', '¡Un pez! Señor, ¡esta noche cenamos bien!', 'A fish! Sir, tonight we eat well!');
  }
  await say('pescador', '¡Ay! El viento lleva mi {sombrero|sombrero}...', 'Oh! The wind takes my hat...');
  await say('pescador', 'Está al otro lado del {río|rio}. Está {lejos|lejos}, a la {derecha|derecha} del {puente|puente}, {cerca|cerca} de un árbol grande.', 'It is on the other side of the river. It is far, to the right of the bridge, near a big tree.');
  F.askedHat = 1;
}
SCREENS['3F'] = {
  area: 3, name: 'El río y el olivar ★', ext: true, theme: 'g', music: 'village', views: true, word: 'rio',
  map: ['ggggggg==ggggggg', 'ggggggg==ggggggg', 'gg,gggg==ggggg,g', 'ggggggg==ggggggg', 'wwwwwwwbbwwwwwww', 'wwwwwwwbbwwwwwww', 'ggggggg==ggggggg', 'gggggggggggggggg', 'g,gggggggggggg,g', 'gggggggggggggggg', 'gggggggggggggggg', 'gggggggggggggggg'],
  exits: { north: '3C' },
  solidAt: (c, r) => SCREENS['3F'].map[r] && SCREENS['3F'].map[r][c] === 'w' ? true : undefined,
  overlay: () => viewTint(['#fff2a8', 0.05], ['#b89060', 0.1])(),
  make: () => [
    npc(F.hatFound ? 'pescador' : 'pescadorSin', 300, 110, { talk: talkPescador }),
    { kind: 'fish', x: 120, y: 150, z: 0, look: look('¡Mira! ¡{Un pez|pez} en el agua!', 'Look! A fish in the water!'), hit: { x: 90, y: 128, w: 70, h: 30 }, draw(ox, oy) { const t = (Game.time % 3); if (t < 0.6) { const k = t / 0.6, x = this.x + k * 40, y = this.y - Math.sin(k * Math.PI) * 26; drawSprite(ctx, sprite('fish'), x + ox, y + oy + HUD_H, 1); } } },
    ...[[40, 60], [420, 40], [20, 180], [150, 36]].map(([x, y]) => prop(sprite('reeds'), x, y, { z: y + 30 })),
    prop(sprite('olive'), 60, 230, { box: [24, 50, 18, 10], look: look('Es un olivo. Tiene {olivas|oliva} verdes.', "It's an olive tree. It has green olives.") }),
    prop(sprite('olive'), 160, 280, { box: [24, 50, 18, 10], look: look('Es un olivo. Aquí no hay sombrero.', "It's an olive tree. There's no hat here.") }),
    prop(sprite('olive'), 300, 290, { box: [24, 50, 18, 10], look: look('Es un olivo pequeño. Aquí no hay nada.', "It's a small olive tree. There's nothing here.") }),
    prop(sprite('encina'), 380, 220, { box: [46, 86, 24, 12], look: look('Es un árbol muy grande: una encina.', "It's a very big tree: a holm oak.") }),
    prop(sprite('hat'), 400, 330, { z: 330, hit: [-6, -6, 38, 28], hidden: () => F.hatFound, look: async () => {
      if (!F.askedHat) return say(who(), 'Es un sombrero. ¿De quién es?', "It's a hat. Whose is it?");
      F.hatFound = 1; await found('sombrero', 'sombrero');
      await say('sancho', '¡Está lejos, a la derecha del puente, cerca del árbol grande! ¡Muy bien, señor!', "It's far, to the right of the bridge, near the big tree! Very good, sir!");
      starUp('cerca'); starUp('lejos'); starUp('derecha');
    } }),
  ],
};

// ---------------- journal icons for Area 3 ----------------
{
  const _prev = iconFor;
  const arrow = (dx, dy, c = '#2f6ab0') => paint(32, 32, p => { p.sPoly(dx ? [[16 - dx * 12, 10], [16 - dx * 12, 22], [16 + dx * 2, 22], [16 + dx * 2, 28], [16 + dx * 14, 16], [16 + dx * 2, 4], [16 + dx * 2, 10]] : [[10, 16 - dy * 12], [22, 16 - dy * 12], [22, 16 + dy * 2], [28, 16 + dy * 2], [16, 16 + dy * 14], [4, 16 + dy * 2], [10, 16 + dy * 2]], c); });
  const compass = (l) => { const s = textIcon(l); return s; };
  const T3 = {
    norte: () => arrow(0, -1, '#c43a2e'), sur: () => arrow(0, 1, '#c43a2e'), este: () => arrow(1, 0, '#c43a2e'), oeste: () => arrow(-1, 0, '#c43a2e'),
    izquierda: () => arrow(-1, 0), derecha: () => arrow(1, 0), aLaIzquierda: () => arrow(-1, 0, '#2a8a8a'), aLaDerecha: () => arrow(1, 0, '#2a8a8a'), arriba: () => arrow(0, -1, '#2a8a8a'), abajo: () => arrow(0, 1, '#2a8a8a'),
    cerca: () => compass('CERCA'), lejos: () => compass('LEJOS'), estar: () => compass('ESTÁ'), haceTiempo: () => compass('HACE'), seLoDije: () => compass('¡!'),
    molino: () => half(MILL()), gigante: () => half(GIANT()), encantador: () => half(FRESTON()),
    viento: () => paint(32, 32, p => { for (let i = 0; i < 4; i++) p.line(4, 6 + i * 7, 24 + (i % 2) * 4, 6 + i * 7, '#8ab4e0', 2); }),
    sol: () => iconFor('buenasNoches') && paint(32, 32, p => { p.sEll(16, 16, 8, 8, '#ffd84a', 0.8); for (let a = 0; a < 8; a++) p.line(16 + Math.cos(a * 0.785) * 11, 16 + Math.sin(a * 0.785) * 11, 16 + Math.cos(a * 0.785) * 14, 16 + Math.sin(a * 0.785) * 14, '#ffb03a'); }),
    nube: () => paint(32, 32, p => { for (const [x, y, r] of [[10, 18, 7], [18, 13, 8], [24, 19, 6], [16, 21, 7]]) p.sEll(x, y, r, r * 0.8, '#e8eef5', 0.5); }),
    campo: () => paint(32, 32, p => groundGrass(p, 0, 0, VIEW_PAL.Q)), colina: () => paint(32, 32, p => { p.sEll(16, 30, 18, 16, '#7cc04a'); p.rect(15, 6, 2, 8, '#f1ead8'); }),
    carga: () => half(crop(mountSprite('Q', false), 0, 20, 64, 62)), escudero: () => portrait(npcFrame('sancho', 'down', 0)),
    insula: () => paint(32, 32, p => { p.rect(0, 18, 32, 14, '#3a8ad8'); p.sEll(16, 20, 11, 5, '#e8d49a'); p.rect(15, 8, 2, 12, '#8b6a44'); p.sEll(16, 8, 7, 3, '#4f8a32'); }),
    alforja: () => paint(32, 32, p => { p.sEll(10, 18, 8, 10, '#a0703a'); p.sEll(22, 18, 8, 10, '#8b5a2b'); p.rect(10, 6, 12, 4, '#6b3f22'); }),
    cebolla: () => paint(32, 32, p => { p.sEll(16, 19, 10, 10, '#c8783a'); p.sPoly([[13, 10], [19, 10], [16, 2]], '#6b8a3a'); }),
    aspas: () => paint(32, 32, p => { for (const a of [45, 135, 225, 315]) { const r = a * Math.PI / 180; p.sLine(16, 16, 16 + Math.cos(r) * 15, 16 + Math.sin(r) * 15, '#e2d6bc', 4); } p.sEll(16, 16, 3, 3, '#4a3020'); }),
    rio: () => paint(32, 32, p => groundWater(p, 0, 0, { water: '#3a8ad8' })), oliva: () => paint(32, 32, p => { p.line(6, 6, 26, 10, '#6b5444'); for (const [x, y, c] of [[10, 14, '#6b8a3a'], [18, 18, '#3a2a40'], [24, 14, '#6b8a3a']]) p.sEll(x, y, 4, 5, c); }),
    pez: () => SPR.fish(), puente: () => paint(32, 32, p => { groundWater(p, 0, 0, { water: '#3a8ad8' }); p.sRect(0, 10, 32, 12, '#8b6a44'); }), sombrero: () => SPR.hat(),
    pescador: () => portrait(npcFrame('pescador', 'down', 0)), esposa: () => portrait(npcFrame('teresa', 'down', 0)), hija: () => portrait(npcFrame('sanchica', 'down', 0)),
  };
  iconFor = function (id) { if (ICON[id]) return ICON[id]; if (T3[id]) { ICON[id] = T3[id](); return ICON[id]; } return _prev(id); };
}