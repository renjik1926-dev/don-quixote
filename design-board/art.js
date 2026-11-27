// Pixel-art design mock-ups for "Don Quijote: El Caballero de la Mancha".
// Everything here is drawn from code (string grids + small shape painters) so the
// same data can later be exported to real sprite sheets for the game.
'use strict';

const OUT = '#2a1d17';

// ---------- core sprite helpers ----------
// A sprite is {w, h, g} where g[y][x] is a CSS colour or null.

function fromRows(rows, pal) {
  const h = rows.length, w = rows[0].length;
  rows.forEach((r, i) => { if (r.length !== w) console.warn('row length', i, r.length, r); });
  const g = rows.map(r => [...r].map(ch => (ch === '.' ? null : (pal[ch] ?? (ch === 'k' ? OUT : '#ff00ff')))));
  return { w, h, g };
}

function paint(w, h, fn, outline = true) {
  const g = Array.from({ length: h }, () => Array(w).fill(null));
  const p = {
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) g[y][x] = c; },
    rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) p.px(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1) p.px(x, y, c);
        }
    },
    line(x0, y0, x1, y1, c, t = 1) {
      const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1;
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        p.rect(Math.round(x - (t - 1) / 2), Math.round(y - (t - 1) / 2), t, t, c);
      }
    },
    poly(pts, c) {
      const ys = pts.map(q => q[1]);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.ceil(Math.max(...ys)); y++)
        for (let x = 0; x < w; x++) if (inPoly(x + 0.5, y + 0.5, pts)) p.px(x, y, c);
    },
    get(x, y) { return (x >= 0 && y >= 0 && x < w && y < h) ? g[y][x] : null; },
  };
  fn(p);
  if (!outline) return { w, h, g };
  const o = g.map(r => r.slice());
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x]) continue;
    if ((y > 0 && g[y - 1][x]) || (y < h - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < w - 1 && g[y][x + 1])) o[y][x] = OUT;
  }
  return { w, h, g: o };
}

function inPoly(x, y, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

function drawSprite(ctx, s, x, y, scale = 1) {
  for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) {
    const c = s.g[j][i];
    if (!c) continue;
    ctx.fillStyle = c;
    ctx.fillRect(x + i * scale, y + j * scale, scale, scale);
  }
}

function flipX(s) { return { w: s.w, h: s.h, g: s.g.map(r => r.slice().reverse()) }; }

// deterministic noise
function hash(x, y, seed = 1) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// ---------- human template (16x24) ----------
const HEAD = [
  '................',
  '......kkkk......',
  '.....kHHHHk.....',
  '....kHHHHHHk....',
  '....kHssssHk....',
  '....kseSSesk....',
  '....kssssssk....',
  '.....kssssk.....',
];
const TORSO = [
  '....kTTTTTTk....',
  '...kTTTTTTTTk...',
  '..kTTtTTTTtTTk..',
  '..kTktTTTTtkTk..',
  '..kTktTTTTtkTk..',
  '..kskXXXXXXksk..',
  '..kk.kPPPPk.kk..',
];
const PANTS = [
  '.....kPPPPk.....',
  '.....kPPPPk.....',
  '.....kPPPPk.....',
  '.....kPkkPk.....',
  '.....kPkkPk.....',
  '.....kPkkPk.....',
  '.....kFkkFk.....',
  '....kFFkkFFk....',
  '....kkkkkkkk....',
];
const SKIRT = [
  '....kPPPPPPk....',
  '....kPPPPPPk....',
  '...kPPPPPPPPk...',
  '...kPPPPPPPPk...',
  '..kPPPPPPPPPPk..',
  '..kPPPPPPPPPPk..',
  '..kkkkkkkkkkkk..',
  '....kFFkkFFk....',
  '....kkkkkkkk....',
];
const HATS = {
  brim: { 1: '......kkkk......', 2: '.....khhhhk.....', 3: '...kkhhhhhhkk...', 4: '..khhhhhhhhhhk..' },
  cap: { 1: '......kkkk......', 2: '.....khhhhk.....', 3: '....khhhhhhk....', 4: '...kkkkkkkkkk...' },
  turban: { 0: '......kkkk......', 1: '.....khhhhk.....', 2: '....khhQhhhk....', 3: '....khhhhhhk....' },
  nightcap: { 0: '.........kk.....', 1: '......kkkhhk....', 2: '.....khhhhhk....', 3: '....khhhhhhk....' },
  basin: { 0: '................', 1: '......hhhh......', 2: '.....hQQQQh.....', 3: '..hhhhhhhhhhhh..' },
  helm: { 1: '......kkkk......', 2: '.....khhhhk.....', 3: '....khhQhhhk....', 4: '....khhhhhhk....' },
};

function setCh(rows, y, x, ch) { rows[y] = rows[y].slice(0, x) + ch + rows[y].slice(x + 1); }

function human(o) {
  const rows = [...HEAD, ...TORSO, ...(o.skirt ? SKIRT : PANTS)];
  if (o.hat) for (const [y, r] of Object.entries(HATS[o.hat])) rows[+y] = r;
  if (o.beard) { rows[6] = '....kBssssBk....'; rows[7] = '.....kBBBBk.....'; }
  if (o.longBeard) for (let x = 6; x <= 9; x++) { setCh(rows, 8, x, 'B'); setCh(rows, 9, x, 'B'); }
  if (o.squint) setCh(rows, 5, 10, 'k');
  if (o.collar) { setCh(rows, 8, 7, 'w'); setCh(rows, 8, 8, 'w'); }
  if (o.chain) for (let x = 5; x <= 10; x++) setCh(rows, 8, x, 'C');
  if (o.apron) {
    for (const y of [9, 10, 11, 12, 15, 16, 17, 18, 19, 20])
      for (let x = 6; x <= 9; x++) if ('TtP'.includes(rows[y][x])) setCh(rows, y, x, (o.stripes && y % 2) ? 'Z' : 'W');
  }
  const pal = {
    e: '#1a1a1a', s: o.skin || '#e8c39e', S: o.skinShade || '#c99a74',
    H: o.hair || '#5a3a22', h: o.hatC || '#6b4a2a', Q: o.hatQ || '#c9a227',
    T: o.top, t: o.topShade || shade(o.top, -0.18), X: o.belt || shade(o.top, -0.35),
    P: o.lower, F: o.feet || '#4a2e1c', W: o.apron || '#f2ead8', Z: o.stripes || '#a8322d',
    B: o.beard || o.longBeard || '#3b2a1e', C: '#6f7680', w: '#f2ead8',
  };
  return fromRows(rows, pal);
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  const f = v => Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt)));
  return '#' + [f(r), f(g), f(b)].map(v => v.toString(16).padStart(2, '0')).join('');
}

// ---------- hand-drawn hero sprites ----------
const QUIJOTE_BODY = [
  '....kSssssSk....',
  '....kseSSesk....',
  '....kssSSssk....',
  '....kggssggk....',
  '....kgsSSsgk....',
  '....kggggggk....',
  '.....kggggk.....',
  '......kggk......',
  '....kAaaaaAk....',
  '..kAaaaaaaaaAk..',
  '.kAaaAaaaaAaaAk.',
  '.kAaAaarraaAaAk.',
  '.kAa.kAaaAk.aAk.',
  '.kAa.kaaaak.aAk.',
  '.kAr.kAaaAk.rAk.',
  '.kss.kArrAk.ssk.',
  '..kk.kAaaAk..kk.',
  '.....kAAAAk.....',
  '.....kaaaak.....',
  '....kaAAAAak....',
  '....kak..kak....',
  '....kak..kak....',
  '....kAk..kAk....',
  '....kak..kak....',
  '....kak..kak....',
  '...kllk..kllk...',
  '...kllk..kllk...',
  '..kkkkk..kkkkk..',
];
const QUIJOTE_PAL = {
  S: '#c99a74', s: '#e8c39e', e: '#1a1a1a', g: '#b9b4aa', a: '#a9aeb6', A: '#5c616b',
  r: '#a0522d', l: '#6b3f22', o: '#d9a441', Y: '#f5c542', y: '#cfae7a',
};
function quijote(helmet, view = 'S') {
  const top = helmet === 'mambrino'
    ? ['................', '......oooo......', '.....oYYYYo.....', '..oooooooooooo..']
    : ['......kkkk......', '.....kAAAAk.....', '....kAaaaaAk....', '....kykykyyk....'];
  const pal = { ...QUIJOTE_PAL };
  if (view === 'Q') Object.assign(pal, { o: '#f5c542', Y: '#fff2a8', a: '#d4dae3', A: '#7f8aa0', r: '#b9c2cf' });
  // lance behind the body
  const body = fromRows([...top, ...QUIJOTE_BODY], pal);
  const lance = paint(16, 32, p => { p.line(14, 0, 14, 20, '#6b4a2a'); p.rect(14, 0, 1, 2, '#c9ced6'); }, false);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 16; x++) if (!body.g[y][x] && lance.g[y][x]) body.g[y][x] = lance.g[y][x];
  return body;
}

const SANCHO_ROWS = [
  '................',
  '.....kkkkkk.....',
  '....kyyyyyyk....',
  '..kkyyyyyyyykk..',
  '.kyyyyyyyyyyyyk.',
  '..kssssssssssk..',
  '..kssessssessk..',
  '..kcsssSSsssck..',
  '..kBBBssssBBBk..',
  '..kBBBBBBBBBBk..',
  '...kBBBBBBBBk...',
  '..kbbbwwwwbbbk..',
  '.kbbbbwwwwbbbbk.',
  '.kbbkbwwwwbkbbk.',
  '.ksbkllllllkbsk.',
  '.kkbkbbwwbbkbkk.',
  '...kbbbbbbbbk...',
  '....kBBkkBBk....',
  '...klllkklllk...',
  '...kkkkkkkkkk...',
];
const SANCHO_PAL = {
  y: '#d8b25a', s: '#e8c39e', S: '#c99a74', e: '#1a1a1a', c: '#d9776a', B: '#3b2a1e',
  b: '#8b5a2b', w: '#efe3c8', l: '#6b3f22',
};

// ---------- painted sprites ----------
function horse({ coat, mane, shadeC, skinny, rider, white }) {
  return paint(32, 32, p => {
    p.line(7, 13, 4, 23, mane, 2);                                  // tail
    p.ell(15, 17, 8, skinny ? 4 : 4.8, coat);                       // body
    p.rect(10, 20, 11, 1, shadeC);
    p.poly([[20, 15], [23, 7], [26, 7], [25, 16]], coat);           // neck
    p.poly([[23, 5], [27, 4], [31, 9], [30, 11], [27, 11], [24, 9]], coat); // head
    p.rect(24, 2, 1, 3, coat); p.rect(26, 3, 1, 2, coat);           // ears
    p.line(23, 5, 20, 14, mane, 2);                                 // mane
    p.px(27, 6, '#1a1a1a'); p.px(30, 10, shadeC);
    const lw = skinny ? 1 : 2;
    for (const x of [9, 12, 19, 22]) { p.rect(x, 20, lw, 9, x % 2 ? coat : shadeC); p.rect(x, 29, lw + (skinny ? 1 : 0), 1, '#3a2a20'); }
    if (skinny) for (const x of [12, 14, 16, 18]) p.line(x, 14, x, 18, shadeC);
    if (rider) {
      const R = rider;
      p.rect(13, 12, 6, 2, '#6b3f22');                              // saddle
      p.rect(15, 13, 2, 7, R.dark);                                 // leg
      p.rect(15, 20, 3, 1, '#6b3f22');
      p.rect(14, 5, 4, 8, R.armour); p.rect(14, 5, 1, 8, R.dark);   // torso
      p.rect(15, 1, 3, 4, '#e8c39e'); p.px(18, 3, '#e8c39e');       // head facing right
      p.px(17, 2, '#1a1a1a'); p.rect(16, 4, 2, 2, R.beard);
      p.rect(14, 0, 5, 1, R.helm); p.rect(15, 0, 3, 1, R.helm); p.px(13, 1, R.helm); p.px(19, 1, R.helm);
      p.line(17, 9, 31, 2, '#6b4a2a'); p.px(31, 1, '#c9ced6');     // lance
      if (R.shield) { p.ell(13, 9, 2.5, 3, R.shield); p.px(13, 9, R.mark); }
    }
    if (white) p.px(28, 5, '#ffffff');
  });
}

function donkey() {
  return paint(24, 24, p => {
    p.line(4, 10, 3, 16, '#6e6e68');
    p.ell(10, 13, 6, 3.6, '#8e8e88');
    p.ell(10, 15, 4, 1.5, '#c9c6bc');
    p.poly([[14, 12], [16, 7], [18, 7], [17, 13]], '#8e8e88');
    p.poly([[16, 6], [19, 5], [22, 9], [21, 11], [18, 10]], '#8e8e88');
    p.rect(16, 1, 1, 5, '#8e8e88'); p.rect(18, 1, 1, 5, '#8e8e88'); p.px(18, 3, '#d9a5a0');
    p.px(19, 7, '#1a1a1a'); p.px(21, 10, '#4a4a46');
    for (const x of [6, 8, 13, 15]) { p.rect(x, 16, 1, 6, '#7a7a74'); p.px(x, 22, '#3a3a36'); }
    p.rect(8, 8, 5, 4, '#8b5a2b'); p.rect(8, 10, 5, 1, '#6b3f22');
  });
}

function book() {
  return paint(16, 16, p => {
    p.poly([[0, 6], [8, 3], [16, 6], [16, 14], [8, 11], [0, 14]], '#a8322d');
    p.poly([[1, 6], [7.5, 4], [7.5, 11], [1, 13]], '#f2ead8');
    p.poly([[8.5, 4], [15, 6], [15, 13], [8.5, 11]], '#f2ead8');
    p.line(8, 4, 8, 11, '#c9b89a');
    for (const y of [9, 10]) { p.line(2, y + 1, 6, y, '#c9b89a'); p.line(10, y, 14, y + 1, '#c9b89a'); }
    p.px(4, 7, '#1a1a1a'); p.px(12, 7, '#1a1a1a');
    p.px(0, 6, '#f5c542'); p.px(15, 6, '#f5c542'); p.px(0, 13, '#f5c542'); p.px(15, 13, '#f5c542');
  });
}

function mouse(giant) {
  return paint(16, 16, p => {
    p.line(4, 11, 1, 7, '#d9a5a0');
    p.ell(8, 10.5, 5, 3, giant ? '#6a5f5a' : '#8d8580');
    p.ell(12.5, 9, 2.5, 2.2, giant ? '#6a5f5a' : '#8d8580');
    p.ell(11, 6.5, 1.5, 1.5, '#d9a5a0');
    p.px(13, 8, giant ? '#e03a2a' : '#1a1a1a'); p.px(15, 9, '#d9a5a0');
    if (giant) { p.px(14, 11, '#ffffff'); p.px(9, 7, '#6a5f5a'); p.px(7, 7, '#6a5f5a'); }
  });
}

function sheep(mark) {
  return paint(16, 16, p => {
    for (const [x, y] of [[4, 8], [7, 7], [10, 8], [5, 11], [9, 11]]) p.ell(x, y, 3, 2.6, '#f2ead8');
    p.ell(13, 8, 2, 2.4, '#3b3b3b'); p.px(14, 7, '#ffffff');
    for (const x of [4, 6, 9, 11]) p.rect(x, 13, 1, 2, '#3b3b3b');
    p.ell(7, 9, 2, 1.4, mark);
  });
}

function windmill() {
  return paint(48, 64, p => {
    p.poly([[16, 30], [32, 30], [35, 62], [13, 62]], '#efe7d6');
    p.poly([[27, 30], [32, 30], [35, 62], [29, 62]], '#d4c9b0');
    p.rect(22, 50, 5, 12, '#5a3a22'); p.rect(23, 38, 2, 3, '#3a2a20');
    p.poly([[13, 31], [24, 19], [35, 31]], '#6b4a3a');
    sails(p, 24, 24, '#8a6a4a', '#d9cbb0');
    p.ell(24, 24, 1.5, 1.5, '#3a2a20');
  });
}

function giant() {
  return paint(48, 64, p => {
    const skin = '#c98d5e';
    p.poly([[15, 30], [33, 30], [36, 62], [12, 62]], '#7a5a8a');   // tunic in the tower's place
    p.poly([[27, 30], [33, 30], [36, 62], [29, 62]], '#5e4570');
    p.rect(12, 46, 24, 2, '#3a2a20');                                // belt
    p.rect(16, 56, 6, 6, '#5a3a22'); p.rect(26, 56, 6, 6, '#5a3a22');// boots
    p.ell(24, 25, 8, 7, skin);                                       // head where the hub is
    p.poly([[15, 22], [24, 14], [33, 22]], '#4a2e1c');               // hair = roof
    p.poly([[15, 19], [12, 12], [18, 18]], '#efe7d6'); p.poly([[33, 19], [36, 12], [30, 18]], '#efe7d6'); // horns
    p.rect(20, 24, 3, 2, '#ff3a2a'); p.rect(26, 24, 3, 2, '#ff3a2a');
    p.rect(21, 29, 7, 2, '#3a1a14'); p.px(22, 29, '#ffffff'); p.px(26, 29, '#ffffff');
    for (const a of [45, 135, 225, 315]) {
      const r = a * Math.PI / 180, ex = 24 + Math.cos(r) * 22, ey = 28 + Math.sin(r) * 22;
      p.line(24 + Math.cos(r) * 8, 28 + Math.sin(r) * 8, ex, ey, skin, 3);
      p.ell(ex, ey, 2.5, 2.5, '#a8714a');
    }
  });
}

function sails(p, hx, hy, spar, cloth) {
  for (const a of [45, 135, 225, 315]) {
    const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx;
    const P = (d, o) => [hx + dx * d + nx * o, hy + dy * d + ny * o];
    p.poly([P(5, 0), P(23, 0), P(23, 5), P(5, 5)], cloth);
    for (let d = 8; d <= 23; d += 4) p.line(...P(d, 0), ...P(d, 5), spar);
    p.line(hx, hy, ...P(24, 0), spar, 2);
  }
}

function whiteMoonKnight() {
  return paint(32, 32, p => {
    const m = '#e8eef5', M = '#a9b8c9';
    p.line(25, 2, 25, 30, '#c9ced6');                                // lance
    p.rect(12, 24, 3, 7, M); p.rect(17, 24, 3, 7, M);               // legs
    p.rect(11, 12, 10, 13, m); p.rect(18, 12, 3, 13, M);            // body
    p.ell(16, 8, 4.5, 4.5, m); p.rect(13, 8, 7, 1, '#2a2a3a');      // helm + visor slit
    p.line(16, 4, 20, 0, '#ffffff', 2);                              // plume
    p.rect(21, 14, 3, 3, M); p.rect(23, 15, 2, 3, m);               // right arm
    p.ell(9, 17, 7, 8, M); p.ell(9, 17, 6, 7, '#2c4a7a');           // shield
    p.ell(9, 17, 4, 4.5, '#f7f3d0'); p.ell(11, 16, 3.5, 4, '#2c4a7a'); // crescent
  });
}

function freston() {
  return paint(32, 32, p => {
    p.poly([[16, 6], [28, 31], [4, 31]], '#2a2350');
    for (let i = 0; i < 14; i++) p.px(6 + hash(i, 1) * 20, 14 + hash(i, 2) * 16, i % 3 ? '#f5c542' : '#ffffff');
    p.ell(16, 9, 4.5, 4.5, '#1b1638');
    p.px(14, 9, '#7cf3ff'); p.px(18, 9, '#7cf3ff');
    p.poly([[13, 12], [19, 12], [16, 19]], '#d9d9e0');
    p.line(26, 6, 28, 30, '#6b4a2a'); p.ell(26, 5, 2.2, 2.2, '#9be7ff');
  });
}

function basin() {
  return paint(16, 16, p => {
    p.ell(8, 10, 7, 3.2, '#b98a3a'); p.ell(8, 9, 7, 2.5, '#d9a441'); p.ell(8, 9, 5, 1.5, '#8a6a2a');
    p.px(8, 7, null); p.px(8, 8, null); p.px(9, 7, null); p.px(4, 9, '#fff2c0');
  });
}

function goldenHelm() {
  return paint(16, 16, p => {
    p.ell(8, 10, 6, 6, '#f5c542');
    p.rect(1, 10, 15, 6, null);
    p.rect(1, 10, 14, 2, '#d9a441');
    p.line(8, 5, 12, 0, '#a8322d', 2);
    p.px(5, 6, '#fff7c8'); p.px(6, 5, '#fff7c8');
  });
}

// ---------- the cast ----------
const MOUNT_Q = { armour: '#a9aeb6', dark: '#5c616b', beard: '#b9b4aa', helm: '#d9a441' };

const CAST = [
  // [section, id, name, role, sprites: [{label, sprite}]]
  ['Protagonistas', 'quijote', 'Don Quijote', 'Player. Tall, thin, rusty armour; the "helmet" is a barber\'s basin from Area 4.', [
    { label: 'Alonso (1, 8)', s: human({ hat: 'nightcap', hatC: '#f2ead8', beard: '#b9b4aa', top: '#f2ead8', lower: '#f2ead8', skirt: true, feet: '#8b5a2b' }) },
    { label: 'cardboard visor (1–3)', s: quijote('carton') },
    { label: 'Mambrino (4–7)', s: quijote('mambrino') },
    { label: 'Quijote view', s: quijote('mambrino', 'Q') },
  ]],
  ['Protagonistas', 'sancho', 'Sancho Panza', 'Squire, combat caller, the clearest Spanish voice. Short, round, straw hat.', [
    { label: 'Sancho', s: fromRows(SANCHO_ROWS, SANCHO_PAL) },
  ]],
  ['Protagonistas', 'rocinante', 'Rocinante', 'Bony old horse; unlocks the charge (Area 3).', [
    { label: 'Rocinante', s: horse({ coat: '#9c7a54', mane: '#5a4632', shadeC: '#7a5c3c', skinny: true }) },
    { label: 'mounted', s: horse({ coat: '#9c7a54', mane: '#5a4632', shadeC: '#7a5c3c', skinny: true, rider: MOUNT_Q }) },
    { label: 'Quijote view', s: horse({ coat: '#b98a5a', mane: '#3a2a1a', shadeC: '#8a6038', skinny: false, white: true, rider: { ...MOUNT_Q, helm: '#f5c542', armour: '#d4dae3' } }) },
  ]],
  ['Protagonistas', 'rucio', 'El Rucio', 'Sancho\'s grey donkey; stolen by Ginés in Area 5.', [
    { label: 'El Rucio', s: donkey() },
  ]],
  ['Guías', 'libro', 'El Libro de Caballerías', 'Imaginary talking book; calls commands in Areas 1–2.', [
    { label: 'El Libro', s: book() },
  ]],
  ['Guías', 'cide', 'Cide Hamete Benengeli', 'Narrator; keeps the vocab journal; save point at every mojón.', [
    { label: 'Cide Hamete', s: human({ hat: 'turban', hatC: '#f2ead8', hatQ: '#c9a227', skin: '#b07a52', skinShade: '#93603f', beard: '#e8e4da', longBeard: '#e8e4da', top: '#2f5d8a', belt: '#c9a227', lower: '#2f5d8a', skirt: true }) },
  ]],
  ['El pueblo (1, 8)', 'ama', 'El Ama', 'Housekeeper. Uses usted. Hides the attic key.', [
    { label: 'El Ama', s: human({ hair: '#c96f4a', top: '#4a3b5c', lower: '#4a3b5c', skirt: true, apron: '#f2ead8' }) },
  ]],
  ['El pueblo (1, 8)', 'sobrina', 'La Sobrina', 'Niece (Antonia). Uses tú — first informal model.', [
    { label: 'La Sobrina', s: human({ hair: '#5a3a22', top: '#5b8a4a', belt: '#c69c5d', lower: '#5b8a4a', skirt: true }) },
  ]],
  ['El pueblo (1, 8)', 'cura', 'El Cura', 'Village priest, Pero Pérez.', [
    { label: 'El Cura', s: human({ hat: 'cap', hatC: '#1f1f26', top: '#2b2b33', lower: '#2b2b33', skirt: true, collar: true }) },
  ]],
  ['El pueblo (1, 8)', 'barbero', 'El Barbero', 'Maese Nicolás. Striped apron echoes the travelling barber.', [
    { label: 'El Barbero', s: human({ hair: '#3b2a1e', beard: '#3b2a1e', top: '#efe3c8', lower: '#5a4632', apron: '#f2ead8', stripes: '#a8322d' }) },
  ]],
  ['El pueblo (1, 8)', 'sanson', 'Sansón Carrasco', 'Student and neighbour — secretly the Knight of the White Moon.', [
    { label: 'Sansón', s: human({ hat: 'cap', hatC: '#1f1f26', top: '#1f1f26', lower: '#1f1f26', skirt: true, collar: true }) },
    { label: 'Blanca Luna', s: whiteMoonKnight() },
  ]],
  ['El pueblo (1, 8)', 'teresa', 'Teresa Panza', 'Sancho\'s wife. Sharp and funny.', [
    { label: 'Teresa', s: human({ hair: '#3b2a1e', top: '#efe3c8', belt: '#8b5a2b', lower: '#a8322d', skirt: true }) },
  ]],
  ['En el camino', 'ventero', 'El Ventero', 'Innkeeper who knights Quijote (Area 2).', [
    { label: 'real', s: human({ hair: '#e8c39e', beard: '#5a4632', top: '#c9a27a', lower: '#5a4632', apron: '#d9ccb0' }) },
    { label: 'Quijote view', s: human({ hair: '#e8c39e', beard: '#5a4632', top: '#6b2a6b', belt: '#f5c542', lower: '#3a1a3a' }) },
  ]],
  ['En el camino', 'doncellas', 'Las Doncellas', 'La Tolosa & La Molinera (Area 2).', [
    { label: 'real', s: human({ hair: '#7a3a1e', top: '#b5543a', lower: '#b5543a', skirt: true }) },
    { label: 'Quijote view', s: human({ hair: '#f5c542', top: '#d8a0c8', belt: '#f5c542', lower: '#d8a0c8', skirt: true }) },
  ]],
  ['En el camino', 'arriero', 'Los Arrieros', 'Muleteers — vigil enemies (Area 2).', [
    { label: 'real', s: human({ hat: 'brim', hatC: '#6b4a2a', beard: '#3b2a1e', top: '#7a6a4a', lower: '#4a3b2a' }) },
    { label: 'Quijote view', s: human({ hat: 'helm', hatC: '#5c616b', hatQ: '#a8322d', top: '#6b2f2f', belt: '#2a1d17', lower: '#3a3a44' }) },
  ]],
  ['En el camino', 'andres', 'Andrés & Juan Haldudo', 'Optional justice side-quest after Area 2.', [
    { label: 'Andrés', s: human({ hair: '#5a3a22', top: '#c9b48a', lower: '#7a6a4a' }) },
    { label: 'Haldudo', s: human({ hat: 'brim', hatC: '#3b2a1e', beard: '#3b2a1e', top: '#6b2f2f', lower: '#3b2a1e' }) },
  ]],
  ['En el camino', 'barbero2', 'El Barbero ambulante', 'Travelling barber with the brass basin (Area 4).', [
    { label: 'real', s: human({ hat: 'basin', hatC: '#d9a441', hatQ: '#8a6a2a', hair: '#3b2a1e', top: '#efe3c8', lower: '#5a4632', apron: '#f2ead8', stripes: '#2f5d8a' }) },
    { label: 'Quijote view', s: human({ hat: 'basin', hatC: '#f5c542', hatQ: '#fff2a8', hair: '#3b2a1e', top: '#a9aeb6', lower: '#5c616b' }) },
  ]],
  ['En el camino', 'pastor', 'Los Pastores', 'Shepherds with slings (Area 4).', [
    { label: 'Pastor', s: human({ hat: 'brim', hatC: '#c9b48a', top: '#e8dcc0', lower: '#6b5a3a' }) },
  ]],
  ['En el camino', 'galeote', 'Los Galeotes', 'Chained prisoners; each has an emotion portrait (Area 5).', [
    { label: 'Galeote', s: human({ hair: '#3b2a1e', beard: '#3b2a1e', top: '#9a8f7a', lower: '#7a6f5a', chain: true }) },
    { label: 'Ginés', s: human({ hair: '#1f1a16', top: '#8a5a5a', lower: '#5a4a3a', chain: true, squint: true }) },
    { label: 'Guardia', s: human({ hat: 'brim', hatC: '#2a2a3a', top: '#2f4a7a', belt: '#c9a227', lower: '#2a2a3a' }) },
  ]],
  ['En el camino', 'labradoras', 'Las Labradoras & Dulcinea', 'Farm girls of El Toboso; Dulcinea exists only as Quijote imagines her (Area 6).', [
    { label: 'Labradora', s: human({ hair: '#3b2a1e', top: '#c9b48a', lower: '#8a6a3a', skirt: true, apron: '#e8dcc0' }) },
    { label: 'Dulcinea (imagined)', s: human({ hair: '#f5c542', top: '#e8a0b0', belt: '#f5c542', lower: '#e8a0b0', skirt: true }) },
  ]],
  ['En el camino', 'impresor', 'El Impresor', 'Barcelona printer — printing Don Quijote itself (Area 7).', [
    { label: 'Impresor', s: human({ hair: '#5a3a22', top: '#efe3c8', lower: '#4a3b2a', apron: '#3a3a44' }) },
  ]],
  ['Enemigos', 'ratones', 'Ratones & Libros voladores', 'Tutorial enemies in the library cellar (Area 1).', [
    { label: 'ratón', s: mouse(false) }, { label: 'Quijote view', s: mouse(true) }, { label: 'libro volador', s: book() },
  ]],
  ['Enemigos', 'ovejas', 'Los Ejércitos', 'Sheep with paint marks = coloured armies (Area 4).', [
    { label: 'oveja roja', s: sheep('#c43a2e') }, { label: 'oveja azul', s: sheep('#2f6ab0') }, { label: 'oveja amarilla', s: sheep('#e8b82a') },
    { label: 'Quijote view', s: human({ hat: 'helm', hatC: '#8a8f98', hatQ: '#c43a2e', top: '#c43a2e', lower: '#5c616b' }) },
  ]],
  ['Enemigos', 'freston', 'El Encantador Frestón', 'Imaginary enchanter Quijote blames for everything. Never fought.', [
    { label: 'Frestón', s: freston() },
  ]],
  ['Objetos', 'yelmo', 'El Yelmo de Mambrino', 'Key item (Area 4).', [
    { label: 'la bacía (real)', s: basin() }, { label: 'el yelmo (Quijote)', s: goldenHelm() },
  ]],
];

const BOSSES = [
  { name: 'El Gigante Briareo / el molino', area: 'Area 3 boss', sprites: [{ label: 'Sancho view', s: windmill() }, { label: 'Quijote view', s: giant() }] },
  { name: 'El Caballero de la Blanca Luna', area: 'Area 7 final boss', sprites: [{ label: 'on foot', s: whiteMoonKnight() }, { label: 'mounted', s: horse({ coat: '#e8eef5', mane: '#c9d2dc', shadeC: '#a9b8c9', skinny: false, rider: { armour: '#e8eef5', dark: '#a9b8c9', beard: '#e8eef5', helm: '#e8eef5', shield: '#2c4a7a', mark: '#f7f3d0' } }) }] },
];
