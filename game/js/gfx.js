'use strict';
// Game graphics built on design-board/art.js: room tiles, props, icons, character frames.

const memo = (fn) => { const c = new Map(); return (...a) => { const k = JSON.stringify(a); if (!c.has(k)) c.set(k, fn(...a)); return c.get(k); }; };
const _half = new WeakMap();
function half(s) {
  if (_half.has(s)) return _half.get(s);
  let h;
  if (!s.g || !s.g.length) { const c = document.createElement('canvas'); c.width = s.w / 2; c.height = s.h / 2; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(s._c, 0, 0, s.w / 2, s.h / 2); h = { w: s.w / 2, h: s.h / 2, g: [], _c: c }; }
  else h = half0(s);
  _half.set(s, h); return h;
}
function half0(s) { return paint(Math.ceil(s.w / 2), Math.ceil(s.h / 2), p => { for (let y = 0; y < s.h; y += 2) for (let x = 0; x < s.w; x += 2) if (s.g[y][x]) p.px(x / 2, y / 2, s.g[y][x]); }, false); }
function crop(s, x0, y0, w, h) { return paint(w, h, p => { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = s.g[y0 + y] && s.g[y0 + y][x0 + x]; if (c) p.px(x, y, c); } }, false); }

// ================= ROOM THEMES =================
const THEMES = {
  library: { floor: '#8b5a2b', wall: '#7a5a3a', panel: '#5a3a22', top: '#3a2618', kind: 'planks' },
  kitchen: { floor: '#b5543a', floor2: '#a8482f', wall: '#e8dcc4', panel: '#b8a888', top: '#6a5a48', kind: 'tiles' },
  attic: { floor: '#6b4a30', wall: '#5a4030', panel: '#3a2a20', top: '#2a1c14', kind: 'planks' },
  cellar: { floor: '#7a7068', wall: '#5a524a', panel: '#46403a', top: '#24201c', kind: 'stone' },
};
const VILLAGE_PAL = { g1: '#a8b062', g1b: '#9ea85a', g2: '#6f7a3a', g3: '#d4d890', path: '#e6d2a2', pathD: '#b89e6e', pathL: '#f4e6c4', flower: ['#e86a8a', '#ffffff', '#f5c542', '#8ab4ff'] };

function wallFace(p, ox, oy, th, row) {
  // two rows of wall face; row 0 upper, row 1 lower (with wainscot + baseboard)
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    let c = hash(ox + x >> 2, oy + y >> 2, 3) > 0.8 ? shade(th.wall, 0.05) : th.wall;
    if (row === 1 && y >= 12) c = (x % 16 === 0) ? shade(th.panel, -0.25) : (y === 12 ? shade(th.panel, 0.25) : th.panel);
    if (row === 1 && y >= 28) c = shade(th.panel, -0.35);
    if (row === 0 && y < 3) c = shade(th.wall, -0.3);
    p.px(ox + x, oy + y, c);
  }
}
function wallTop(p, ox, oy, th) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p.px(ox + x, oy + y, (x + y) % 9 === 0 ? shade(th.top, 0.12) : th.top);
}
function floorTile(p, ox, oy, th) {
  if (th.kind === 'planks') groundFloor(p, ox, oy, th.floor);
  else if (th.kind === 'stone') groundStone(p, ox, oy, th.floor);
  else for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p.px(ox + x, oy + y, (x % 16 === 0 || y % 16 === 0) ? shade(th.floor, -0.3) : (((x >> 4) + (y >> 4)) % 2 ? th.floor : th.floor2) );
}
function shelfFace(p, ox, w, seed) {
  // bookshelf across rows 0-1 (64px tall)
  p.sRect(ox, 2, w, 62, '#5a3418', 0.6);
  for (let r = 0; r < 3; r++) {
    const sy = 6 + r * 19;
    p.rect(ox + 3, sy, w - 6, 15, '#24160e');
    for (let x = ox + 4; x < ox + w - 4; x += 3 + (hash(x, r, seed) > 0.7 ? 1 : 0)) {
      const h = 9 + Math.floor(hash(x, r, seed + 1) * 6), c = ['#a8322d', '#2f5d8a', '#5b8a4a', '#d8b25a', '#6b2a6b', '#c96f4a', '#3a3a4a'][Math.floor(hash(x, r, seed + 2) * 7)];
      p.sRect(x, sy + 15 - h, 3, h, c, 0.6); p.px(x + 1, sy + 17 - h, GOLD);
    }
    p.rect(ox + 2, sy + 15, w - 4, 3, '#7a4a28'); p.rect(ox + 2, sy + 15, w - 4, 1, '#9a6a3a');
  }
}
function windowFace(p, ox, w) {
  p.sRect(ox + 4, 8, w - 8, 44, '#e8dcc4', 0.5);
  for (let y = 12; y < 48; y++) { const t = (y - 12) / 36; p.rect(ox + 8, y, w - 16, 1, mix('#6a6aa8', '#f4a868', t)); }
  p.ell(ox + w / 2, 46, 7, 5, '#ffe08a');
  p.rect(ox + w / 2 - 1, 12, 2, 36, '#6b4a2a'); p.rect(ox + 8, 29, w - 16, 2, '#6b4a2a');
  p.sRect(ox + 2, 6, 7, 50, '#a8322d'); p.sRect(ox + w - 9, 6, 7, 50, '#a8322d');
  p.rect(ox + 2, 4, w - 4, 3, '#5a3a22');
}
function fireplaceFace(p, ox, w) {
  p.sRect(ox, 0, w, 64, '#8a7e70', 0.7);
  for (let y = 4; y < 64; y += 8) for (let x = ox + ((y / 8) % 2) * 6; x < ox + w; x += 12) p.rect(x, y, 1, 7, '#6a6054');
  for (let y = 4; y < 64; y += 8) p.rect(ox, y, w, 1, '#6a6054');
  p.rect(ox + 10, 24, w - 20, 40, '#1a1210'); p.ell(ox + w / 2, 24, (w - 20) / 2, 8, '#1a1210');
  p.sRect(ox - 2, 18, w + 4, 6, '#5a4a40');
}
function cupboardFace(p, ox, w) {
  p.sRect(ox + 2, 6, w - 4, 52, '#7a4a28', 0.6);
  for (const sy of [20, 38]) p.rect(ox + 4, sy, w - 8, 3, '#5a3418');
  for (let x = ox + 7; x < ox + w - 6; x += 10) { p.sEll(x, 14, 4, 4, '#f2ead8', 0.5); p.ell(x, 14, 2, 2, '#2f5d8a'); p.sRect(x - 3, 28, 6, 8, '#c46a3a'); }
  for (let x = ox + 6; x < ox + w - 6; x += 8) p.sEll(x, 50, 3, 2, '#d9a441');
}
function beamFace(p, ox, w) { for (let x = ox; x < ox + w; x += 32) p.sRect(x + 12, 0, 8, 64, '#3a2a20'); p.sRect(ox, 0, w, 6, '#3a2a20'); }
function stairsUp(p, ox, w) { p.rect(ox, 0, w, 64, '#1a120c'); for (let i = 0; i < 6; i++) p.sRect(ox + 2, 64 - 10 - i * 10, w - 4, 6, shade('#8b6a44', -i * 0.08), 0.6); }
function stairsDown(p, ox, oy, w) { p.rect(ox, oy, w, 32, '#120c08'); for (let i = 0; i < 4; i++) p.sRect(ox + 2, oy + i * 8, w - 4, 5, shade('#8b6a44', -0.1 - i * 0.12), 0.6); }

const WALL_FEATURES = {}; // extra wall decorations registered by area files
// interior screen ground: map chars: '#' wall, '.' floor, ',' rug, 'S' shelf, 'W' window, 'F' fireplace, 'H' cupboard,
// 'B' attic beams, 'P' puzzle shelf, 'X' door (top), 'u' stairs up (top opening), 'v' stairs down (bottom opening), 'd' side opening
function buildInterior(map, th) {
  return paint(512, 384, p => {
    for (let r = 0; r < 12; r++) for (let c = 0; c < 16; c++) {
      const ch = map[r][c], ox = c * T, oy = r * T;
      if (r <= 1) { if (ch === '#' && (c === 0 || c === 15)) wallTop(p, ox, oy, th); else wallFace(p, ox, oy, th, r); continue; }
      if (ch === '#') { wallTop(p, ox, oy, th); continue; }
      floorTile(p, ox, oy, th);
      if (ch === 'v') stairsDown(p, ox, oy, 32);
    }
    // features in the top wall (runs of the same letter in row 1)
    const row = map[1];
    for (let c = 0; c < 16;) {
      let e = c; while (e < 16 && row[e] === row[c]) e++;
      const ch = row[c], ox = c * T, w = (e - c) * T;
      if (ch === 'S' || ch === 'P') shelfFace(p, ox, w, c * 7 + 1);
      if (ch === 'W') windowFace(p, ox, w);
      if (ch === 'F') fireplaceFace(p, ox, w);
      if (ch === 'H') cupboardFace(p, ox, w);
      if (ch === 'B') beamFace(p, ox, w);
      if (ch === 'u') stairsUp(p, ox, w);
      if (WALL_FEATURES[ch]) WALL_FEATURES[ch](p, ox, w);
      c = e;
    }
    // rug
    const rug = []; for (let r = 0; r < 12; r++) for (let c = 0; c < 16; c++) if (map[r][c] === ',') rug.push([c, r]);
    if (rug.length) {
      const xs = rug.map(q => q[0]), ys = rug.map(q => q[1]);
      const x0 = Math.min(...xs) * T + 4, y0 = Math.min(...ys) * T + 4, x1 = (Math.max(...xs) + 1) * T - 4, y1 = (Math.max(...ys) + 1) * T - 4;
      p.rect(x0, y0, x1 - x0, y1 - y0, th.rug || '#8a2a2a');
      p.rect(x0 + 4, y0 + 4, x1 - x0 - 8, 2, GOLD); p.rect(x0 + 4, y1 - 6, x1 - x0 - 8, 2, GOLD); p.rect(x0 + 4, y0 + 4, 2, y1 - y0 - 8, GOLD); p.rect(x1 - 6, y0 + 4, 2, y1 - y0 - 8, GOLD);
      for (let y = y0 + 12; y < y1 - 10; y += 10) for (let x = x0 + 14; x < x1 - 12; x += 14) { p.px(x, y, '#c9a227'); p.px(x + 1, y + 1, '#c9a227'); p.px(x - 1, y + 1, '#c9a227'); p.px(x, y + 2, '#c9a227'); }
    }
    // soft shadow under the top wall
    for (let x = 0; x < 512; x++) for (let y = 64; y < 70; y++) if (p.get(x, y)) p.px(x, y, shade(p.get(x, y), -0.25 + (y - 64) * 0.04));
  }, false);
}

// exterior chars: '.' theme ground, '=' path, ',' flowers, ':' straw/dirt, 'c' cobble, 'g' grass
function buildExterior(map, theme, palIn) {
  const pal = palIn || VILLAGE_PAL;
  return paint(512, 384, p => {
    for (let r = 0; r < 12; r++) for (let c = 0; c < 16; c++) {
      const ch = map[r][c], ox = c * T, oy = r * T;
      const base = ch === '.' ? theme : ch;
      if (base === 'x') { p.rect(ox, oy, 32, 32, '#140e0a'); for (let i = 0; i < 6; i++) p.rect(ox + hash(i, ox, oy) * 28, oy + hash(oy, i, ox) * 28, 3, 2, '#2a1e16'); }
      else if (base === 'w') groundWater(p, ox, oy, { water: pal.water || '#3a8ad8' });
      else if (base === 'b') { groundWater(p, ox, oy, { water: pal.water || '#3a8ad8' }); p.sRect(ox, oy + 2, 32, 28, '#8b6a44', 0.6); for (let x = ox + 4; x < ox + 32; x += 6) p.line(x, oy + 3, x, oy + 28, '#6b4a2a'); }
      else if (base === 'a') { for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) { const n = hash(ox + x >> 1, oy + y >> 1, 21), m = hash(ox + x, oy + y, 22); p.px(ox + x, oy + y, m > 0.97 ? '#c8b07a' : n > 0.7 ? '#efdca8' : '#e6d29c'); } }
      else if (base === '=') groundPath(p, ox, oy, pal);
      else if (base === ',') groundFlowers(p, ox, oy, pal, 5);
      else if (base === 'g') groundGrass(p, ox, oy, pal, 5);
      else if (base === 'c') cobble(p, ox, oy);
      else dirt(p, ox, oy);
    }
    // rocky lips around chasms
    for (let r = 0; r < 12; r++) for (let c = 0; c < 16; c++) if (map[r][c] === 'x') { if (c > 0 && map[r][c - 1] !== 'x') p.rect(c * T, r * T, 3, 32, '#5a4a3a'); if (c < 15 && map[r][c + 1] !== 'x') p.rect(c * T + 29, r * T, 3, 32, '#5a4a3a'); }
    pathEdges(p, map.map(r => r.replace(/[^=]/g, '.')), pal);
  }, false);
}
function dirt(p, ox, oy) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const n = hash(ox + x >> 2, oy + y >> 2, 11), m = hash(ox + x, oy + y, 12);
    p.px(ox + x, oy + y, m > 0.96 ? '#a8844a' : n > 0.7 ? '#d4b078' : n < 0.2 ? '#bf9a60' : '#c9a46a');
  }
  for (let i = 0; i < 3; i++) { const x = ox + 3 + hash(i, ox, oy) * 24, y = oy + 3 + hash(oy, i, ox) * 24; p.line(x, y, x + 3, y - 1, '#e8c860'); }
}
function cobble(p, ox, oy) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const bx = (x + (Math.floor((oy + y) / 8) % 2) * 5) % 10, m = (oy + y) % 8 === 7 || bx === 9;
    p.px(ox + x, oy + y, m ? '#a89880' : (((oy + y) % 8 === 0 || bx === 0) ? '#e8dcc4' : (hash(ox + x >> 3, oy + y >> 3, 6) > 0.6 ? '#d4c6aa' : '#dccfb4')));
  }
}

// ================= PROPS =================
const SPR = {
  armchair: () => paint(32, 44, p => { p.sRect(4, 2, 24, 26, '#8a2a2a'); p.sEll(16, 4, 12, 4, '#8a2a2a'); for (const [x, y] of [[10, 10], [16, 10], [22, 10], [13, 18], [19, 18]]) p.px(x, y, GOLD); p.sRect(2, 18, 6, 18, '#6b2020'); p.sRect(24, 18, 6, 18, '#6b2020'); p.sRect(6, 24, 20, 12, '#a83232'); p.sRect(4, 36, 3, 6, '#4a2e1c'); p.sRect(25, 36, 3, 6, '#4a2e1c'); }),
  table: (w = 64) => paint(w, 40, p => { p.sRect(2, 6, w - 4, 18, '#7a4a28'); p.line(4, 8, w - 5, 8, '#9a6a3a'); p.sRect(4, 24, 4, 14, '#5a3418'); p.sRect(w - 8, 24, 4, 14, '#5a3418'); p.rect(4, 24, w - 8, 2, '#4a2a14'); }),
  candle: () => paint(10, 16, p => { p.sEll(5, 13, 4, 2, '#c9a227', 1.2); p.sRect(3, 5, 4, 8, '#f4efe2', 0.5); p.line(4, 7, 4, 10, '#d9d0c0'); }),
  bookPile: (seed = 1) => paint(32, 24, p => { for (let i = 0; i < 5; i++) { const c = ['#a8322d', '#2f5d8a', '#5b8a4a', '#d8b25a', '#6b2a6b'][(i + seed) % 5], x = 4 + hash(i, seed, 3) * 6, w = 18 + hash(i, seed, 4) * 6; p.sRect(x, 18 - i * 4, w, 5, c, 0.8); p.rect(x + w - 2, 19 - i * 4, 1, 3, '#f2ead8'); } p.sRect(20, 14, 10, 8, '#7a4a28'); }),
  page: () => paint(18, 14, p => { p.sPoly([[1, 3], [15, 1], [17, 11], [3, 13]], '#f4efe2', 0.5); for (const y of [5, 8]) p.line(4, y + 0.5, 14, y - 1, '#8a7a6a'); p.px(5, 10, '#a8322d'); }),
  stool: () => paint(24, 24, p => { p.sEll(12, 8, 10, 4, '#8b5a2b'); for (const x of [5, 18]) p.sRect(x, 9, 3, 13, '#5a3418'); }),
  pot: () => paint(32, 30, p => { p.line(6, 2, 16, 10, '#3a3a3a'); p.line(26, 2, 16, 10, '#3a3a3a'); p.sEll(16, 18, 12, 9, '#3a3a40', 1.2); p.sEll(16, 11, 10, 3, '#5a5a60'); p.ell(16, 11, 8, 2, '#a8682a'); p.px(12, 10, '#e8a050'); }),
  broom: () => paint(16, 48, p => { p.sLine(8, 2, 8, 32, WOOD, 2); p.sPoly([[5, 30], [11, 30], [14, 46], [2, 46]], '#d8b25a'); for (const x of [4, 7, 10]) p.line(x + 1, 33, x, 45, '#a8843a'); }),
  bread: () => paint(24, 14, p => { p.sEll(12, 8, 10, 5, '#c8883a'); p.sEll(12, 6, 8, 3, '#dba050'); for (const x of [8, 12, 16]) p.line(x - 1, 4, x + 1, 8, '#9a5a22'); }),
  jar: (c = '#c46a3a') => paint(32, 40, p => { p.sEll(16, 24, 12, 14, c); p.sRect(10, 4, 12, 7, shade(c, -0.1)); p.sEll(16, 4, 7, 2.4, shade(c, -0.4)); for (const y of [18, 28]) p.line(6, y, 26, y, shade(c, -0.2)); p.px(9, 16, shade(c, 0.4)); p.px(10, 15, shade(c, 0.4)); }),
  chestC: () => ITEMS.cofre, chestO: () => ITEMS.cofreAbierto,
  box: (lid = '#a0805a') => paint(32, 30, p => { p.sRect(2, 6, 28, 22, '#8b6a44'); p.sRect(1, 3, 30, 6, lid); p.line(2, 14, 29, 14, '#6b4a2a'); p.line(2, 22, 29, 22, '#6b4a2a'); }),
  web: () => paint(32, 32, p => { for (let i = 0; i < 4; i++) p.line(0, 0, 31 - i * 10, i * 10, '#d9d0c0'); for (const r of [8, 16, 24]) for (let a = 0; a <= 90; a += 6) p.px(Math.cos(a * Math.PI / 180) * r, Math.sin(a * Math.PI / 180) * r, '#c9c0b0'); }, false),
  barrel: () => PROP.barrel(),
  crate: () => paint(32, 30, p => { p.sRect(2, 4, 28, 24, '#8b6a44'); p.line(3, 5, 28, 26, '#6b4a2a', 2); p.rect(2, 4, 28, 2, '#a0805a'); }),
  torch: (f = 0) => paint(12, 22, p => { p.sRect(4, 10, 4, 12, '#5a3a22'); p.sRect(3, 8, 6, 3, '#6f7680'); p.sEll(6, 6 - f, 3.5, 4.5 + f, '#ff9a2a', 0.6); p.ell(6, 7 - f, 2, 2.6, '#ffe08a'); }, false),
  secretDoor: () => paint(32, 64, p => { p.rect(0, 0, 32, 64, '#5a3418'); p.rect(3, 6, 26, 58, '#0c0806'); for (let i = 0; i < 5; i++) p.sRect(5, 62 - 12 - i * 10, 22, 6, shade('#6b5a48', -0.15 - i * 0.12), 0.6); }, false),
  door: (open) => paint(32, 64, p => { p.sRect(0, 4, 32, 60, '#5a3418'); if (open) { stairsUp(p, 3, 26); return; } p.sRect(3, 8, 26, 56, '#8b5a2b', 0.8); for (const x of [10, 17, 24]) p.line(x, 9, x, 62, '#6b3f22'); p.sRect(20, 34, 5, 6, '#c9a227', 1.3); p.rect(22, 37, 1, 2, '#1a1210'); }, false),
  bars: () => paint(64, 32, p => { for (let x = 4; x < 64; x += 8) p.sRect(x, 0, 3, 32, '#6f7680', 1.3); p.sRect(0, 10, 64, 3, '#5c626c', 1.2); }),
  fire: (f) => paint(40, 26, p => { for (let i = 0; i < 4; i++) { const x = 6 + i * 9, h = 10 + ((i + f) % 3) * 4; p.sEll(x, 24 - h / 2, 4, h / 2, '#ff7a2a', 0.5); p.ell(x, 25 - h / 3, 2, h / 3, '#ffd84a'); } p.sRect(4, 22, 32, 4, '#4a2e1c'); }, false),
  stable: () => paint(224, 112, p => {
    p.sRect(0, 30, 224, 82, '#8b5a2b', 0.7);
    for (let x = 0; x < 224; x += 8) p.line(x, 31, x, 111, '#6b3f22');
    p.sPoly([[-6, 34], [230, 34], [214, 2], [10, 2]], '#b5543a');
    for (let y = 6; y < 34; y += 6) for (let x = 6 + (y % 12 ? 6 : 0); x < 220; x += 12) if (p.get(x, y)) p.sEll(x, y, 6, 3, '#c4644a');
    p.sRect(20, 52, 88, 60, '#2a1a10', 0.4); p.rect(20, 52, 88, 4, '#4a2e1c'); for (const x of [18, 62, 106]) p.sRect(x, 46, 6, 66, '#5a3418');
    p.sRect(150, 58, 52, 26, '#6b3f22'); p.rect(154, 62, 44, 18, '#2a1a10');
  }),
  wallLance: () => paint(12, 64, p => { p.sLine(6, 6, 6, 62, WOOD, 2); p.sPoly([[3, 8], [9, 8], [6, 0]], STEEL, 1.2); p.sRect(2, 20, 8, 3, '#5a3418'); p.sRect(2, 46, 8, 3, '#5a3418'); }),
  hay: () => paint(40, 32, p => { p.sEll(20, 20, 18, 11, '#e0bb62'); for (let i = 0; i < 18; i++) { const x = 4 + hash(i, 1, 33) * 32, y = 10 + hash(i, 2, 33) * 18; p.line(x, y, x + 3, y - 2, i % 2 ? '#c89a3a' : '#f5d878'); } }),
  trough: () => paint(64, 26, p => { p.sRect(2, 6, 60, 18, '#8a8278'); p.rect(6, 9, 52, 8, '#3a6aa0'); p.line(8, 11, 20, 11, '#8ab4ff'); p.line(34, 13, 46, 13, '#8ab4ff'); }),
  hen: (f = 0) => paint(18, 18, p => { p.sEll(8, 11, 6, 4.5, '#f2ead8', 0.7); p.sEll(13, 6 + f, 3, 3, '#f2ead8', 0.7); p.sPoly([[15, 6 + f], [18, 7 + f], [15, 8 + f]], '#e8b84a'); p.px(13, 4 + f, '#c43a2e'); p.px(14, 4 + f, '#c43a2e'); p.px(14, 6 + f, '#1a1a1a'); p.line(6, 15, 6, 17, '#e8b84a'); p.line(10, 15, 10, 17, '#e8b84a'); p.sEll(4, 9, 2, 3, '#e8dcc4'); }),
  houseWall: (w = 512) => paint(w, 96, p => { p.sRect(0, 8, w, 88, '#f2ead8', 0.6); for (let i = 0; i < w / 6; i++) p.px(hash(i, 1, 9) * w, 12 + hash(i, 2, 9) * 80, '#e0d6c0'); p.sRect(0, 0, w, 10, '#b5543a'); for (let x = 0; x < w; x += 10) p.sEll(x + 5, 6, 5, 4, '#c4644a'); p.sRect(0, 88, w, 8, '#c9bca0', 0.5); }),
  houseDoor: () => paint(40, 56, p => { p.sRect(0, 0, 40, 56, '#d9ccb0', 0.5); p.sRect(4, 6, 32, 50, '#6b4a2a'); p.sEll(20, 8, 16, 6, '#6b4a2a'); for (const x of [12, 20, 28]) p.line(x, 6, x, 55, '#4a2e1c'); p.px(30, 32, GOLD); }),
  bigHouse: (wall = '#f2ead8', roof = '#b5543a', seed = 1) => paint(128, 112, p => {
    p.sRect(6, 36, 116, 76, wall, 0.6);
    for (let i = 0; i < 40; i++) p.px(8 + hash(i, 1, seed) * 110, 40 + hash(i, 2, seed) * 68, shade(wall, -0.06));
    p.sPoly([[0, 40], [128, 40], [112, 4], [16, 4]], roof);
    for (let y = 9; y < 40; y += 6) for (let x = 8 + (y % 12 > 5 ? 6 : 0); x < 124; x += 12) if (p.get(x, y)) p.sEll(x, y, 6, 3.4, shade(roof, 0.1));
    p.sRect(50, 70, 28, 42, '#6b4a2a'); p.sEll(64, 70, 14, 7, '#6b4a2a'); for (const x of [57, 64, 71]) p.line(x, 66, x, 111, '#4a2e1c'); p.px(73, 92, GOLD);
    for (const x of [16, 92]) { p.sRect(x, 56, 20, 22, '#3a4a5a', 0.5); p.line(x + 10, 56, x + 10, 77, wall); p.line(x, 66, x + 19, 66, wall); p.sRect(x - 3, 52, 4, 28, '#2f6a3a'); p.sRect(x + 19, 52, 4, 28, '#2f6a3a'); p.sRect(x - 2, 78, 24, 4, '#d4c9b0'); p.sEll(x + 10, 80, 9, 3, '#c43a2e'); p.px(x + 6, 78, '#ffffff'); p.px(x + 14, 78, '#f5c542'); }
    p.sRect(98, 0, 12, 18, '#c9c0b0');
  }),
  well: () => PROP.well(), olive: () => PROP.olive(), bush: () => PROP.bush({ bush: '#5f7a32' }), sign: () => PROP.sign({}),
  mojon: () => PROP.mojon(), fence: () => PROP.fence({ fence: '#8b6a44' }), rock: () => PROP.rock({ rock: '#9a8a78' }),
  bench: () => paint(64, 24, p => { p.sRect(2, 4, 60, 6, '#8b6a44'); p.sRect(2, 12, 60, 5, '#7a5a3a'); for (const x of [6, 54]) p.sRect(x, 16, 4, 8, '#5a3a22'); }),
  cart: () => paint(72, 56, p => { p.sRect(4, 14, 56, 22, '#8b6a44'); for (let x = 8; x < 60; x += 8) p.line(x, 15, x, 35, '#6b4a2a'); p.sLine(60, 30, 72, 26, '#6b4a2a', 3); for (const x of [16, 48]) { p.sEll(x, 42, 11, 11, '#6b4a2a'); p.ell(x, 42, 8, 8, '#4a2e1c'); p.sEll(x, 42, 3, 3, '#8b6a44'); for (let a = 0; a < 6; a++) p.line(x, 42, x + Math.cos(a) * 8, 42 + Math.sin(a) * 8, '#8b6a44'); } p.sRect(8, 4, 44, 12, '#d8b25a'); }),
  flowerpot: () => paint(16, 22, p => { p.sPoly([[3, 12], [13, 12], [11, 21], [5, 21]], '#c46a3a'); p.sEll(8, 9, 6, 4, '#4f8a32'); for (const [x, y, c] of [[5, 7, '#e85a8a'], [10, 6, '#f5c542'], [8, 10, '#e85a8a']]) p.px(x, y, c); }),
  path: () => null,
};
const sprite = memo((name, ...a) => SPR[name](...a));

// ================= ICONS (journal & pickups) =================
const ICON = {};
function iconFor(id) {
  if (ICON[id]) return ICON[id];
  const I = ITEMS, mk = fn => paint(32, 32, fn);
  const fit = s => s.w > 34 || s.h > 34 ? half(s) : s;
  const table = {
    libro: () => mk(p => { p.sRect(5, 4, 22, 26, '#a8322d'); p.rect(24, 6, 3, 22, '#f2ead8'); p.rect(5, 4, 3, 26, '#7a2020'); p.sEll(16, 15, 4, 4, GOLD, 1.2); p.px(10, 8, '#e8706a'); }),
    pagina: () => mk(p => { p.sPoly([[5, 4], [25, 2], [28, 28], [7, 30]], '#f4efe2', 0.5); for (let y = 9; y < 26; y += 4) p.line(9, y, 24, y - 1, '#8a7a6a'); }),
    leer: () => fit(guideBook()), vela: () => mk(p => { p.sEll(16, 27, 10, 3.5, '#c9a227', 1.2); p.sRect(12, 10, 8, 16, '#f4efe2', 0.5); p.sEll(16, 6, 3, 5, '#ff9a2a', 0.5); p.ell(16, 7, 1.5, 2.5, '#ffe08a'); }),
    armadura: () => mk(p => { p.sPoly([[6, 6], [26, 6], [24, 24], [8, 24]], '#a2a7ae', 1.3); p.sEll(6, 8, 5, 4, '#a2a7ae', 1.3); p.sEll(26, 8, 5, 4, '#a2a7ae', 1.3); p.sRect(9, 24, 14, 6, '#5c616b', 1.2); p.line(13, 9, 13, 21, '#e8eef5'); for (let i = 0; i < 5; i++) p.px(10 + hash(i, 1, 5) * 12, 9 + hash(i, 2, 5) * 12, '#9a5a32'); }),
    coraza: () => mk(p => { p.sPoly([[7, 5], [25, 5], [23, 27], [9, 27]], '#a2a7ae', 1.3); p.line(16, 6, 16, 26, '#7a7f88'); p.line(12, 8, 12, 22, '#e8eef5'); p.px(9, 7, '#5c616b'); p.px(23, 7, '#5c616b'); }),
    yelmo: () => mk(p => { p.sEll(16, 16, 11, 10, '#8f949c', 1.3); p.rect(4, 17, 25, 12, null); p.sRect(4, 16, 24, 3, '#6f747c', 1.2); p.line(16, 5, 16, 10, '#b8bec6'); p.px(10, 10, '#ffffff'); }),
    escudo: () => I.adarga, lanza: () => I.lanza, espada: () => I.espada, yelmoCarton: () => I.yelmoCarton, carton: () => mk(p => { p.sRect(4, 8, 24, 18, '#c9a676', 0.6); p.line(4, 8, 27, 25, '#a8845a'); for (let x = 6; x < 26; x += 3) p.px(x, 10, '#a8845a'); }),
    botas: () => mk(p => { for (const x of [5, 17]) { p.sRect(x, 4, 8, 18, '#4a4a52', 1.2); p.sRect(x, 20, 12, 7, '#3a3a40', 1.2); p.sRect(x, 6, 8, 3, '#a2a7ae', 1.3); } }),
    guantes: () => mk(p => { for (const x of [4, 17]) { p.sRect(x, 12, 11, 14, '#a2a7ae', 1.3); for (let k = 0; k < 4; k++) p.sRect(x + k * 3, 5 + (k % 2), 2, 8, '#a2a7ae', 1.3); p.line(x + 1, 18, x + 9, 18, '#5c616b'); } }),
    caballero: () => portrait(quijote({ helmet: 'visor', noProp: true })),
    caballo: () => crop(horse({ coat: '#9c7a54', mane: '#5a4632', skinny: true }), 32, 0, 32, 32),
    rocin: () => crop(horse({ coat: '#9c7a54', mane: '#5a4632', skinny: true }), 32, 0, 32, 32),
    raton: () => mouse(true), ataca: () => mk(p => { p.sLine(5, 27, 22, 10, WOOD, 3); p.sPoly([[20, 8], [25, 13], [30, 2]], STEEL, 1.2); for (const [x, y] of [[28, 10], [24, 3], [30, 6]]) { p.px(x, y, '#ffd84a'); } }),
    defiende: () => I.adarga, estanteria: () => mk(p => shelfFace(p, 2, 28, 5)), silla: () => fit(SPR.armchair()), mesa: () => mk(p => { p.sRect(2, 8, 28, 10, '#7a4a28'); p.sRect(4, 18, 4, 12, '#5a3418'); p.sRect(24, 18, 4, 12, '#5a3418'); p.sRect(14, 2, 4, 6, '#f4efe2', 0.5); p.px(15, 0, '#ffd84a'); }),
    ventana: () => mk(p => { windowFace(p, -16, 64); }), amanecer: () => mk(p => { for (let y = 0; y < 32; y++) p.rect(0, y, 32, 1, mix('#6a6aa8', '#f4a868', y / 32)); p.ell(16, 26, 9, 8, '#ffe08a'); p.rect(0, 26, 32, 6, '#a8b062'); }),
    puerta: () => half(SPR.door(false)), llave: () => I.llave, desvan: () => mk(p => { p.sPoly([[2, 16], [16, 2], [30, 16]], '#b5543a'); p.sRect(6, 16, 20, 14, '#f2ead8', 0.6); p.sRect(12, 18, 8, 6, '#3a2a20'); }),
    sotano: () => mk(p => stairsDown(p, 2, 0, 28)), cocina: () => mk(p => { fireplaceFace(p, 2, 28); }),
    pan: () => I.pan, olla: () => fit(SPR.pot()), escoba: () => mk(p => { p.sLine(16, 1, 16, 18, WOOD, 2); p.sPoly([[12, 17], [20, 17], [25, 31], [7, 31]], '#d8b25a'); }),
    tinaja: () => I.tinaja, agua: () => mk(p => { p.sPoly([[16, 3], [25, 18], [7, 18]], '#4a8ad8'); p.sEll(16, 20, 9, 9, '#4a8ad8'); p.px(12, 18, '#ffffff'); p.px(12, 19, '#c8e0ff'); }),
    heno: () => fit(SPR.hay()), gallina: () => SPR.hen(0), antes: () => mk(p => { p.sPoly([[3, 16], [15, 5], [15, 12], [28, 12], [28, 20], [15, 20], [15, 27]], '#8a7a6a'); }),
    nombre: () => mk(p => { p.sRect(2, 8, 28, 16, '#f4efe2', 0.5); p.sEll(6, 16, 2, 2, '#a8322d'); for (const x of [11, 15, 19, 23]) p.rect(x, 14, 3, 4, '#2a1d17'); }),
    pozo: () => fit(PROP.well()), casa: () => half(PROP.house()), calle: () => mk(p => cobble(p, 0, 0)), camino: () => mk(p => groundPath(p, 0, 0, VILLAGE_PAL)), mojon: () => PROP.mojon(),
    ama: () => portrait(npcFrame('ama', 'down', 0)), sobrina: () => portrait(npcFrame('sobrina', 'down', 0)), tio: () => portrait(playerFrame({}, 'down', 0)),
    cura: () => portrait(npcFrame('cura', 'down', 0)), barbero: () => portrait(npcFrame('barbero', 'down', 0)), estudiante: () => portrait(npcFrame('sanson', 'down', 0)),
    ser: () => textIcon('SER'), articulos: () => textIcon('EL LA'), tuUsted: () => textIcon('TÚ'),
    buenosDias: () => mk(p => { p.sEll(16, 16, 9, 9, '#ffd84a', 0.8); for (let a = 0; a < 8; a++) p.line(16 + Math.cos(a * 0.785) * 11, 16 + Math.sin(a * 0.785) * 11, 16 + Math.cos(a * 0.785) * 14, 16 + Math.sin(a * 0.785) * 14, '#ffb03a'); }),
    hola: () => mk(p => { p.sRect(9, 12, 14, 14, '#eec39a'); for (let k = 0; k < 4; k++) p.sRect(9 + k * 3.6, 3 + (k % 2) * 2, 3, 10, '#eec39a'); p.sRect(3, 16, 7, 4, '#eec39a'); }),
    hasEncontrado: () => I.cofreAbierto, meLlamo: () => mk(p => { p.sRect(2, 8, 28, 16, '#f4efe2', 0.5); for (const x of [6, 10, 14, 18, 22]) p.rect(x, 14, 3, 4, '#2a1d17'); }),
    maravedi: () => I.maravedi, corazon: () => I.corazon, cuaderno: () => I.cuaderno,
  };
  ICON[id] = (table[id] || (() => textIcon('?')))();
  return ICON[id];
}
function textIcon(txt) {
  const c = document.createElement('canvas'); c.width = 32; c.height = 32; const x = c.getContext('2d');
  x.fillStyle = '#2f5d8a'; x.fillRect(1, 6, 30, 20); x.fillStyle = '#f2ead8'; x.font = '8px "Press Start 2P", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, 16, 17);
  return { w: 32, h: 32, _c: c, g: [] };
}

// ================= CHARACTER FRAMES =================
const NPC_PARAMS = {
  ama: { hat: 'scarf', hatC: '#c96f4a', hatQ: '#f2ead8', old: true, top: '#4a3b5c', lower: '#4a3b5c', skirt: true, apron: '#f2ead8', prop: 'broom' },
  sobrina: { hair: '#5a3a22', hairStyle: 'braid', blush: true, smile: true, top: '#5b8a4a', shirt: '#f2ead8', belt: '#c69c5d', lower: '#5b8a4a', skirt: true, prop: 'basket', basketFill: '#c43a2e' },
  cura: { hat: 'priest', hatC: '#24242c', hair: '#8a8a8a', glasses: true, old: true, top: '#2b2b33', lower: '#2b2b33', skirt: true, collar: true, belt: false, prop: 'book', propC: '#5a2a2a' },
  barbero: { hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', top: '#efe3c8', lower: '#5a4632', apron: '#f2ead8', stripes: '#a8322d', prop: 'scissors' },
  sanson: { hat: 'cap', hatC: '#1f1f26', tassel: '#c9a227', hair: '#7a4a2a', smile: true, top: '#1f1f26', lower: '#1f1f26', skirt: true, flare: 2, collar: true, belt: false, prop: 'book', propC: '#2f5d8a' },
  cide: { hat: 'turban', hatC: '#f4efe2', hatQ: '#2fa06a', skin: '#b07a52', beard: '#ece8de', beardStyle: 'long', old: true, top: '#2f5d8a', vest: '#c9a227', shirt: '#f4efe2', lower: '#2f5d8a', skirt: true, hem: '#c9a227', belt: '#c9a227', prop: 'quill' },
};
const npcFrame = memo((id, dir, step) => {
  const flip = dir === 'left';
  const s = person({ ...NPC_PARAMS[id], dir: (flip || dir === 'right') ? 'side' : dir, step });
  return flip ? flipX(s) : s;
});

// The player's look follows the armour they have found (a walking paper doll).
const ARMOUR = { c: '#a2a7ae', dark: '#5c616b', rust: '#9a5a32' };
function playerParams(inv, noProp) {
  const o = { headRx: 6.2, headRy: 8, top0: 8, torsoH: 14, legLen: 15, width: 6, armW: 3, legW: 3, skin: '#e8c39e', hair: '#c9c4ba', hairStyle: 'bald', beard: '#c9c4ba', beardStyle: 'pointed', old: true };
  if (inv.coraza) Object.assign(o, { armour: ARMOUR, top: '#7a6a58', lower: '#6b5a48' });
  else Object.assign(o, { top: '#f2ead8', lower: '#e8dfca', skirt: true, flare: 2, belt: false });
  o.feet = inv.botas ? '#4a4a52' : '#8b5a2b';
  o.greavesC = inv.botas ? ARMOUR.c : false;
  if (inv.guantes) o.gauntlets = '#a2a7ae';
  if (inv.mambrino) { o.hat = 'basin'; o.hatC = Game.view === 'S' ? '#d9a441' : '#f5c542'; o.glint = Game.view !== 'S'; }
  else if (inv.yelmoCarton) o.hat = 'visor';
  else if (inv.yelmo) { o.hat = 'visor'; o.noVisor = true; }
  else { o.hat = 'nightcap'; o.hatC = '#f2ead8'; o.hatQ = '#c43a2e'; }
  if (!noProp && inv.lanza) o.prop = 'lance';
  if (!noProp && inv.escudo) o.shield = { c: '#8b5a2b', rim: '#5a3a22', mark: 'stitch', boss: '#a07a3a' };
  if (!inv.lanza && !inv.escudo && !noProp) o.prop = 'candle';
  return o;
}
const invKey = inv => ['coraza', 'botas', 'guantes', 'yelmo', 'yelmoCarton', 'lanza', 'escudo', 'mambrino'].map(k => inv[k] ? 1 : 0).join('') + (inv.mambrino ? Game.view : '');
const _pf = new Map();
function playerFrame(inv, dir, step, noProp = false) {
  const k = invKey(inv) + dir + step + noProp;
  if (_pf.has(k)) return _pf.get(k);
  const flip = dir === 'left';
  let s = person({ ...playerParams(inv, noProp), dir: (flip || dir === 'right') ? 'side' : dir, step });
  if (flip) s = flipX(s);
  _pf.set(k, s);
  return s;
}
const LANCE_H = paint(36, 6, p => { p.sLine(0, 3, 30, 3, WOOD, 2); p.sPoly([[29, 0.5], [29, 5.5], [36, 3]], STEEL, 1.2); });
const LANCE_V = paint(6, 36, p => { p.sLine(3, 0, 3, 30, WOOD, 2); p.sPoly([[0.5, 29], [5.5, 29], [3, 36]], STEEL, 1.2); });
const LANCE = { right: LANCE_H, left: flipX(LANCE_H), down: LANCE_V, up: { w: 6, h: 36, g: LANCE_V.g.slice().reverse() } };
const BIG_SHIELD = paint(22, 24, p => { p.sEll(11, 12, 10, 11, '#5a3a22', 1.2); p.sEll(11, 12, 8.5, 9.5, '#8b5a2b', 1.1); for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; p.px(11 + Math.cos(r) * 6, 12 + Math.sin(r) * 7, '#c49060'); } p.sEll(11, 12, 2.5, 2.5, '#a07a3a', 1.3); });
const LIBRO_FRAMES = [0, 1, 2, 3].map(f => paint(36, 34, p => { stamp(p, guideBook(), 0, f % 2); }, false));
function giantRat(f) {
  return paint(46, 30, p => {
    const fur = '#5e524c', belly = '#8a7a70';
    p.sLine(10, 20, 2, 12 + f, '#d99a90', 2); p.line(2, 12 + f, 0, 6 + f * 2, '#d99a90');
    for (const [x, d] of [[14, f], [22, -f], [30, f], [36, -f]]) p.sRect(x + d, 22, 4, 6, '#3e3430', 1.2);
    p.sEll(22, 17, 15, 9, fur);
    p.sEll(22, 21, 10, 4, belly, 0.6);
    for (let x = 12; x < 34; x += 4) p.sPoly([[x, 10], [x + 4, 10], [x + 2, 5 - (x % 8 ? 1 : 0)]], '#3e3430');
    p.sEll(36, 15, 8, 7, fur);
    p.sEll(33, 8, 3.4, 3.4, fur); p.ell(33, 8, 1.8, 1.8, '#d99a90');
    p.sEll(41, 17, 4, 3, belly, 0.6); p.px(45, 16, '#2a1a1a');
    p.rect(37, 12, 3, 2, '#ff3a2a'); p.px(38, 12, '#ffd84a');
    p.rect(41, 20, 1, 3, '#ffffff'); p.rect(43, 20, 1, 3, '#ffffff');
    p.line(42, 17, 46, 15, '#c9c0b8'); p.line(42, 19, 46, 20, '#c9c0b8');
  });
}
const RAT = [giantRat(0), giantRat(1)];
const RAT_L = RAT.map(flipX);
const BOOKF = [flyingBook(true), paint(36, 26, p => { const s = flyingBook(true); for (let y = 0; y < 26; y++) for (let x = 0; x < 36; x++) { const c = s.g[y][x]; if (c) p.px(x, Math.round(13 + (y - 13) * (x < 18 ? 0.7 : 0.7)), c); } }, false)];
const STARS = paint(20, 8, p => { for (const x of [3, 10, 17]) { p.px(x, 3, '#ffe08a'); p.px(x - 1, 3, '#f5c542'); p.px(x + 1, 3, '#f5c542'); p.px(x, 2, '#f5c542'); p.px(x, 4, '#f5c542'); } }, false);
function heartSpr(fill) {
  return paint(11, 10, p => {
    const c = fill === 0 ? '#5a3a3a' : '#e03a3a';
    p.sEll(3, 3, 2.6, 2.6, c, 1.1); p.sEll(7, 3, 2.6, 2.6, c, 1.1); p.sPoly([[0.4, 3.6], [9.6, 3.6], [5, 9]], c, 1.1);
    if (fill === 0.5) for (let y = 0; y < 10; y++) for (let x = 5; x < 11; x++) if (p.get(x, y)) p.px(x, y, '#5a3a3a');
    if (fill) p.px(2, 2, '#ffb0a8');
  });
}
const HEART_SPR = [heartSpr(0), heartSpr(0.5), heartSpr(1)];
const SPARK = paint(9, 9, p => { p.px(4, 0, '#fff6c8'); p.px(4, 8, '#fff6c8'); p.px(0, 4, '#fff6c8'); p.px(8, 4, '#fff6c8'); p.rect(3, 3, 3, 3, '#ffffff'); p.px(4, 1, '#ffe08a'); p.px(4, 7, '#ffe08a'); p.px(1, 4, '#ffe08a'); p.px(7, 4, '#ffe08a'); }, false);
