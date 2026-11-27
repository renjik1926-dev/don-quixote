'use strict';
// Renders the design board: world map, area layouts, the two-views sample screen, animations,
// the cast, bosses, items and tiles.

function canvas(w, h, scale) {
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  c.style.width = c.width + 'px';
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

// ================= WORLD MAP =================
const NODES = [
  { n: 1, name: 'La Biblioteca', x: 60, y: 208, icon: 'house' },
  { n: 2, name: 'La Venta', x: 132, y: 168, icon: 'inn' },
  { n: 3, name: 'Los Molinos', x: 192, y: 104, icon: 'mill' },
  { n: 4, name: 'Yelmo de Mambrino', x: 268, y: 144, icon: 'rain' },
  { n: 5, name: 'Los Galeotes', x: 244, y: 232, icon: 'rocks' },
  { n: 6, name: 'El Toboso', x: 340, y: 200, icon: 'church' },
  { n: 7, name: 'Barcelona', x: 444, y: 68, icon: 'city' },
  { n: 8, name: 'El Regreso', x: 208, y: 40, icon: 'autumn' },
];
const ROAD = [[60, 208], [92, 192], [132, 168], [156, 132], [192, 104], [232, 116], [268, 144], [260, 192], [244, 232], [292, 224], [340, 200], [380, 152], [412, 104], [444, 68]];
const ROAD_HOME = [[444, 68], [360, 44], [280, 36], [208, 40], [132, 60], [72, 112], [52, 168], [60, 208]];

function mapIcon(kind) {
  return paint(28, 28, p => {
    const wall = '#f2ead8', roof = '#b5543a';
    switch (kind) {
      case 'house':
        p.sRect(5, 12, 18, 13, wall, 0.7); p.sPoly([[2, 13], [26, 13], [20, 4], [8, 4]], roof);
        p.sRect(12, 17, 4, 8, '#5a3a22'); p.sRect(6, 15, 3, 3, '#3a4a5a'); p.sRect(19, 15, 3, 3, '#3a4a5a'); p.sRect(18, 1, 3, 6, '#c9c0b0'); break;
      case 'inn':
        p.sRect(2, 11, 24, 14, wall, 0.7); p.sPoly([[0, 12], [28, 12], [24, 5], [4, 5]], roof);
        p.sRect(11, 16, 6, 9, '#5a3a22'); p.sEll(14, 16, 3, 2, '#5a3a22'); p.line(22, 13, 22, 20, '#4a2e1c'); p.sRect(20, 18, 6, 4, '#c9a227'); break;
      case 'mill':
        p.sPoly([[10, 12], [18, 12], [20, 26], [8, 26]], wall, 0.7); p.sPoly([[9, 13], [19, 13], [14, 7]], '#7a4a3a');
        for (const a of [45, 135, 225, 315]) { const r = a * Math.PI / 180; p.sLine(14, 11, 14 + Math.cos(r) * 12, 11 + Math.sin(r) * 11, '#e2d6bc', 3); p.line(14, 11, 14 + Math.cos(r) * 12, 11 + Math.sin(r) * 11, '#6b4a3a'); }
        p.sRect(13, 21, 3, 5, '#5a3a22'); break;
      case 'rain':
        for (const [x, y, r] of [[9, 10, 6], [17, 8, 7], [22, 12, 5], [13, 13, 5]]) p.sEll(x, y, r, r * 0.8, '#aab4c4', 0.7);
        for (let i = 0; i < 5; i++) p.line(6 + i * 4, 19, 4 + i * 4, 25, '#3a6aa0', 1);
        p.px(24, 22, '#f5c542'); p.px(23, 22, '#f5c542'); break;
      case 'rocks':
        p.sPoly([[1, 26], [8, 10], [14, 18], [19, 6], [27, 26]], '#9a8068'); p.line(19, 6, 17, 16, '#c9b8a0'); p.line(8, 10, 7, 18, '#c9b8a0');
        for (let i = 0; i < 5; i++) p.px(9 + i * 2, 24 - (i % 2), '#6f7680'); break;
      case 'church':
        p.sRect(2, 14, 18, 11, wall, 0.7); p.sPoly([[0, 15], [22, 15], [18, 9], [4, 9]], roof);
        p.sRect(18, 4, 8, 21, wall, 0.7); p.sPoly([[17, 5], [27, 5], [22, -1]], roof); p.sRect(20, 9, 3, 4, '#2a1d17'); p.sEll(11, 20, 2.5, 2, '#5a3a22'); p.sRect(9, 20, 5, 5, '#5a3a22'); break;
      case 'city':
        p.sRect(1, 12, 26, 13, '#d9ccb0', 0.7); for (let x = 1; x < 27; x += 4) p.sRect(x, 9, 2, 3, '#d9ccb0', 0.7);
        p.sRect(4, 4, 7, 21, '#e8dcc4', 0.7); p.sRect(17, 6, 7, 19, '#e8dcc4', 0.7); p.sPoly([[3, 5], [12, 5], [7.5, -1]], roof); p.sPoly([[16, 7], [25, 7], [20.5, 1]], roof);
        p.sEll(14, 21, 3, 3, '#3a2a20'); p.sRect(11, 21, 6, 4, '#3a2a20'); p.line(7, -1, 7, -3, '#3a2a20'); p.sRect(8, -3, 4, 2, '#e8b84a'); break;
      case 'autumn':
        p.sRect(12, 17, 3, 9, '#6b4a2a'); for (const [x, y, r] of [[9, 11, 6], [17, 9, 7], [14, 15, 6]]) p.sEll(x, y, r, r * 0.85, '#d9772a');
        for (let i = 0; i < 6; i++) p.px(6 + hash(i, 1, 9) * 16, 5 + hash(i, 2, 9) * 12, '#f5c542'); p.px(4, 24, '#c4502a'); p.px(22, 25, '#e8a03a'); break;
    }
  });
}

function worldMap() {
  const W = 480, H = 280, S = 2;
  const inSierra = (x, y) => Math.hypot((x - 240) / 82, (y - 246) / 30) < 1;
  const coast = y => 400 + y * 0.9 + Math.sin(y / 10) * 6;
  const fieldCols = ['#e0b860', '#d8a657', '#b8864a', '#a9a85a', '#cf9c4c', '#c99858'];
  const img = layered(W, H, g => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const fx = Math.floor((x + Math.floor(y / 3)) / 30), fy = Math.floor(y / 22), f = hash(fx, fy, 13);
      let base = fieldCols[Math.floor(f * fieldCols.length)];
      if (y < 130 && x < 250 && hash(fx, fy, 3) > 0.45) base = mix(base, '#9c9a50', 0.6);
      if (inSierra(x, y)) base = mix(base, '#9a8068', 0.75);
      let col = base;
      const n = hash(x, y, 7);
      if (n > 0.85) col = shade(base, 0.06); else if (n < 0.12) col = shade(base, -0.07);
      if (!inSierra(x, y) && (f < 0.34 || (f > 0.5 && f < 0.67)) && (x + y * (f > 0.4 ? 1 : -1) + 999) % 4 === 0) col = shade(base, -0.09);
      if ((x + Math.floor(y / 3)) % 30 === 0 || y % 22 === 0) col = shade(base, -0.16);
      const cx = coast(y);
      if (x > cx + 9) col = (hash(x >> 2, y >> 1, 9) > 0.9) ? '#6a9ad0' : (hash(x >> 3, y >> 3, 8) > 0.5 ? '#3a6aa0' : '#33619a');
      else if (x > cx + 7) col = '#e8f2ff';
      else if (x > cx) col = hash(x, y, 5) > 0.8 ? '#dcc890' : '#ecd9a0';
      g.px(x, y, col);
    }
    for (let x = 0; x < 410; x++) {
      const y = 256 - x * 0.12 + Math.sin(x / 18) * 8;
      g.rect(x, y - 1, 1, 1, '#7a8a4a'); g.rect(x, y, 1, 4, '#4a85bc'); if (hash(x, 1, 4) > 0.6) g.px(x, y + 1, '#8ac0e8'); g.rect(x, y + 4, 1, 1, '#7a8a4a');
    }
    const road = (pts, dashed) => {
      for (const [w, c] of [[5, '#7a5228'], [3, '#f0dca8']]) for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 0; k <= n; k++) { if (dashed && (k >> 3) % 2) continue; const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n; g.rect(Math.round(x - (w - 1) / 2), Math.round(y - (w - 1) / 2), w, w, c); }
      }
    };
    road(ROAD_HOME, true); road(ROAD, false);
  }, o => {
    // olive groves
    for (const [gx, gy] of [[100, 230], [170, 70], [300, 120], [40, 140], [350, 250], [150, 210]])
      for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = gx + i * 7 + (j % 2) * 3, y = gy + j * 6; o.sEll(x, y, 2.4, 2, '#6b7a3a'); o.px(x - 1, y - 1, '#a9b88a'); }
    // Sierra Morena peaks (back to front)
    const peaks = [];
    for (let i = 0; i < 70; i++) { const x = 160 + hash(i, 1, 21) * 160, y = 220 + hash(i, 2, 21) * 56; if (inSierra(x, y - 4)) peaks.push([x, y]); }
    peaks.sort((a, b) => a[1] - b[1]);
    for (const [x, y] of peaks) { const s = 7 + hash(x, y, 3) * 5; o.sPoly([[x - s, y], [x + s, y], [x + 1, y - s * 1.2]], '#8a7058'); o.line(x + 1, y - s * 1.2, x - s * 0.4, y - s * 0.4, '#b8a088'); }
    // little windmills on the Criptana ridge
    for (const [x, y] of [[176, 92], [212, 90], [224, 100]]) { o.sRect(x - 1, y - 5, 3, 6, '#f1ead8', 0.6); o.line(x - 4, y - 9, x + 4, y - 3, '#6b4a3a'); o.line(x + 4, y - 9, x - 4, y - 3, '#6b4a3a'); }
    // boat
    o.sPoly([[452, 150], [468, 150], [464, 155], [456, 155]], '#6b3f22'); o.line(460, 140, 460, 150, '#4a2e1c'); o.sPoly([[461, 141], [467, 148], [461, 148]], '#f2ead8', 0.5);
    // compass rose
    o.sPoly([[30, 232], [34, 246], [30, 260], [26, 246]], '#f2ead8', 0.6); o.sPoly([[16, 246], [30, 242], [44, 246], [30, 250]], '#f2ead8', 0.6); o.sPoly([[30, 232], [32, 246], [28, 246]], '#a8322d');
    for (const nd of NODES) stamp(o, mapIcon(nd.icon), nd.x - 14, nd.y - 24);
  }, null, [1, 1]);
  const [c, ctx] = canvas(W, H, S);
  drawSprite(ctx, img, 0, 0, S);

  ctx.textBaseline = 'middle';
  for (const nd of NODES) {
    const x = nd.x * S, y = nd.y * S;
    ctx.fillStyle = '#a8322d'; ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 34, y - 46, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.fillText(nd.n, x - 33, y - 45);
    ctx.font = '10px "Press Start 2P", monospace';
    const tw = ctx.measureText(nd.name).width, lx = Math.min(Math.max(x, tw / 2 + 6), W * S - tw / 2 - 6);
    ctx.fillStyle = 'rgba(42,29,23,.85)'; ctx.fillRect(lx - tw / 2 - 6, y + 14, tw + 12, 20);
    ctx.fillStyle = '#f2ead8'; ctx.fillText(nd.name, lx, y + 25);
  }
  ctx.textAlign = 'left';
  ctx.font = '8px "Press Start 2P", monospace'; ctx.fillStyle = '#e8f2ff'; ctx.fillText('MAR', 884, 12); ctx.fillText('MEDITERRÁNEO', 858, 26);
  ctx.font = '12px "Press Start 2P", monospace'; ctx.fillStyle = '#4a3b2a'; ctx.fillText('LA MANCHA', 600, 220);
  ctx.fillStyle = '#3a2a20'; ctx.fillText('SIERRA MORENA', 664, 540);
  ctx.font = '8px "Press Start 2P", monospace'; ctx.fillStyle = '#2a1d17'; ctx.fillText('N', 56, 452);
  return c;
}

// ================= AREA LAYOUTS =================
const AREAS = [
  { n: 1, title: 'La Biblioteca', sub: 'village · dawn · 6 min', pal: ['#8b5a2b', '#5a3a22', '#f2ead8', '#b5543a', '#e8b860'],
    screens: [['1A', 'Biblioteca', 1, 1, 'library'], ['1B', 'Cocina', 0, 1, 'kitchen'], ['1C', 'Patio y establo', 2, 1, 'stable'], ['1D', 'Calle', 3, 1, 'village'], ['1E', 'Desván ★', 1, 0, 'attic', 1]],
    links: [['1A', '1B'], ['1A', '1C'], ['1C', '1D'], ['1A', '1E']],
    focus: 'el libro · la armadura · el yelmo · la lanza · ser', fight: 'Cellar: ratones & libros voladores — ¡Ataca! ¡Defiende!' },
  { n: 2, title: 'La Venta', sub: 'roadside inn · evening → night · 6 min', pal: ['#c9a46a', '#f2ead8', '#6b2a6b', '#f5c542', '#2a2a4a'],
    screens: [['2A', 'Camino', 0, 0, 'road'], ['2B', 'Patio', 1, 0, 'inn'], ['2C', 'Comedor', 2, 0, 'dining'], ['2D', 'Cocina', 3, 0, 'kitchen'], ['2E', 'Establo y pozo', 1, 1, 'yard', 0, 1]],
    links: [['2A', '2B'], ['2B', '2C'], ['2C', '2D'], ['2B', '2E']],
    focus: 'la cena · el pan · la cama · usted · quisiera', fight: 'Vigil wave defence vs. arrieros — ¡Esquiva! ¡Espera!' },
  { n: 3, title: 'Los Molinos de Viento', sub: 'Campo de Criptana · windy morning · 7 min', pal: ['#d8b878', '#6b7a3a', '#efe7d6', '#6b4a3a', '#8fc3e8'],
    screens: [['3A', 'Casa de Sancho', 0, 0, 'village'], ['3B', 'La llanura', 1, 0, 'plain'], ['3C', 'El cruce', 2, 0, 'cross'], ['3D', 'La colina', 3, 0, 'hill'], ['3E', 'Batalla', 3, 1, 'battle', 0, 1], ['3F', 'Río y olivar ★', 2, 1, 'river', 1]],
    links: [['3A', '3B'], ['3B', '3C'], ['3C', '3D'], ['3D', '3E'], ['3C', '3F']],
    focus: 'norte/sur · izquierda/derecha · hace viento · estar', fight: 'Boss: El Gigante Briareo — ¡A la izquierda! ¡Carga!' },
  { n: 4, title: 'El Yelmo de Mambrino', sub: 'rainy crossroads · 6 min', pal: ['#a89870', '#6a7a8a', '#d9a441', '#c43a2e', '#2f6ab0'],
    screens: [['4A', 'Camino con lluvia', 0, 0, 'rain'], ['4B', 'Los rebaños', 1, 0, 'sheep', 0, 1], ['4C', 'El encuentro', 2, 0, 'rain'], ['4D', '¿Oro o latón?', 3, 0, 'rain'], ['4E', 'Cueva del pastor ★', 1, 1, 'cave', 1]],
    links: [['4A', '4B'], ['4B', '4C'], ['4C', '4D'], ['4B', '4E']],
    focus: 'rojo/azul/amarillo · más… que · la bacía · el peine', fight: 'Sheep armies — ¡Ataca al rojo! ¡Al más grande!' },
  { n: 5, title: 'Los Galeotes', sub: 'Sierra Morena · harsh noon · 6 min', pal: ['#e0b066', '#9a8068', '#6f7680', '#8a5a5a', '#f2ead8'],
    screens: [['5A', 'Camino real', 0, 0, 'road'], ['5B', 'La cuerda de presos', 1, 0, 'convoy'], ['5C', 'El barranco', 2, 0, 'rocky', 0, 1], ['5D', 'Sierra Morena', 3, 0, 'rocky'], ['5E', 'Guarida de Ginés', 3, 1, 'cave', 0, 1]],
    links: [['5A', '5B'], ['5B', '5C'], ['5C', '5D'], ['5D', '5E']],
    focus: 'la justicia · triste/enojado · correr · preterite', fight: 'Stone ambush — ¡Agáchate! ¡Cúbrete! · Boss: Ginés' },
  { n: 6, title: 'La Dulcinea Encantada', sub: 'El Toboso · night → dawn · 5 min · play as Sancho', pal: ['#1e2a44', '#f5c542', '#f2ead8', '#e8a0b0', '#8a6a3a'],
    screens: [['6A', 'Afueras', 0, 0, 'night'], ['6B', 'Calles de noche', 1, 0, 'nighttown'], ['6C', 'La plaza', 2, 0, 'dawntown'], ['6D', 'Las labradoras', 3, 0, 'dawnroad']],
    links: [['6A', '6B'], ['6B', '6C'], ['6C', '6D']],
    focus: 'la madre · el abuelo · alto/bajo · rubio · tener', fight: 'No combat — description & family puzzles' },
  { n: 7, title: 'La Blanca Luna', sub: 'Barcelona · moonlit beach · 5 min', pal: ['#ecd9a0', '#3a6aa0', '#e8eef5', '#2c4a7a', '#f7f3d0'],
    screens: [['7A', 'Puerta', 0, 0, 'city'], ['7B', 'El puerto', 1, 0, 'port'], ['7C', 'La playa', 2, 0, 'beach'], ['7D', 'El duelo', 3, 0, 'duel', 0, 1]],
    links: [['7A', '7B'], ['7B', '7C'], ['7C', '7D']],
    focus: 'el mar · la luna · ir a · tener que', fight: 'Final boss — two-part commands' },
  { n: 8, title: 'El Regreso a Casa', sub: 'road home · autumn dusk · 4 min', pal: ['#d9772a', '#e8a03a', '#8b5a2b', '#f2ead8', '#6a5a7a'],
    screens: [['8A', 'Camino de otoño', 0, 0, 'autumn'], ['8B', 'El pueblo', 1, 0, 'autumnvillage'], ['8C', 'La habitación', 2, 0, 'bedroom']],
    links: [['8A', '8B'], ['8B', '8C']],
    focus: 'review of all areas · giving things back', fight: 'No combat — return quest' },
];

// ---- thumbnail helpers: 128×96 = one 16×12-tile screen at 8px per tile ----
const TW = 128, TH = 96;
const rnd = (i, k, seed) => hash(i, k, seed);
function gNoise(q, cols, seed, blk = 2) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const n = hash(Math.floor(x / blk), Math.floor(y / blk), seed); q.px(x, y, cols[n < 0.45 ? 0 : n < 0.88 ? 1 : 2]); } }
function gTufts(q, c, n, seed, c2) { for (let i = 0; i < n; i++) { const x = (2 + rnd(i, 1, seed) * 122) | 0, y = (3 + rnd(i, 2, seed) * 90) | 0; q.px(x, y, c); q.px(x + 1, y + 1, c); q.px(x + 2, y, c); if (c2) q.px(x + 1, y - 1, c2); } }
function gFlowers(q, cols, n, seed) { for (let i = 0; i < n; i++) { const x = (3 + rnd(i, 3, seed) * 120) | 0, y = (3 + rnd(i, 4, seed) * 88) | 0, c = cols[i % cols.length]; q.px(x, y - 1, c); q.px(x - 1, y, c); q.px(x + 1, y, c); q.px(x, y + 1, c); q.px(x, y, '#ffd84a'); } }
function gPlanks(q, c) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const row = Math.floor(y / 6), seam = y % 6 === 5, joint = (x + row * 23) % 40 === 0; q.px(x, y, seam || joint ? shade(c, -0.3) : hash(x >> 3, y, 4) > 0.85 ? shade(c, 0.07) : c); } }
function gTiles(q, a, b) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) q.px(x, y, x % 8 === 0 || y % 8 === 0 ? shade(a, -0.28) : ((x >> 3) + (y >> 3)) % 2 ? a : b); }
function gCobble(q, c) { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const bx = (x + (Math.floor(y / 4) % 2) * 3) % 6, m = y % 4 === 3 || bx === 5; q.px(x, y, m ? shade(c, -0.22) : hash(x >> 1, y >> 1, 5) > 0.8 ? shade(c, 0.08) : c); } }
function gRoad(q, y0, h, c, seed = 5) {
  for (let x = 0; x < TW; x++) {
    const top = y0 + ((rnd(x >> 1, 1, seed) * 2) | 0), bot = y0 + h - ((rnd(x >> 1, 2, seed) * 2) | 0);
    for (let y = top; y <= bot; y++) q.px(x, y, hash(x, y, 6) > 0.92 ? shade(c, -0.15) : hash(x >> 2, y >> 2, 7) > 0.7 ? shade(c, 0.08) : c);
    q.px(x, top, shade(c, -0.25)); q.px(x, bot, shade(c, -0.25));
    if (x % 3) { q.px(x, y0 + 3, shade(c, -0.1)); q.px(x, y0 + h - 3, shade(c, -0.1)); }
  }
}
function gRoadV(q, x0, w, c, seed = 6) {
  for (let y = 0; y < TH; y++) {
    const l = x0 + ((rnd(y >> 1, 1, seed) * 2) | 0), r = x0 + w - ((rnd(y >> 1, 2, seed) * 2) | 0);
    for (let x = l; x <= r; x++) q.px(x, y, hash(x, y, 8) > 0.92 ? shade(c, -0.15) : c);
    q.px(l, y, shade(c, -0.25)); q.px(r, y, shade(c, -0.25));
  }
}
function oHouse(o, x, y, w, h, wall = '#f2ead8', roof = '#b5543a', win = '#3a4a5a') {
  o.sRect(x, y + 6, w, h - 6, wall, 0.7);
  o.sPoly([[x - 2, y + 7], [x + w + 2, y + 7], [x + w - 2, y], [x + 2, y]], roof);
  for (let yy = y + 2; yy < y + 7; yy += 2) o.line(x + 2, yy, x + w - 2, yy, shade(roof, -0.15));
  o.sRect(x + Math.round(w / 2) - 2, y + h - 7, 4, 7, '#5a3a22');
  if (w >= 14) { o.sRect(x + 2, y + 9, 3, 3, win, 0.5); o.sRect(x + w - 5, y + 9, 3, 3, win, 0.5); }
}
function oTree(o, x, y, r, leaf, trunk = '#6b4a2a') { o.sRect(x - 1, y - 1, 3, r * 0.8 + 2, trunk); o.sEll(x, y - r * 0.4, r, r * 0.85, leaf); for (let i = 0; i < 4; i++) o.px(x - r * 0.5 + rnd(i, x, y) * r, y - r * 0.9 + rnd(i, y, x) * r * 0.6, shade(leaf, 0.3)); }
function oOlive(o, x, y) { o.sRect(x - 1, y - 1, 3, 5, '#6b5444'); o.sEll(x - 2, y - 4, 3.6, 3, '#7d8f5a'); o.sEll(x + 2, y - 5, 3.6, 3, '#7d8f5a'); o.px(x - 2, y - 6, '#a9b88a'); o.px(x + 2, y - 7, '#a9b88a'); }
function oMill(o, x, y, sc = 1) {
  o.sPoly([[x - 3 * sc, y - 14 * sc], [x + 3 * sc, y - 14 * sc], [x + 4.5 * sc, y], [x - 4.5 * sc, y]], '#f1ead8', 0.7);
  o.sPoly([[x - 4 * sc, y - 13 * sc], [x + 4 * sc, y - 13 * sc], [x, y - 19 * sc]], '#7a4a3a');
  o.sRect(x - 1, y - 4 * sc, 2 * sc, 4 * sc, '#5a3a22');
  for (const a of [45, 135, 225, 315]) { const r = a * Math.PI / 180, ex = x + Math.cos(r) * 11 * sc, ey = y - 14 * sc + Math.sin(r) * 11 * sc; o.sLine(x, y - 14 * sc, ex, ey, '#e2d6bc', Math.max(2, Math.round(3 * sc))); o.line(x, y - 14 * sc, ex, ey, '#6b4a3a'); }
}
function oRock(o, x, y, r, c = '#8a7a6a') { o.sPoly([[x - r, y], [x - r * 0.7, y - r * 0.9], [x + r * 0.2, y - r * 1.1], [x + r, y - r * 0.5], [x + r * 0.9, y]], c); }
function oBush(o, x, y, r, c) { o.sEll(x - r * 0.5, y, r * 0.7, r * 0.6, c); o.sEll(x + r * 0.5, y, r * 0.7, r * 0.6, c); o.sEll(x, y - r * 0.4, r * 0.75, r * 0.65, c); }
function oHay(o, x, y, c = '#d8b25a') { o.sRect(x, y, 10, 7, c); o.line(x, y + 3, x + 9, y + 3, '#8b5a2b'); for (let i = 2; i < 10; i += 3) o.px(x + i, y + 1, shade(c, -0.15)); }
function oFence(o, x0, x1, y, c = '#8b6a44') { o.sRect(x0, y, x1 - x0, 2, c); for (let x = x0; x <= x1; x += 6) o.sRect(x, y - 3, 2, 7, c); }
function oShelf(o, x, y, w, h = 14) { o.sRect(x, y, w, h, '#6b3f22'); for (let r = 0; r < 2; r++) { o.rect(x + 1, y + 1 + r * 7, w - 2, 5, '#2a1d17'); for (let i = x + 1; i < x + w - 1; i += 2) o.rect(i, y + 2 + r * 7, 2, 4, ['#a8322d', '#2f5d8a', '#5b8a4a', '#d8b25a', '#6b2a6b'][(i * 7 + r) % 5]); } }
function oTable(o, x, y, w, h, c = '#7a4a28') { o.sRect(x, y, w, h, c); o.line(x + 1, y + 1, x + w - 2, y + 1, shade(c, 0.2)); }
function oBed(o, x, y) { o.sRect(x, y, 16, 22, '#6b3f22'); o.sRect(x + 1, y + 2, 14, 19, '#f2ead8', 0.6); o.sRect(x + 1, y + 8, 14, 13, '#a8322d', 0.7); o.sEll(x + 8, y + 4, 5, 2, '#ffffff', 0.4); }
function oBarrel(o, x, y, c = '#8b5a2b') { o.sEll(x, y, 3.5, 4.2, c); o.line(x - 3, y - 1, x + 3, y - 1, '#5c626c'); o.line(x - 3, y + 2, x + 3, y + 2, '#5c626c'); }
function oJar(o, x, y) { o.sEll(x, y, 3.6, 4.2, '#c46a3a'); o.sRect(x - 2, y - 6, 4, 2, '#a8582a'); }
function oWell(o, x, y) { o.sEll(x, y, 7, 4.6, '#a89a88'); o.ell(x, y - 0.6, 4.8, 2.6, '#2f5d8a'); o.px(x - 2, y - 1, '#8ab4ff'); o.sRect(x - 7, y - 10, 2, 8, '#6b4a2a'); o.sRect(x + 5, y - 10, 2, 8, '#6b4a2a'); o.sRect(x - 8, y - 12, 16, 2, '#b5543a'); }
function oSheep(o, x, y, m) { o.sEll(x, y, 3.6, 2.6, '#f2ead8', 0.6); o.sEll(x + 3.5, y - 0.5, 1.5, 1.8, '#3b3b3b'); o.px(x - 1, y - 1, m); o.px(x, y - 1, m); o.px(x - 2, y + 3, '#3b3b3b'); o.px(x + 2, y + 3, '#3b3b3b'); }
function oFig(o, x, y, body, head = '#eec39a', hat) { o.sRect(x - 2, y - 6, 5, 6, body); o.rect(x - 2, y, 2, 2, shade(body, -0.3)); o.rect(x + 1, y, 2, 2, shade(body, -0.3)); o.sEll(x + 0.5, y - 8.5, 2.2, 2.2, head); if (hat) o.sEll(x + 0.5, y - 10, 3.4, 1.2, hat); }
function oHorse(o, x, y, c = '#9c7a54') { for (const k of [-4, -2, 3, 5]) o.rect(x + k, y + 2, 1, 5, shade(c, -0.15)); o.sEll(x, y, 6, 3.4, c); o.sPoly([[x + 4, y - 1], [x + 7, y - 7], [x + 10, y - 6], [x + 7, y + 1]], c); o.line(x - 6, y - 1, x - 8, y + 4, '#5a4632'); }
function oDonkey(o, x, y, c = '#8e8e88') { for (const k of [-3, -1, 2, 4]) o.rect(x + k, y + 2, 1, 4, shade(c, -0.15)); o.sEll(x, y, 5, 3, c); o.sPoly([[x + 3, y - 1], [x + 6, y - 6], [x + 8, y - 5], [x + 6, y + 1]], c); o.line(x + 6, y - 6, x + 5, y - 10, c); o.line(x + 7, y - 6, x + 8, y - 10, c); }
function room(o, wall = '#c9a27a', trim = '#5a3a22') {
  o.sRect(0, 0, 128, 20, wall, 0.6); o.rect(0, 18, 128, 2, trim);
  for (let x = 16; x < 128; x += 32) o.rect(x, 0, 2, 18, shade(wall, -0.12));
  o.sRect(0, 0, 6, 96, shade(wall, -0.18)); o.sRect(122, 0, 6, 96, shade(wall, -0.18));
  o.sRect(0, 90, 56, 6, shade(wall, -0.28)); o.sRect(72, 90, 56, 6, shade(wall, -0.28));
}
function fxRain(f, seed, c = '#d0dcea') { for (let i = 0; i < 70; i++) { const x = rnd(i, 4, seed) * 130, y = rnd(i, 5, seed) * 96; f.line(x, y, x - 2, y + 4, c); } }
function fxStars(f, seed, n = 20) { for (let i = 0; i < n; i++) f.px(rnd(i, 6, seed) * 128, rnd(i, 7, seed) * 30, i % 4 ? '#c8d0f0' : '#ffffff'); }
function fxMoon(f, x, y) { f.ell(x, y, 6, 6, '#f7f3d0'); f.ell(x + 2, y - 1, 4, 4, '#fffde8'); f.px(x - 2, y + 1, '#d8d0a8'); }
function fxGlow(f, x, y, r, c) { for (let yy = -r; yy <= r; yy++) for (let xx = -r; xx <= r; xx++) if (xx * xx + yy * yy <= r * r && (xx + yy) % 2 === 0) f.px(x + xx, y + yy, c); }

function screenThumb(kind, seed) {
  let g, o, f = null;
  const GR = ['#d8a657', '#cf9c4c', '#ddb064'], GREEN = ['#a9a85a', '#9c9a50', '#b4b064'];
  switch (kind) {
    case 'library':
      g = q => { gPlanks(q, '#8b5a2b'); q.sRect(34, 44, 60, 32, '#8a2a2a', 0.5); q.rect(36, 46, 56, 1, GOLD); q.rect(36, 73, 56, 1, GOLD); q.rect(36, 46, 1, 28, GOLD); q.rect(91, 46, 1, 28, GOLD); q.sRect(14, 66, 14, 12, '#4a2e1c'); q.line(14, 72, 27, 72, '#2a1d17'); };
      o = q => { room(q, '#7a5a3a'); for (let x = 8; x < 120; x += 16) oShelf(q, x, 2, 14, 16); oTable(q, 52, 38, 24, 10, '#6b3f22'); q.sRect(54, 34, 6, 4, '#a8322d'); q.sRect(62, 35, 5, 3, '#2f5d8a'); q.sRect(70, 33, 2, 5, '#f4efe2', 0.5);
        for (let i = 0; i < 7; i++) { const x = 14 + rnd(i, 1, 3) * 96, y = 30 + rnd(i, 2, 3) * 50; q.sRect(x, y, 5, 3, ['#a8322d', '#2f5d8a', '#5b8a4a', '#d8b25a'][i % 4]); }
        q.sRect(104, 46, 8, 12, '#a2a7ae', 1.2); q.sEll(108, 42, 3, 3, '#a2a7ae', 1.2); q.line(114, 30, 114, 60, WOOD); q.sEll(112, 66, 5, 2, '#5a3a22'); oFig(q, 64, 60, '#f2ead8', '#e8c39e', '#f2ead8'); };
      f = q => { q.px(71, 31, '#ffd84a'); q.px(71, 30, '#ff9a2a'); fxGlow(q, 71, 34, 4, '#ffe8a0'); };
      break;
    case 'kitchen':
      g = q => gTiles(q, '#b5543a', '#a8482f');
      o = q => { room(q, '#e8dcc4'); q.sRect(10, 2, 26, 24, '#7a6e60'); q.rect(15, 12, 16, 12, '#2a1d17'); q.sRect(8, 0, 30, 4, '#5a4a40'); q.sEll(23, 22, 4, 2.5, '#3a3a3a');
        oTable(q, 46, 46, 34, 14); q.sEll(54, 50, 3.5, 2.5, '#dba050'); q.sEll(64, 50, 3, 2.5, '#e8c050'); q.sEll(73, 50, 2, 2, '#f2ead8', 0.5);
        for (let i = 0; i < 4; i++) oJar(q, 112, 34 + i * 13); q.sRect(84, 4, 30, 10, '#8b5a2b'); for (let x = 86; x < 112; x += 6) q.sEll(x + 2, 8, 2.5, 2.5, '#f2ead8', 0.5);
        oBarrel(q, 18, 76); oBarrel(q, 28, 78); oFig(q, 40, 70, '#4a3b5c', '#eec39a', '#c96f4a'); };
      f = q => { for (let i = 0; i < 10; i++) q.px(17 + rnd(i, 1, 9) * 12, 16 + rnd(i, 2, 9) * 6, i % 2 ? '#ff9a2a' : '#ffd84a'); fxGlow(q, 23, 30, 7, '#f0a060'); };
      break;
    case 'attic':
      g = q => gPlanks(q, '#6b4a30');
      o = q => { room(q, '#5a4030', '#3a2a20'); for (const x of [24, 56, 88]) q.sRect(x, 0, 4, 20, '#3a2a20'); q.sRect(56, 42, 18, 12, '#8b5a2b'); q.sRect(56, 40, 18, 4, '#a0703a'); q.sRect(58, 40, 3, 14, GOLD, 1.2); q.sRect(69, 40, 3, 14, GOLD, 1.2); q.sRect(63, 44, 4, 4, GOLD, 1.3);
        for (const [x, y] of [[14, 30], [20, 64], [100, 34], [96, 70], [30, 78]]) { q.sRect(x, y, 12, 10, '#7a5a3a'); q.line(x, y, x + 11, y + 9, '#5a3a22'); }
        q.sEll(84, 58, 4, 3, '#a2a7ae', 1.2); q.sRect(40, 60, 10, 6, '#c9a676', 0.6); };
      f = q => { for (let i = 0; i < 30; i++) { const t = rnd(i, 1, 11); q.px(60 + t * 30 + rnd(i, 2, 11) * 10, 20 + t * 40, '#c9a67a'); } for (let i = 0; i < 6; i++) { q.line(6, 20 + i * 2, 6 + 12 - i * 2, 20, '#d9d0c0'); q.line(122, 20 + i * 2, 110 + i * 2, 20, '#d9d0c0'); } };
      break;
    case 'dining':
      g = q => gPlanks(q, '#8b6a4a');
      o = q => { room(q, '#d9c4a0'); q.sRect(54, 2, 22, 20, '#7a6e60'); q.rect(58, 10, 14, 10, '#2a1d17');
        q.sRect(18, 38, 92, 6, '#5a3a22'); oTable(q, 18, 46, 92, 14, '#6b3f22'); q.sRect(18, 62, 92, 6, '#5a3a22');
        for (let x = 24; x < 106; x += 12) { q.sEll(x, 51, 3, 2, '#f2ead8', 0.5); q.px(x, 51, '#c8883a'); q.sRect(x + 4, 48, 2, 3, '#a0703a'); }
        for (const [x, y, c] of [[26, 36, '#7a6a4a'], [50, 36, '#5a4632'], [82, 72, '#7a6a4a'], [100, 36, '#c9a27a']]) oFig(q, x, y, c, '#eec39a', '#6b4a2a');
        oBarrel(q, 14, 80); oBarrel(q, 114, 80); };
      f = q => { for (let i = 0; i < 8; i++) q.px(60 + rnd(i, 1, 4) * 10, 14 + rnd(i, 2, 4) * 5, i % 2 ? '#ff9a2a' : '#ffd84a'); for (const x of [30, 98]) { q.px(x, 10, '#ffd84a'); fxGlow(q, x, 12, 4, '#ffe8a0'); } };
      break;
    case 'bedroom':
      g = q => { gPlanks(q, '#9a7a5a'); q.sRect(40, 60, 48, 20, '#5a7a8a', 0.5); };
      o = q => { room(q, '#e8dcc4'); q.sRect(80, 3, 16, 13, '#3a4a6a'); q.line(88, 3, 88, 15, '#e8dcc4'); q.rect(80, 9, 16, 1, '#e8dcc4'); oBed(q, 50, 22); q.sRect(50, 46, 16, 7, '#8b5a2b'); q.sRect(56, 48, 4, 3, GOLD, 1.2);
        q.sRect(24, 30, 10, 8, '#6b3f22'); q.sRect(26, 26, 2, 4, '#f4efe2', 0.5); q.sRect(104, 30, 8, 8, '#8b6a44'); q.sRect(104, 24, 8, 2, '#8b6a44');
        for (const [x, c] of [[24, '#4a3b5c'], [36, '#5b8a4a'], [96, '#2b2b33']]) oFig(q, x, 70, c, '#eec39a'); q.sEll(112, 60, 5, 2.4, '#d9a441', 1.2); };
      f = q => { q.px(27, 24, '#ffd84a'); fxGlow(q, 27, 28, 5, '#ffe8a0'); fxGlow(q, 88, 26, 6, '#c8d8f0'); };
      break;
    case 'stable':
      g = q => { gNoise(q, ['#c9a46a', '#bf9a60', '#d4b078'], seed); gTufts(q, '#e8c860', 40, seed, '#f5e098'); };
      o = q => { q.sRect(0, 0, 128, 26, '#8b5a2b'); for (let x = 2; x < 128; x += 6) q.line(x, 0, x, 24, '#6b3f22'); q.sRect(0, 0, 128, 4, '#b5543a'); for (const x of [30, 62, 94]) q.sRect(x, 0, 3, 30, '#5a3a22');
        oHay(q, 8, 32); oHay(q, 18, 36); oHay(q, 100, 34); oHorse(q, 70, 50); q.sRect(20, 62, 22, 7, '#6b4a2a'); oFence(q, 0, 50, 86); oFence(q, 78, 128, 86); oBarrel(q, 110, 62);
        for (const [x, y] of [[54, 70], [60, 74], [88, 68]]) { q.sEll(x, y, 2, 1.6, '#f2ead8', 0.5); q.px(x + 2, y - 1, '#c43a2e'); } };
      f = q => q.rect(22, 63, 18, 3, '#5c95c8');
      break;
    case 'village': case 'autumnvillage': {
      const aut = kind === 'autumnvillage';
      g = q => { gNoise(q, aut ? ['#d9b890', '#cfa880', '#e2c49c'] : ['#d9cbb0', '#cfc0a2', '#e2d6bc'], seed); gRoad(q, 50, 14, aut ? '#c9a070' : '#c9b490', seed); gTufts(q, aut ? '#b88a50' : '#b8a888', 20, seed); };
      o = q => { oHouse(q, 4, 6, 34, 30); oHouse(q, 46, 4, 30, 30, '#f2ead8', '#c4644a'); oHouse(q, 88, 8, 34, 28);
        oWell(q, 64, 84); oTree(q, 14, 82, 7, aut ? '#d9772a' : '#6b8a3a'); oTree(q, 112, 84, 7, aut ? '#c4502a' : '#5b7a3a'); oFence(q, 24, 50, 76); oFence(q, 80, 100, 76);
        oFig(q, 40, 62, '#5b8a4a', '#eec39a'); oFig(q, 90, 58, '#2b2b33', '#eec39a', '#24242c'); if (!aut) oDonkey(q, 30, 46); q.sRect(100, 44, 14, 6, '#8b6a44'); q.sEll(102, 50, 2.5, 2.5, '#5a3a22'); q.sEll(112, 50, 2.5, 2.5, '#5a3a22'); };
      f = aut ? (q => { for (let i = 0; i < 26; i++) q.px(rnd(i, 8, seed) * 128, rnd(i, 9, seed) * 96, ['#d9772a', '#e8a03a', '#c4502a'][i % 3]); }) : null;
      break;
    }
    case 'road': case 'convoy':
      g = q => { gNoise(q, GR, seed); gTufts(q, '#b88a40', 30, seed, '#e8c87a'); gRoad(q, 40, 16, '#ecd6a0', seed); };
      o = q => { for (const [x, y] of [[12, 22], [34, 16], [100, 20], [118, 30], [20, 84], [80, 86], [108, 80]]) oOlive(q, x, y); oRock(q, 60, 30, 5); oRock(q, 54, 80, 4);
        q.sRect(88, 30, 2, 10, '#6b4a2a'); q.sRect(84, 28, 12, 5, '#a0703a'); q.sRect(40, 64, 5, 7, '#c9c0b0'); q.sEll(42.5, 64, 2.5, 2, '#c9c0b0');
        if (kind === 'convoy') { for (let i = 0; i < 6; i++) oFig(q, 22 + i * 12, 52, '#9a8f7a', '#eec39a'); oFig(q, 100, 52, '#2f4a7a', '#eec39a', '#8a8f98'); oHorse(q, 12, 48, '#5a4632'); } };
      f = kind === 'convoy' ? (q => { for (let x = 20; x < 90; x++) q.px(x, 47 + Math.sin(x / 2) * 1, x % 2 ? '#a9b0ba' : '#5c626c'); }) : null;
      break;
    case 'inn':
      g = q => { gNoise(q, ['#c9a46a', '#bf9a60', '#d4b078'], seed); gTufts(q, '#a8844a', 24, seed); };
      o = q => { q.sRect(6, 10, 116, 28, '#e8dcc4', 0.7); q.sPoly([[2, 12], [126, 12], [118, 2], [10, 2]], '#b5543a'); for (let y = 5; y < 12; y += 2) q.line(10, y, 118, y, '#9a4430');
        q.sEll(64, 26, 8, 5, '#5a3a22'); q.sRect(56, 26, 16, 12, '#5a3a22'); for (const x of [16, 34, 88, 106]) { q.sRect(x, 18, 6, 6, '#3a4a5a', 0.5); q.rect(x, 24, 6, 1, '#8b5a2b'); }
        q.line(80, 16, 80, 26, '#4a2e1c'); q.sRect(77, 25, 10, 6, '#c9a227'); oWell(q, 98, 66); q.sRect(18, 54, 24, 7, '#8a8278'); oDonkey(q, 22, 76, '#7a5a3a'); oDonkey(q, 40, 80, '#8e8e88');
        q.sRect(66, 70, 18, 8, '#8b6a44'); q.sEll(68, 79, 3, 3, '#5a3a22'); q.sEll(82, 79, 3, 3, '#5a3a22'); oFig(q, 64, 50, '#c9a27a', '#eec39a'); };
      f = q => q.rect(20, 55, 20, 3, '#5c95c8');
      break;
    case 'yard':
      g = q => { gNoise(q, ['#4a4a5a', '#444454', '#525264'], seed); gTufts(q, '#3a3a4a', 24, seed); };
      o = q => { q.sRect(0, 0, 128, 22, '#4a3a3a'); for (let x = 4; x < 128; x += 8) q.line(x, 0, x, 20, '#3a2a2a'); q.sRect(0, 0, 128, 4, '#5a3a3a');
        q.sRect(40, 42, 44, 14, '#7a7878'); q.sRect(44, 38, 8, 6, '#a2a7ae', 1.2); q.sEll(62, 40, 4, 3, '#a2a7ae', 1.2); q.line(70, 32, 80, 44, WOOD, 2); q.sEll(78, 40, 4, 4.5, '#8b5a2b');
        oWell(q, 106, 72); for (let i = 0; i < 5; i++) oFig(q, 14 + i * 7, 70 + (i % 2) * 6, '#5a4a3a', '#c99a74', '#3a2a20'); oFig(q, 62, 66, '#a2a7ae', '#e8c39e', '#8f949c'); };
      f = q => { q.rect(42, 46, 40, 6, '#2f4a7a'); for (let x = 44; x < 80; x += 6) q.px(x, 47, '#f7f3d0'); fxMoon(q, 112, 10); q.px(65, 54, '#ffd84a'); fxGlow(q, 30, 86, 6, '#8a7a5a'); };
      break;
    case 'plain':
      g = q => { gNoise(q, ['#d8b878', '#cdac6c', '#e0c488'], seed); for (let y = 6; y < 92; y += 5) for (let x = 0; x < 128; x++) if ((x + y) % 7 < 4 && y < 44) q.px(x, y, '#e8c860'); gTufts(q, '#b89a50', 25, seed, '#f0d890'); gFlowers(q, ['#c43a2e', '#f2ead8'], 8, seed); };
      o = q => { oHay(q, 20, 60); oHay(q, 34, 66); oHay(q, 92, 58); oOlive(q, 112, 84); oOlive(q, 70, 88); oOlive(q, 8, 88); oFence(q, 0, 40, 50); q.sRect(56, 22, 5, 7, '#c9c0b0'); q.sEll(58.5, 22, 2.5, 2, '#c9c0b0'); oHorse(q, 76, 60); oFig(q, 92, 76, '#8b5a2b', '#eec39a', '#e0bb62'); };
      break;
    case 'cross':
      g = q => { gNoise(q, ['#d8b878', '#cdac6c', '#e0c488'], seed); gTufts(q, '#b89a50', 25, seed); gRoad(q, 40, 12, '#ecd6a0', seed); gRoadV(q, 58, 12, '#ecd6a0', seed); };
      o = q => { q.sRect(74, 22, 2, 18, '#6b4a2a'); q.sPoly([[76, 22], [92, 22], [95, 25], [92, 28], [76, 28]], '#a0703a'); q.sPoly([[74, 30], [58, 30], [55, 33], [58, 36], [74, 36]], '#a0703a'); q.px(84, 25, '#2a1d17'); q.px(64, 33, '#2a1d17');
        for (const [x, y] of [[16, 20], [30, 26], [100, 74], [114, 66], [16, 80], [36, 86]]) oOlive(q, x, y); oRock(q, 100, 26, 4); q.sRect(46, 62, 5, 7, '#c9c0b0'); q.sEll(48.5, 62, 2.5, 2, '#c9c0b0'); q.sEll(48.5, 66, 1.4, 1.4, '#2f5d8a'); };
      break;
    case 'hill': case 'battle':
      g = q => { gNoise(q, ['#c9b878', '#bcaa6c', '#d4c488'], seed); for (let y = 0; y < 40; y++) for (let x = 0; x < 128; x++) if (y < 30 + Math.sin(x / 12) * 4 && hash(x, y, 2) > 0.4) q.px(x, y, '#b8a868'); gTufts(q, '#9a8a50', 30, seed, '#e0d090'); if (kind === 'battle') for (let i = 0; i < 6; i++) q.sEll(30 + i * 14, 70 + (i % 2) * 6, 3, 1.5, '#a89860'); };
      o = q => { const sc = kind === 'battle' ? 2.2 : 1.4; const ms = kind === 'battle' ? [[64, 62]] : [[24, 44], [64, 40], [104, 46]]; for (const [x, y] of ms) oMill(q, x, y, sc);
        oRock(q, 12, 80, 5); oRock(q, 116, 84, 4); oBush(q, 40, 84, 6, '#6b7a3a'); oBush(q, 92, 86, 6, '#6b7a3a'); if (kind === 'battle') { oHorse(q, 40, 82, '#9c7a54'); oFig(q, 96, 80, '#8b5a2b', '#eec39a', '#e0bb62'); } };
      f = q => { for (let i = 0; i < 8; i++) { const x = rnd(i, 1, seed) * 120, y = 50 + rnd(i, 2, seed) * 40; q.line(x, y, x + 8, y, '#f0e8d0'); q.px(x + 9, y - 1, '#f0e8d0'); } };
      break;
    case 'river':
      g = q => { gNoise(q, GREEN, seed); gTufts(q, '#7a7a3a', 30, seed, '#c4c070'); for (let x = 0; x < 128; x++) { const y = 42 + Math.sin(x / 10) * 6; q.rect(x, y - 1, 1, 1, '#6a6a3a'); q.rect(x, y, 1, 12, '#4a85bc'); q.px(x, y + 1 + (x % 5), '#8ac0e8'); q.rect(x, y + 12, 1, 1, '#6a6a3a'); } };
      o = q => { q.sRect(56, 30, 16, 32, '#8b6a44'); for (let y = 32; y < 62; y += 3) q.line(56, y, 71, y, '#6b4a2a'); for (const x of [55, 72]) q.sRect(x, 28, 2, 36, '#5a3a22');
        for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) oOlive(q, 10 + i * 20 + j * 10, 78 + j * 12); for (const x of [20, 34, 90, 108]) for (let k = 0; k < 3; k++) q.line(x + k * 2, 40 + Math.sin(x / 10) * 6, x + k * 2 + 1, 34 + Math.sin(x / 10) * 6, '#5a7a3a'); oTree(q, 110, 22, 7, '#6b8a3a'); };
      break;
    case 'rain':
      g = q => { gNoise(q, ['#a89870', '#9c8c66', '#b2a27a'], seed); gRoad(q, 44, 16, '#b8a880', seed); for (const [x, y, r] of [[30, 52, 6], [86, 48, 5], [60, 80, 7], [110, 22, 5]]) { q.ell(x, y, r, r * 0.45, '#7a8a9a'); q.px(x - r * 0.4, y - 1, '#c8d4e0'); } };
      o = q => { for (const [x, y] of [[14, 24], [40, 20], [100, 84], [70, 22]]) oTree(q, x, y, 6, '#5a6a4a'); oRock(q, 116, 70, 5, '#7a7268'); oDonkey(q, 84, 54); oFig(q, 90, 48, '#efe3c8', '#eec39a', '#d9a441'); q.sRect(22, 74, 2, 10, '#6b4a2a'); q.sRect(18, 72, 10, 4, '#a0703a'); };
      f = q => fxRain(q, seed);
      break;
    case 'sheep':
      g = q => { gNoise(q, ['#c9b07a', '#bca46e', '#d4bc86'], seed); gTufts(q, '#9a8a56', 30, seed, '#e8d8a0'); };
      o = q => { const marks = ['#c43a2e', '#2f6ab0', '#e8b82a']; for (let k = 0; k < 3; k++) for (let i = 0; i < 8; i++) oSheep(q, 14 + k * 40 + (i % 3) * 9, 20 + Math.floor(i / 3) * 10 + (k % 2) * 16, marks[k]);
        oFig(q, 20, 82, '#c9b48a', '#eec39a', '#c9b48a'); oFig(q, 106, 84, '#c9b48a', '#eec39a', '#c9b48a'); oRock(q, 64, 86, 4); };
      f = q => { for (let i = 0; i < 40; i++) { const k = i % 3; q.px(10 + k * 40 + rnd(i, 1, seed) * 30, 50 + (k % 2) * 16 + rnd(i, 2, seed) * 6, '#e8dcc0'); } };
      break;
    case 'rocky':
      g = q => { gNoise(q, ['#a08a6a', '#94805f', '#ad9676'], seed); gTufts(q, '#7a6a50', 20, seed); gRoad(q, 54, 10, '#c4ae86', seed); };
      o = q => { q.sPoly([[0, 0], [128, 0], [128, 26], [96, 34], [70, 26], [40, 36], [0, 28]], '#8a7058'); for (const y of [8, 16, 24]) q.line(0, y, 128, y + 2, '#6a5444'); for (let i = 0; i < 9; i++) oRock(q, rnd(i, 6, seed) * 116 + 6, 44 + rnd(i, 7, seed) * 48, 4 + rnd(i, 8, seed) * 4);
        for (let i = 0; i < 6; i++) oBush(q, rnd(i, 9, seed) * 120 + 4, 70 + rnd(i, 10, seed) * 20, 4, '#6b6a3a'); if (seed % 2) for (let i = 0; i < 3; i++) oFig(q, 30 + i * 30, 34, '#9a8f7a', '#c99a74'); };
      break;
    case 'cave':
      g = q => { gNoise(q, ['#3a3028', '#332a23', '#42372d'], seed); q.ell(64, 54, 54, 34, '#5a4a3a'); for (let i = 0; i < 40; i++) q.px(20 + rnd(i, 1, seed) * 88, 26 + rnd(i, 2, seed) * 56, '#6a5a48'); };
      o = q => { q.sRect(0, 0, 128, 14, '#2a2420'); for (let i = 0; i < 12; i++) q.sPoly([[i * 11, 14], [i * 11 + 8, 14], [i * 11 + 4, 20 + rnd(i, 3, seed) * 6]], '#3a3028'); for (let i = 0; i < 6; i++) oRock(q, rnd(i, 4, seed) * 110 + 8, 30 + rnd(i, 5, seed) * 56, 4, '#5a4e44');
        q.sRect(56, 46, 16, 10, '#8b5a2b'); q.sRect(56, 44, 16, 4, '#a0703a'); q.sRect(62, 46, 4, 4, GOLD, 1.3); q.sRect(20, 28, 2, 10, '#6b4a2a'); q.sRect(106, 28, 2, 10, '#6b4a2a'); };
      f = q => { for (const x of [21, 107]) { q.px(x, 26, '#ffd84a'); q.px(x, 25, '#ff9a2a'); fxGlow(q, x, 30, 8, '#7a6048'); } };
      break;
    case 'night':
      g = q => { gNoise(q, ['#2a3450', '#243048', '#303a58'], seed); gRoad(q, 54, 12, '#4a5068', seed); gTufts(q, '#1e2840', 24, seed); };
      o = q => { for (const [x, y] of [[16, 40], [44, 34], [92, 38], [116, 44], [24, 88], [104, 90]]) oTree(q, x, y, 7, '#1e3a2a', '#2a2020'); q.sRect(60, 18, 22, 16, '#3a4668'); q.sPoly([[58, 19], [84, 19], [78, 12], [64, 12]], '#2a2a4a'); oFig(q, 66, 74, '#8b5a2b', '#c9a07a', '#a08a4a'); oDonkey(q, 52, 78, '#6a6a70'); };
      f = q => { fxStars(q, seed, 24); fxMoon(q, 108, 10); q.sRect(70, 24, 3, 3, '#f5c542'); q.px(64, 64, '#ffd84a'); fxGlow(q, 64, 68, 7, '#5a5a6a'); };
      break;
    case 'nighttown':
      g = q => { gCobble(q, '#2a3450'); };
      o = q => { oHouse(q, 4, 6, 30, 30, '#3a4668', '#2a2a4a', '#1a1a2a'); oHouse(q, 38, 8, 28, 28, '#3a4668', '#2a2a4a', '#1a1a2a'); oHouse(q, 4, 58, 30, 30, '#3a4668', '#2a2a4a', '#1a1a2a');
        q.sRect(80, 18, 40, 40, '#3e4a70', 0.7); q.sRect(100, 0, 16, 40, '#3e4a70', 0.7); q.sPoly([[98, 2], [118, 2], [108, -8]], '#2a2a4a'); q.sEll(100, 46, 6, 4, '#1a1a2a'); q.sRect(94, 46, 12, 12, '#1a1a2a');
        for (const x of [50, 70]) { q.sRect(x, 62, 2, 18, '#2a2a3a'); q.sRect(x - 2, 58, 6, 5, '#3a3a44'); } oFig(q, 60, 84, '#8b5a2b', '#c9a07a', '#a08a4a'); };
      f = q => { for (const [x, y] of [[6, 15], [27, 15], [40, 17], [59, 17], [6, 67], [27, 67], [106, 6]]) q.rect(x, y, 3, 3, '#f5c542'); for (const x of [51, 71]) { q.rect(x - 1, 59, 2, 3, '#ffd84a'); fxGlow(q, x, 62, 7, '#4a4a5a'); } fxStars(q, seed, 6); };
      break;
    case 'dawntown':
      g = q => { gCobble(q, '#e0c4b0'); q.ell(64, 52, 30, 18, '#d4b4a0'); };
      o = q => { oHouse(q, 4, 4, 30, 28, '#f2e0d8', '#c46a5a'); oHouse(q, 94, 4, 30, 28, '#f2e0d8', '#c46a5a'); q.sRect(46, 2, 36, 26, '#f2e0d8', 0.7); q.sRect(58, -8, 12, 22, '#f2e0d8', 0.7); q.sPoly([[56, -6], [72, -6], [64, -14]], '#c46a5a'); q.sEll(64, 22, 5, 3.5, '#5a3a22'); q.sRect(59, 22, 10, 6, '#5a3a22');
        q.sEll(64, 54, 12, 7, '#b8aca0'); q.ell(64, 53, 9, 5, '#5c95c8'); q.sRect(62, 44, 4, 8, '#b8aca0'); oFig(q, 30, 70, '#4a5a8a', '#eec39a'); oFig(q, 96, 74, '#6b2a2a', '#eec39a', '#3a2a20'); oFig(q, 50, 82, '#8b5a2b', '#eec39a', '#e0bb62'); oTree(q, 16, 86, 6, '#7a8a4a'); oTree(q, 112, 86, 6, '#7a8a4a'); };
      f = q => { q.px(60, 50, '#c8e0f8'); q.px(68, 52, '#c8e0f8'); };
      break;
    case 'dawnroad':
      g = q => { gNoise(q, ['#d8b098', '#cca48c', '#e0bca4'], seed); gRoad(q, 46, 14, '#ecd0b8', seed); gFlowers(q, ['#f2a0c0', '#ffffff'], 10, seed); };
      o = q => { for (const x of [34, 64, 94]) { oDonkey(q, x, 52, '#8e8e88'); oFig(q, x, 46, '#c9b48a', '#d9a47a', '#e85a8a'); } oTree(q, 14, 30, 7, '#7a8a4a'); oTree(q, 112, 28, 7, '#7a8a4a'); oFig(q, 20, 82, '#8b5a2b', '#eec39a', '#e0bb62'); oFig(q, 34, 86, '#a2a7ae', '#e8c39e', '#d9a441'); };
      f = q => { for (let x = 0; x < 128; x++) if (x % 3 === 0) q.px(x, 0, '#f8d8c8'); };
      break;
    case 'city':
      g = q => { gCobble(q, '#c9b89a'); };
      o = q => { q.sRect(0, 4, 128, 30, '#a89878', 0.7); for (let x = 0; x < 128; x += 8) q.sRect(x, 0, 5, 5, '#a89878', 0.7); for (let y = 8; y < 34; y += 5) q.line(0, y, 127, y, '#8a7a60');
        q.sRect(16, -4, 18, 40, '#b8a888', 0.7); q.sRect(94, -4, 18, 40, '#b8a888', 0.7); q.sEll(64, 22, 10, 8, '#3a2a20'); q.sRect(54, 22, 20, 12, '#3a2a20'); for (let x = 56; x < 72; x += 3) q.line(x, 16, x, 33, '#5c626c');
        q.line(25, -4, 25, -10, '#3a2a20'); q.sRect(26, -10, 6, 4, '#e8b84a'); q.line(103, -4, 103, -10, '#3a2a20'); q.sRect(104, -10, 6, 4, '#c43a2e');
        oFig(q, 40, 64, '#2f4a7a', '#eec39a', '#8a8f98'); oFig(q, 86, 64, '#2f4a7a', '#eec39a', '#8a8f98'); q.sRect(20, 70, 18, 8, '#8b6a44'); oDonkey(q, 46, 76); oBarrel(q, 104, 80); oBarrel(q, 112, 82); };
      break;
    case 'port':
      g = q => { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) q.px(x, y, y < 46 ? (hash(x >> 2, y >> 1, 3) > 0.8 ? '#4677ad' : '#3a6aa0') : '#8b6a4a'); for (let y = 48; y < 96; y += 6) q.line(0, y, 127, y, '#6b4a2a'); };
      o = q => { for (const [x, w] of [[14, 30], [74, 38]]) { q.sPoly([[x, 30], [x + w, 30], [x + w - 4, 40], [x + 4, 40]], '#6b3f22'); q.sRect(x + w / 2 - 1, 0, 2, 30, '#5a3a22'); q.sPoly([[x + w / 2 + 1, 4], [x + w / 2 + 12, 20], [x + w / 2 + 1, 24]], '#f2ead8', 0.5); q.sPoly([[x + w / 2 - 1, 6], [x + w / 2 - 10, 22], [x + w / 2 - 1, 24]], '#e8dcc4', 0.5); }
        for (const [x, y] of [[20, 60], [32, 62], [26, 72]]) q.sRect(x, y, 10, 8, '#a0703a'); oBarrel(q, 100, 66); oBarrel(q, 110, 70); q.sRect(56, 40, 2, 10, '#5a3a22'); oFig(q, 70, 70, '#efe3c8', '#eec39a', '#5a4632'); oFig(q, 84, 82, '#2f4a7a', '#eec39a'); };
      f = q => { for (let i = 0; i < 16; i++) { const x = rnd(i, 1, 7) * 120, y = rnd(i, 2, 7) * 44; q.line(x, y, x + 3, y, '#8ab4e0'); } };
      break;
    case 'beach': case 'duel':
      g = q => { for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) { const sh = 34 + Math.sin(x / 9) * 3; q.px(x, y, y < sh ? (hash(x >> 2, y >> 1, 4) > 0.82 ? '#3a6aa0' : '#2a4a78') : (hash(x, y, seed) > 0.88 ? '#d8c690' : '#ecd9a0')); if (Math.abs(y - sh) < 1.5) q.px(x, y, '#e8eef5'); } if (kind === 'duel') { q.ell(64, 64, 26, 14, '#e0cc94'); for (let a = 0; a < 360; a += 15) { const r = a * Math.PI / 180; q.px(64 + Math.cos(r) * 26, 64 + Math.sin(r) * 14, '#c8b47c'); } } };
      o = q => { oRock(q, 12, 86, 5, '#8a8278'); oRock(q, 116, 80, 6, '#8a8278'); if (kind === 'duel') { oHorse(q, 44, 64, '#9c7a54'); oHorse(q, 84, 64, '#eef2f6'); oFig(q, 64, 88, '#8b5a2b', '#eec39a', '#e0bb62'); } else { q.sPoly([[70, 74], [92, 74], [88, 80], [74, 80]], '#6b3f22'); oFig(q, 30, 60, '#2f4a7a', '#eec39a'); } };
      f = q => { fxMoon(q, 100, 10); fxStars(q, seed, 14); for (let y = 12; y < 32; y += 3) q.line(96 + (y % 2) * 2, y, 104 - (y % 2) * 2, y, '#8aa8d0'); if (kind !== 'duel') for (let i = 0; i < 8; i++) q.px(20 + i * 8, 50 + (i % 2) * 3, '#c8b47c'); };
      break;
    case 'autumn':
      g = q => { gNoise(q, ['#c9a46a', '#bf9a60', '#d4b078'], seed); gRoad(q, 42, 14, '#e0c890', seed); };
      o = q => { for (let i = 0; i < 8; i++) oTree(q, 8 + i * 16, i % 2 ? 30 : 92, 7, i % 3 ? '#d9772a' : '#c4502a', '#5a3a22'); oFence(q, 0, 50, 70); oHay(q, 90, 66); q.sRect(64, 60, 5, 7, '#c9c0b0'); q.sEll(66.5, 60, 2.5, 2, '#c9c0b0'); oHorse(q, 30, 52); oFig(q, 44, 50, '#8b5a2b', '#eec39a', '#e0bb62'); oDonkey(q, 50, 56); };
      f = q => { for (let i = 0; i < 36; i++) q.px(rnd(i, 8, seed) * 128, rnd(i, 9, seed) * 96, ['#d9772a', '#e8a03a', '#c4502a'][i % 3]); for (let x = 0; x < 128; x += 2) q.px(x, 0, '#f0a060'); };
      break;
    default:
      g = q => gNoise(q, GR, seed); o = () => {};
  }
  return layered(TW, TH, g, o, f);
}

function areaMap(a) {
  const S = 2, GAP = 16;
  const cols = Math.max(...a.screens.map(s => s[2])) + 1, rows = Math.max(...a.screens.map(s => s[3])) + 1;
  const W = cols * (TW * S + GAP) - GAP + 8, H = rows * (TH * S + GAP + 18) + 4;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const pos = {};
  a.screens.forEach(([id, , gx, gy]) => { pos[id] = [4 + gx * (TW * S + GAP), 4 + gy * (TH * S + GAP + 18)]; });
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 8;
  for (const [f, t] of a.links) {
    const [x0, y0] = pos[f], [x1, y1] = pos[t];
    ctx.beginPath(); ctx.moveTo(x0 + TW, y0 + TH); ctx.lineTo(x1 + TW, y1 + TH); ctx.stroke();
  }
  a.screens.forEach(([id, name, , , kind, optional, boss], i) => {
    const [x, y] = pos[id];
    drawSprite(ctx, screenThumb(kind, a.n * 10 + i), x, y, S);
    ctx.lineWidth = 4;
    ctx.strokeStyle = boss ? '#c43a2e' : '#2a1d17';
    if (optional) ctx.setLineDash([8, 5]);
    ctx.strokeRect(x - 2, y - 2, TW * S + 4, TH * S + 4);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(42,29,23,.85)'; ctx.fillRect(x, y, 34, 20);
    ctx.fillStyle = '#f5c542'; ctx.font = '10px "Press Start 2P", monospace'; ctx.textBaseline = 'middle';
    ctx.fillText(id, x + 5, y + 11);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#2a1d17';
    ctx.font = '600 14px "Spectral", Georgia, serif';
    ctx.fillText(name + (boss ? ' ⚔' : ''), x, y + TH * S + 13);
  });
  return c;
}

// ================= TWO VIEWS SAMPLE SCREEN =================
// 16×12 tiles of 32px = 512×384. . grass , flowers = path o bush ^ rock g tall grass h hay f fence T olive m mojón s sign
const SAMPLE = [
  '^^.......,.....^',
  '^.,............^',
  'o..........,...o',
  'T..............o',
  '...g...====..m.g',
  '.,...==..==.....',
  '....==....==..s.',
  'o..==......==..o',
  '..==..h.h...==..',
  '.==..,.......==.',
  '==....gg......=.',
  '=....o....o..ff.',
];

function heartSprite(fill) {
  return paint(11, 10, p => {
    const c = fill === 0 ? '#5a3a3a' : '#e03a3a';
    p.sEll(3, 3, 2.6, 2.6, c, 1.1); p.sEll(7, 3, 2.6, 2.6, c, 1.1); p.sPoly([[0.4, 3.6], [9.6, 3.6], [5, 9]], c, 1.1);
    if (fill === 0.5) for (let y = 0; y < 10; y++) for (let x = 5; x < 11; x++) if (p.get(x, y)) p.px(x, y, '#5a3a3a');
    if (fill) p.px(2, 2, '#ffb0a8');
  });
}

function hud(view) {
  const W = 512, H = 44, S = 2;
  const [c, ctx] = canvas(W, H, S);
  ctx.fillStyle = '#1a1410'; ctx.fillRect(0, 0, W * S, H * S);
  ctx.fillStyle = '#e8b84a'; ctx.fillRect(0, (H - 2) * S, W * S, 2 * S);
  ctx.font = '16px "Press Start 2P", monospace'; ctx.textBaseline = 'top';
  ctx.fillStyle = '#e03a3a'; ctx.fillText('-VIDA-', 12 * S, 5 * S);
  const fills = [1, 1, 1, 1, 1, 0.5, 0, 0];
  fills.forEach((f, i) => drawSprite(ctx, heartSprite(f), (12 + i * 12) * S, 20 * S, S));
  const box = (x, label, item) => {
    ctx.fillStyle = '#e8b84a'; ctx.fillRect((x - 2) * S, 4 * S, 38 * S, 36 * S);
    ctx.fillStyle = '#2a1d17'; ctx.fillRect(x * S, 6 * S, 34 * S, 32 * S);
    drawSprite(ctx, ITEMS[item], (x + 1) * S, 6 * S, S);
    ctx.fillStyle = '#e8b84a'; ctx.font = '12px "Press Start 2P", monospace'; ctx.fillText(label, (x + 1) * S, 7 * S);
  };
  box(126, 'B', 'lanza'); box(170, 'A', 'adarga');
  const coin = paint(12, 12, p => { p.sEll(6, 6, 5, 5, '#d9a441', 1.3); p.rect(5, 3, 2, 6, '#f5d878'); });
  drawSprite(ctx, coin, 222 * S, 8 * S, S);
  ctx.font = '16px "Press Start 2P", monospace'; ctx.fillStyle = '#f2ead8'; ctx.fillText('×045', 238 * S, 10 * S);
  drawSprite(ctx, paint(12, 12, p => { p.sRect(1, 1, 10, 10, '#6b3f22'); p.sRect(3, 2, 7, 8, '#8b5a2b'); p.px(6, 5, GOLD); }), 222 * S, 26 * S, S);
  ctx.fillText('12/110', 238 * S, 28 * S);
  ctx.fillStyle = '#e8b84a'; ctx.font = '14px "Press Start 2P", monospace';
  ctx.fillText(view === 'Q' ? 'VISTA DE' : 'VISTA DE', 340 * S, 8 * S);
  ctx.fillText(view === 'Q' ? 'QUIJOTE' : 'SANCHO', 340 * S, 22 * S);
  const eye = paint(20, 12, p => { p.sEll(10, 6, 9, 5, '#f2ead8', 0.6); p.sEll(10, 6, 4, 4, view === 'Q' ? '#e8b84a' : '#6b7a3a', 1.2); p.ell(10, 6, 1.6, 1.6, '#1a1410'); p.px(9, 4, '#ffffff'); });
  drawSprite(ctx, eye, 314 * S, 14 * S, S);
  ctx.fillStyle = '#8a7a6a'; ctx.font = '10px "Press Start 2P", monospace'; ctx.fillText('[R] cambiar', 440 * S, 16 * S);
  return c;
}

function sampleScreen(view) {
  const T = 32, S = 2, W = 512, H = 384, pal = VIEW_PAL[view], Q = view === 'Q';
  const objs = []; // [sprite, x, y, shadowRx]
  const ground = paint(W, H, p => {
    for (let ty = 0; ty < 12; ty++) for (let tx = 0; tx < 16; tx++) {
      const ch = SAMPLE[ty][tx], ox = tx * T, oy = ty * T;
      if (ch === '=') groundPath(p, ox, oy, pal); else if (ch === ',') groundFlowers(p, ox, oy, pal, Q ? 3 : 4); else groundGrass(p, ox, oy, pal, Q ? 3 : 4);
    }
    pathEdges(p, SAMPLE, pal);
  }, false);
  const P = {}; for (const k of ['bush', 'rock', 'tall', 'hay', 'fence', 'sign', 'mojon', 'olive']) P[k] = PROP[k](pal);
  for (let ty = 0; ty < 12; ty++) for (let tx = 0; tx < 16; tx++) {
    const ch = SAMPLE[ty][tx], ox = tx * T, oy = ty * T;
    const add = (s, x, y, r) => objs.push([s, x, y, r]);
    if (ch === 'o') add(P.bush, ox, oy + 1, 12);
    if (ch === '^') add(P.rock, ox, oy + 3, 12);
    if (ch === 'g') add(P.tall, ox, oy, 0);
    if (ch === 'h') add(P.hay, ox, oy + 3, 13);
    if (ch === 'f') add(P.fence, ox, oy + 4, 0);
    if (ch === 's') add(P.sign, ox, oy, 6);
    if (ch === 'm') add(P.mojon, ox, oy - 6, 9);
    if (ch === 'T') add(P.olive, ox, oy - 16, 20);
  }
  const big = Q ? giant() : windmill();
  for (const x of [8, 200, 392]) objs.push([big, x, -16, 24]);
  const rider = Q
    ? mounted(Q_ROCI(), quijote({ dir: 'side', helmet: 'visor', view: 'Q' }), { ...RIDER_LEG, greave: '#dde4ee' })
    : mounted(S_ROCI(), quijote({ dir: 'side', helmet: 'visor' }), RIDER_LEG);
  objs.push([rider, 168, 132, 20]);
  objs.push([donkey({ pack: '#a8322d' }), 300, 168, 16]);
  objs.push([sancho({ smile: !Q }), 334, 176, 9]);
  if (Q) objs.push([freston(), 452, 196, 0]);
  // contact shadows
  for (const [s, x, y, r] of objs) {
    if (!r) continue;
    const cx = x + s.w / 2, cy = y + s.h - 2;
    for (let yy = -3; yy <= 3; yy++) for (let xx = -r; xx <= r; xx++) {
      if ((xx / r) ** 2 + (yy / 3.2) ** 2 > 1) continue;
      const gx = Math.round(cx + xx), gy = Math.round(cy + yy);
      if (gx >= 0 && gy >= 0 && gx < W && gy < H) ground.g[gy][gx] = shade(ground.g[gy][gx], -0.25);
    }
  }
  const [c, ctx] = canvas(W, H, S);
  drawSprite(ctx, ground, 0, 0, S);
  objs.sort((a, b) => (a[2] + a[0].h) - (b[2] + b[0].h));
  for (const [s, x, y] of objs) drawSprite(ctx, s, x * S, y * S, S);
  if (Q) { ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff2a8'; ctx.fillRect(0, 0, W * S, H * S); ctx.globalAlpha = 1; }

  // Zelda-style dialogue box
  const bx = 16, by = 282, bw = 480, bh = 92;
  ctx.fillStyle = 'rgba(20,14,10,.94)'; ctx.fillRect(bx * S, by * S, bw * S, bh * S);
  ctx.strokeStyle = '#e8b84a'; ctx.lineWidth = 2 * S; ctx.strokeRect((bx + 2) * S, (by + 2) * S, (bw - 4) * S, (bh - 4) * S);
  ctx.strokeStyle = '#f2ead8'; ctx.lineWidth = S; ctx.strokeRect((bx + 5) * S, (by + 5) * S, (bw - 10) * S, (bh - 10) * S);
  const face = portrait(Q ? quijote({ helmet: 'visor', view: 'Q', noProp: true }) : sancho({ smile: true }));
  ctx.fillStyle = '#3a2a20'; ctx.fillRect((bx + 12) * S, (by + 12) * S, 68 * S, 68 * S);
  drawSprite(ctx, face, (bx + 14) * S, (by + 14 + (64 - face.h * 2) / 2) * S, 2 * S);
  ctx.textBaseline = 'top';
  ctx.font = '16px "Press Start 2P", monospace';
  ctx.fillStyle = '#e8b84a'; ctx.fillText(Q ? 'DON QUIJOTE' : 'SANCHO', (bx + 92) * S, (by + 14) * S);
  const lines = Q ? [['¡Mira, amigo Sancho!'], ['¡Allí hay treinta ', ['GIGANTES', '#ff8a5a'], '!']] : [['¡Mire, señor! No son'], ['gigantes. Son ', ['MOLINOS', '#8ad0ff'], '.']];
  lines.forEach((segs, i) => {
    let x = (bx + 92) * S; const y = (by + 36 + i * 18) * S;
    for (const sg of segs) { const [t, col] = Array.isArray(sg) ? sg : [sg, '#f2ead8']; ctx.fillStyle = col; ctx.fillText(t, x, y); if (Array.isArray(sg)) { ctx.fillRect(x, y + 17, ctx.measureText(t).width, 2); } x += ctx.measureText(t).width; }
  });
  ctx.font = '10px "Press Start 2P", monospace'; ctx.fillStyle = '#8a7a6a';
  ctx.fillText(Q ? '[A] seguir   [Y] traducir' : '[A] seguir   [Y] traducir', (bx + 92) * S, (by + 76) * S);
  ctx.fillStyle = '#e8b84a'; ctx.fillText('▼', (bx + bw - 20) * S, (by + bh - 18) * S);

  const wrap = el('div', 'screen');
  wrap.append(hud(view), c);
  return wrap;
}

// ================= CAST & GALLERIES =================
function spriteCanvas(s, scale = 3, shadow = true) {
  const pad = shadow ? 3 : 0;
  const [c, ctx] = canvas(s.w, s.h + pad, scale);
  if (shadow) {
    const sh = paint(s.w, 5, p => p.ell(s.w / 2 - 0.5, 2, Math.min(s.w / 2 - 2, 11), 2, '#000000'), false);
    ctx.globalAlpha = 0.18; drawSprite(ctx, sh, 0, (s.h - 2) * scale, scale); ctx.globalAlpha = 1;
  }
  drawSprite(ctx, s, 0, 0, scale);
  return c;
}

function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function fig(canvasEl, label) { const f = el('figure'); f.append(canvasEl); f.append(el('figcaption', '', label)); return f; }

const ANIMS = [];
function animCanvas(frames, scale = 3) {
  const w = Math.max(...frames.map(f => f.w)), h = Math.max(...frames.map(f => f.h));
  const [c, ctx] = canvas(w, h + 3, scale);
  ANIMS.push({ ctx, frames, scale, w, h });
  return c;
}
function tickAnims(t) {
  for (const a of ANIMS) {
    const f = a.frames[[0, 1, 2, 1][t % 4] % a.frames.length];
    a.ctx.clearRect(0, 0, a.w * a.scale, (a.h + 3) * a.scale);
    a.ctx.globalAlpha = 0.18; a.ctx.fillStyle = '#000'; a.ctx.beginPath(); a.ctx.ellipse(a.w / 2 * a.scale, (f.h - 1) * a.scale, 10 * a.scale, 2 * a.scale, 0, 0, Math.PI * 2); a.ctx.fill(); a.ctx.globalAlpha = 1;
    drawSprite(a.ctx, f, (a.w - f.w) / 2 * a.scale, (a.h - f.h) * a.scale, a.scale);
  }
}

function render() {
  document.getElementById('world').append(worldMap());

  const areas = document.getElementById('areas');
  for (const a of AREAS) {
    const card = el('article', 'area');
    card.append(el('header', '', `<span class="num">${a.n}</span><div><h3>${a.title}</h3><p class="sub">${a.sub}</p></div>`));
    const sw = el('div', 'swatches');
    a.pal.forEach(c => { const s = el('span'); s.style.background = c; s.title = c; sw.append(s); });
    card.append(sw);
    const m = el('div', 'mapwrap'); m.append(areaMap(a)); card.append(m);
    card.append(el('p', 'focus', `<b>Words:</b> ${a.focus}`));
    card.append(el('p', 'fight', `<b>Challenge:</b> ${a.fight}`));
    areas.append(card);
  }

  const views = document.getElementById('views');
  for (const v of ['S', 'Q']) {
    const f = el('figure');
    f.append(sampleScreen(v));
    f.append(el('figcaption', '', v === 'Q'
      ? '<b>Quijote view</b> — lush and golden: windmills become four-armed giants, Rocinante a war-horse, the enchanter Frestón lurks at the edge. The key word (GIGANTES) is highlighted and goes into the journal.'
      : '<b>Sancho view</b> — dusty and plain: what is really there. Hold [R] to switch (Area 3 onward). HUD: hearts, B/A item slots (lance, shield), maravedís, words learned.'));
    views.append(f);
  }

  const anim = document.getElementById('anim');
  const heroes = [
    ['Don Quijote', walkSheet(quijote, { helmet: 'mambrino' }), [['lance thrust', quijote({ dir: 'side', helmet: 'mambrino', thrust: true })], ['Quijote view', quijote({ helmet: 'mambrino', view: 'Q' })]]],
    ['Sancho Panza', walkSheet(sancho), [['shouting a command', sancho({ smile: true })]]],
    ['El Caballero de la Blanca Luna', walkSheet(blancaLuna), []],
  ];
  for (const [name, sheet, extras] of heroes) {
    const card = el('article', 'char anim');
    const row = el('div', 'sprites');
    for (const [d, label] of [['down', 'abajo'], ['up', 'arriba'], ['left', 'izquierda'], ['side', 'derecha']]) {
      const frames = d === 'left' ? sheet.side.map(flipX) : sheet[d];
      row.append(fig(animCanvas(frames), label));
    }
    for (const [label, s] of extras) row.append(fig(spriteCanvas(s), label));
    const strip = el('div', 'strip');
    for (const d of ['down', 'up', 'side']) for (const f of sheet[d]) strip.append(spriteCanvas(f, 2, false));
    card.append(row, el('h4', '', name), el('p', '', 'Walk cycle: 3 frames × 4 directions (left = mirrored right). Sprite sheet below.'), strip);
    anim.append(card);
  }
  let t = 0; tickAnims(0); setInterval(() => tickAnims(++t), 180);

  const cast = document.getElementById('cast');
  let current = null, grid = null;
  for (const [section, id, name, role, sprites] of CAST) {
    if (section !== current) {
      current = section;
      cast.append(el('h3', 'castsec', section));
      grid = el('div', 'castgrid'); cast.append(grid);
    }
    const card = el('article', 'char'); card.id = 'c-' + id;
    const row = el('div', 'sprites');
    for (const sp of sprites) row.append(fig(spriteCanvas(sp.s, sp.s.w > 40 ? 2 : 3), sp.label));
    card.append(row, el('h4', '', name), el('p', '', role));
    grid.append(card);
  }

  const bosses = document.getElementById('bosses');
  for (const b of BOSSES) {
    const card = el('article', 'char boss');
    const row = el('div', 'sprites');
    for (const sp of b.sprites) row.append(fig(spriteCanvas(sp.s, sp.s.h > 70 ? 2 : 3), sp.label));
    card.append(row, el('h4', '', b.name), el('p', '', b.area));
    bosses.append(card);
  }

  const items = document.getElementById('items');
  for (const [id, word, gloss] of ITEM_LIST) {
    const card = el('article', 'item');
    card.append(spriteCanvas(ITEMS[id], 3, false), el('h4', '', word), el('p', '', gloss));
    items.append(card);
  }

  const tiles = document.getElementById('tiles');
  for (const [id, word] of TILE_LIST) {
    const card = el('article', 'item tile');
    const pair = el('div', 'pair');
    pair.append(spriteCanvas(tileSprite(id, VIEW_PAL.S), 2, false));
    if (['grass', 'flowers', 'path', 'bush', 'tall', 'rock', 'hay', 'fence'].includes(id)) pair.append(spriteCanvas(tileSprite(id, VIEW_PAL.Q), 2, false));
    card.append(pair, el('h4', '', word));
    tiles.append(card);
  }
}

// Canvas text needs the web fonts loaded first; fall back to system fonts after 2s.
const fontsReady = document.fonts
  ? Promise.all([document.fonts.load('12px "Press Start 2P"'), document.fonts.load('600 12px "Spectral"')])
  : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2000))]).catch(() => {}).then(render);
