// Dev-only test helpers for automated playtests (not loaded by the game).
// In the browser console: await (await fetch('dev/harness.js')).text().then(eval)
SETTINGS.voice = false;
window.advAll = async (max = 60) => { for (let i = 0; i < max && (Game.busy || Game.modals.length); i++) { await __press('ok', 0.05); await __press('ok', 0.5); } };
window.goto = async (x, y, dir) => { Game.player.x = x; Game.player.y = y; Game.player.dir = dir; await __step(0.1); };
window.use = async () => { await __press('ok', 0.1); };
// answer choice menus with the given indexes (in order), advancing all other dialogue
window.answer = async (idxs = [], max = 40) => { let ai = 0; for (let i = 0; i < max && (Game.modals.length || Game.busy); i++) { const m = Game.modals[0]; if (m && !m.es && m.sel !== undefined && !m.picked && ai < idxs.length) { m.sel = idxs[ai++]; await __press('ok'); } else { await __press('ok', 0.05); await __press('ok', 0.4); } } };
// jump to the start of an area with everything from earlier areas
window.startArea = async (n) => {
  newGame(); await __step(0.2); Game.modals.length = 0; Game.busy = 0; Game.timers = []; Game.fade = 0; Game.fadeTo = 0;
  const f = { libro: n < 3 ? 1 : 0, quest: 1, named: 1, area1Done: 1, metCide: 1, rocinante: 1, cellarDone: 1, gateOpen: 1 };
  if (n > 2) Object.assign(f, { area2Done: 1, metCide2: 1, knighted: 1, vigilDone: 1, dinner: 1, gotBalsamo: 1 });
  if (n > 3) Object.assign(f, { area3Done: 1, sancho: 1, canCharge: 1, bossDone: 1, packed: 1, sanchicaGame: 1, signFixed: 1, millsStopped: 1 });
  if (n > 4) Object.assign(f, { area4Done: 1, flocksDone: 1, barberFell: 1, kitDone: 1, argued: 1, rainStop: 1, metCide4: 1 });
  if (n > 7) Object.assign(f, { area7Done: 1, boughtFruit: 1, sawPress: 1, challenge: 1, duelDone: 1, vowDone: 1 });
  if (n > 6) Object.assign(f, { area6Done: 1, heardDulcinea: 1, familySolved: 1, churchFound: 1, trickDone: 1, metCide6: 1 });
  if (n > 5) Object.assign(f, { area5Done: 1, metAllPresos: 1, freed: 1, ambushDone: 1, gateOpen5: 1, ginesDone: 1, metCide5: 1 });
  Object.assign(Game.flags, f);
  Object.assign(Game.inv, { lanza: 1, escudo: 1, espada: 1, coraza: 1, botas: 1, guantes: 1, balsamo: 3 }, n > 4 ? { mambrino: 1 } : { yelmoCarton: 1 });
  Game.libro = n < 3 ? makeLibro() : null; Game.maxHearts = 6 + (n > 2 ? 2 : 0) + (n > 4 ? 0 : 0); Game.hearts = Game.maxHearts;
  await goTo(n + 'A', 24, 196, 'right'); await __step(1); await advAll(); Game.toasts = [];
  return Game.scrId;
};
'harness ready';
