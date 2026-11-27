'use strict';
// Renders the design board: world map, area layouts, the two-views sample screen and the cast.

function canvas(w, h, scale) {
  const c = document.createElement('canvas');
  c.width = w * scale; c.height = h * scale;
  c.style.width = c.width + 'px';
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function blit(ctx, sprite, x, y, scale) { drawSprite(ctx, sprite, x, y, scale); }

// ================= WORLD MAP =================
const NODES = [
  { n: 1, name: 'La Biblioteca', x: 30, y: 104, icon: 'house' },
  { n: 2, name: 'La Venta', x: 66, y: 84, icon: 'inn' },
  { n: 3, name: 'Los Molinos', x: 96, y: 52, icon: 'mill' },
  { n: 4, name: 'Yelmo de Mambrino', x: 134, y: 72, icon: 'rain' },
  { n: 5, name: 'Los Galeotes', x: 122, y: 116, icon: 'rocks' },
  { n: 6, name: 'El Toboso', x: 170, y: 100, icon: 'church' },
  { n: 7, name: 'Barcelona', x: 222, y: 34, icon: 'city' },
  { n: 8, name: 'El Regreso', x: 104, y: 20, icon: 'autumn' },
];
const ROAD = [[30, 104], [46, 96], [66, 84], [78, 66], [96, 52], [116, 58], [134, 72], [130, 96], [122, 116], [146, 112], [170, 100], [190, 76], [206, 52], [222, 34]];
const ROAD_HOME = [[222, 34], [180, 22], [140, 18], [104, 20], [66, 30], [36, 56], [26, 84], [30, 104]];

function worldMap() {
  const W = 240, H = 140, S = 4;
  const [c, ctx] = canvas(W, H, S);
  const terrain = paint(W, H, p => {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const n = hash(x >> 1, y >> 1, 7);
      let col = n < 0.33 ? '#d8a657' : n < 0.66 ? '#cf9c4c' : '#ddb064';
      // greener north-west, drier south
      if (y < 60 && x < 120 && hash(x >> 3, y >> 3, 3) > 0.55) col = n < 0.5 ? '#a9a85a' : '#9c9a50';
      // Sierra Morena
      if (Math.hypot((x - 120) / 40, (y - 122) / 16) < 1 && hash(x >> 2, y >> 2, 5) > 0.35) col = n < 0.5 ? '#9a8068' : '#86705a';
      p.px(x, y, col);
    }
    // sea + beach (north-east)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const coast = 200 + y * 0.9 + Math.sin(y / 5) * 3;
      if (x > coast + 4) p.px(x, y, (hash(x, y, 9) > 0.93) ? '#a8d4f0' : (y + x) % 7 ? '#3a6aa0' : '#4677ad');
      else if (x > coast) p.px(x, y, '#ecd9a0');
    }
    // river (Guadiana-ish)
    for (let x = 0; x < 200; x++) { const y = 128 - x * 0.12 + Math.sin(x / 9) * 4; p.rect(x, y, 1, 2, '#5c95c8'); }
    // olive groves
    for (let i = 0; i < 160; i++) {
      const x = hash(i, 11) * 200, y = hash(i, 12) * H;
      if (Math.hypot((x - 120) / 40, (y - 122) / 16) < 1) continue;
      p.px(x, y, '#6b7a3a'); p.px(x + 1, y, '#556230');
    }
    // roads
    const drawRoad = (pts, dashed) => {
      for (let i = 0; i < pts.length - 1; i++) {
        const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
        const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
        for (let k = 0; k <= n; k++) {
          if (dashed && (k >> 2) % 2) continue;
          const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
          p.rect(Math.round(x) - 1, Math.round(y) - 1, 3, 3, '#9a6e3a');
        }
        for (let k = 0; k <= n; k++) {
          if (dashed && (k >> 2) % 2) continue;
          const x = x0 + (x1 - x0) * k / n, y = y0 + (y1 - y0) * k / n;
          p.px(x, y, '#f0dca8');
        }
      }
    };
    drawRoad(ROAD_HOME, true);
    drawRoad(ROAD, false);
    for (const nd of NODES) icon(p, nd.icon, nd.x, nd.y);
  }, false);
  drawSprite(ctx, terrain, 0, 0, S);

  // labels
  ctx.font = 'bold 14px "Press Start 2P", monospace';
  ctx.textBaseline = 'middle';
  for (const nd of NODES) {
    const x = nd.x * S, y = nd.y * S;
    ctx.fillStyle = '#a8322d'; ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 30, y - 26, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 12px "Press Start 2P", monospace';
    ctx.fillText(nd.n, x - 29, y - 25);
    ctx.font = '10px "Press Start 2P", monospace';
    const tw = ctx.measureText(nd.name).width;
    const lx = Math.min(Math.max(x, tw / 2 + 6), W * S - tw / 2 - 6);
    ctx.fillStyle = 'rgba(42,29,23,.82)';
    ctx.fillRect(lx - tw / 2 - 6, y + 30, tw + 12, 20);
    ctx.fillStyle = '#f2ead8'; ctx.fillText(nd.name, lx, y + 41);
  }
  ctx.textAlign = 'left';
  ctx.font = '12px "Press Start 2P", monospace';
  ctx.font = '8px "Press Start 2P", monospace';
  ctx.fillStyle = '#e8f2ff'; ctx.fillText('MAR', 900, 28); ctx.fillText('MEDITERRÁNEO', 858, 44);
  ctx.font = '12px "Press Start 2P", monospace';
  ctx.fillStyle = '#4a3b2a'; ctx.fillText('LA MANCHA', 600, 220);
  ctx.fillStyle = '#3a2a20'; ctx.fillText('SIERRA MORENA', 390, 545);
  return c;
}

function icon(p, kind, x, y) {
  x = Math.round(x) - 6; y = Math.round(y) - 12;
  const wall = '#f2ead8', roof = '#b5543a', dark = '#2a1d17';
  const box = (bx, by, w, h, c) => { p.rect(x + bx - 1, y + by - 1, w + 2, h + 2, dark); p.rect(x + bx, y + by, w, h, c); };
  switch (kind) {
    case 'house': box(1, 5, 10, 6, wall); box(0, 2, 12, 3, roof); p.rect(x + 5, y + 8, 2, 3, '#5a3a22'); break;
    case 'inn': box(0, 4, 12, 7, wall); box(0, 1, 3, 3, roof); box(9, 1, 3, 3, roof); p.rect(x + 5, y + 7, 2, 4, '#5a3a22'); break;
    case 'mill': box(4, 4, 4, 7, wall); p.line(x + 1, y + 1, x + 11, y + 9, '#6b4a3a'); p.line(x + 11, y + 1, x + 1, y + 9, '#6b4a3a'); break;
    case 'rain': box(1, 1, 10, 4, '#9aa6b8'); for (let i = 0; i < 4; i++) p.line(x + 2 + i * 3, y + 7, x + 1 + i * 3, y + 10, '#3a6aa0'); break;
    case 'rocks': box(0, 5, 6, 6, '#86705a'); box(5, 3, 7, 8, '#9a8068'); p.rect(x + 3, y + 9, 6, 1, '#6f7680'); break;
    case 'church': box(0, 5, 12, 6, wall); box(4, 0, 4, 5, wall); p.px(x + 6, y + 1, dark); p.rect(x + 1, y + 4, 10, 1, roof); break;
    case 'city': box(0, 4, 5, 7, wall); box(6, 2, 6, 9, wall); p.rect(x + 7, y + 5, 1, 1, dark); p.rect(x + 10, y + 5, 1, 1, dark); box(1, 1, 3, 3, roof); break;
    case 'autumn': box(1, 0, 10, 7, '#d9772a'); p.rect(x + 3, y + 2, 3, 2, '#e8a03a'); box(5, 7, 2, 4, '#5a3a22'); break;
  }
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
    screens: [['3A', 'Casa de Sancho', 0, 0, 'village'], ['3B', 'La llanura', 1, 0, 'plain'], ['3C', 'El cruce', 2, 0, 'cross'], ['3D', 'La colina', 3, 0, 'hill'], ['3E', 'Batalla', 4, 0, 'hill', 0, 1], ['3F', 'Río y olivar ★', 2, 1, 'river', 1]],
    links: [['3A', '3B'], ['3B', '3C'], ['3C', '3D'], ['3D', '3E'], ['3C', '3F']],
    focus: 'norte/sur · izquierda/derecha · hace viento · estar', fight: 'Boss: El Gigante Briareo — ¡A la izquierda! ¡Carga!' },
  { n: 4, title: 'El Yelmo de Mambrino', sub: 'rainy crossroads · 6 min', pal: ['#a89870', '#6a7a8a', '#d9a441', '#c43a2e', '#2f6ab0'],
    screens: [['4A', 'Camino con lluvia', 0, 0, 'rain'], ['4B', 'Los rebaños', 1, 0, 'sheep', 0, 1], ['4C', 'El encuentro', 2, 0, 'rain'], ['4D', '¿Oro o latón?', 3, 0, 'rain'], ['4E', 'Cueva del pastor ★', 1, 1, 'cave', 1]],
    links: [['4A', '4B'], ['4B', '4C'], ['4C', '4D'], ['4B', '4E']],
    focus: 'rojo/azul/amarillo · más… que · la bacía · el peine', fight: 'Sheep armies — ¡Ataca al rojo! ¡Al más grande!' },
  { n: 5, title: 'Los Galeotes', sub: 'Sierra Morena · harsh noon · 6 min', pal: ['#e0b066', '#9a8068', '#6f7680', '#8a5a5a', '#f2ead8'],
    screens: [['5A', 'Camino real', 0, 0, 'road'], ['5B', 'La cuerda de presos', 1, 0, 'road'], ['5C', 'El barranco', 2, 0, 'rocky', 0, 1], ['5D', 'Sierra Morena', 3, 0, 'rocky'], ['5E', 'Guarida de Ginés', 3, 1, 'cave', 0, 1]],
    links: [['5A', '5B'], ['5B', '5C'], ['5C', '5D'], ['5D', '5E']],
    focus: 'la justicia · triste/enojado · correr · preterite', fight: 'Stone ambush — ¡Agáchate! ¡Cúbrete! · Boss: Ginés' },
  { n: 6, title: 'La Dulcinea Encantada', sub: 'El Toboso · night → dawn · 5 min · play as Sancho', pal: ['#1e2a44', '#f5c542', '#f2ead8', '#e8a0b0', '#8a6a3a'],
    screens: [['6A', 'Afueras', 0, 0, 'night'], ['6B', 'Calles de noche', 1, 0, 'nighttown'], ['6C', 'La plaza', 2, 0, 'dawntown'], ['6D', 'Las labradoras', 3, 0, 'dawnroad']],
    links: [['6A', '6B'], ['6B', '6C'], ['6C', '6D']],
    focus: 'la madre · el abuelo · alto/bajo · rubio · tener', fight: 'No combat — description & family puzzles' },
  { n: 7, title: 'La Blanca Luna', sub: 'Barcelona · moonlit beach · 5 min', pal: ['#ecd9a0', '#3a6aa0', '#e8eef5', '#2c4a7a', '#f7f3d0'],
    screens: [['7A', 'Puerta', 0, 0, 'city'], ['7B', 'El puerto', 1, 0, 'port'], ['7C', 'La playa', 2, 0, 'beach'], ['7D', 'El duelo', 3, 0, 'beach', 0, 1]],
    links: [['7A', '7B'], ['7B', '7C'], ['7C', '7D']],
    focus: 'el mar · la luna · ir a · tener que', fight: 'Final boss — two-part commands' },
  { n: 8, title: 'El Regreso a Casa', sub: 'road home · autumn dusk · 4 min', pal: ['#d9772a', '#e8a03a', '#8b5a2b', '#f2ead8', '#6a5a7a'],
    screens: [['8A', 'Camino de otoño', 0, 0, 'autumn'], ['8B', 'El pueblo', 1, 0, 'autumnvillage'], ['8C', 'La habitación', 2, 0, 'bedroom']],
    links: [['8A', '8B'], ['8B', '8C']],
    focus: 'review of all areas · giving things back', fight: 'No combat — return quest' },
];

// 64x48 thumbnail of one screen (16x12 tiles at 4px)
function screenThumb(kind, seed) {
  return paint(64, 48, p => {
    const noise = (a, b, c) => { for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) { const n = hash(x >> 1, y >> 1, seed); p.px(x, y, n < 0.4 ? a : n < 0.8 ? b : c); } };
    const dots = (c, n, s2 = 3) => { for (let i = 0; i < n; i++) p.rect(hash(i, seed, 2) * 60 + 2, hash(i, seed, 3) * 44 + 2, s2, s2, c); };
    const room = (floor) => {
      for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) p.px(x, y, (y % 6 === 0) ? shade(floor, -0.2) : floor);
      p.rect(0, 0, 64, 10, '#5a3a22'); p.rect(0, 0, 4, 48, '#4a2e1c'); p.rect(60, 0, 4, 48, '#4a2e1c'); p.rect(28, 44, 8, 4, '#2a1d17');
    };
    const houses = (wall, roofC, n = 3) => { for (let i = 0; i < n; i++) { const x = 4 + i * 20, y = 4 + (i % 2) * 2; p.rect(x, y, 16, 12, wall); p.rect(x - 1, y - 3, 18, 4, roofC); p.rect(x + 7, y + 7, 3, 5, '#5a3a22'); } };
    const road = (c) => { p.rect(0, 26, 64, 8, c); };
    switch (kind) {
      case 'library': room('#8b5a2b'); for (let x = 4; x < 60; x += 3) p.rect(x, 1, 2, 8, ['#a8322d', '#2f5d8a', '#5b8a4a', '#d8b25a'][x % 4]); p.rect(26, 22, 12, 8, '#6b3f22'); p.rect(31, 20, 2, 2, '#f5c542'); for (let i = 0; i < 6; i++) p.rect(8 + i * 8, 36, 4, 3, '#a8322d'); break;
      case 'kitchen': room('#9a7050'); p.rect(6, 2, 12, 8, '#3a2a20'); p.rect(9, 5, 6, 4, '#e8772a'); p.rect(24, 20, 16, 8, '#6b3f22'); p.rect(28, 22, 4, 3, '#d8b25a'); break;
      case 'attic': room('#7a5a3a'); for (let x = 8; x < 60; x += 12) p.rect(x, 10, 2, 38, '#4a2e1c'); p.rect(26, 22, 12, 8, '#c9a227'); p.rect(26, 25, 12, 1, '#6b3f22'); break;
      case 'dining': room('#8b6a4a'); p.rect(10, 20, 44, 8, '#6b3f22'); for (let x = 12; x < 54; x += 8) p.rect(x, 22, 3, 3, '#f2ead8'); break;
      case 'bedroom': room('#9a7a5a'); p.rect(22, 16, 20, 14, '#f2ead8'); p.rect(22, 16, 20, 4, '#c9b89a'); p.rect(46, 14, 4, 4, '#f5c542'); break;
      case 'stable': noise('#c9a46a', '#bf9a60', '#d4b078'); p.rect(0, 0, 64, 14, '#8b5a2b'); for (let x = 2; x < 64; x += 10) p.rect(x, 0, 2, 14, '#5a3a22'); dots('#e8c860', 6, 4); p.rect(40, 20, 10, 6, '#9c7a54'); break;
      case 'village': noise('#d9cbb0', '#cfc0a2', '#e2d6bc'); houses('#f2ead8', '#b5543a'); p.ell(52, 36, 4, 4, '#6f7680'); p.ell(52, 36, 2, 2, '#3a6aa0'); break;
      case 'autumnvillage': noise('#d9b890', '#cfa880', '#e2c49c'); houses('#f2ead8', '#b5543a'); dots('#d9772a', 8, 3); break;
      case 'road': noise('#d8a657', '#cf9c4c', '#ddb064'); road('#ecd6a0'); dots('#6b7a3a', 5); break;
      case 'inn': noise('#c9a46a', '#bf9a60', '#d4b078'); p.rect(4, 2, 56, 14, '#e8dcc4'); p.rect(2, 0, 60, 3, '#b5543a'); p.rect(28, 8, 8, 8, '#5a3a22'); p.rect(44, 30, 12, 5, '#6f7680'); break;
      case 'yard': noise('#c9a46a', '#bf9a60', '#d4b078'); p.rect(22, 18, 20, 8, '#6f7680'); p.rect(24, 20, 16, 4, '#3a6aa0'); p.rect(28, 14, 8, 4, '#a9aeb6'); p.ell(52, 10, 5, 5, '#6f7680'); break;
      case 'plain': noise('#d8b878', '#cdac6c', '#e0c488'); dots('#e8c860', 6, 4); dots('#6b7a3a', 3); break;
      case 'cross': noise('#d8b878', '#cdac6c', '#e0c488'); p.rect(0, 22, 64, 6, '#ecd6a0'); p.rect(28, 0, 6, 48, '#ecd6a0'); p.rect(36, 14, 2, 8, '#5a3a22'); p.rect(34, 13, 8, 3, '#8b5a2b'); break;
      case 'hill': noise('#c9b878', '#bcaa6c', '#d4c488'); for (const x of [10, 30, 50]) { p.rect(x - 2, 10, 5, 10, '#efe7d6'); p.line(x - 6, 6, x + 6, 16, '#6b4a3a'); p.line(x + 6, 6, x - 6, 16, '#6b4a3a'); } break;
      case 'river': noise('#a9a85a', '#9c9a50', '#b4b064'); for (let x = 0; x < 64; x++) p.rect(x, 22 + Math.sin(x / 6) * 4, 1, 6, '#5c95c8'); dots('#556230', 8, 4); break;
      case 'rain': noise('#a89870', '#9c8c66', '#b2a27a'); road('#c4b48a'); for (let i = 0; i < 40; i++) { const x = hash(i, seed, 4) * 64, y = hash(i, seed, 5) * 48; p.line(x, y, x - 2, y + 4, '#d0dcea'); } break;
      case 'sheep': noise('#c9b07a', '#bca46e', '#d4bc86'); for (let i = 0; i < 18; i++) { const x = (i % 6) * 9 + 6, y = Math.floor(i / 6) * 12 + 8; p.ell(x, y, 3, 2, '#f2ead8'); p.px(x + 1, y, ['#c43a2e', '#2f6ab0', '#e8b82a'][Math.floor(i / 6)]); } break;
      case 'rocky': noise('#a08a6a', '#94805f', '#ad9676'); for (let i = 0; i < 9; i++) p.ell(hash(i, seed, 6) * 56 + 4, hash(i, seed, 7) * 40 + 4, 5, 4, '#7a6a5a'); break;
      case 'cave': noise('#3a3028', '#332a23', '#42372d'); p.ell(32, 26, 24, 16, '#6a5a48'); p.rect(28, 40, 8, 8, '#6a5a48'); break;
      case 'night': noise('#2a3450', '#243048', '#303a58'); for (const x of [10, 50]) { p.ell(x, 14, 7, 7, '#1e3a2a'); p.rect(x - 1, 20, 2, 6, '#3a2a20'); } p.rect(0, 30, 64, 6, '#4a5068'); break;
      case 'nighttown': noise('#1e2a44', '#1a2440', '#24304c'); houses('#3a4668', '#2a2a4a'); for (const x of [10, 30, 50]) p.rect(x, 10, 2, 2, '#f5c542'); p.rect(52, 26, 8, 16, '#3a4668'); p.rect(54, 20, 4, 6, '#3a4668'); break;
      case 'dawntown': noise('#e0c4b0', '#d6b8a4', '#e8ccb8'); houses('#f2e0d8', '#c46a5a'); break;
      case 'dawnroad': noise('#d8b098', '#cca48c', '#e0bca4'); road('#ecd0b8'); for (const x of [16, 32, 48]) { p.rect(x - 3, 28, 6, 3, '#8e8e88'); p.rect(x - 1, 24, 2, 4, '#c9b48a'); } break;
      case 'city': noise('#c9b89a', '#bfae90', '#d2c2a4'); p.rect(0, 0, 64, 16, '#a89878'); p.rect(26, 4, 12, 12, '#3a2a20'); for (let x = 0; x < 64; x += 6) p.rect(x, 0, 3, 3, '#c9b89a'); break;
      case 'port': for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) p.px(x, y, y < 24 ? ((x + y) % 7 ? '#3a6aa0' : '#4677ad') : '#8b6a4a'); p.rect(0, 24, 64, 2, '#5a3a22'); p.rect(14, 8, 20, 6, '#6b3f22'); p.rect(22, 0, 2, 8, '#5a3a22'); p.rect(24, 1, 6, 5, '#f2ead8'); break;
      case 'beach': for (let y = 0; y < 48; y++) for (let x = 0; x < 64; x++) p.px(x, y, y < 18 + Math.sin(x / 5) * 2 ? ((x * 3 + y) % 11 ? '#2a4a78' : '#3a6aa0') : (hash(x, y, seed) > 0.85 ? '#d8c690' : '#ecd9a0')); p.ell(50, 6, 4, 4, '#f7f3d0'); p.line(0, 19, 64, 19, '#e8eef5'); break;
      case 'autumn': noise('#c9a46a', '#bf9a60', '#d4b078'); road('#e0c890'); for (let i = 0; i < 7; i++) { const x = hash(i, seed, 8) * 56 + 4, y = i % 2 ? 8 : 40; p.ell(x, y, 5, 5, i % 2 ? '#d9772a' : '#c4502a'); } break;
    }
  }, false);
}

function areaMap(a) {
  const TW = 64, TH = 48, S = 2, GAP = 14;
  const cols = Math.max(...a.screens.map(s => s[2])) + 1, rows = Math.max(...a.screens.map(s => s[3])) + 1;
  const W = cols * (TW * S + GAP) - GAP + 8, H = rows * (TH * S + GAP + 16) + 4;
  const c = document.createElement('canvas'); c.width = W; c.height = H; c.style.maxWidth = '100%';
  const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
  const pos = {};
  a.screens.forEach(([id, , gx, gy]) => { pos[id] = [4 + gx * (TW * S + GAP), 4 + gy * (TH * S + GAP + 16)]; });
  ctx.strokeStyle = '#7a5a3a'; ctx.lineWidth = 6;
  for (const [f, t] of a.links) {
    const [x0, y0] = pos[f], [x1, y1] = pos[t];
    ctx.beginPath(); ctx.moveTo(x0 + TW, y0 + TH); ctx.lineTo(x1 + TW, y1 + TH); ctx.stroke();
  }
  a.screens.forEach(([id, name, , , kind, optional, boss], i) => {
    const [x, y] = pos[id];
    drawSprite(ctx, screenThumb(kind, a.n * 10 + i), x, y, S);
    ctx.lineWidth = 3;
    ctx.strokeStyle = boss ? '#c43a2e' : '#2a1d17';
    if (optional) ctx.setLineDash([6, 4]);
    ctx.strokeRect(x - 1.5, y - 1.5, TW * S + 3, TH * S + 3);
    ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(42,29,23,.85)'; ctx.fillRect(x, y, 30, 18);
    ctx.fillStyle = '#f5c542'; ctx.font = '10px "Press Start 2P", monospace'; ctx.textBaseline = 'middle';
    ctx.fillText(id, x + 4, y + 10);
    ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--ink').trim() || '#2a1d17';
    ctx.font = '600 12px "Spectral", Georgia, serif';
    ctx.fillText(name + (boss ? ' ⚔' : ''), x, y + TH * S + 12);
  });
  return c;
}

// ================= TWO VIEWS SAMPLE SCREEN =================
const SAMPLE = [
  '^^.............^',
  '^..............^',
  'o..............o',
  '...............o',
  '..g...====....g.',
  '.....==..==.....',
  '....==....==....',
  'o..==......==..o',
  '..==..h.h...==..',
  '.==..........==.',
  '==....gg......=.',
  '=....o....o..ff.',
];
const VIEW_PAL = {
  Q: { g1: '#9cc25a', g2: '#8ab44c', path: '#f0d58a', pathE: '#d8b860', bush: '#3f7a3a', rock: '#9a8aa8', hay: '#f5c542', grass: '#5e9a3a' },
  S: { g1: '#d8b878', g2: '#c9a868', path: '#e8d6a8', pathE: '#c9b080', bush: '#6b7a3a', rock: '#8a7a6a', hay: '#d8b25a', grass: '#a89a58' },
};

function sampleScreen(view) {
  const T = 16, S = 2;
  const [c, ctx] = canvas(256, 192, S);
  const pal = VIEW_PAL[view];
  const tiles = paint(256, 192, p => {
    for (let ty = 0; ty < 12; ty++) for (let tx = 0; tx < 16; tx++) {
      const ch = SAMPLE[ty][tx], ox = tx * T, oy = ty * T;
      for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) p.px(ox + x, oy + y, hash(ox + x >> 1, oy + y >> 1, 3) > 0.5 ? pal.g1 : pal.g2);
      if (ch === '=') { p.rect(ox, oy, T, T, pal.path); for (let i = 0; i < 5; i++) p.px(ox + hash(tx, ty, i) * 16, oy + hash(ty, tx, i) * 16, pal.pathE); }
      if (ch === 'o') { p.ell(ox + 8, oy + 8, 7, 6.5, pal.bush); p.ell(ox + 6, oy + 6, 3, 2, shade(pal.bush, 0.25)); }
      if (ch === '^') { p.ell(ox + 8, oy + 9, 7, 6, pal.rock); p.ell(ox + 6, oy + 7, 3, 2, shade(pal.rock, 0.3)); }
      if (ch === 'g') for (let i = 0; i < 6; i++) p.line(ox + 2 + i * 2, oy + 14, ox + 3 + i * 2, oy + 8 + (i % 2) * 2, pal.grass);
      if (ch === 'h') { p.rect(ox + 2, oy + 4, 12, 10, pal.hay); p.rect(ox + 2, oy + 8, 12, 1, shade(pal.hay, -0.3)); }
      if (ch === 'f') { p.rect(ox, oy + 6, 16, 2, '#8b5a2b'); p.rect(ox + 2, oy + 4, 2, 10, '#6b3f22'); p.rect(ox + 12, oy + 4, 2, 10, '#6b3f22'); }
    }
  }, false);
  drawSprite(ctx, tiles, 0, 0, S);
  const big = view === 'Q' ? giant() : windmill();
  for (const [tx, ty] of [[1, -1], [6.5, -1.5], [12, -1]]) drawSprite(ctx, big, tx * T * S, ty * T * S, S);
  const rider = view === 'Q'
    ? horse({ coat: '#b98a5a', mane: '#3a2a1a', shadeC: '#8a6038', white: true, rider: { ...MOUNT_Q, helm: '#f5c542', armour: '#d4dae3' } })
    : horse({ coat: '#9c7a54', mane: '#5a4632', shadeC: '#7a5c3c', skinny: true, rider: MOUNT_Q });
  drawSprite(ctx, rider, 6 * T * S, 7.5 * T * S, S);
  drawSprite(ctx, fromRows(SANCHO_ROWS, SANCHO_PAL), 9.5 * T * S, 9 * T * S, S);
  // speech bubble
  const msg = view === 'Q' ? '¡Gigantes!' : '¡Son molinos!';
  ctx.font = '11px "Press Start 2P", monospace';
  const tw = ctx.measureText(msg).width;
  const bx = view === 'Q' ? 6 * T * S - 20 : 9.5 * T * S - 30, by = view === 'Q' ? 7 * T * S - 20 : 8.5 * T * S - 18;
  ctx.fillStyle = '#fffdf5'; ctx.strokeStyle = '#2a1d17'; ctx.lineWidth = 3;
  ctx.fillRect(bx, by, tw + 16, 24); ctx.strokeRect(bx, by, tw + 16, 24);
  ctx.fillStyle = '#2a1d17'; ctx.textBaseline = 'middle'; ctx.fillText(msg, bx + 8, by + 13);
  // HUD strip
  const hud = document.createElement('canvas'); hud.width = 512; hud.height = 40;
  const h = hud.getContext('2d');
  h.fillStyle = '#2a1d17'; h.fillRect(0, 0, 512, 40);
  h.font = '10px "Press Start 2P", monospace'; h.textBaseline = 'middle';
  h.fillStyle = '#c43a2e'; for (let i = 0; i < 5; i++) { h.beginPath(); h.arc(18 + i * 18, 20, 6, 0, Math.PI * 2); h.fill(); }
  h.fillStyle = '#f5c542'; h.fillText(view === 'Q' ? 'VISTA DE QUIJOTE' : 'VISTA DE SANCHO', 120, 20);
  h.fillStyle = '#f2ead8'; h.fillText('📖 12', 440, 20);
  const wrap = document.createElement('div'); wrap.className = 'screen';
  wrap.append(hud, c);
  return wrap;
}

// ================= CAST =================
function spriteCanvas(s, maxH = 128) {
  const scale = Math.max(2, Math.floor(maxH / Math.max(s.h, 24)));
  const [c, ctx] = canvas(s.w, s.h, scale);
  drawSprite(ctx, s, 0, 0, scale);
  return c;
}

function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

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
    f.append(el('figcaption', '', v === 'Q' ? 'Quijote view — saturated, heroic: windmills are giants, Rocinante is a war-horse, the basin shines gold.' : 'Sancho view — dusty and plain: what is really there. Hold a button to see it (Area 3 onward).'));
    views.append(f);
  }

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
    for (const sp of sprites) { const f = el('figure'); f.append(spriteCanvas(sp.s)); f.append(el('figcaption', '', sp.label)); row.append(f); }
    card.append(row, el('h4', '', name), el('p', '', role));
    grid.append(card);
  }
  const bosses = document.getElementById('bosses');
  for (const b of BOSSES) {
    const card = el('article', 'char boss');
    const row = el('div', 'sprites');
    for (const sp of b.sprites) { const f = el('figure'); f.append(spriteCanvas(sp.s, 192)); f.append(el('figcaption', '', sp.label)); row.append(f); }
    card.append(row, el('h4', '', b.name), el('p', '', b.area));
    bosses.append(card);
  }
}

// Canvas text needs the web fonts loaded first; fall back to system fonts after 2s.
const fontsReady = document.fonts
  ? Promise.all([document.fonts.load('12px "Press Start 2P"'), document.fonts.load('600 12px "Spectral"')])
  : Promise.resolve();
Promise.race([fontsReady, new Promise(r => setTimeout(r, 2000))]).catch(() => {}).then(render);
