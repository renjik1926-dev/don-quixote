// Dev-only test helpers for automated playtests (not loaded by the game).
// In the browser console: await (await fetch('dev/harness.js')).text().then(eval)
SETTINGS.voice = false;
window.advAll = async (max = 60) => { for (let i = 0; i < max && (Game.busy || Game.modals.length); i++) { await __press('ok', 0.05); await __press('ok', 0.5); } };
window.goto = async (x, y, dir) => { Game.player.x = x; Game.player.y = y; Game.player.dir = dir; await __step(0.1); };
window.use = async () => { await __press('ok', 0.1); };
// answer choice menus with the given indexes (in order), advancing all other dialogue
window.answer = async (idxs = [], max = 40) => { let ai = 0; for (let i = 0; i < max && (Game.modals.length || Game.busy); i++) { const m = Game.modals[0]; if (m && !m.es && m.sel !== undefined && !m.picked && ai < idxs.length) { m.sel = idxs[ai++]; await __press('ok'); } else { await __press('ok', 0.05); await __press('ok', 0.4); } } };
// press through dialogue; on every choice menu, try options in turn (0, 1, 2, ...) until the script moves on
window.guess = async (max = 200) => { let n = 0; for (let i = 0; i < max && (Game.modals.length || Game.busy); i++) { const m = Game.modals[Game.modals.length - 1]; if (m && !m.es && m.sel !== undefined && !m.picked) { m.sel = (n++) % 3; await __press('ok', 0.3); } else { await __press('ok', 0.05); await __step(0.35); } } return n; };
// jump to the start of an area with everything from earlier areas
window.startArea = async (n) => {
  newGame(); await __step(0.2); Game.modals.length = 0; Game.busy = 0; Game.timers = []; Game.fade = 0; Game.fadeTo = 0;
  const f = { libro: n <= 3 ? 1 : 0, quest: 1, named: 1, area1Done: 1, metCide: 1, rocinante: 1, cellarDone: 1, gateOpen: 1 };
  if (n > 2) Object.assign(f, { area2Done: 1, metCide2: 1, knighted: 1, vigilDone: 1, dinner: 1, gotBalsamo: 1 });
  if (n > 3) Object.assign(f, { area3Done: 1, sancho: 1, canCharge: 1, bossDone: 1, packed: 1, sanchicaGame: 1, signFixed: 1, millsStopped: 1 });
  if (n > 4) Object.assign(f, { area4Done: 1, flocksDone: 1, barberFell: 1, kitDone: 1, argued: 1, rainStop: 1, metCide4: 1 });
  if (n > 7) Object.assign(f, { area7Done: 1, boughtFruit: 1, sawPress: 1, challenge: 1, duelDone: 1, vowDone: 1 });
  if (n > 6) Object.assign(f, { area6Done: 1, heardDulcinea: 1, familySolved: 1, churchFound: 1, trickDone: 1, metCide6: 1 });
  if (n > 5) Object.assign(f, { area5Done: 1, metAllPresos: 1, freed: 1, ambushDone: 1, gateOpen5: 1, ginesDone: 1, metCide5: 1 });
  Object.assign(Game.flags, f);
  Object.assign(Game.inv, { lanza: 1, escudo: 1, espada: 1, coraza: 1, botas: 1, guantes: 1, balsamo: 3 }, n > 4 ? { mambrino: 1 } : { yelmoCarton: 1 });
  Game.libro = n <= 3 ? makeLibro() : null; Game.maxHearts = 6 + (n > 2 ? 2 : 0) + (n > 4 ? 0 : 0); Game.hearts = Game.maxHearts;
  await goTo(n + 'A', 24, 196, 'right'); await __step(1); await advAll(); Game.toasts = [];
  return Game.scrId;
};
// fill a word-tile puzzle with the given tile indexes
window.tiles = async (idxs) => { const m = Game.modals[Game.modals.length - 1]; for (const i of idxs) { m.sel = i; await __press('ok', 0.1); } await __step(0.6); };
// stand at (x, y) facing dir and press SPACE, then answer any menus with idxs
window.talk = async (x, y, dir, idxs = []) => { await goto(x, y, dir); await use(); await answer(idxs); };
// battle bot: obeys the shouted command (ataca/defiende/esquiva/espera) for up to `sec` seconds or until done()
window.fight = async (sec = 60, done = () => false, home = null) => {
  const P = Game.player, log = { cmds: {}, hurt: 0 }; let hp = Game.hearts;
  const face = e => { const dx = e.x - P.x, dy = e.y - P.y; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'); };
  for (let t = 0; t < sec && !done(); t += 0.05) {
    if (Game.modals.length) { await __press('ok', 0.05); await __press('ok', 0.3); continue; }
    if (Game.hearts < hp) log.hurt += hp - Game.hearts; hp = Game.hearts;
    if (Game.hearts <= 2 && Game.inv.balsamo) { await __press('heal', 0.1); continue; }
    const foes = Game.ents.filter(e => e.enemy && !e.dead && !e.passive), cmd = Game.cmd && !Game.cmd.done ? Game.cmd.id : null;
    if (cmd) log.cmds[cmd] = (log.cmds[cmd] || 0) + 0;
    const near = foes.slice().sort((a, b) => Math.hypot(a.x - P.x, a.y - P.y) - Math.hypot(b.x - P.x, b.y - P.y));
    const want = id => near.find(e => e.want && e.want() === id);
    let keys = {};
    if (cmd === 'ataca' || (!cmd && want('ataca'))) {
      const e = want('ataca') || near[0];
      if (e) { const d = Math.hypot(e.x - P.x, e.y - P.y); P.dir = face(e); if (d < 38) { await __press('attack', 0.05); continue; } keys[P.dir] = true; }
    } else if (cmd === 'defiende') { const e = want('defiende') || near[0]; if (e) P.dir = face(e); keys = { shield: true }; }
    else if (cmd === 'esquiva') { const e = want('esquiva') || near[0]; const away = e ? { left: 'right', right: 'left', up: 'down', down: 'up' }[face(e)] : 'down'; window.__pressHold = 1; await __step(0.02, { [away]: true }); await __press('dodge', 0.05); continue; }
    else if (cmd === 'espera') { }
    else if (home && Math.hypot(home[0] - P.x, home[1] - P.y) > 30) { const dx = home[0] - P.x, dy = home[1] - P.y; keys[Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')] = true; }
    if (cmd) log.cmds[cmd] = 1 + (log.cmds[cmd] || 0);
    await __step(0.05, keys);
  }
  log.obey = { ...Game.obey }; return log;
};
// contact sheet: draw each screen (player at its respawn point) into one overlay image, for eyeballing
window.sheet = async (ids, cols = 3, sc = 0.5) => {
  const src = ctx.canvas, W = src.width * sc, H = src.height * sc, c = document.createElement('canvas');
  c.width = cols * W; c.height = Math.ceil(ids.length / cols) * H; const x = c.getContext('2d'); x.imageSmoothingEnabled = true;
  for (let i = 0; i < ids.length; i++) {
    const S = SCREENS[ids[i]], r = S.respawn || [256, 200, 'down'];
    loadScreen(ids[i], ...r); Game.modals.length = 0; await __step(0.3); Game.modals.length = 0; Game.toasts = []; await __step(0.05);
    x.drawImage(src, (i % cols) * W, Math.floor(i / cols) * H, W, H);
    x.fillStyle = '#000'; x.fillRect((i % cols) * W, Math.floor(i / cols) * H, 34, 14); x.fillStyle = '#ff0'; x.font = '12px monospace'; x.fillText(ids[i], (i % cols) * W + 3, Math.floor(i / cols) * H + 11);
  }
  unsheet(); c.id = 'sheet'; c.style.cssText = 'position:fixed;left:0;top:0;z-index:9999;background:#000;max-width:100vw;max-height:100vh'; document.body.appendChild(c);
};
window.unsheet = () => { const o = document.getElementById('sheet'); if (o) o.remove(); };
// poke everything: on each screen, talk to / examine every entity and press through what follows.
// Reports script errors, text that looks broken (leftover braces, undefined, NaN), and very long boxes.
window.pokeAll = async (ids) => {
  const errs = [], odd = [], seen = new Set(); let n = 0;
  const origErr = console.error; console.error = (...a) => { errs.push(String(a[0] && a[0].stack || a[0]).split('\n').slice(0, 2).join(' | ')); origErr(...a); };
  const check = (who, s) => { if (!s) return; const t = String(s).replace(/\{[^{}|]+(\|[^{}]+)?\}/g, ''); if (/[{}]|undefined|NaN|\$\{/.test(t)) odd.push(who + ': ' + t.slice(0, 90)); };
  for (const id of ids) {
    const S = SCREENS[id], r = S.respawn || [256, 200, 'down'];
    loadScreen(id, ...r); Game.modals.length = 0; await __step(0.1);
    const list = [...Game.ents, ...followers()].filter(e => (e.look || e.talk) && !(e.hidden && e.hidden()) && !e.enemy);
    for (let i = 0; i < list.length; i++) {
      const flags = JSON.stringify(Game.flags), inv = JSON.stringify(Game.inv), coins = Game.coins, hearts = [Game.hearts, Game.maxHearts];
      loadScreen(id, ...r); Game.modals.length = 0; Game.busy = 0; await __step(0.05);
      const fresh = [...Game.ents, ...followers()].filter(e => (e.look || e.talk) && !(e.hidden && e.hidden()) && !e.enemy)[i];
      if (!fresh) continue;
      n++; runScript(fresh.talk || fresh.look);
      for (let k = 0; k < 80 && (Game.modals.length || Game.busy); k++) {
        const m = Game.modals[Game.modals.length - 1];
        if (!m) { await __step(0.2); continue; }
        if (m.es !== undefined) { check(id + '/' + (fresh.id || fresh.kind), m.es); check(id + '/' + (fresh.id || fresh.kind) + ' en', m.en); const key = m.es; if (!seen.has(key)) { seen.add(key); if (m.esL && m.esL.length > 5) odd.push(id + ' LONG(' + m.esL.length + '): ' + m.es.slice(0, 60)); } }
        if (m.picked) { m.resolve(null); await __step(0.1); continue; }
        if (m.sel !== undefined && m.es === undefined) { m.sel = 0; await __press('ok', 0.2); continue; }
        await __press('ok', 0.05); await __step(0.25);
      }
      Game.modals.length = 0; Game.busy = 0; Game.flags = JSON.parse(flags); Game.inv = JSON.parse(inv); Game.coins = coins; [Game.hearts, Game.maxHearts] = hearts;
    }
  }
  console.error = origErr; loadScreen(ids[0], ...(SCREENS[ids[0]].respawn || [256, 200, 'down'])); Game.modals.length = 0;
  return { poked: n, errs, odd };
};
'harness ready';
