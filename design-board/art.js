// Pixel-art design mock-ups for "Don Quijote: El Caballero de la Mancha".
// Everything is drawn from code: shaded shape painters (light from the top-left) with
// selective outlines, so the same data can later be exported to real sprite sheets.
'use strict';

const OUT = '#1e130e';
const SKIN = '#eec39a', EYE = '#1c1420', MOUTH = '#9a4a3a', BLUSH = '#e8857a';
const WOOD = '#8b6a44', STEEL = '#c9d0d8', GOLD = '#e8b84a';

// ---------- colour helpers ----------
function rgb(hex) { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; }
function hexOf(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); }
const _shadeCache = new Map();
function shade(hex, amt) {
  const key = hex + amt;
  if (_shadeCache.has(key)) return _shadeCache.get(key);
  const [r, g, b] = rgb(hex);
  // darken towards a warm purple-brown, lighten towards warm white (Zelda-like hue shift)
  const out = amt < 0
    ? hexOf(r + (52 - r) * -amt, g + (28 - g) * -amt * 1.05, b + (48 - b) * -amt * 0.95)
    : hexOf(r + (255 - r) * amt, g + (250 - g) * amt, b + (225 - b) * amt * 0.9);
  _shadeCache.set(key, out);
  return out;
}
function mix(a, b, t) { const A = rgb(a), B = rgb(b); return hexOf(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }

// deterministic noise
function hash(x, y, seed = 1) {
  let h = (Math.floor(x) * 374761393 + Math.floor(y) * 668265263 + seed * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177 | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

// ---------- painter ----------
// A sprite is {w, h, g} where g[y][x] is '#rrggbb' or null.
function paint(w, h, fn, outline = 'sel') {
  w = Math.ceil(w); h = Math.ceil(h);
  const g = Array.from({ length: h }, () => Array(w).fill(null));
  const inb = (x, y) => x >= 0 && y >= 0 && x < w && y < h;
  const tone = (c, k, t) => t < -0.45 ? shade(c, 0.22 * k) : t > 0.62 ? shade(c, -0.42 * k) : t > 0.28 ? shade(c, -0.24 * k) : c;
  const p = {
    w, h,
    px(x, y, c) { x = Math.round(x); y = Math.round(y); if (inb(x, y)) g[y][x] = c; },
    get(x, y) { x = Math.round(x); y = Math.round(y); return inb(x, y) ? g[y][x] : null; },
    rect(x, y, rw, rh, c) { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) p.px(x + i, y + j, c); },
    ell(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1) p.px(x, y, c);
        }
    },
    line(x0, y0, x1, y1, c, t = 1) {
      const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))) || 1;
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
    // ---- shaded versions: 4 tones, light from the top-left ----
    sEll(cx, cy, rx, ry, c, k = 1) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
        for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry;
          if (dx * dx + dy * dy <= 1) p.px(x, y, tone(c, k, 0.6 * dx + 0.8 * dy));
        }
    },
    sRect(x, y, rw, rh, c, k = 1) {
      x = Math.round(x); y = Math.round(y); rw = Math.round(rw); rh = Math.round(rh);
      const L = shade(c, 0.22 * k), D = shade(c, -0.24 * k), DD = shade(c, -0.42 * k);
      const dw = Math.max(1, Math.round(rw / 4));
      for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) {
        let col = c;
        if (i === 0 && rw >= 3) col = L;
        if (j === 0 && rh >= 4 && i < rw - dw) col = L;
        if (i >= rw - dw && rw >= 2) col = D;
        if (j === rh - 1 && rh >= 4) col = (i >= rw - dw) ? DD : D;
        p.px(x + i, y + j, col);
      }
    },
    sPoly(pts, c, k = 1) {
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]);
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
      const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, hw = (x1 - x0) / 2 || 1, hh = (y1 - y0) / 2 || 1;
      for (let y = Math.floor(y0); y <= Math.ceil(y1); y++)
        for (let x = Math.max(0, Math.floor(x0)); x <= Math.min(w - 1, Math.ceil(x1)); x++)
          if (inPoly(x + 0.5, y + 0.5, pts)) p.px(x, y, tone(c, k, 0.6 * (x + 0.5 - mx) / hw + 0.8 * (y + 0.5 - my) / hh));
    },
    // thick limb / pole with a lit side and a shadow side
    sLine(x0, y0, x1, y1, c, t = 3, k = 1) {
      const len = Math.hypot(x1 - x0, y1 - y0) || 1;
      let nx = -(y1 - y0) / len, ny = (x1 - x0) / len;
      if (nx + ny < 0) { nx = -nx; ny = -ny; }
      const steps = Math.ceil(len * 2) + 1, half = (t - 1) / 2;
      const L = shade(c, 0.22 * k), D = shade(c, -0.26 * k);
      const pass = (fn) => { for (let s = 0; s <= steps; s++) { const bx = x0 + (x1 - x0) * s / steps, by = y0 + (y1 - y0) * s / steps; fn(bx, by); } };
      pass((bx, by) => { for (let o = -half; o <= half + 1e-6; o += 0.5) p.px(bx + nx * o, by + ny * o, c); });
      if (t >= 3) pass((bx, by) => p.px(bx - nx * half, by - ny * half, L));
      if (t >= 2) pass((bx, by) => p.px(bx + nx * half, by + ny * half, D));
    },
  };
  fn(p);
  if (!outline) return { w, h, g };
  const o = g.map(r => r.slice());
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    if (g[y][x]) continue;
    const up = y > 0 ? g[y - 1][x] : null;
    const nb = up || (y < h - 1 && g[y + 1][x]) || (x > 0 && g[y][x - 1]) || (x < w - 1 && g[y][x + 1]);
    if (!nb) continue;
    // selective outline: a dark version of the colour it borders; pure dark under things
    o[y][x] = (outline === 'sel' && !up) ? mix(shade(nb, -0.6), OUT, 0.45) : OUT;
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

// copy a sprite's pixels into a painter
function stamp(p, s, ox, oy, maxRow = Infinity) {
  for (let y = 0; y < Math.min(s.h, maxRow); y++) for (let x = 0; x < s.w; x++) if (s.g[y][x]) p.px(ox + x, oy + y, s.g[y][x]);
}

// ground layer + outlined object layer with drop shadows + optional effects layer
function layered(W, H, gFn, oFn, fxFn, sh = [1, 2]) {
  const G = paint(W, H, gFn, false), O = paint(W, H, oFn, 'sel');
  const g = G.g;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (O.g[y][x]) { g[y][x] = O.g[y][x]; continue; }
    const sy = y - sh[1], sx = x - sh[0];
    if (sy >= 0 && sx >= 0 && O.g[sy][sx] && g[y][x]) g[y][x] = shade(g[y][x], -0.3);
  }
  if (fxFn) { const F = paint(W, H, fxFn, false); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (F.g[y][x]) g[y][x] = F.g[y][x]; }
  return G;
}

function toCanvas(s) {
  if (s._c) return s._c;
  const c = document.createElement('canvas'); c.width = s.w; c.height = s.h;
  const ctx = c.getContext('2d'), img = ctx.createImageData(s.w, s.h);
  for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) {
    const col = s.g[y][x]; if (!col) continue;
    const [r, g, b] = rgb(col), i = (y * s.w + x) * 4;
    img.data[i] = r; img.data[i + 1] = g; img.data[i + 2] = b; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  s._c = c;
  return c;
}
function drawSprite(ctx, s, x, y, scale = 1) {
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(toCanvas(s), Math.round(x), Math.round(y), s.w * scale, s.h * scale);
}
function flipX(s) { const f = { w: s.w, h: s.h, g: s.g.map(r => r.slice().reverse()) }; if (s.meta) f.meta = s.meta; return f; }

// =====================================================================
// PEOPLE — one parametric generator, 32px wide, 3 directions, walk frames
// =====================================================================
// o: dir ('down'|'up'|'side' facing right), step (-1|0|1), build (headRx, headRy, top0, torsoH,
// legLen, width, belly, legW, armW), colours (skin, hair, top, shirt, vest, sleeve, lower, feet,
// belt, apron, stripes), hairStyle, beard + beardStyle, hat + hatC/hatQ, armour, prop, shield,
// accessories (collar, ironCollar, chainGold, chains, satchel, glasses, eyepatch, blush, old, squint).
function person(o = {}) {
  const dir = o.dir || 'down', step = o.step || 0;
  const back = dir === 'up', side = dir === 'side', front = !back && !side;
  const W = 32, cx = 15.5;
  const hrx = o.headRx ?? 7, hry = o.headRy ?? 7;
  const hcy = (o.top0 ?? 7) + hry;
  const tH = o.torsoH ?? 12, legL = o.legLen ?? 9, sw = o.width ?? 7;
  const tTop = hcy + hry - 1, tBot = tTop + tH, legBot = tBot + legL;
  const H = Math.max(o.minH || 0, legBot + 5);
  const skin = o.skin || SKIN, skinD = shade(skin, -0.2);
  const hair = o.hat === 'scarf' ? o.hatC : (o.hair || '#5a3a22');
  const hairStyle = o.hat === 'scarf' ? 'short' : (o.hairStyle || 'short');
  const topC = o.top || '#8b5a2b', low = o.lower || shade(topC, -0.2), feet = o.feet || '#4a2e1c';
  const sleeve = o.sleeve || topC, ar = o.armour, helm = o.hat === 'helm';
  const tw = side ? sw - 2 : sw;
  const ey = hcy + 1, eL = Math.round(cx - 3.5), eR = Math.round(cx + 2.5);
  const sY = tTop + 2, hY = tBot - 1;
  let handR, handL; // the character's right / left hand, in viewer coordinates
  if (front) { handR = [cx - tw - 1.5, hY + step]; handL = [cx + tw + 1.5, hY - step]; }
  else if (back) { handR = [cx + tw + 1.5, hY - step]; handL = [cx - tw - 1.5, hY + step]; }
  else { handR = o.thrust ? [cx + 8, sY + 3] : [cx + 1 + step * 3, hY]; handL = [cx - 2, hY - 1]; }
  const hx = side ? cx + 0.5 : cx;

  const s = paint(W, H, p => {
    // ---- behind the body ----
    if (o.shield && !front) shieldDraw(p, o.shield, side ? cx - 5 : handL[0] - 1, side ? sY + 7 : handL[1] - 4, true);
    if ((hairStyle === 'long' || hairStyle === 'braid') && !helm) {
      if (side) p.sRect(Math.round(hx - hrx), hcy - 2, 8, 13, hair);
      else p.sRect(Math.round(cx - hrx - 1), hcy - 2, Math.round(2 * hrx + 3), back ? 15 : 12, hair);
    }
    if (o.cape) p.sPoly([[cx - tw - 1, tTop + 1], [cx + tw + 1, tTop + 1], [cx + tw + 3, legBot], [cx - tw - 3, legBot]], o.cape);

    // ---- legs / skirt ----
    if (o.skirt) {
      const sb = legBot + 1, fl = o.flare ?? 3;
      if (!side) { p.sEll(cx - 3, sb + 1 - (step < 0 ? 1 : 0), 2.6, 1.8, feet); p.sEll(cx + 3, sb + 1 - (step > 0 ? 1 : 0), 2.6, 1.8, feet); }
      else { p.sEll(cx - 1 - step * 2, sb + 1, 3, 1.8, shade(feet, -0.15)); p.sEll(cx + 2 + step * 2, sb + 1, 3, 1.8, feet); }
      p.sPoly([[cx - tw + 1, tBot - 3], [cx + tw - 1, tBot - 3], [cx + tw + fl, sb], [cx - tw - fl + (side ? 1 : 0), sb]], low);
      for (const f of [-3, 0, 3]) p.line(cx + f * 0.7, tBot + 1, cx + f * 1.5 + step, sb - 1, shade(low, -0.18));
      p.line(cx - tw - fl + 1, sb, cx + tw + fl - 1, sb, shade(low, -0.34));
      if (o.hem) p.line(cx - tw - fl + 1, sb - 1, cx + tw + fl - 1, sb - 1, o.hem);
    } else {
      const lw = o.legW ?? 4;
      const gc = o.greavesC === false ? null : (o.greavesC || (ar && ar.c));
      if (!side) {
        const lL = step < 0 ? 2 : 0, lR = step > 0 ? 2 : 0;
        const xl = Math.round(cx - lw - 0.5), xr = 32 - xl - lw;
        p.sRect(xl, tBot - 2, lw, legL + 2 - lL, low); p.sRect(xr, tBot - 2, lw, legL + 2 - lR, low);
        if (o.stockings) { p.sRect(xl, tBot + Math.round(legL / 2), lw, Math.ceil(legL / 2) - lL, o.stockings, 0.6); p.sRect(xr, tBot + Math.round(legL / 2), lw, Math.ceil(legL / 2) - lR, o.stockings, 0.6); }
        if (gc) {
          const gy = Math.round(tBot + legL * 0.35);
          p.sRect(xl, gy, lw, legBot - gy - lL, gc, 1.2); p.sRect(xr, gy, lw, legBot - gy - lR, gc, 1.2);
          p.sEll(xl + lw / 2 - 0.5, gy - lL, lw / 2 + 0.4, 1.4, gc, 1.2); p.sEll(xr + lw / 2 - 0.5, gy - lR, lw / 2 + 0.4, 1.4, gc, 1.2);
        }
        p.sRect(xl - 1, legBot - lL, lw + 1, 3, feet); p.sRect(xr, legBot - lR, lw + 1, 3, feet);
      } else {
        const bx = Math.round(cx - 2 - step * 2), fx = Math.round(cx - 1 + step * 2), gy = Math.round(tBot + legL * 0.35);
        p.sRect(bx, tBot - 2, lw, legL + 2, shade(low, -0.18));
        if (gc) p.sRect(bx, gy, lw, legBot - gy, shade(gc, -0.15), 1.2);
        p.sRect(bx, legBot, lw + 2, 3, shade(feet, -0.15));
        p.sRect(fx, tBot - 2, lw, legL + 2, low);
        if (o.stockings) p.sRect(fx, tBot + Math.round(legL / 2), lw, Math.ceil(legL / 2), o.stockings, 0.6);
        if (gc) p.sRect(fx, gy, lw, legBot - gy, gc, 1.2);
        p.sRect(fx, legBot, lw + 2, 3, feet);
      }
    }

    // ---- torso ----
    p.sPoly([[cx - tw - 0.5, tTop + 1], [cx + tw + 0.5, tTop + 1], [cx + tw - 0.5, tBot], [cx - tw + 0.5, tBot]], topC);
    if (o.belly) p.sEll(cx + (side ? 1.5 : 0), tTop + tH * 0.62, tw + o.belly * 1.6 - (side ? 0.5 : 0), tH * 0.46, topC);
    if (o.shirt && !back) {
      if (front) p.sPoly([[cx - 2, tTop + 1], [cx + 2, tTop + 1], [cx + 3, tBot - 1], [cx - 3, tBot - 1]], o.shirt, 0.7);
      else p.sRect(Math.round(cx + tw - 2), tTop + 2, 3, tH - 3, o.shirt, 0.7);
    }
    if (o.vest) {
      if (front) {
        p.sPoly([[cx - tw - 0.5, tTop + 1], [cx - 1.5, tTop + 2], [cx - 2.5, tBot - 2], [cx - tw + 0.5, tBot - 2]], o.vest);
        p.sPoly([[cx + 1.5, tTop + 2], [cx + tw + 0.5, tTop + 1], [cx + tw - 0.5, tBot - 2], [cx + 2.5, tBot - 2]], o.vest);
      } else p.sPoly([[cx - tw - 0.5, tTop + 1], [cx + tw + 0.5, tTop + 1], [cx + tw - 0.5, tBot - 2], [cx - tw + 0.5, tBot - 2]], o.vest);
      if (o.vestFur) for (let i = 0; i < 18; i++) { const x = cx - tw + hash(i, 1, 31) * tw * 2, y = tTop + 2 + hash(i, 2, 31) * (tH - 4); if (p.get(x, y) && p.get(x, y) !== o.shirt) p.px(x, y, shade(o.vest, 0.3)); }
    }
    if (front && !ar && !o.collar && !o.ironCollar) p.poly([[cx - 2.5, tTop + 0.5], [cx + 2.5, tTop + 0.5], [cx, tTop + 4]], skinD);
    if (o.apron) {
      const ab = o.skirt ? legBot - 1 : tBot + 3;
      if (front) {
        const ax = Math.round(cx - 4.5);
        p.sRect(ax, tTop + 5, 10, ab - tTop - 5, o.apron, 0.6);
        if (o.stripes) for (let y = tTop + 7; y < ab - 1; y += 3) p.line(ax + 1, y, ax + 8, y, o.stripes);
        p.line(ax, tTop + 5, cx - tw + 1.5, tTop + 1, shade(o.apron, -0.25)); p.line(ax + 9, tTop + 5, cx + tw - 1.5, tTop + 1, shade(o.apron, -0.25));
      } else if (back) { p.sEll(cx - 1.8, tBot - 3, 1.8, 1.3, o.apron); p.sEll(cx + 1.8, tBot - 3, 1.8, 1.3, o.apron); p.line(cx - 1, tBot - 2, cx - 2, tBot + 2, o.apron); p.line(cx + 1, tBot - 2, cx + 2, tBot + 2, o.apron); }
      else p.sRect(Math.round(cx + tw - 2), tTop + 5, 3, ab - tTop - 5, o.apron, 0.6);
    }
    if (ar) {
      p.sPoly([[cx - tw - 0.5, tTop + 1], [cx + tw + 0.5, tTop + 1], [cx + tw - 0.5, tBot - 3], [cx - tw + 0.5, tBot - 3]], ar.c, 1.3);
      const hl = shade(ar.c, 0.5);
      p.line(cx - (side ? 0 : 2.5), tTop + 3, cx - (side ? 0 : 2.5), tBot - 5, hl);
      if (front) { p.line(cx, tTop + 2, cx, tBot - 4, shade(ar.c, -0.18)); for (const x of [cx - tw + 1, cx + tw - 1]) { p.px(x, tTop + 3, ar.dark); p.px(x, tBot - 5, ar.dark); } }
      if (ar.rust) for (let i = 0; i < 16; i++) { const x = cx - tw + hash(i, 3, 17) * tw * 2, y = tTop + 2 + hash(i, 4, 17) * (tH - 4); if (p.get(x, y)) p.px(x, y, i % 3 ? ar.rust : shade(ar.rust, -0.25)); }
      p.sRect(Math.round(cx - tw + 0.5), tBot - 3, Math.round(2 * tw), 2, ar.c, 1.2);
      p.sRect(Math.round(cx - tw + 1.5), tBot - 1, Math.round(2 * tw - 2), 2, ar.dark, 1.2);
      if (ar.shine) { p.px(cx - 3, tTop + 3, '#ffffff'); p.px(cx - 3, tTop + 4, '#ffffff'); p.px(cx - 2, tTop + 3, '#ffffff'); }
      if (ar.tabard) { const t = ar.tabard; p.sRect(Math.round(cx - 3), tTop + 4, 6, tH - 3, t.c, 0.8); if (t.mark && !back) p.sEll(cx - 0.5, tTop + 8, 1.6, 1.8, t.mark); }
    }
    if (o.belt !== false && !ar) {
      const bw = tw + (o.belly ? o.belly * 1.6 - 1 : 0);
      p.sRect(Math.round(cx - bw + (side ? 1.5 : 0.5)), tBot - 3, Math.round(2 * bw), 2, o.belt || shade(topC, -0.45), 0.8);
      if (front) p.rect(Math.round(cx - 1), tBot - 3, 2, 2, o.buckle || GOLD);
    }
    if (o.satchel) {
      const sc = o.satchel;
      if (front) { p.line(cx - tw + 1, tTop + 1, cx + tw - 1, tBot - 4, shade(sc, -0.3), 1); p.sRect(Math.round(cx + tw - 1), tBot - 5, 6, 6, sc); p.rect(Math.round(cx + tw - 1), tBot - 5, 6, 2, shade(sc, -0.2)); }
      else if (back) { p.line(cx + tw - 1, tTop + 1, cx - tw + 1, tBot - 4, shade(sc, -0.3), 1); p.sRect(Math.round(cx - tw - 4), tBot - 5, 6, 6, sc); }
      else { p.sRect(Math.round(cx - 4), tBot - 5, 6, 6, sc); }
    }
    if (o.sash && !back) p.line(cx - tw, tTop + 2, cx + tw, tBot - 3, o.sash, 2);
    if (o.chainGold && !back) { for (let i = -4; i <= 4; i++) p.px(cx + i + 0.5, tTop + 5 - Math.round(i * i / 5), GOLD); p.sEll(cx, tTop + 6.5, 1.7, 1.7, GOLD, 1.2); }
    if (o.collar) p.sRect(Math.round(cx - 3), tTop, 7, 2, '#f4efe2', 0.6);
    if (o.ruff) { for (let i = -5; i <= 5; i += 2) p.sEll(cx + i * 0.8, tTop + 0.5, 1.6, 1.4, '#f4efe2', 0.6); }
    if (o.ironCollar) { p.sRect(Math.round(cx - 4), tTop - 1, 9, 3, '#767d88', 1.3); p.px(cx - 3, tTop - 1, '#b9c0ca'); }
    if (o.shawl) p.sPoly([[cx - tw - 1, tTop], [cx + tw + 1, tTop], [cx + tw - 1, tTop + 5], [cx, tTop + 8], [cx - tw + 1, tTop + 5]], o.shawl);

    // ---- arms ----
    const aw = o.armW ?? 4, armC = ar ? ar.c : sleeve;
    const hand = (x, y) => p.sEll(x, y, 2, 2, o.gauntlets || (ar ? shade(ar.c, -0.1) : skin), (ar || o.gauntlets) ? 1.2 : 0.8);
    if (!side) {
      const arms = front ? [[cx - tw - 0.5, handR], [cx + tw + 0.5, handL]] : [[cx - tw - 0.5, handL], [cx + tw + 0.5, handR]];
      for (const [sx, [x, y]] of arms) {
        p.sLine(sx, sY, x, y - 1.5, armC, aw, ar ? 1.2 : 1);
        if (o.cuffs) p.rect(Math.round(x - 1.5), Math.round(y - 3), 4, 1, o.cuffs);
        if (ar) p.sEll(sx, sY, 3, 2.6, ar.c, 1.3);
        hand(x, y);
      }
      if (o.chains) { const [ax, ay] = handR, [bx, by] = handL; for (let i = 0; i <= 12; i++) { const t = i / 12, x = ax + (bx - ax) * t, y = ay + 2 + (by - ay) * t + Math.sin(t * Math.PI) * 3; p.px(x, y, i % 2 ? '#a9b0ba' : '#5c626c'); } p.sRect(Math.round(ax - 2), Math.round(ay - 2), 4, 2, '#767d88', 1.2); p.sRect(Math.round(bx - 2), Math.round(by - 2), 4, 2, '#767d88', 1.2); }
    } else {
      const [x, y] = handR;
      p.sLine(cx + 0.5, sY, x, y - 1, armC, aw, ar ? 1.2 : 1);
      if (ar) p.sEll(cx + 0.5, sY, 3, 2.6, ar.c, 1.3);
      hand(x, y);
      if (o.chains) { p.sRect(Math.round(x - 2), Math.round(y - 2), 4, 2, '#767d88', 1.2); for (let i = 0; i < 6; i++) p.px(x - 1 - i, y + 2 + (i % 2), i % 2 ? '#a9b0ba' : '#5c626c'); }
    }

    // ---- neck & head ----
    p.sRect(Math.round(cx - 2), Math.round(hcy + hry - 3), 4, 4, skinD, 0.6);
    if (!side && !helm) { p.sEll(hx - hrx + 0.2, hcy + 1, 1.6, 2.2, skin); p.sEll(hx + hrx - 0.2, hcy + 1, 1.6, 2.2, skin); }
    p.sEll(hx, hcy, hrx, hry, skin, 0.7);

    // ---- hair ----
    if (!helm && hairStyle !== 'none') {
      if (hairStyle === 'bald') {
        if (front) { p.sEll(hx - hrx + 1.2, hcy - 0.5, 2, 3, hair); p.sEll(hx + hrx - 1.2, hcy - 0.5, 2, 3, hair); }
        else if (back) p.sEll(hx, hcy + 1.5, hrx - 0.5, 3.5, hair);
        else p.sEll(hx - hrx + 2, hcy, 2.6, 3.2, hair);
        if (!back) p.px(hx - 2, hcy - hry + 2, shade(skin, 0.3));
      } else {
        if (back) p.sEll(hx, hcy - 0.5, hrx + 0.6, hry + 0.2, hair);
        else if (side) { p.sEll(hx - 1.2, hcy - 1.5, hrx + 0.2, hry - 0.6, hair); p.sEll(hx + 2.4, hcy + 1.8, hrx - 2.6, hry - 2.4, skin, 0.7); }
        else {
          p.sEll(hx, hcy - 2, hrx + 0.7, hry - 1.3, hair);
          p.sEll(hx, hcy + 1.7, hrx - 1.1, hry - 2.3, skin, 0.7);
          for (let x = Math.round(hx - 4); x <= Math.round(hx + 3); x += 2) p.px(x, Math.round(hcy + 1.7 - (hry - 2.3)), shade(hair, -0.12));
        }
        if (!back) p.px(hx - 3, hcy - hry + 1.5, shade(hair, 0.35));
        if (hairStyle === 'long' && front) { p.sRect(Math.round(hx - hrx - 1), hcy - 1, 2, 11, hair); p.sRect(Math.round(hx + hrx - 1), hcy - 1, 2, 11, hair); }
        if (hairStyle === 'bun') p.sEll(hx - (side ? 3 : 0), hcy - hry - 0.5, 3, 2.4, hair);
        if (hairStyle === 'curly') for (const a of [200, 235, 270, 305, 340]) { const r = a * Math.PI / 180; p.sEll(hx + Math.cos(r) * hrx * 0.95, hcy - 2 + Math.sin(r) * (hry - 0.5), 2.2, 2.2, hair); }
        if (hairStyle === 'braid' && front) { for (let k = 0; k < 5; k++) p.sEll(hx + hrx - 0.5, hcy + 5 + k * 2.2, 1.8, 1.4, hair); p.rect(Math.round(hx + hrx - 1), hcy + 16, 2, 1, o.ribbonC || '#c43a2e'); }
        if (hairStyle === 'pigtails') for (const sx of side ? [-1] : [-1, 1]) { p.sEll(hx + sx * (hrx + 1), hcy + 2, 2.2, 3.2, hair); p.px(hx + sx * (hrx + 1), hcy - 1, o.ribbonC || '#c43a2e'); }
      }
    }

    // ---- face ----
    if (!back && !helm) {
      const brow = o.brow || shade(hairStyle === 'bald' ? (o.beard || hair) : hair, -0.3);
      if (front) {
        p.rect(eL - 1, ey - 2, 3, 1, brow); p.rect(eR, ey - 2, 3, 1, brow);
        if (o.angry) { p.px(eL + 1, ey - 1, brow); p.px(eR, ey - 1, brow); }
        p.rect(eL, ey, 2, 3, EYE); p.px(eL, ey, '#ffffff');
        if (o.squint) { p.rect(eR, ey + 1, 2, 1, EYE); p.px(eR + 2, ey, brow); }
        else { p.rect(eR, ey, 2, 3, EYE); p.px(eR, ey, '#ffffff'); }
        if (o.eyepatch) { p.sRect(eR - 1, ey - 1, 4, 4, o.eyepatch, 0.8); p.line(eR - 1, ey - 1, hx - hrx + 1, ey - 3, shade(o.eyepatch, -0.4)); p.line(eR + 3, ey - 1, hx + hrx - 0.5, ey - 2, shade(o.eyepatch, -0.4)); }
        if (o.glasses) { const G = '#3a3030'; for (const ex of [eL, eR]) { p.rect(ex - 1, ey - 1, 4, 1, G); p.rect(ex - 1, ey + 3, 4, 1, G); p.rect(ex - 1, ey, 1, 3, G); p.rect(ex + 2, ey, 1, 3, G); } p.rect(eL + 3, ey, eR - eL - 3, 1, G); }
        p.rect(Math.round(cx - 0.5), ey + 3, 2, 1, skinD);
        if (o.old) { p.px(eL - 1, ey + 2, skinD); p.px(eR + 2, ey + 2, skinD); p.rect(eL, ey - 3, 2, 1, skinD); }
        if (o.blush) { p.rect(eL - 2, ey + 3, 2, 1, BLUSH); p.rect(eR + 2, ey + 3, 2, 1, BLUSH); }
        p.rect(Math.round(cx - 1.5), ey + 5, 4, 1, MOUTH);
        if (o.smile) { p.px(Math.round(cx - 2.5), ey + 4, MOUTH); p.px(Math.round(cx + 2.5), ey + 4, MOUTH); }
      } else {
        const ex = Math.round(hx + 2.5);
        p.rect(ex, ey - 2, 3, 1, brow); p.rect(ex, ey, 2, 3, EYE); p.px(ex, ey, '#ffffff');
        if (o.eyepatch) p.sRect(ex - 1, ey - 1, 4, 4, o.eyepatch, 0.8);
        p.px(Math.round(hx + hrx), ey + 2, skin); p.px(Math.round(hx + hrx), ey + 3, skinD);
        p.rect(ex + 1, ey + 5, 2, 1, MOUTH);
        if (o.blush) p.rect(ex - 1, ey + 3, 2, 1, BLUSH);
        if (o.glasses) { p.rect(ex - 1, ey - 1, 4, 1, '#3a3030'); p.rect(ex - 1, ey + 3, 4, 1, '#3a3030'); p.line(ex - 1, ey, hx - 1, ey, '#3a3030'); }
        p.sEll(hx - 1.5, hcy + 1, 1.5, 2.2, skinD);
      }
      // beard
      if (o.beard) {
        const b = o.beard, bs = o.beardStyle || 'short', bd = shade(b, -0.2);
        if (front) {
          if (bs === 'full') { p.sEll(cx, ey + 5, hrx - 0.4, 4.2, b); p.sRect(Math.round(hx - hrx + 0.5), hcy - 1, 2, 6, b); p.sRect(Math.round(hx + hrx - 2), hcy - 1, 2, 6, b); }
          if (bs === 'short') p.sEll(cx, ey + 5.5, hrx - 2, 2.8, b);
          if (bs === 'pointed') p.sPoly([[cx - 4.5, ey + 4], [cx + 4.5, ey + 4], [cx + 0.5, ey + 12]], b);
          if (bs === 'long') p.sPoly([[cx - 5.5, ey + 4], [cx + 5.5, ey + 4], [cx + 3.5, ey + 15], [cx, ey + 18], [cx - 3.5, ey + 15]], b);
          if (bs === 'stubble') for (let x = eL - 1; x <= eR + 2; x++) for (let y = ey + 4; y <= ey + 6; y++) if ((x + y) % 2 && p.get(x, y) === skin) p.px(x, y, shade(skin, -0.12));
          if (bs !== 'stubble') {
            p.rect(Math.round(cx - 3.5), ey + 4, 8, 1, bd); p.px(Math.round(cx - 3.5), ey + 5, bd); p.px(Math.round(cx + 3.5), ey + 5, bd);
            p.rect(Math.round(cx - 1.5), ey + 5, 4, 1, '#5a2a22');
          }
          if (bs === 'long' || bs === 'pointed') for (let y = ey + 7; y < ey + (bs === 'long' ? 16 : 10); y += 2) p.px(cx - 1 + (y % 4 ? 1 : 0), y, bd);
        } else if (side) {
          const len = bs === 'long' ? 16 : bs === 'pointed' ? 11 : bs === 'full' ? 9 : 7;
          if (bs !== 'stubble') {
            p.sPoly([[hx, ey + 3], [hx + hrx, ey + 4], [hx + hrx - (bs === 'pointed' ? 0 : 1), ey + len], [hx + 1, ey + Math.min(len, 7)]], b);
            p.rect(Math.round(hx + 3), ey + 4, 4, 1, bd); p.rect(Math.round(hx + 4), ey + 5, 2, 1, '#5a2a22');
          }
        }
      }
    }

    // ---- hats ----
    hatDraw(p, o, hx, hcy, hrx, hry, dir, skin);

    // ---- prop & shield in front ----
    if (o.prop) propDraw(p, o, handR, handL, dir, H);
    if (o.shield && front) shieldDraw(p, o.shield, handL[0] + 1, handL[1] - 4, false);
  });
  s.meta = { tTop, tBot, hcy, hry, H, legBot };
  return s;
}

function hatDraw(p, o, hx, hcy, hrx, hry, dir, skin) {
  const hc = o.hatC || '#6b4a2a', hq = o.hatQ || shade(hc, -0.35), ht = hcy - hry;
  const back = dir === 'up', side = dir === 'side';
  const weave = (x0, y0, x1, y1, c) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const v = p.get(x, y); if (v && (v === c || v === shade(c, 0.22) || v === shade(c, -0.24)) && (x * 2 + y) % 4 === 0) p.px(x, y, shade(v, -0.13)); } };
  switch (o.hat) {
    case 'straw':
      p.sEll(hx, ht + 4, hrx + 4.5, 2.4, hc);
      p.sEll(hx + (side ? -0.5 : 0), ht + 1.5, hrx - 1.5, 3.6, hc);
      p.rect(Math.round(hx - hrx + 2), ht + 3, Math.round(2 * hrx - 3), 1, hq);
      weave(Math.floor(hx - hrx - 5), ht - 3, Math.ceil(hx + hrx + 5), ht + 7, hc);
      p.px(hx - hrx - 2, ht + 3, shade(hc, 0.35)); p.px(hx - 3, ht - 1, shade(hc, 0.35));
      break;
    case 'brim':
      p.sEll(hx, ht + 3.5, hrx + 3.8, 2, hc);
      p.sRect(Math.round(hx - hrx + 2), ht - 2, Math.round(2 * hrx - 3), 6, hc);
      p.rect(Math.round(hx - hrx + 2), ht + 2, Math.round(2 * hrx - 3), 1, hq);
      break;
    case 'cap':
      p.sEll(hx, ht + 2.5, hrx + 0.8, 4, hc);
      p.rect(Math.round(hx - hrx), ht + 5, Math.round(2 * hrx + 1), 1, shade(hc, -0.3));
      if (o.tassel) { p.line(hx + 2, ht - 1, hx + 5, ht + 3, o.tassel); p.px(hx + 5, ht + 4, o.tassel); }
      break;
    case 'priest':
      p.sEll(hx, ht + 3.2, hrx + 5, 2.3, hc);
      p.sEll(hx, ht + 1, hrx - 1.5, 3.6, hc);
      p.px(hx - 3, ht - 1, shade(hc, 0.4));
      break;
    case 'turban':
      p.sEll(hx, ht + 2.5, hrx + 1.8, 4.8, hc);
      for (const k of [-1, 1.5, 4]) p.line(hx - hrx - 1, ht + 1 + k, hx + hrx + 1, ht - 1 + k, shade(hc, -0.16));
      if (!back) { p.sEll(hx + (side ? 3 : 0), ht + 3, 1.5, 1.7, hq, 1.2); p.sLine(hx + (side ? 3 : 0), ht + 1, hx + (side ? 5 : 2), ht - 4, '#f4efe2', 2); }
      break;
    case 'nightcap':
      p.sPoly([[hx - hrx - 0.5, ht + 4], [hx + hrx + 0.5, ht + 4], [hx + hrx + 4, ht + 3], [hx + 2, ht - 4]], hc);
      p.sRect(Math.round(hx - hrx - 0.5), ht + 3, Math.round(2 * hrx + 2), 2, shade(hc, -0.06));
      p.sEll(hx + hrx + 4.5, ht + 4, 1.9, 1.9, o.hatQ || '#c43a2e');
      break;
    case 'scarf':
      p.sEll(hx + (side ? -2 : hrx - 0.5), hcy + 4, 1.8, 1.6, hc);
      p.line(hx + (side ? -2 : hrx - 0.5), hcy + 5, hx + (side ? -3 : hrx + 1), hcy + 8, hc, 2);
      for (let x = Math.round(hx - hrx); x <= Math.round(hx + hrx); x += 3) p.px(x, ht + 2, hq);
      break;
    case 'basin': {
      p.sEll(hx, ht + 1.2, hrx - 0.5, 4, hc, 1.2);
      p.sEll(hx, ht + 4.5, hrx + 4.5, 2, hc, 1.2);
      if (!back) p.rect(Math.round(hx + (side ? hrx + 1 : -1)), ht + 5, 3, 1, shade(hc, -0.55));
      p.px(hx - 3, ht - 1, '#fff6c8'); p.px(hx - 2, ht - 2, '#fff6c8'); p.px(hx - hrx - 2, ht + 4, '#fff6c8');
      if (o.glint) { const gx = Math.round(hx + hrx + 2), gy = ht - 2; p.px(gx, gy, '#ffffff'); p.px(gx - 1, gy, '#fff6c8'); p.px(gx + 1, gy, '#fff6c8'); p.px(gx, gy - 1, '#fff6c8'); p.px(gx, gy + 1, '#fff6c8'); p.px(gx, gy - 2, '#fff6c8'); p.px(gx, gy + 2, '#fff6c8'); }
      break;
    }
    case 'visor':
      p.sEll(hx, ht + 2.5, hrx + 0.6, 4.6, '#8f949c', 1.3);
      p.line(hx - 0.5, ht - 2, hx - 0.5, ht + 2, '#b8bec6');
      if (!back && !o.noVisor) {
        p.sRect(Math.round(hx - hrx - (side ? -2 : 0)), ht + 5, Math.round(side ? hrx + 2 : 2 * hrx + 1), 2, '#c9a676', 0.6);
        for (let x = Math.round(hx - hrx + (side ? 2 : 0)); x <= hx + hrx; x += 2) p.px(x, ht + 5, '#6b4a2a');
        p.px(hx - hrx - 1, ht + 7, '#e8dcc0'); p.px(hx + hrx + 1, ht + 7, '#e8dcc0');
      }
      for (let i = 0; i < 4; i++) p.px(hx - 4 + hash(i, 1, 41) * 8, ht + hash(i, 2, 41) * 4, '#9a5a32');
      break;
    case 'helm':
      p.sEll(hx, hcy, hrx + 0.6, hry + 0.6, hc, 1.25);
      if (!back) {
        const sx0 = side ? hx : hx - hrx + 2, sx1 = side ? hx + hrx : hx + hrx - 2;
        p.line(sx0, hcy, sx1, hcy, '#14141c'); p.line(sx0, hcy + 1, sx1, hcy + 1, '#3a3a4a');
        if (!side) { for (const k of [-2, 0, 2]) p.px(hx + 2 + k, hcy + 4, '#14141c'); p.line(hx - 0.5, ht + 1, hx - 0.5, hcy - 1, shade(hc, 0.4)); }
      }
      p.px(hx - 3, ht + 2, '#ffffff');
      if (o.plume) { p.sLine(hx, ht + 1, hx - 3, ht - 6, o.plume, 3); p.sLine(hx - 2, ht - 4, hx - 7, ht - 5, o.plume, 2); }
      break;
    case 'morion':
      p.sEll(hx, ht + 2.5, hrx, 4.2, hc, 1.3);
      p.sPoly([[hx - hrx - 4, ht + 3], [hx + hrx + 4, ht + 3], [hx + hrx + 2, ht + 6], [hx - hrx - 2, ht + 6]], hc, 1.3);
      p.sPoly([[hx - 2, ht + 1], [hx + 2, ht + 1], [hx, ht - 4]], hc, 1.3);
      p.px(hx - 3, ht + 1, '#ffffff');
      break;
    case 'flowers':
      for (let k = -3; k <= 3; k++) { const x = hx + k * 2, y = ht + 1.5 + Math.abs(k) * 0.7; p.px(x, y, ['#ffffff', '#f2a0c0', '#f5c542'][(k + 3) % 3]); p.px(x, y + 1, '#5b8a4a'); }
      break;
    case 'ribbon':
      p.sEll(hx + hrx - 1.5, ht + 3, 2, 1.4, hc); p.sEll(hx + hrx + 1.5, ht + 3, 2, 1.4, hc); p.px(hx + hrx, ht + 3, shade(hc, -0.3));
      break;
    case 'crown':
      p.sRect(Math.round(hx - 4), ht - 1, 9, 3, GOLD, 1.2);
      for (const k of [-4, 0, 4]) p.px(hx + k, ht - 2, GOLD); p.px(hx, ht, '#c43a2e');
      break;
  }
}

function propDraw(p, o, handR, handL, dir, H) {
  const side = dir === 'side', back = dir === 'up';
  const [x, y] = handR;
  const wood = o.propC || WOOD;
  switch (o.prop) {
    case 'lance':
      if (side && o.thrust) { p.sLine(x - 12, y, 31, y - 1, wood, 2); p.sPoly([[28, y - 2.5], [28, y + 1.5], [32, y - 0.5]], STEEL, 1.2); p.sPoly([[x + 2, y - 3], [x + 2, y + 2], [x + 5, y]], STEEL, 1.2); }
      else if (side) { p.sLine(x - 3, y + 7, x + 8, 3, wood, 2); p.sPoly([[x + 6, 4], [x + 9, 5], [x + 10, 0]], STEEL, 1.2); }
      else { p.sLine(x, 3, x, y + 9, wood, 2); p.sPoly([[x - 1.5, 6], [x + 1.5, 6], [x, -0.5]], STEEL, 1.2); if (o.pennant) p.sPoly([[x + 1, 7], [x + 7, 9], [x + 1, 11]], o.pennant); }
      break;
    case 'broom':
      p.sLine(x, y - 14, x, y + 10, wood, 2);
      p.sPoly([[x - 1.5, y + 9], [x + 1.5, y + 9], [x + 4, y + 17], [x - 4, y + 17]], '#d8b25a');
      for (let k = -3; k <= 3; k += 2) p.line(x + k * 0.4, y + 11, x + k, y + 16, '#a8843a');
      break;
    case 'candle':
      p.sEll(x, y + 1, 3.2, 1.3, '#c9a227', 1.2); p.sRect(Math.round(x - 1), Math.round(y - 5), 2, 5, '#f4efe2', 0.6);
      p.px(x - 0.5, y - 7, '#ffd84a'); p.px(x - 0.5, y - 8, '#ff9a2a'); p.px(x - 0.5, y - 6, '#fff6c8');
      break;
    case 'basket':
      p.sEll(x, y + 2, 4.5, 3.2, '#c69c5d');
      for (let k = -3; k <= 3; k += 2) p.line(x + k, y, x + k, y + 4, '#a07a3a');
      p.line(x - 4, y, x, y - 5, '#a07a3a'); p.line(x, y - 5, x + 4, y, '#a07a3a');
      if (o.basketFill) { p.sEll(x - 1.5, y - 0.5, 1.6, 1.4, o.basketFill); p.sEll(x + 1.5, y - 0.5, 1.6, 1.4, shade(o.basketFill, 0.15)); }
      break;
    case 'book': p.sRect(Math.round(x - 3), Math.round(y - 3), 6, 7, o.propC || '#a8322d'); p.rect(Math.round(x + 2), Math.round(y - 2), 1, 5, '#f2ead8'); p.px(x - 1, y - 1, GOLD); break;
    case 'ledger': p.sRect(Math.round(x - 4), Math.round(y - 4), 8, 9, '#6b4a2a'); p.rect(Math.round(x - 3), Math.round(y - 3), 6, 1, '#d9ccb0'); p.rect(Math.round(x - 3), Math.round(y), 6, 1, '#d9ccb0'); break;
    case 'quill': {
      p.sLine(x, y, x - 4, y - 9, '#f4efe2', 2); p.px(x + 0.5, y + 1, '#2a1d17');
      const [lx, ly] = handL; p.sRect(Math.round(lx - 4), Math.round(ly - 5), 8, 7, '#f2ead8', 0.6); p.rect(Math.round(lx - 4), Math.round(ly - 5), 1, 7, '#8b5a2b');
      for (const k of [-3, -1, 1]) p.line(lx - 2, ly + k, lx + 2, ly + k, '#8a7a6a');
      break;
    }
    case 'crook': p.sLine(x, y - 18, x, y + 12, wood, 2); p.line(x, y - 18, x - 3, y - 20, wood, 2); p.line(x - 3, y - 20, x - 5, y - 17, wood, 2); break;
    case 'musket': p.sLine(x - 2, y + 6, x + (side ? 10 : 3), y - 16, '#5a3a22', 2); p.line(x + (side ? 5 : 1), y - 5, x + (side ? 10 : 3), y - 16, '#5c626c'); break;
    case 'whip': p.sLine(x, y - 1, x - 2, y + 5, '#5a3a22', 2); for (let i = 0; i < 9; i++) p.px(x - 2 - i * 0.8, y + 6 + Math.sin(i / 1.5) * 2, '#3a2a20'); break;
    case 'scissors': p.px(x, y + 3, STEEL); p.px(x + 1, y + 4, STEEL); p.px(x - 1, y + 4, STEEL); p.px(x - 1, y + 2, '#5c626c'); p.px(x + 1, y + 2, '#5c626c'); break;
    case 'sling': p.line(x, y, x - 1, y + 8, '#8b6a44'); p.sEll(x - 1, y + 9, 1.8, 1.4, '#6b4a2a'); break;
    case 'inkballs': for (const k of [-3, 3]) { p.line(x + k * 0.3, y, x + k, y - 5, wood, 1); p.sEll(x + k, y - 6, 2.4, 2, '#2a2a3a'); } break;
    case 'bucket': p.sPoly([[x - 3.5, y], [x + 3.5, y], [x + 2.5, y + 6], [x - 2.5, y + 6]], '#8b6a44'); p.line(x - 3, y + 2, x + 3, y + 2, '#5c626c'); p.line(x - 3, y, x, y - 4, '#5c626c'); p.line(x, y - 4, x + 3, y, '#5c626c'); p.rect(Math.round(x - 2), Math.round(y), 5, 1, '#5c95c8'); break;
    case 'lantern': p.line(x, y, x, y + 2, '#3a2a20'); p.sRect(Math.round(x - 2), Math.round(y + 2), 5, 6, '#6f6050'); p.rect(Math.round(x - 1), Math.round(y + 3), 3, 4, '#ffd84a'); p.px(x, y + 4, '#fff6c8'); break;
    case 'puppet': p.line(x, y, x, y - 8, wood); p.sEll(x, y - 10, 2.2, 2.2, '#e8c39e'); p.sRect(Math.round(x - 2), Math.round(y - 8), 5, 4, '#c43a2e'); p.px(x - 1, y - 11, '#f5c542'); p.px(x + 1, y - 11, '#f5c542'); break;
  }
}

function shieldDraw(p, sh, x, y, backside) {
  const c = sh.c || '#8b5a2b', rim = sh.rim || shade(c, -0.4);
  if (sh.shape === 'heater') {
    p.sPoly([[x - 6, y - 6], [x + 6, y - 6], [x + 6, y + 1], [x, y + 9], [x - 6, y + 1]], rim, 1.2);
    p.sPoly([[x - 5, y - 5], [x + 5, y - 5], [x + 5, y + 1], [x, y + 7.5], [x - 5, y + 1]], c, 1.1);
  } else {
    p.sEll(x, y, 6, 7, rim, 1.2);
    p.sEll(x, y, 5, 6, c, 1.1);
  }
  if (backside) { p.line(x - 3, y - 1, x + 3, y - 1, shade(c, -0.4)); return; }
  if (sh.mark === 'moon') { p.ell(x - 0.5, y, 3.2, 3.8, '#f7f3d0'); p.ell(x + 1.2, y - 0.6, 2.8, 3.4, c); }
  if (sh.mark === 'stitch') { for (let a = 0; a < 360; a += 30) { const r = a * Math.PI / 180; p.px(x + Math.cos(r) * 3.6, y + Math.sin(r) * 4.4, shade(c, 0.35)); } p.sEll(x, y, 1.4, 1.4, sh.boss || '#c9a227', 1.2); }
  if (sh.mark === 'cross') { p.rect(Math.round(x - 0.5), Math.round(y - 4), 2, 9, sh.markC || '#c43a2e'); p.rect(Math.round(x - 3.5), Math.round(y - 1), 8, 2, sh.markC || '#c43a2e'); }
  if (sh.mark === 'band') { p.line(x - 4, y - 3, x + 4, y + 3, sh.markC || '#f5c542', 2); }
  p.px(x - 3, y - 4, shade(c, 0.5));
}

// head-and-shoulders crop for dialogue portraits
function portrait(s) {
  const m = s.meta, top = Math.max(0, m.hcy - m.hry - 7), h = Math.min(s.h - top, m.hry * 2 + 12);
  return paint(32, h, p => stamp(p, s, 0, -top, top + h), false);
}

// =====================================================================
// THE HEROES
// =====================================================================
function quijote(o = {}) {
  const Q = o.view === 'Q';
  return person({
    dir: o.dir, step: o.step, thrust: o.thrust,
    headRx: 6.2, headRy: 8, top0: 8, torsoH: 14, legLen: 15, width: 6, armW: 3, legW: 3,
    skin: '#e8c39e', hair: '#c9c4ba', hairStyle: 'bald', beard: '#c9c4ba', beardStyle: 'pointed', old: true,
    top: '#7a6a58', lower: '#6b5a48', feet: '#5a3a22',
    armour: Q ? { c: '#dde4ee', dark: '#8a97ab', shine: true } : { c: '#a2a7ae', dark: '#5c616b', rust: '#9a5a32' },
    hat: o.helmet === 'mambrino' ? 'basin' : 'visor', hatC: Q ? '#f5c542' : '#d9a441', glint: Q,
    prop: o.noProp ? null : 'lance', pennant: Q ? '#c43a2e' : null,
    shield: o.noProp ? null : { c: Q ? '#c69a5a' : '#8b5a2b', rim: Q ? '#f5c542' : '#5a3a22', mark: 'stitch', boss: Q ? '#fff2a8' : '#a07a3a' },
  });
}
function alonso(o = {}) {
  return person({
    dir: o.dir, step: o.step, headRx: 6.2, headRy: 8, top0: 8, torsoH: 14, legLen: 15, width: 6, armW: 3,
    skin: '#e8c39e', hair: '#c9c4ba', hairStyle: 'bald', beard: '#c9c4ba', beardStyle: 'pointed', old: true,
    top: '#f2ead8', lower: '#e8dfca', skirt: true, flare: 2, feet: '#8b5a2b', belt: false,
    hat: 'nightcap', hatC: '#f2ead8', hatQ: '#c43a2e', prop: 'candle',
  });
}
function sancho(o = {}) {
  return person({
    dir: o.dir, step: o.step, headRx: 7.5, headRy: 7, top0: 6, torsoH: 11, legLen: 5, width: 7, belly: 1.3, legW: 4,
    skin: '#eec39a', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'full', blush: true, smile: o.smile,
    top: '#8b5a2b', shirt: '#efe3c8', belt: '#5a3a22', lower: '#6b5a3a', feet: '#5a3a22', stockings: '#d9ccb0',
    hat: 'straw', hatC: '#e0bb62', hatQ: '#8b5a2b', satchel: '#a0703a',
  });
}
function walkSheet(maker, extra = {}) {
  const rows = {};
  for (const d of ['down', 'up', 'side']) rows[d] = [-1, 0, 1].map(step => maker({ ...extra, dir: d, step }));
  return rows;
}

// =====================================================================
// ANIMALS
// =====================================================================
function hleg(p, x, y, c, skinny, fwd) {
  const t = skinny ? 3 : 4;
  p.sEll(x + 1, y + 2, skinny ? 3.4 : 4.4, 5.5, c);
  p.sLine(x + 1, y + 5, x + 1 + fwd, y + 15, c, t);
  p.sEll(x + 1 + fwd * 0.5, y + 10, t / 2 + 0.4, 1.3, shade(c, 0.12));
  p.sRect(x - 1 + fwd, y + 15, t + 2, 3, '#3a2a20');
  p.px(x + fwd, y + 15, '#6a5a48');
}

function horse(o) {
  const { coat, mane, skinny, proud, cap, white } = o;
  const dark = shade(coat, -0.25), hy = proud ? -3 : 0;
  return paint(64, 56, p => {
    hleg(p, 22, 34, shade(coat, -0.22), skinny, -1); hleg(p, 45, 34, shade(coat, -0.22), skinny, 1);
    p.sLine(13, 24, 7, proud ? 40 : 46, mane, 4); p.sLine(12, 27, 9, proud ? 42 : 48, shade(mane, 0.2), 2);
    if (proud) p.sLine(13, 24, 4, 36, mane, 3);
    p.sEll(32, 30, 17, skinny ? 8 : 9.5, coat);
    p.sEll(19, 29, 8, skinny ? 8.5 : 9.5, coat);
    p.sEll(44, 30, 7, 9, coat);
    if (skinny) { for (const x of [27, 30, 33, 36]) p.line(x, 27, x - 1, 34, dark); p.px(16, 22, shade(coat, 0.35)); p.px(17, 22, shade(coat, 0.35)); }
    p.sPoly([[39, 26], [45, 12 + hy], [53, 12 + hy], [51, 32]], coat);
    p.sPoly([[45, 9 + hy], [53, 6 + hy], [62, 17 + hy], [61, 21 + hy], [55, 22 + hy], [47, 16 + hy]], coat);
    p.sEll(58.5, 19.5 + hy, 3.5, 2.8, shade(coat, 0.15));
    p.px(60, 18 + hy, '#2a1d17'); p.rect(51, 11 + hy, 2, 2, '#1a1a1a'); p.px(51, 11 + hy, '#ffffff');
    if (skinny) { p.rect(54, 22 + hy, 4, 1, shade(coat, 0.1)); p.line(50, 13 + hy, 53, 12 + hy, dark); }
    p.sPoly([[45.5, 9 + hy], [46.5, 2 + hy], [49.5, 8 + hy]], coat); p.sPoly([[49, 8 + hy], [51, 2 + hy], [52, 8 + hy]], dark);
    if (white) p.line(55, 9 + hy, 60, 17 + hy, '#ffffff', 2);
    p.sLine(46, 7 + hy, 40, 26, mane, proud ? 5 : 4);
    for (let k = 0; k < 5; k++) p.line(44 - k * 1.3, 10 + hy + k * 3.4, 40 - k * 1.5 - (proud ? 4 : 1), 13 + hy + k * 3.6, shade(mane, k % 2 ? 0.15 : -0.1));
    if (cap) {
      p.sPoly([[14, 21], [50, 21], [53, 43], [12, 43]], cap.c);
      for (let x = 13; x < 53; x += 4) { p.px(x, 43, cap.trim); p.px(x + 1, 44, cap.trim); p.px(x + 2, 43, cap.trim); }
      p.line(14, 21, 50, 21, cap.trim);
      for (const mx of [22, 40]) { p.ell(mx, 32, 3.2, 3.8, '#f7f3d0'); p.ell(mx + 1.3, 31.4, 2.8, 3.3, cap.c); }
    }
    hleg(p, 16, 34, coat, skinny, -1); hleg(p, 40, 34, coat, skinny, 1);
    if (cap) for (const lx of [16, 40]) p.sRect(lx - 1, 34, 6, 9, cap.c);
    if (o.saddle !== false) {
      p.sPoly([[23, 19], [39, 19], [40, 29], [22, 29]], o.blanket || '#a8322d');
      for (let x = 23; x < 40; x += 3) p.px(x, 28, o.blanketTrim || '#e8b84a');
      p.sEll(31, 19.5, 7.5, 3, '#6b3f22'); p.sEll(25, 17.5, 2, 2.8, '#6b3f22'); p.sEll(37, 18, 1.6, 2.2, '#6b3f22');
      p.rect(33, 22, 2, 13, '#4a2e1c');
    }
    p.line(47, 12 + hy, 57, 19 + hy, '#4a2e1c'); p.line(50, 8 + hy, 50, 15 + hy, '#4a2e1c');
    p.line(57, 20 + hy, 40, 21, '#4a2e1c'); p.px(57, 20 + hy, STEEL);
    if (proud) { p.px(33, 24, '#ffffff'); p.px(20, 23, '#ffffff'); }
  });
}

function mounted(horseS, riderS, o = {}) {
  const top = 26;
  return paint(64, horseS.h + top, p => {
    stamp(p, horseS, 0, top);
    const m = riderS.meta, saddleY = top + 18, ox = 15, oy = saddleY - m.tBot + 2;
    stamp(p, riderS, ox, oy, m.tBot + 1);
    const lx = ox + 15, ly = saddleY + 2;
    p.rect(lx - 1, ly - 1, 6, 13, OUT);
    p.sRect(lx, ly, 4, 9, o.leg || '#6b5a48');
    if (o.greave) p.sRect(lx, ly + 3, 4, 6, o.greave, 1.2);
    p.rect(lx - 1, ly + 9, 8, 4, OUT); p.sRect(lx, ly + 9, 6, 3, o.boot || '#5a3a22');
    p.rect(lx + 1, ly + 12, 5, 1, STEEL);
  }, false);
}

function donkey(o = {}) {
  const coat = o.coat || '#8e8e88', belly = o.belly || '#cfccc2', mane = o.mane || '#55524c';
  const dleg = (x, y, c) => { p0.sRect(x, y, 3, 11, c); p0.sRect(x - 1, y + 11, 5, 2, '#3a3a36'); };
  let p0;
  return paint(48, 44, p => {
    p0 = p;
    dleg(15, 27, shade(coat, -0.22)); dleg(32, 27, shade(coat, -0.22));
    p.sLine(9, 20, 6, 32, coat, 2); p.sEll(6, 33, 1.6, 2.4, mane);
    p.sEll(22, 23, 12, 7.5, coat); p.sEll(22, 27.5, 8, 2.4, belly, 0.6);
    p.sPoly([[29, 22], [33, 11], [38, 11], [37, 25]], coat);
    p.sPoly([[33, 9], [39, 7], [46, 15], [45, 19], [40, 19], [34, 14]], coat);
    p.sEll(43.5, 17, 3, 2.4, belly, 0.6); p.px(45, 16, '#3a3a36');
    p.rect(38, 10, 2, 2, '#1a1a1a'); p.px(38, 10, '#ffffff');
    p.sPoly([[33.5, 9], [33, 0], [37, 8]], coat); p.line(34.2, 7, 33.8, 2, o.earIn || '#d9a5a0');
    p.sPoly([[36.5, 8.5], [39, 0], [40, 8.5]], shade(coat, -0.15));
    p.sLine(35, 8, 31, 21, mane, 2);
    dleg(12, 27, coat); dleg(29, 27, coat);
    if (o.pack) {
      p.sPoly([[14, 14], [30, 14], [31, 24], [13, 24]], o.pack);
      for (let y = 16; y < 24; y += 3) p.line(14, y, 30, y, o.packStripe || '#e8b84a');
      p.sEll(16, 24, 4, 4.5, '#a0703a'); p.sEll(28, 24, 4, 4.5, '#8b5a2b');
      p.line(16, 20, 16, 28, '#6b3f22'); p.line(28, 20, 28, 28, '#5a3a22');
      if (o.cargo) { p.sRect(17, 8, 10, 6, o.cargo); p.line(17, 10, 26, 10, shade(o.cargo, -0.3)); }
    }
  });
}

function sheep(mark) {
  return paint(32, 26, p => {
    for (const x of [9, 13, 19, 23]) { p.sRect(x, 18, 2, 6, '#3b3b3b'); p.px(x, 23, '#222'); }
    for (const [x, y, r] of [[8, 15, 4], [24, 14, 4], [10, 12, 5], [15, 10, 5.5], [21, 11, 5], [12, 16, 5], [19, 16, 5]]) p.sEll(x, y, r, r * 0.85, '#f2ead8', 0.7);
    for (let i = 0; i < 10; i++) { const x = 6 + hash(i, 1, 51) * 20, y = 7 + hash(i, 2, 51) * 11; if (p.get(x, y)) { p.px(x, y, '#ffffff'); p.px(x + 1, y + 1, '#d9cfb8'); } }
    p.sEll(15, 11, 3.4, 2.6, mark);
    p.px(14, 10, shade(mark, 0.3));
    p.sEll(27, 11, 3.6, 4.2, '#3b3b3b'); p.sEll(24, 7.5, 2.2, 1.2, '#3b3b3b');
    p.sEll(25.5, 7.5, 2.5, 1.8, '#f2ead8', 0.7);
    p.px(28, 10, '#ffffff'); p.px(29, 10, '#111111'); p.px(29, 14, '#7a6a6a');
  });
}

function mouse(giant) {
  return paint(26, 18, p => {
    const fur = giant ? '#6a5f5a' : '#9a918a';
    p.line(6, 12, 1, 6, '#d9a5a0'); p.px(0, 5, '#d9a5a0');
    p.sEll(11, 11.5, 6, 3.6, fur);
    p.sEll(17, 10, 3.5, 3, fur);
    p.sEll(15, 6.5, 2, 2, fur); p.ell(15, 6.5, 1, 1, '#d9a5a0');
    p.px(19, 8.5, giant ? '#ff3a2a' : '#1a1a1a'); if (giant) p.px(19, 8, '#ffd84a');
    p.px(21, 10, '#d9a5a0');
    p.line(21, 9, 24, 8, '#d9d9d9'); p.line(21, 11, 24, 12, '#d9d9d9');
    for (const x of [8, 14]) p.rect(x, 14, 2, 2, '#d9a5a0');
    if (giant) { p.rect(20, 11, 1, 2, '#ffffff'); for (let x = 7; x < 15; x += 2) p.px(x, 7.5, shade(fur, -0.3)); }
  });
}

function crow() {
  return paint(28, 20, p => {
    p.sPoly([[2, 6], [12, 9], [9, 13]], '#2a2a3a');
    p.sPoly([[26, 6], [16, 9], [19, 13]], '#2a2a3a');
    p.sEll(14, 11, 5, 4, '#1f1f2e');
    p.sEll(14, 7, 3, 3, '#1f1f2e');
    p.sPoly([[13, 8], [15, 8], [14, 11]], '#e8b84a');
    p.px(13, 6, '#ff4a2a'); p.px(15, 6, '#ff4a2a');
    p.px(12, 10, '#4a4a6a'); p.px(16, 10, '#4a4a6a');
    p.line(12, 15, 11, 17, '#e8b84a'); p.line(16, 15, 17, 17, '#e8b84a');
  });
}

function flyingBook(evil) {
  return paint(36, 26, p => {
    const cov = evil ? '#5a1a3a' : '#2f5d8a';
    p.sPoly([[1, 9], [17, 5], [17, 19], [3, 22]], cov); p.sPoly([[35, 9], [19, 5], [19, 19], [33, 22]], cov);
    p.sPoly([[3, 9], [17, 6.5], [17, 18], [5, 20]], '#f2ead8', 0.6); p.sPoly([[33, 9], [19, 6.5], [19, 18], [31, 20]], '#f2ead8', 0.6);
    p.line(18, 5, 18, 20, shade(cov, -0.3));
    for (let k = 0; k < 4; k++) { p.line(6, 11 + k * 2, 15, 9 + k * 2, '#b9a88a'); p.line(21, 9 + k * 2, 30, 11 + k * 2, '#b9a88a'); }
    if (evil) {
      p.sEll(11, 12, 2.4, 2.4, '#ffffff'); p.px(11.5, 12, '#c43a2e'); p.sEll(25, 12, 2.4, 2.4, '#ffffff'); p.px(24.5, 12, '#c43a2e');
      p.line(9, 9, 13, 10.5, '#2a1d17'); p.line(27, 9, 23, 10.5, '#2a1d17');
      p.rect(12, 17, 12, 3, '#3a1020'); for (let x = 12; x < 24; x += 2) { p.px(x, 17, '#ffffff'); p.px(x + 1, 19, '#ffffff'); }
    }
  });
}

function guideBook() {
  return paint(36, 32, p => {
    p.sPoly([[0, 10], [18, 5], [36, 10], [36, 26], [18, 22], [0, 26]], '#a8322d');
    p.sPoly([[2, 10], [17, 6.5], [17, 20.5], [2, 24]], '#f6eedc', 0.5); p.sPoly([[19, 6.5], [34, 10], [34, 24], [19, 20.5]], '#f6eedc', 0.5);
    p.line(18, 6, 18, 21, '#c9b89a');
    for (let k = 0; k < 3; k++) { p.line(5, 18 + k * 1.6, 14, 16 + k * 1.6, '#b9a88a'); p.line(22, 16 + k * 1.6, 31, 18 + k * 1.6, '#b9a88a'); }
    p.sEll(9, 12.5, 2.6, 2.8, '#ffffff'); p.rect(9, 12, 2, 2, '#1c1420'); p.sEll(27, 12.5, 2.6, 2.8, '#ffffff'); p.rect(26, 12, 2, 2, '#1c1420');
    p.line(6, 9, 11, 9.5, '#5a3a22'); p.line(25, 9.5, 30, 9, '#5a3a22');
    for (const [x, y] of [[0, 10], [36, 10], [0, 26], [36, 26]]) p.sEll(x, y, 2, 2, GOLD, 1.2);
    p.sEll(18, 26, 2, 1.6, GOLD, 1.2);
    for (const [x, y] of [[4, 2], [31, 3], [34, 29], [2, 30]]) { p.px(x, y, '#fff2a8'); p.px(x - 1, y, GOLD); p.px(x + 1, y, GOLD); p.px(x, y - 1, GOLD); p.px(x, y + 1, GOLD); }
  });
}

// =====================================================================
// BOSSES
// =====================================================================
function sails(p, hx, hy, spar, cloth, len = 44) {
  for (const a of [45, 135, 225, 315]) {
    const r = a * Math.PI / 180, dx = Math.cos(r), dy = Math.sin(r), nx = -dy, ny = dx;
    const P = (d, o) => [hx + dx * d + nx * o, hy + dy * d + ny * o];
    p.sPoly([P(8, 1), P(len, 1), P(len, 10), P(8, 10)], cloth, 0.6);
    for (let d = 12; d <= len; d += 5) p.line(...P(d, 1), ...P(d, 10), spar);
    for (const o of [4, 7]) p.line(...P(8, o), ...P(len, o), shade(cloth, -0.25));
    p.line(...P(8, 10), ...P(len, 10), spar);
    p.sLine(hx, hy, ...P(len + 2, 0), spar, 3);
  }
}

function windmill() {
  return paint(96, 128, p => {
    const wall = '#f1ead8';
    p.sPoly([[32, 52], [64, 52], [70, 122], [26, 122]], wall, 0.8);
    for (let i = 0; i < 46; i++) { const x = 28 + hash(i, 1, 11) * 40, y = 56 + hash(i, 2, 11) * 62; if (p.get(x, y)) { p.px(x, y, shade(wall, -0.1)); p.px(x + 1, y, shade(wall, -0.1)); } }
    p.sRect(24, 116, 48, 8, '#b8ad96');
    for (let x = 26; x < 72; x += 6) p.line(x + (x % 12 ? 0 : 3), 116, x + (x % 12 ? 0 : 3), 123, '#8f8572');
    p.line(24, 119, 71, 119, '#8f8572');
    p.sEll(48, 100, 6, 5, '#6b4a2a'); p.sRect(42, 100, 12, 17, '#6b4a2a');
    for (const x of [45, 48, 51]) p.line(x, 97, x, 116, '#4a2e1c');
    p.px(51, 108, GOLD);
    for (const [x, y] of [[45, 70], [35, 86], [56, 84]]) { p.sRect(x, y, 6, 8, '#3a4a5a'); p.rect(x, y, 6, 1, '#2a1d17'); p.rect(x + 2, y + 1, 1, 7, '#6b4a2a'); p.rect(x - 1, y + 8, 8, 1, '#d4c9b0'); }
    p.sPoly([[27, 54], [48, 22], [69, 54]], '#7a4a3a');
    for (let y = 30; y < 54; y += 4) for (let x = 20; x < 76; x += 4) if (p.get(x, y) && p.get(x, y) !== wall) p.line(x, y, x + 2, y, '#5a3428');
    p.sRect(26, 52, 44, 3, '#5a3a2a');
    p.sEll(48, 23, 3, 2, '#5a3428');
    sails(p, 48, 44, '#7a5a3a', '#e2d6bc');
    p.sEll(48, 44, 4.5, 4.5, '#4a3020'); p.px(46, 42, '#8a6a4a');
  });
}

function giant() {
  return paint(96, 128, p => {
    const skin = '#d08f5e', tunic = '#7a4f8c';
    p.sRect(34, 104, 11, 14, '#6b4a3a'); p.sRect(52, 104, 11, 14, '#6b4a3a');
    p.sRect(31, 116, 15, 8, '#3a2a20'); p.sRect(50, 116, 15, 8, '#3a2a20');
    p.sPoly([[30, 56], [66, 56], [72, 108], [24, 108]], tunic);
    for (let x = 25; x < 72; x += 5) p.sPoly([[x, 106], [x + 5, 106], [x + 2.5, 111]], tunic);
    p.sPoly([[42, 56], [54, 56], [48, 70]], skin);
    p.sRect(27, 86, 42, 5, '#4a2e1c'); p.sRect(44, 85, 8, 7, GOLD, 1.2);
    for (let i = 0; i < 6; i++) p.line(32 + i * 6, 60, 30 + i * 7, 84, shade(tunic, -0.15));
    const arms = [[[35, 60], [13, 22]], [[61, 60], [83, 22]], [[33, 74], [10, 96]], [[63, 74], [86, 96]]];
    for (const [[sx, sy], [ex, ey]] of arms) {
      p.sLine(sx, sy, ex, ey, skin, 9);
      const bx = sx + (ex - sx) * 0.72, by = sy + (ey - sy) * 0.72, cx2 = sx + (ex - sx) * 0.86, cy2 = sy + (ey - sy) * 0.86;
      p.sLine(bx, by, cx2, cy2, '#6b4a3a', 10);
      p.line(bx, by, cx2, cy2, GOLD);
      p.sEll(ex, ey, 6, 6, skin);
      for (let k = -1; k <= 1; k++) p.px(ex + k * 2, ey - 2, shade(skin, -0.3));
    }
    p.sEll(48, 44, 13, 12, skin);
    p.sPoly([[33, 41], [48, 22], [63, 41]], '#4a2e1c');
    for (let x = 35; x < 62; x += 4) p.sPoly([[x, 39], [x + 4, 39], [x + 2, 43]], '#4a2e1c');
    p.sPoly([[35, 36], [27, 18], [40, 31]], '#efe7d6'); p.sPoly([[61, 36], [69, 18], [56, 31]], '#efe7d6');
    p.line(38, 41, 45, 44, '#2a1a12', 2); p.line(58, 41, 51, 44, '#2a1a12', 2);
    p.sEll(42, 46, 2.6, 2, '#ff4a2a', 1.3); p.sEll(54, 46, 2.6, 2, '#ff4a2a', 1.3); p.px(42, 46, '#ffe08a'); p.px(54, 46, '#ffe08a');
    p.sEll(48, 50, 2.5, 2, shade(skin, -0.12));
    p.sPoly([[37, 52], [59, 52], [55, 63], [48, 67], [41, 63]], '#4a2e1c');
    p.rect(41, 53, 14, 4, '#3a1a14'); for (const x of [42, 45, 49, 52]) p.rect(x, 53, 2, 2, '#ffffff'); p.rect(43, 55, 2, 2, '#ffffff'); p.rect(51, 55, 2, 2, '#ffffff');
  });
}

function freston() {
  return paint(48, 64, p => {
    const robe = '#2e2758';
    p.sPoly([[24, 12], [43, 62], [5, 62]], robe);
    p.sPoly([[17, 24], [5, 40], [11, 43], [21, 31]], robe); p.sPoly([[31, 24], [40, 36], [36, 40], [27, 31]], robe);
    for (let i = 0; i < 26; i++) { const x = 6 + hash(i, 1, 61) * 36, y = 20 + hash(i, 2, 61) * 41; if (p.get(x, y)) p.px(x, y, i % 3 ? '#f5c542' : '#ffffff'); }
    p.line(6, 61, 42, 61, GOLD); p.line(5, 62, 43, 62, shade(GOLD, -0.3));
    p.sEll(24, 13, 8.5, 9, '#231d48'); p.sPoly([[24, 0], [31, 9], [17, 9]], '#231d48');
    p.sEll(24, 16, 5.5, 5.5, '#100c22', 0.3);
    p.rect(21, 15, 2, 1, '#7cf3ff'); p.rect(26, 15, 2, 1, '#7cf3ff'); p.px(21, 14, '#c8fbff'); p.px(26, 14, '#c8fbff');
    p.sPoly([[19.5, 19], [28.5, 19], [24, 36]], '#d9d9e0', 0.7);
    p.sEll(8, 41, 2.4, 2.4, '#b9a4d9'); p.sEll(38, 38, 2.4, 2.4, '#b9a4d9');
    p.sLine(39, 6, 41, 62, '#6b4a2a', 2);
    p.sEll(39, 6, 4, 4, '#9be7ff', 1.3); p.px(38, 5, '#ffffff');
    for (const [x, y] of [[33, 2], [45, 9], [36, 12], [44, 1]]) p.px(x, y, '#c8fbff');
  });
}

// =====================================================================
// ITEMS (32×32 icons)
// =====================================================================
const ITEM = (fn) => paint(32, 32, fn);
const ITEMS = {
  lanza: ITEM(p => { p.sLine(4, 28, 24, 8, WOOD, 3); p.sPoly([[22, 6], [26, 10], [31, 1]], STEEL, 1.2); p.sPoly([[19, 9], [23, 13], [25, 9], [23, 7]], STEEL, 1.2); p.line(7, 25, 9, 23, '#5a3a22', 3); }),
  espada: ITEM(p => { p.sLine(10, 22, 27, 5, STEEL, 3); p.line(11, 21, 26, 6, '#ffffff'); p.sLine(6, 17, 15, 26, GOLD, 3); p.sLine(4, 28, 9, 23, '#6b3f22', 3); p.sEll(3.5, 28.5, 2, 2, GOLD, 1.2); }),
  adarga: ITEM(p => { p.sEll(16, 16, 13, 14, '#5a3a22', 1.2); p.sEll(16, 16, 11, 12, '#8b5a2b', 1.1); for (let a = 0; a < 360; a += 20) { const r = a * Math.PI / 180; p.px(16 + Math.cos(r) * 8, 16 + Math.sin(r) * 9, '#c49060'); } p.sEll(16, 16, 3.4, 3.4, '#a07a3a', 1.3); p.px(9, 7, '#c49060'); p.px(10, 6, '#c49060'); }),
  yelmoCarton: ITEM(p => { p.sEll(16, 15, 11, 9, '#8f949c', 1.3); p.rect(5, 15, 23, 10, null); p.sRect(4, 15, 24, 4, '#c9a676', 0.6); for (let x = 5; x < 28; x += 2) p.px(x, 15, '#6b4a2a'); p.px(10, 9, '#ffffff'); p.px(9, 10, '#ffffff'); for (const [x, y] of [[20, 9], [14, 12], [23, 12]]) p.px(x, y, '#9a5a32'); }),
  bacia: ITEM(p => { p.sEll(16, 20, 14, 6, '#b98a3a', 1.2); p.sEll(16, 18, 14, 4.6, '#d9a441', 1.2); p.sEll(16, 18, 9, 2.8, '#8a6a2a'); p.sEll(16, 17.4, 8, 2, '#a07a32'); p.rect(14, 22, 5, 2, '#5a3a1a'); p.px(6, 17, '#fff6c8'); p.px(7, 16, '#fff6c8'); }),
  yelmo: ITEM(p => { p.sEll(16, 19, 11, 10, '#f5c542', 1.25); p.rect(4, 20, 25, 12, null); p.sEll(16, 21, 14, 3, '#d9a441', 1.25); p.sLine(16, 9, 22, 1, '#c43a2e', 3); p.sLine(19, 6, 26, 5, '#e85a4a', 2); p.px(10, 13, '#ffffff'); p.px(11, 12, '#ffffff'); p.px(12, 12, '#fff6c8'); for (const [x, y] of [[27, 11], [5, 10]]) { p.px(x, y, '#ffffff'); p.px(x - 1, y, '#fff6c8'); p.px(x + 1, y, '#fff6c8'); p.px(x, y - 1, '#fff6c8'); p.px(x, y + 1, '#fff6c8'); } }),
  balsamo: ITEM(p => { p.sRect(13, 3, 6, 4, '#8b6a44'); p.sRect(14, 7, 4, 4, '#c9e0e8', 0.6); p.sEll(16, 19, 9, 10, '#c9e0e8', 0.6); p.sEll(16, 21, 7.5, 7.5, '#d83a5a', 1.2); p.px(12, 17, '#ffffff'); p.px(12, 18, '#ffffff'); p.px(13, 16, '#ffffff'); p.sRect(10, 19, 12, 4, '#f2ead8', 0.5); p.line(12, 21, 20, 21, '#a8322d'); }),
  cadena: ITEM(p => { for (let i = 0; i < 6; i++) { const x = 5 + i * 4.2, y = 7 + i * 3.6; if (i % 2) p.sEll(x, y, 2.2, 3.2, '#8a919c', 1.3); else p.sEll(x, y, 3.2, 2.2, '#8a919c', 1.3); p.px(x, y, null); } p.sEll(27, 27, 3.6, 3.6, '#6f7680', 1.3); p.ell(27, 27, 1.6, 1.6, null); }),
  cinta: ITEM(p => { p.sEll(11, 12, 6, 4, '#e85a8a'); p.sEll(21, 12, 6, 4, '#e85a8a'); p.sLine(15, 15, 9, 28, '#e85a8a', 4); p.sLine(17, 15, 23, 28, '#d04a78', 4); p.sEll(16, 13, 2.6, 2.6, '#c43a6a', 1.2); p.px(9, 10, '#ffc8dc'); }),
  llave: ITEM(p => { p.sEll(9, 10, 6, 6, '#8a7a5a', 1.2); p.ell(9, 10, 2.5, 2.5, null); p.sLine(13, 14, 27, 28, '#8a7a5a', 3); p.rect(21, 25, 3, 3, '#8a7a5a'); p.rect(25, 21, 3, 3, '#8a7a5a'); p.px(6, 6, '#e8dcc0'); }),
  pan: ITEM(p => { p.sEll(16, 18, 13, 8, '#c8883a'); p.sEll(16, 16, 11, 5.5, '#dba050'); for (const x of [10, 16, 22]) p.line(x - 2, 14, x + 2, 19, '#9a5a22', 2); p.px(9, 13, '#f5d090'); }),
  queso: ITEM(p => { p.sPoly([[3, 22], [29, 13], [29, 26], [3, 28]], '#e8c050'); p.sPoly([[3, 22], [29, 13], [22, 10]], '#f5d878', 0.5); for (const [x, y, r] of [[10, 24, 1.6], [19, 21, 2], [25, 24, 1.4], [15, 26, 1]]) p.ell(x, y, r, r, '#c8982a'); }),
  cantimplora: ITEM(p => { p.sEll(16, 19, 10, 10, '#8b6a44'); p.sEll(16, 19, 7, 7, '#a0805a'); p.sRect(14, 4, 4, 6, '#5c626c'); p.line(7, 12, 13, 5, '#4a2e1c'); p.line(25, 12, 19, 5, '#4a2e1c'); p.px(12, 14, '#d9c4a0'); }),
  maravedi: ITEM(p => { for (const [x, y] of [[11, 22], [20, 18], [14, 12]]) { p.sEll(x, y, 7, 6, '#d9a441', 1.3); p.ell(x, y, 3.6, 3, '#b8862a'); p.rect(x - 1, y - 2, 2, 5, '#f5d878'); p.px(x - 4, y - 3, '#fff6c8'); } }),
  corazon: ITEM(p => { p.sEll(10, 12, 7, 6.5, '#e03a3a', 1.1); p.sEll(22, 12, 7, 6.5, '#e03a3a', 1.1); p.sPoly([[3, 14], [29, 14], [16, 29]], '#e03a3a', 1.1); p.rect(7, 8, 3, 2, '#ffb0a8'); p.px(7, 10, '#ffb0a8'); }),
  cuaderno: ITEM(p => { p.sRect(5, 5, 20, 24, '#6b3f22'); p.sRect(7, 7, 17, 20, '#8b5a2b'); p.rect(5, 5, 3, 24, '#4a2e1c'); p.sEll(16, 15, 4, 4, GOLD, 1.2); p.ell(16, 15, 2, 2, '#8b5a2b'); p.sLine(20, 28, 29, 4, '#f4efe2', 3); p.line(21, 26, 28, 7, '#c9c4b8'); }),
  carta: ITEM(p => { p.sRect(3, 8, 26, 18, '#f2ead8', 0.5); p.line(3, 8, 16, 18, '#c9b89a'); p.line(29, 8, 16, 18, '#c9b89a'); p.sEll(16, 18, 3.5, 3.5, '#c43a2e', 1.2); p.px(15, 17, '#e87a6a'); }),
  farol: ITEM(p => { p.sRect(13, 2, 6, 3, '#3a3a44'); p.line(16, 0, 16, 2, '#3a3a44'); p.sRect(9, 5, 14, 20, '#6f6050'); p.rect(11, 7, 10, 16, '#ffd84a'); p.rect(13, 9, 6, 12, '#fff2a8'); p.rect(15, 11, 2, 6, '#ffffff'); p.line(16, 7, 16, 22, '#6f6050'); p.sRect(8, 25, 16, 4, '#3a3a44'); }),
  piedra: ITEM(p => { p.sEll(14, 19, 8, 7, '#8a8278'); p.sEll(23, 22, 5, 4.5, '#9a9288'); p.line(10, 18, 14, 21, '#6a6258'); p.px(11, 15, '#c9c2b8'); }),
  tinaja: ITEM(p => { p.sEll(16, 19, 11, 11, '#c46a3a'); p.sRect(11, 3, 10, 5, '#b45a2a'); p.sEll(16, 3.5, 6, 2, '#8a3a1a'); for (const y of [14, 22]) p.line(7, y, 25, y, '#a04a22'); p.px(9, 12, '#f0a070'); p.px(10, 11, '#f0a070'); }),
  cofre: ITEM(p => { p.sRect(3, 13, 26, 16, '#8b5a2b'); p.sPoly([[3, 13], [29, 13], [27, 5], [5, 5]], '#a0703a'); for (const x of [6, 25]) { p.sRect(x, 5, 3, 24, '#c9a227', 1.2); } p.sRect(13, 11, 6, 7, GOLD, 1.3); p.rect(15, 14, 2, 2, '#2a1d17'); p.line(3, 13, 29, 13, '#5a3a1a'); }),
  cofreAbierto: ITEM(p => { p.sRect(3, 15, 26, 14, '#8b5a2b'); p.sPoly([[3, 13], [29, 13], [27, 2], [5, 2]], '#6b3f22'); p.rect(5, 12, 22, 4, '#ffd84a'); p.rect(9, 11, 14, 2, '#fff6c8'); for (const x of [6, 25]) p.sRect(x, 15, 3, 14, '#c9a227', 1.2); for (const [x, y] of [[8, 3], [24, 5], [16, 0]]) p.px(x, y, '#fff6c8'); }),
};
const ITEM_LIST = [
  ['lanza', 'la lanza', 'B-button attack (Area 1)'],
  ['adarga', 'la adarga', 'shield (Area 1)'],
  ['espada', 'la espada', 'close attack, Quijote view'],
  ['yelmoCarton', 'el yelmo de cartón', 'breaks once (Area 1)'],
  ['bacia', 'la bacía', 'what it really is'],
  ['yelmo', 'el yelmo de Mambrino', 'blocks falling stones (Area 4)'],
  ['balsamo', 'el bálsamo de Fierabrás', 'refillable healing (Area 2)'],
  ['cadena', 'la cadena', 'hook-and-pull (Area 5)'],
  ['cinta', 'la cinta de Dulcinea', 'story key item (Area 6)'],
  ['llave', 'la llave del desván', 'opens the attic (Area 1)'],
  ['farol', 'el farol', 'lights El Toboso at night (Area 6)'],
  ['carta', 'la carta a Dulcinea', 'letter quest (Area 6)'],
  ['cuaderno', 'el cuaderno', 'Cide Hamete\'s vocab journal'],
  ['corazon', 'el corazón', 'health pickup'],
  ['maravedi', 'los maravedís', 'money: pay the inn, buy bread'],
  ['pan', 'el pan', 'food: +1 heart'],
  ['queso', 'el queso', 'food: +2 hearts'],
  ['cantimplora', 'la cantimplora', 'water: +1 heart'],
  ['piedra', 'la piedra', 'thrown by galeotes / pastores'],
  ['tinaja', 'la tinaja', 'breakable jar: hides items'],
  ['cofre', 'el cofre', 'treasure chest'],
  ['cofreAbierto', 'el cofre abierto', '"¡Has encontrado…!" jingle'],
];

// =====================================================================
// TILES & PROPS (32px tiles)
// =====================================================================
const VIEW_PAL = {
  Q: { g1: '#7cc04a', g1b: '#72b444', g2: '#4f8a32', g3: '#b8e878', path: '#f0d58a', pathD: '#c9a85a', pathL: '#fff0b8', bush: '#3f8a3a', rock: '#9a8aa8', hay: '#f5c542', flower: ['#ff7aa8', '#ffffff', '#ffd84a', '#8ab4ff'], tall: '#5aa83a', fence: '#a0703a', water: '#3a8ad8' },
  S: { g1: '#cdb070', g1b: '#c4a666', g2: '#9a8048', g3: '#e8d49a', path: '#e6d2a2', pathD: '#b89e6e', pathL: '#f4e6c4', bush: '#6b7a3a', rock: '#8a7a6a', hay: '#d8b25a', flower: ['#c8a0a0', '#e8e0d0', '#d8c070', '#a0a8c0'], tall: '#a89a58', fence: '#8b6a44', water: '#5c8ab0' },
};

function groundGrass(p, ox, oy, pal, seed = 3) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const n = hash((ox + x) >> 3, (oy + y) >> 3, seed), m = hash(ox + x, oy + y, seed + 1);
    p.px(ox + x, oy + y, m > 0.985 ? pal.g3 : n > 0.6 ? pal.g1b : pal.g1);
  }
  for (let i = 0; i < 4; i++) {
    const x = ox + 2 + Math.floor(hash(i, ox * 7 + oy, seed) * 24), y = oy + 4 + Math.floor(hash(i, ox + oy * 5, seed + 2) * 25);
    p.px(x, y - 1, pal.g2); p.px(x + 1, y, pal.g2); p.px(x + 2, y - 1, pal.g2); p.px(x + 3, y, pal.g2); p.px(x + 4, y - 1, pal.g2);
    p.px(x + 2, y - 2, pal.g3);
  }
}
function groundFlowers(p, ox, oy, pal, seed = 3) {
  groundGrass(p, ox, oy, pal, seed);
  for (let i = 0; i < 3; i++) {
    const x = ox + 5 + Math.floor(hash(i, ox, oy + seed) * 22), y = oy + 5 + Math.floor(hash(oy, i, ox + seed) * 22), c = pal.flower[(i + ox + oy) % pal.flower.length];
    p.px(x, y - 1, c); p.px(x - 1, y, c); p.px(x + 1, y, c); p.px(x, y + 1, c); p.px(x, y, '#ffd84a'); p.px(x, y + 2, pal.g2);
  }
}
function groundPath(p, ox, oy, pal, seed = 5) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const n = hash((ox + x) >> 2, (oy + y) >> 2, seed), m = hash(ox + x, oy + y, seed + 3);
    p.px(ox + x, oy + y, m > 0.97 ? pal.pathD : n > 0.75 ? pal.pathL : pal.path);
  }
  for (let i = 0; i < 4; i++) {
    const x = ox + 3 + Math.floor(hash(i, ox + 3, oy) * 25), y = oy + 3 + Math.floor(hash(oy + 1, i, ox) * 25);
    p.rect(x, y, 3, 2, pal.pathD); p.rect(x, y, 2, 1, pal.pathL);
  }
}
function pathEdges(p, map, pal, T = 32) {
  const isP = (x, y) => y < 0 || y >= map.length || x < 0 || x >= map[0].length || map[y][x] === '=';
  for (let ty = 0; ty < map.length; ty++) for (let tx = 0; tx < map[0].length; tx++) {
    if (map[ty][tx] !== '=') continue;
    const ox = tx * T, oy = ty * T;
    for (let k = 0; k < T; k++) {
      const d = 1 + Math.floor(hash(ox + k, oy, 77) * 3);
      if (!isP(tx - 1, ty)) { p.rect(ox, oy + k, d, 1, pal.g1); p.px(ox + d, oy + k, pal.pathD); }
      if (!isP(tx + 1, ty)) { p.rect(ox + T - d, oy + k, d, 1, pal.g1); p.px(ox + T - d - 1, oy + k, pal.pathD); }
      if (!isP(tx, ty - 1)) { p.rect(ox + k, oy, 1, d, pal.g1); p.px(ox + k, oy + d, pal.pathD); }
      if (!isP(tx, ty + 1)) { p.rect(ox + k, oy + T - d, 1, d, pal.g1); p.px(ox + k, oy + T - d - 1, pal.pathD); }
    }
  }
}
function groundWater(p, ox, oy, pal, t = 0) {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) p.px(ox + x, oy + y, hash((ox + x) >> 3, (oy + y) >> 2, 9) > 0.5 ? pal.water : shade(pal.water, -0.08));
  for (let i = 0; i < 4; i++) { const x = ox + 2 + hash(i, ox, 91) * 22, y = oy + 4 + i * 7; p.line(x, y, x + 6, y, shade(pal.water, 0.35)); }
  p.px(ox + 6, oy + 10, '#ffffff'); p.px(ox + 22, oy + 25, '#ffffff');
}
function groundFloor(p, ox, oy, c = '#9a6a42') {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const row = Math.floor(y / 8), seam = y % 8 === 7, joint = (x + row * 13) % 32 === 0;
    p.px(ox + x, oy + y, seam || joint ? shade(c, -0.3) : hash(ox + x >> 2, oy + y, 4) > 0.8 ? shade(c, 0.08) : c);
  }
  for (let r = 0; r < 4; r++) { p.px(ox + (r * 13 + 2) % 32, oy + r * 8 + 3, shade(c, -0.45)); }
}
function groundStone(p, ox, oy, c = '#a89a88') {
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) {
    const bx = (x + (Math.floor(y / 8) % 2) * 8) % 16, mortar = y % 8 === 0 || bx === 0;
    p.px(ox + x, oy + y, mortar ? shade(c, -0.3) : (y % 8 === 1 || bx === 1) ? shade(c, 0.15) : c);
  }
}

const PROP = {
  bush: (pal) => paint(32, 30, p => { for (const [x, y, r] of [[10, 16, 8], [22, 16, 8], [16, 11, 9], [16, 19, 9]]) p.sEll(x, y, r, r * 0.9, pal.bush); for (let i = 0; i < 9; i++) { const x = 6 + hash(i, 1, 21) * 20, y = 6 + hash(i, 2, 21) * 16; p.px(x, y, shade(pal.bush, 0.3)); p.px(x + 1, y - 1, shade(pal.bush, 0.3)); } }),
  rock: (pal) => paint(32, 28, p => { p.sPoly([[3, 22], [6, 8], [15, 3], [26, 6], [30, 18], [26, 26], [7, 26]], pal.rock); p.line(14, 8, 18, 15, shade(pal.rock, -0.35)); p.line(18, 15, 24, 17, shade(pal.rock, -0.35)); p.line(9, 9, 14, 6, shade(pal.rock, 0.35)); }),
  tall: (pal) => paint(32, 32, p => { for (let i = 0; i < 9; i++) { const x = 3 + i * 3.2; p.sLine(x, 30, x + (i % 2 ? 2 : -2), 10 + (i % 3) * 4, pal.tall, 2); } }),
  hay: (pal) => paint(32, 28, p => { p.sRect(2, 6, 28, 20, pal.hay); for (let x = 4; x < 30; x += 3) p.line(x, 7, x + 1, 24, shade(pal.hay, -0.15)); p.rect(2, 12, 28, 2, '#8b5a2b'); p.rect(2, 19, 28, 2, '#8b5a2b'); for (let i = 0; i < 6; i++) p.px(3 + hash(i, 5) * 26, 4 + hash(i, 6) * 2, pal.hay); }),
  fence: (pal) => paint(32, 26, p => { for (const x of [3, 27]) p.sRect(x, 2, 4, 22, pal.fence); p.sRect(0, 7, 32, 3, pal.fence); p.sRect(0, 15, 32, 3, pal.fence); for (const x of [3, 27]) p.sPoly([[x, 2], [x + 4, 2], [x + 2, -1]], pal.fence); }),
  sign: (pal) => paint(32, 32, p => { p.sRect(14, 14, 4, 17, '#6b4a2a'); p.sRect(2, 3, 28, 13, '#a0703a'); p.rect(2, 3, 28, 1, '#c99a5a'); for (const y of [7, 11]) p.line(5, y, 26, y, '#5a3a1a'); p.px(4, 5, '#4a2e1c'); p.px(27, 5, '#4a2e1c'); }),
  mojon: () => paint(32, 36, p => { p.sRect(8, 8, 16, 26, '#c9c0b0'); p.sEll(16, 8, 8, 5, '#c9c0b0'); p.rect(11, 14, 10, 1, '#8a8274'); p.line(12, 18, 20, 18, '#8a8274'); p.sEll(16, 25, 3.5, 3.5, '#2f5d8a', 1.2); p.sLine(15, 28, 19, 21, '#f4efe2', 2); for (let i = 0; i < 6; i++) p.px(9 + hash(i, 3, 81) * 14, 10 + hash(i, 4, 81) * 22, '#a8a090'); p.sRect(5, 32, 22, 3, '#8a8274'); }),
  olive: () => paint(64, 64, p => {
    p.sPoly([[28, 62], [36, 62], [35, 46], [40, 36], [34, 38], [31, 44], [26, 36], [24, 40], [29, 48]], '#6b5444');
    p.line(31, 50, 33, 58, '#4a3a30'); p.line(30, 44, 28, 40, '#8a7060');
    for (const [x, y, r] of [[18, 24, 12], [44, 22, 13], [31, 15, 13], [26, 30, 11], [40, 32, 10], [12, 32, 7], [52, 32, 7]]) p.sEll(x, y, r, r * 0.8, '#7d8f5a');
    for (let i = 0; i < 40; i++) { const x = 6 + hash(i, 1, 71) * 52, y = 4 + hash(i, 2, 71) * 34; if (p.get(x, y)) { p.px(x, y, i % 4 ? '#a9b88a' : '#3a2a40'); if (i % 4) p.px(x + 1, y, '#a9b88a'); } }
  }),
  well: () => paint(48, 48, p => { p.sEll(24, 32, 18, 10, '#a89a88'); p.ell(24, 30, 13, 6.5, '#1e2a3a'); p.ell(24, 31, 11, 4.5, '#2f5d8a'); p.px(19, 30, '#8ab4ff'); for (let a = 0; a < 360; a += 24) { const r = a * Math.PI / 180; p.px(24 + Math.cos(r) * 15.5, 32 + Math.sin(r) * 8.5, '#7a6e60'); } for (const x of [8, 38]) p.sRect(x, 6, 3, 24, '#6b4a2a'); p.sPoly([[4, 8], [44, 8], [36, 0], [12, 0]], '#b5543a'); p.line(24, 8, 24, 24, '#8a7a5a'); p.sRect(21, 22, 6, 5, '#8b6a44'); }),
  wheat: (pal) => paint(32, 32, p => { for (let i = 0; i < 8; i++) { const x = 3 + i * 3.6, top = 6 + (i % 3) * 3; p.line(x, 31, x + 1, top + 5, '#b89a48'); p.sEll(x + 1, top + 2, 1.6, 3.4, '#e8c860'); p.px(x + 1, top - 1, '#f5e098'); } }),
  barrel: () => paint(32, 32, p => { p.sEll(16, 17, 11, 13, '#8b5a2b'); for (const x of [9, 13, 18, 23]) p.line(x, 6, x, 29, '#6b3f22'); for (const y of [9, 24]) p.line(5, y, 27, y, '#5c626c', 2); p.sEll(16, 5, 9, 2.6, '#a0703a'); p.px(8, 12, '#c49060'); }),
  bookshelf: () => paint(32, 48, p => { p.sRect(1, 1, 30, 46, '#6b3f22'); for (let r = 0; r < 4; r++) { p.rect(3, 4 + r * 11, 26, 9, '#2a1d17'); for (let x = 3; x < 29; x += 3) { const hgt = 6 + hash(x, r, 31) * 3, c = ['#a8322d', '#2f5d8a', '#5b8a4a', '#d8b25a', '#6b2a6b', '#c96f4a'][Math.floor(hash(x, r, 32) * 6)]; p.sRect(x, 13 + r * 11 - hgt, 3, hgt, c, 0.7); p.px(x + 1, 13 + r * 11 - hgt + 2, GOLD); } p.rect(1, 13 + r * 11, 30, 2, '#8b5a2b'); } }),
  house: () => paint(64, 64, p => {
    p.sRect(4, 26, 56, 36, '#f2ead8', 0.7);
    for (let i = 0; i < 30; i++) { const x = 6 + hash(i, 1, 91) * 52, y = 28 + hash(i, 2, 91) * 32; p.px(x, y, '#e0d6c0'); }
    p.sPoly([[0, 28], [64, 28], [56, 4], [8, 4]], '#b5543a');
    for (let y = 8; y < 28; y += 4) for (let x = 0; x < 64; x += 6) if (p.get(x + (y % 8 ? 3 : 0), y)) p.sEll(x + (y % 8 ? 3 : 0), y, 3, 2, '#c4644a');
    p.sRect(25, 40, 14, 22, '#6b4a2a'); p.sEll(32, 40, 7, 4, '#6b4a2a'); p.px(36, 52, GOLD);
    for (const x of [9, 45]) { p.sRect(x, 36, 10, 10, '#3a4a5a'); p.line(x + 5, 36, x + 5, 45, '#f2ead8'); p.line(x, 41, x + 9, 41, '#f2ead8'); p.sRect(x - 2, 46, 14, 2, '#d4c9b0'); p.sEll(x + 5, 47, 4, 1.4, '#c43a2e'); }
    p.sRect(46, 0, 7, 10, '#c9c0b0');
  }),
};
const TILE_LIST = [
  ['grass', 'el césped'], ['flowers', 'las flores'], ['path', 'el camino'], ['water', 'el agua'], ['floor', 'el suelo (madera)'], ['stone', 'el suelo (piedra)'],
  ['bush', 'el arbusto (se corta)'], ['tall', 'la hierba alta'], ['rock', 'la roca'], ['hay', 'el heno (Rocinante lo rompe)'], ['wheat', 'el trigo'], ['fence', 'la valla'],
  ['sign', 'el letrero'], ['mojon', 'el mojón (guardar)'], ['barrel', 'el barril'], ['bookshelf', 'la estantería'], ['olive', 'el olivo'], ['well', 'el pozo'], ['house', 'la casa'],
];
function tileSprite(id, pal) {
  if (['grass', 'flowers', 'path', 'water', 'floor', 'stone'].includes(id)) {
    return paint(32, 32, p => {
      if (id === 'floor') groundFloor(p, 0, 0); else if (id === 'stone') groundStone(p, 0, 0);
      else ({ grass: groundGrass, flowers: groundFlowers, path: groundPath, water: groundWater })[id](p, 0, 0, pal);
    }, false);
  }
  return PROP[id](pal);
}

// =====================================================================
// THE CAST
// =====================================================================
const Q_ROCI = () => horse({ coat: '#b98a5a', mane: '#3a2a1a', proud: true, white: true, blanket: '#c43a2e' });
const S_ROCI = () => horse({ coat: '#9c7a54', mane: '#5a4632', skinny: true, blanket: '#7a5a3a', blanketTrim: '#a08860' });
const RIDER_LEG = { leg: '#6b5a48', greave: '#a2a7ae', boot: '#5a3a22' };

const CAST = [
  // [section, id, name, role, sprites: [{label, s}]]
  ['Protagonistas', 'quijote', 'Don Quijote', 'Player. Very tall and thin, rusty patched armour, cardboard visor; the "helmet" is a barber\'s basin from Area 4.', [
    { label: 'Alonso (1, 8)', s: alonso() },
    { label: 'cardboard visor (1–3)', s: quijote({ helmet: 'visor' }) },
    { label: 'Mambrino (4–7)', s: quijote({ helmet: 'mambrino' }) },
    { label: 'Quijote view', s: quijote({ helmet: 'mambrino', view: 'Q' }) },
  ]],
  ['Protagonistas', 'sancho', 'Sancho Panza', 'Squire, combat caller, the clearest Spanish voice. Short, round, straw hat, saddlebag.', [
    { label: 'Sancho', s: sancho() }, { label: 'shouting', s: sancho({ smile: true }) },
  ]],
  ['Protagonistas', 'rocinante', 'Rocinante', 'Bony old horse; unlocks the charge (Area 3).', [
    { label: 'Rocinante', s: S_ROCI() },
    { label: 'Quijote view', s: Q_ROCI() },
  ]],
  ['Protagonistas', 'montado', 'Quijote a caballo', 'Mounted form from Area 3: charge and dash.', [
    { label: 'real', s: mounted(S_ROCI(), quijote({ dir: 'side', helmet: 'visor' }), RIDER_LEG) },
    { label: 'Quijote view', s: mounted(Q_ROCI(), quijote({ dir: 'side', helmet: 'mambrino', view: 'Q' }), { ...RIDER_LEG, greave: '#dde4ee' }) },
  ]],
  ['Protagonistas', 'rucio', 'El Rucio', 'Sancho\'s grey donkey; stolen by Ginés in Area 5.', [
    { label: 'El Rucio', s: donkey({ pack: '#a8322d', packStripe: '#e8b84a' }) },
  ]],
  ['Guías', 'libro', 'El Libro de Caballerías', 'Imaginary talking book; calls commands in Areas 1–2.', [
    { label: 'El Libro', s: guideBook() },
  ]],
  ['Guías', 'cide', 'Cide Hamete Benengeli', 'Narrator; keeps the vocab journal; save point at every mojón.', [
    { label: 'Cide Hamete', s: person({ hat: 'turban', hatC: '#f4efe2', hatQ: '#2fa06a', skin: '#b07a52', beard: '#ece8de', beardStyle: 'long', old: true, top: '#2f5d8a', vest: '#c9a227', shirt: '#f4efe2', lower: '#2f5d8a', skirt: true, hem: '#c9a227', belt: '#c9a227', prop: 'quill' }) },
    { label: 'the mojón', s: PROP.mojon() },
  ]],
  ['El pueblo (1, 8)', 'ama', 'El Ama', 'Housekeeper. Uses usted. Hides the attic key.', [
    { label: 'El Ama', s: person({ hat: 'scarf', hatC: '#c96f4a', hatQ: '#f2ead8', old: true, top: '#4a3b5c', lower: '#4a3b5c', skirt: true, apron: '#f2ead8', prop: 'broom' }) },
  ]],
  ['El pueblo (1, 8)', 'sobrina', 'La Sobrina', 'Niece (Antonia). Uses tú — first informal model.', [
    { label: 'La Sobrina', s: person({ hair: '#5a3a22', hairStyle: 'braid', blush: true, smile: true, top: '#5b8a4a', shirt: '#f2ead8', belt: '#c69c5d', lower: '#5b8a4a', skirt: true, prop: 'basket', basketFill: '#c43a2e' }) },
  ]],
  ['El pueblo (1, 8)', 'cura', 'El Cura', 'Village priest, Pero Pérez. Glasses and a book.', [
    { label: 'El Cura', s: person({ hat: 'priest', hatC: '#24242c', hair: '#8a8a8a', glasses: true, old: true, top: '#2b2b33', lower: '#2b2b33', skirt: true, collar: true, belt: false, prop: 'book', propC: '#5a2a2a' }) },
  ]],
  ['El pueblo (1, 8)', 'barbero', 'El Barbero', 'Maese Nicolás. Striped apron echoes the travelling barber.', [
    { label: 'El Barbero', s: person({ hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', top: '#efe3c8', lower: '#5a4632', apron: '#f2ead8', stripes: '#a8322d', prop: 'scissors' }) },
  ]],
  ['El pueblo (1, 8)', 'sanson', 'Sansón Carrasco', 'Student and neighbour — secretly the Knight of the White Moon.', [
    { label: 'Sansón', s: person({ hat: 'cap', hatC: '#1f1f26', tassel: '#c9a227', hair: '#7a4a2a', smile: true, top: '#1f1f26', lower: '#1f1f26', skirt: true, flare: 2, collar: true, belt: false, prop: 'book', propC: '#2f5d8a' }) },
    { label: 'Blanca Luna', s: blancaLuna() },
  ]],
  ['El pueblo (1, 8)', 'teresa', 'Teresa & Sanchica Panza', 'Sancho\'s wife (sharp and funny) and daughter (copies the commands).', [
    { label: 'Teresa', s: person({ hair: '#3b2a1e', hairStyle: 'bun', blush: true, top: '#efe3c8', shawl: '#6b2f2f', belt: '#8b5a2b', lower: '#a8322d', skirt: true, prop: 'bucket' }) },
    { label: 'Sanchica', s: person({ headRx: 6.5, headRy: 6.5, top0: 4, torsoH: 8, legLen: 4, width: 5, armW: 3, hair: '#3b2a1e', hairStyle: 'pigtails', blush: true, smile: true, top: '#d8b25a', lower: '#a8322d', skirt: true, flare: 2 }) },
  ]],
  ['En el camino', 'ventero', 'El Ventero', 'Innkeeper who knights Quijote (Area 2).', [
    { label: 'real', s: person({ hairStyle: 'bald', hair: '#5a4632', beard: '#5a4632', beardStyle: 'short', belly: 1.4, top: '#c9a27a', lower: '#5a4632', apron: '#d9ccb0', prop: 'ledger' }) },
    { label: 'Quijote view', s: person({ hairStyle: 'bald', hair: '#5a4632', beard: '#5a4632', beardStyle: 'short', belly: 1.4, hat: 'crown', top: '#6b2a6b', cape: '#a8322d', chainGold: true, lower: '#3a1a3a', belt: GOLD }) },
  ]],
  ['En el camino', 'doncellas', 'Las Doncellas', 'La Tolosa & La Molinera (Area 2).', [
    { label: 'real', s: person({ hair: '#7a3a1e', hairStyle: 'bun', top: '#b5543a', shirt: '#efe3c8', lower: '#8a5a3a', skirt: true, apron: '#d9ccb0' }) },
    { label: 'Quijote view', s: person({ hair: '#f5c542', hairStyle: 'long', hat: 'flowers', blush: true, smile: true, top: '#d8a0c8', ruff: true, belt: GOLD, lower: '#d8a0c8', skirt: true, flare: 4, hem: GOLD }) },
  ]],
  ['En el camino', 'arriero', 'Los Arrieros', 'Muleteers — vigil enemies (Area 2). Their mules are harmless.', [
    { label: 'real', s: person({ hat: 'brim', hatC: '#6b4a2a', beard: '#3b2a1e', beardStyle: 'full', angry: true, top: '#7a6a4a', vest: '#5a4632', shirt: '#d9ccb0', lower: '#4a3b2a', prop: 'whip' }) },
    { label: 'Quijote view', s: person({ hat: 'helm', hatC: '#5c616b', plume: '#a8322d', armour: { c: '#6f7680', dark: '#3a3f48', tabard: { c: '#6b2f2f', mark: '#2a1d17' } }, lower: '#3a3a44', prop: 'lance', shield: { c: '#6b2f2f', mark: 'band', markC: '#2a1d17', shape: 'heater' } }) },
    { label: 'la mula', s: donkey({ coat: '#7a5a3a', belly: '#b89a7a', mane: '#3a2a1a', pack: '#5a4632', packStripe: '#a08860', cargo: '#c9a46a' }) },
  ]],
  ['En el camino', 'andres', 'Andrés & Juan Haldudo', 'Optional justice side-quest after Area 2.', [
    { label: 'Andrés', s: person({ headRy: 6.8, torsoH: 10, legLen: 7, width: 6, hair: '#5a3a22', hairStyle: 'curly', top: '#c9b48a', lower: '#7a6a4a', feet: '#8b6a44', belt: '#6b4a2a' }) },
    { label: 'Haldudo', s: person({ hat: 'brim', hatC: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', angry: true, belly: 1, top: '#6b2f2f', vest: '#3b2a1e', lower: '#3b2a1e', prop: 'whip' }) },
  ]],
  ['En el camino', 'barbero2', 'El Barbero ambulante', 'Travelling barber with the brass basin, riding a donkey (Area 4).', [
    { label: 'real', s: person({ hat: 'basin', hatC: '#d9a441', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'stubble', top: '#efe3c8', lower: '#5a4632', apron: '#f2ead8', stripes: '#2f5d8a' }) },
    { label: 'Quijote view', s: person({ hat: 'basin', hatC: '#f5c542', glint: true, hair: '#3b2a1e', angry: true, armour: { c: '#dde4ee', dark: '#8a97ab', shine: true }, lower: '#5c616b', prop: 'lance', pennant: '#2f5d8a', shield: { c: '#2f5d8a', mark: 'cross', markC: '#f5c542', shape: 'heater' } }) },
  ]],
  ['En el camino', 'pastor', 'Los Pastores', 'Shepherds with slings (Area 4).', [
    { label: 'Pastor', s: person({ hat: 'brim', hatC: '#c9b48a', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'stubble', top: '#c9b48a', vest: '#e8dcc0', vestFur: true, shirt: '#c9b48a', lower: '#6b5a3a', prop: 'crook' }) },
  ]],
  ['En el camino', 'galeote', 'Los Galeotes', 'Chained prisoners; each has an emotion portrait (Area 5).', [
    { label: 'Galeote', s: person({ hair: '#3b2a1e', hairStyle: 'curly', beard: '#3b2a1e', beardStyle: 'stubble', top: '#9a8f7a', lower: '#7a6f5a', feet: '#6a5a48', belt: '#5a4a3a', chains: true, ironCollar: true }) },
    { label: 'Guardia', s: person({ hat: 'morion', hatC: '#8a8f98', hair: '#3b2a1e', beard: '#3b2a1e', beardStyle: 'short', top: '#2f4a7a', sash: '#c43a2e', belt: GOLD, lower: '#2a2a3a', feet: '#2a1d17', prop: 'musket' }) },
  ]],
  ['En el camino', 'labradoras', 'Las Labradoras & Dulcinea', 'Farm girls of El Toboso; Dulcinea exists only as Quijote imagines her (Area 6).', [
    { label: 'Labradora', s: person({ hat: 'ribbon', hatC: '#e85a8a', hair: '#3b2a1e', hairStyle: 'braid', skin: '#d9a47a', blush: true, top: '#c9b48a', lower: '#8a6a3a', skirt: true, apron: '#e8dcc0', prop: 'basket' }) },
    { label: 'Dulcinea (imagined)', s: person({ hat: 'flowers', hair: '#f5c542', hairStyle: 'long', blush: true, smile: true, top: '#f2b8c8', ruff: true, belt: GOLD, lower: '#f2b8c8', skirt: true, flare: 5, hem: GOLD }) },
  ]],
  ['En el camino', 'impresor', 'El Impresor', 'Barcelona printer — printing Don Quijote itself (Area 7).', [
    { label: 'Impresor', s: person({ hat: 'cap', hatC: '#5a4632', hair: '#5a3a22', glasses: true, top: '#efe3c8', cuffs: '#2a2a3a', lower: '#4a3b2a', apron: '#3a3a44', prop: 'inkballs' }) },
  ]],
  ['Enemigos', 'ratones', 'Ratones & Libros voladores', 'Tutorial enemies in the library cellar (Area 1).', [
    { label: 'ratón', s: mouse(false) }, { label: 'Quijote view', s: mouse(true) }, { label: 'libro', s: flyingBook(false) }, { label: 'Quijote view', s: flyingBook(true) },
  ]],
  ['Enemigos', 'ovejas', 'Los Ejércitos', 'Sheep with paint marks = coloured armies (Area 4).', [
    { label: 'oveja roja', s: sheep('#c43a2e') }, { label: 'oveja azul', s: sheep('#2f6ab0') }, { label: 'oveja amarilla', s: sheep('#e8b82a') },
    { label: 'Quijote view', s: person({ hat: 'helm', hatC: '#8a8f98', plume: '#c43a2e', armour: { c: '#8a8f98', dark: '#4a4f58', tabard: { c: '#c43a2e', mark: '#f5c542' } }, lower: '#5c616b', prop: 'lance', pennant: '#c43a2e' }) },
  ]],
  ['Enemigos', 'cuervos', 'Los Cuervos', 'Field pests on the open road (Areas 3–5): swoop in pairs — ¡Agáchate!', [
    { label: 'el cuervo', s: crow() },
  ]],
  ['Enemigos', 'freston', 'El Encantador Frestón', 'Imaginary enchanter Quijote blames for everything. Never fought.', [
    { label: 'Frestón', s: freston() },
  ]],
];

function blancaLuna(o = {}) {
  return person({
    dir: o.dir, step: o.step, headRy: 7.5, torsoH: 13, legLen: 12, width: 7,
    hat: 'helm', hatC: '#e8eef5', plume: '#ffffff',
    armour: { c: '#e8eef5', dark: '#a9b8c9', shine: true, tabard: { c: '#2c4a7a', mark: '#f7f3d0' } },
    lower: '#a9b8c9', feet: '#8a97ab', prop: 'lance', pennant: '#2c4a7a',
    shield: { c: '#2c4a7a', rim: '#e8eef5', mark: 'moon' },
  });
}

const GINES = (o = {}) => person({ hair: '#1f1a16', hairStyle: 'curly', squint: true, angry: true, top: '#8a5a5a', lower: '#5a4a3a', belt: '#3a2a20', ...o });
const BOSSES = [
  { name: 'El Gigante Briareo / el molino', area: 'Area 3 boss', sprites: [{ label: 'Sancho view', s: windmill() }, { label: 'Quijote view', s: giant() }] },
  { name: 'Ginés de Pasamonte', area: 'Area 5 boss — hides among the prisoners in disguise', sprites: [
    { label: 'Ginés', s: GINES({ ironCollar: true, chains: true }) },
    { label: 'disguise: guardia', s: GINES({ hat: 'morion', hatC: '#8a8f98', top: '#2f4a7a', belt: GOLD, lower: '#2a2a3a', prop: 'musket' }) },
    { label: 'disguise: Maese Pedro', s: GINES({ hat: 'brim', hatC: '#2f6a3a', eyepatch: '#2f8a4a', top: '#6b2a6b', vest: '#c9a227', shirt: '#efe3c8', prop: 'puppet' }) },
  ] },
  { name: 'El Caballero de la Blanca Luna', area: 'Area 7 final boss', sprites: [
    { label: 'on foot', s: blancaLuna() },
    { label: 'mounted', s: mounted(horse({ coat: '#eef2f6', mane: '#c9d2dc', proud: true, cap: { c: '#2c4a7a', trim: '#e8eef5' } }), blancaLuna({ dir: 'side' }), { leg: '#a9b8c9', greave: '#e8eef5', boot: '#8a97ab' }) },
  ] },
];
