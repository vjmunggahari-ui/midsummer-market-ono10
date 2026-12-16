// The six postcards. Each painter draws one 560x360 picture; `v` is 0 for the
// left panel and 1 for the right, and the only branches on `v` are the seven
// differences listed beside the painter. `t` animates flags, water and wings;
// screenshot mode passes a fixed t so renders are byte-stable.

import { sky, circ, ell, rect, rrect, poly, line, ring, text, shadow, cloud, bird, tree, flower, bunting, cat, person, balloon, windowPane, speckle, star, lampPost, rng } from './art.js';

export const PW = 560;
export const PH = 360;

function cobbles(c, y, seed) {
  const r = rng(seed);
  for (let row = 0; row < 4; row++) {
    for (let x = -10 + (row % 2) * 22; x < PW + 20; x += 44) {
      ell(c, x + r() * 6, y + row * 16, 20, 6.5, row % 2 ? 'rgba(120,90,70,0.20)' : 'rgba(255,240,220,0.20)');
    }
  }
}

function stall(c, x, y, w, awnA, awnB, goods, sign) {
  rect(c, x, y, 7, 92, '#7a5230');
  rect(c, x + w - 7, y, 7, 92, '#7a5230');
  rrect(c, x - 6, y + 52, w + 12, 44, 4, '#8d6238');
  rect(c, x - 6, y + 52, w + 12, 8, '#a9764a');
  for (let i = 0; i < 6; i++) {
    const gx = x + 12 + i * ((w - 20) / 6);
    circ(c, gx, y + 44, 9, goods[i % goods.length]);
    circ(c, gx + 8, y + 48, 7, goods[(i + 2) % goods.length]);
    circ(c, gx - 3, y + 38, 6, goods[(i + 1) % goods.length]);
  }
  for (let i = 0; i < 8; i++) {
    const sx = x - 12 + i * ((w + 24) / 8);
    poly(c, [[sx, y - 26], [sx + (w + 24) / 8, y - 26], [sx + (w + 24) / 8 - 4, y + 2], [sx + 4, y + 2]], i % 2 ? awnB : awnA);
    circ(c, sx + (w + 24) / 16, y + 3, (w + 24) / 16, i % 2 ? awnB : awnA);
  }
  const signW = Math.max(88, sign.length * 9.6);
  rrect(c, x + w / 2 - signW / 2, y + 66, signW, 22, 5, '#fff6e0');
  text(c, sign, x + w / 2, y + 78, 12.5, '#6d4c2f', 'center', 800);
}

function paintMarket(c, v, t) {
  sky(c, PW, PH, [[0, '#7ec8f7'], [0.55, '#cdeffd'], [1, '#fff3d6']]);
  circ(c, 66, 54, 30, '#ffd94d');
  circ(c, 66, 54, 40, 'rgba(255,217,77,0.25)');
  cloud(c, 170, 48, 0.9); cloud(c, 420, 36, 0.7); cloud(c, 520, 74, 0.55);
  bird(c, 150, 84, 1); bird(c, 196, 66, 0.8);
  if (!v) bird(c, 238, 96, 0.9); // diff: third bird
  // rooftops behind
  const roofs = [['#f6c177', '#c65d3b', 0], ['#f9dcb8', '#a34a5e', 96], ['#f3b8a6', '#7d4a6e', 372], ['#fbe3b9', '#c65d3b', 462]];
  for (const [wall, roof, x] of roofs) {
    rect(c, x, 128, 98, 150, wall);
    poly(c, [[x - 8, 132], [x + 49, 92], [x + 106, 132]], roof);
  }
  windowPane(c, 24, 158, 24, 34, false); windowPane(c, 122, 158, 24, 34, true);
  windowPane(c, 398, 158, 24, 34, false);
  windowPane(c, 492, 158, 24, 34, v === 1); // diff: lit window
  // clock tower centre
  rect(c, 244, 96, 72, 190, '#f7e3bb');
  poly(c, [[236, 100], [280, 44], [324, 100]], '#2a7f7f');
  circ(c, 280, 40, 7, '#ffd94d');
  circ(c, 280, 138, 27, '#fffaf0');
  ring(c, 280, 138, 27, '#6d4c2f', 4);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    circ(c, 280 + Math.cos(a) * 21, 138 + Math.sin(a) * 21, i % 3 ? 1.6 : 2.6, '#6d4c2f');
  }
  const hourA = v ? -0.5 : -2.1; // diff: clock hands
  line(c, 280, 138, 280 + Math.cos(hourA) * 14, 138 + Math.sin(hourA) * 14, '#37474f', 4);
  line(c, 280, 138, 280 + Math.cos(-1.1) * 19, 138 + Math.sin(-1.1) * 19, '#37474f', 3);
  circ(c, 280, 138, 3.4, '#c65d3b');
  rrect(c, 262, 196, 36, 54, 16, '#7a5230');
  circ(c, 290, 224, 3, '#ffd94d');
  bunting(c, 6, 118, 244, 108, 42, ['#ef476f', '#ffd166', '#06d6a0', '#118ab2'], 10, t);
  bunting(c, 316, 108, 554, 118, 42, ['#118ab2', '#ef476f', '#ffd166', '#06d6a0'], 10, t + 2);
  // ground
  rect(c, 0, 278, PW, 82, '#e8c39a');
  cobbles(c, 292, 41);
  tree(c, 36, 292, 0.85); tree(c, 528, 296, 0.75);
  // stalls (left awning stripe is a difference)
  stall(c, 52, 196, 150, '#ef476f', v ? '#7b2d8b' : '#fff6e0', ['#ff8c42', '#ffd166', '#ef476f', '#06d6a0'], 'PEACHES');
  stall(c, 356, 196, 150, '#118ab2', '#fff6e0', ['#ffb703', '#fb8500', '#ffe5b4', '#e07a5f'], v ? 'JAM & MONEY' : 'JAM & HONEY');
  // crates, pots, people
  rrect(c, 214, 292, 40, 30, 3, '#a9764a'); rrect(c, 220, 268, 34, 26, 3, '#bc8654');
  for (let i = 0; i < 5; i++) circ(c, 224 + i * 7, 266, 6, ['#ef476f', '#ffd166', '#ff8c42'][i % 3]);
  person(c, 282, 330, 1, '#f2c29b', '#2a9d8f', '#ffd166');
  person(c, 322, 334, 0.92, '#c68863', '#ef476f', null);
  person(c, 150, 338, 0.85, '#8d5a3b', '#118ab2', '#fff6e0');
  // balloon bunch right
  balloon(c, 512, 150, 0.9, '#ef476f');
  balloon(c, 486, 132, 0.85, '#ffd166');
  if (!v) balloon(c, 462, 158, 0.8, '#7b2d8b'); // diff: purple balloon
  balloon(c, 498, 176, 0.75, '#06d6a0');
  // sunflowers + cat
  for (const [x, y] of [[66, 318], [88, 330], [478, 326]]) {
    line(c, x, y + 22, x, y, '#2e7d4f', 3.4);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ell(c, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 6, 3.6, '#ffcf3f', a);
    }
    circ(c, x, y, 6.5, '#6d4c2f');
  }
  cat(c, 404, 336, 1, '#5b6b7a', { bow: v ? '#ef476f' : null }); // diff: cat bow
  speckle(c, 7, 0, 300, PW, 56, 60, ['#ef476f', '#ffd166', '#06d6a0', '#ffffff'], 1.8);
}

function paintGlasshouse(c, v, t) {
  sky(c, PW, PH, [[0, '#dff6e3'], [0.6, '#f4ffe8'], [1, '#e6f4d7']]);
  // glass panes
  c.strokeStyle = 'rgba(90,140,120,0.35)'; c.lineWidth = 3;
  for (let x = 0; x <= PW; x += 70) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x - 40, 150); c.stroke(); }
  for (let y = 36; y < 170; y += 42) { c.beginPath(); c.moveTo(0, y); c.lineTo(PW, y - 18); c.stroke(); }
  circ(c, 500, 44, 26, 'rgba(255,224,130,0.8)');
  rect(c, 0, 292, PW, 68, '#cfe3b8');
  for (let x = 0; x < PW; x += 56) rect(c, x, 292, 28, 68, 'rgba(140,170,110,0.35)');
  // back shelves
  for (const y of [150, 216]) {
    rect(c, 26, y, 508, 8, '#8d6238');
    const r = rng(y);
    for (let x = 44; x < 520; x += 42) {
      const h = 22 + r() * 20;
      poly(c, [[x - 11, y], [x + 11, y], [x + 8, y - 16], [x - 8, y - 16]], ['#c96f4a', '#a8573c', '#d98e5f'][Math.floor(r() * 3)]);
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + (r() - 0.5) * 1.7;
        ell(c, x + Math.cos(a) * h * 0.55, y - 16 + Math.sin(a) * h * 0.55, 11, 5, ['#2e7d4f', '#3c9a5f', '#57b96f'][i % 3], a);
      }
      if (r() > 0.55) flower(c, x + (r() - 0.5) * 16, y - 16 - h * 0.5, 0.85, ['#ef476f', '#ffd166', '#c77dff'][Math.floor(r() * 3)]);
    }
  }
  // hanging baskets + lantern (diff: glow)
  for (const x of [110, 280, 450]) {
    line(c, x, 0, x, 52, 'rgba(90,70,40,0.7)', 2);
    poly(c, [[x - 26, 66], [x + 26, 66], [x + 16, 88], [x - 16, 88]], '#a9764a');
    for (let i = 0; i < 7; i++) ell(c, x - 22 + i * 7.5, 58 - Math.abs(i - 3) * -2, 9, 6, i % 2 ? '#3c9a5f' : '#57b96f', i * 0.5);
    for (let i = 0; i < 4; i++) flower(c, x - 18 + i * 12, 52, 0.8, '#ff8fab');
  }
  lampPost(c, 516, 292, 0.95, v === 0);
  // monstera left (diff: one leaf)
  poly(c, [[52, 330], [118, 330], [108, 282], [62, 282]], '#b56545');
  rect(c, 56, 274, 58, 12, '#c96f4a');
  const leaves = [[85, 232, -0.4], [58, 252, -0.9], [114, 250, 0.7], [85, 208, 0.1]];
  leaves.forEach(([x, y, rot], i) => {
    if (v && i === 3) return;
    line(c, 85, 282, x, y + 16, '#2e7d4f', 3.4);
    ell(c, x, y, 26, 17, i % 2 ? '#2e7d4f' : '#35945c', rot);
    ell(c, x, y, 17, 10, 'rgba(255,255,255,0.14)', rot);
  });
  // orchid centre (diff: bloom colour)
  poly(c, [[252, 334], [306, 334], [298, 296], [260, 296]], '#7d4a6e');
  for (let i = 0; i < 5; i++) ell(c, 262 + i * 9, 292, 13, 6, '#3c9a5f', -0.7 + i * 0.35);
  c.strokeStyle = '#2e7d4f'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(279, 298); c.quadraticCurveTo(272, 240, 296, 206); c.stroke();
  for (let i = 0; i < 5; i++) flower(c, 284 + i * 7, 232 - i * 9, 1.15, v ? '#ffffff' : '#ff5d8f', '#ffd94d');
  // butterflies (diff: one changes colour)
  const wing = (x, y, col, s) => {
    const f = 0.65 + Math.abs(Math.sin(t * 6 + x)) * 0.35;
    ell(c, x - 8 * s * f, y - 4 * s, 8 * s, 5.5 * s, col, -0.6);
    ell(c, x + 8 * s * f, y - 4 * s, 8 * s, 5.5 * s, col, 0.6);
    ell(c, x - 6 * s * f, y + 5 * s, 6 * s, 4.5 * s, col, 0.5);
    ell(c, x + 6 * s * f, y + 5 * s, 6 * s, 4.5 * s, col, -0.5);
    ell(c, x, y, 2.2 * s, 7 * s, '#37474f');
  };
  wing(206, 98, v ? '#118ab2' : '#ff8c42', 1.15);
  wing(392, 128, '#c77dff', 0.9);
  wing(330, 76, '#ffd166', 0.75);
  // sign + thermometer (diff: needle)
  rrect(c, 356, 238, 104, 34, 6, '#fff6e0');
  text(c, v ? 'FERN' : 'FERNS', 408, 256, 19, '#2e7d4f', 'center', 800);
  rrect(c, 150, 238, 20, 62, 10, '#fffaf0');
  circ(c, 160, 292, 9, '#ef476f');
  rect(c, 157.5, v ? 262 : 248, 5, v ? 30 : 44, '#ef476f');
  // watering can (diff: colour) + cat
  const can = v ? '#118ab2' : '#e63946';
  rrect(c, 442, 302, 46, 34, 7, can);
  poly(c, [[488, 310], [516, 292], [522, 300], [492, 322]], can);
  c.strokeStyle = can; c.lineWidth = 5;
  c.beginPath(); c.arc(465, 302, 16, Math.PI, 0); c.stroke();
  cat(c, 196, 340, 0.95, '#f4a259');
  speckle(c, 11, 0, 306, PW, 50, 70, ['#ffffff', '#ffd166', '#ff8fab'], 1.7);
}

function paintObservatory(c, v, t) {
  sky(c, PW, PH, [[0, '#1b2450'], [0.55, '#3a4478'], [0.82, '#b56576'], [1, '#e88ca0']]);
  const r = rng(99);
  for (let i = 0; i < 130; i++) {
    const x = r() * PW, y = r() * 210, s = r();
    circ(c, x, y, s * 1.7 + 0.4, `rgba(255,255,255,${0.35 + s * 0.6})`);
  }
  // constellation (diff: extra star)
  const cons = [[92, 66], [126, 48], [160, 70], [188, 44], [216, 78]];
  c.strokeStyle = 'rgba(190,220,255,0.55)'; c.lineWidth = 1.4;
  c.beginPath(); cons.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke();
  cons.forEach(([x, y]) => star(c, x, y, 5, '#ffeeb0'));
  if (v) star(c, 142, 96, 6, '#ffeeb0');
  // ringed planet (diff: ring)
  circ(c, 356, 72, 17, '#e8b4d8');
  ell(c, 350, 66, 7, 4, 'rgba(255,255,255,0.5)', -0.4);
  if (!v) {
    c.strokeStyle = '#ffd9a0'; c.lineWidth = 4.5;
    c.beginPath(); c.ellipse(356, 74, 32, 9, -0.32, 0, Math.PI * 2); c.stroke();
    circ(c, 356, 72, 17, '#e8b4d8');
    ell(c, 350, 66, 7, 4, 'rgba(255,255,255,0.5)', -0.4);
  }
  // moon (diff: phase)
  circ(c, 492, 62, 26, '#fdf3d8');
  if (v) circ(c, 506, 54, 22, '#232c5c');
  circ(c, 484, 54, 4.5, 'rgba(190,170,130,0.55)');
  circ(c, 498, 74, 3.4, 'rgba(190,170,130,0.55)');
  // hills + ground
  poly(c, [[0, 268], [110, 224], [230, 262], [360, 218], [470, 256], [560, 232], [560, 360], [0, 360]], '#2c355e');
  poly(c, [[0, 306], [160, 278], [340, 302], [560, 282], [560, 360], [0, 360]], '#232a4a');
  for (const [x, s] of [[40, 1], [84, 0.75], [478, 0.9], [522, 1.1]]) {
    poly(c, [[x - 17 * s, 310], [x, 252 * s + 40], [x + 17 * s, 310]], '#1d4a3a');
    poly(c, [[x - 13 * s, 282], [x, 236 * s + 40], [x + 13 * s, 282]], '#256149');
    rect(c, x - 3 * s, 308, 6 * s, 14, '#4a3525');
  }
  // observatory building + dome
  rect(c, 196, 196, 168, 118, '#e8ddcb');
  rect(c, 196, 196, 168, 10, '#cbb894');
  c.fillStyle = '#7fb3c8';
  c.beginPath(); c.arc(280, 198, 74, Math.PI, 0); c.fill();
  c.strokeStyle = 'rgba(40,70,90,0.4)'; c.lineWidth = 2.4;
  for (const dx of [-48, -24, 0, 24, 48]) {
    c.beginPath(); c.arc(280, 198, 74, Math.PI, 0); c.stroke();
    line(c, 280 + dx, 198 - Math.sqrt(Math.max(0, 74 * 74 - dx * dx)), 280 + dx, 198, 'rgba(40,70,90,0.35)', 2);
  }
  poly(c, [[296, 140], [352, 104], [362, 116], [308, 152]], '#37474f'); // telescope slit scope
  circ(c, 358, 110, 9, '#263238');
  line(c, 280, 124, 280, 96, '#5d4037', 3.4);
  poly(c, [[280, 96], [306, 103], [280, 112]], v ? '#06d6a0' : '#ef476f'); // diff: flag
  windowPane(c, 222, 226, 26, 36, true, '#5d4037');
  windowPane(c, 312, 226, 26, 36, v === 0, '#5d4037'); // diff: lit window
  rrect(c, 264, 258, 34, 56, 15, '#6d4c2f');
  circ(c, 291, 288, 3, '#ffd94d');
  // owl on branch (diff: eyes)
  line(c, 398, 238, 462, 226, '#4a3525', 6);
  ell(c, 434, 206, 17, 21, '#8d6238');
  ell(c, 434, 212, 11, 14, '#e8d3ae');
  poly(c, [[420, 190], [424, 178], [430, 188]], '#8d6238');
  poly(c, [[448, 190], [444, 178], [438, 188]], '#8d6238');
  if (v) {
    line(c, 422, 200, 430, 200, '#263238', 2.6);
    line(c, 438, 200, 446, 200, '#263238', 2.6);
  } else {
    circ(c, 426, 200, 5.4, '#fff'); circ(c, 442, 200, 5.4, '#fff');
    circ(c, 426, 200, 2.8, '#263238'); circ(c, 442, 200, 2.8, '#263238');
  }
  poly(c, [[430, 207], [438, 207], [434, 213]], '#ffb703');
  // path, lamps, cat, fireflies
  poly(c, [[266, 360], [280, 314], [294, 314], [316, 360]], 'rgba(240,220,180,0.5)');
  lampPost(c, 150, 330, 0.9, true);
  lampPost(c, 420, 334, 0.9, true);
  cat(c, 186, 342, 0.95, '#3d405b', { bow: v ? '#ffd166' : null }); // diff: bow
  const rf = rng(5);
  for (let i = 0; i < 26; i++) {
    const x = rf() * PW, y = 240 + rf() * 100;
    circ(c, x + Math.sin(t * 1.4 + i) * 3, y, 1.9, 'rgba(255,240,150,0.9)');
  }
}

export const LEVELS_A = [
  {
    id: 'market', name: 'Midsummer Market', sub: 'Postcard 1 · festival morning', paint: paintMarket,
    diffs: [
      { x: 238, y: 96, r: 26, label: 'A third bird has flown away' },
      { x: 504, y: 175, r: 30, label: 'A window has lit up' },
      { x: 280, y: 138, r: 34, label: 'The tower clock tells a new time' },
      { x: 127, y: 184, r: 44, label: 'The peach awning turned plum' },
      { x: 431, y: 274, r: 52, label: 'Honey became money' },
      { x: 462, y: 158, r: 34, label: 'The purple balloon is gone' },
      { x: 398, y: 318, r: 34, label: 'The cat gained a bow' },
    ],
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', sub: 'Postcard 2 · orchids & ferns', paint: paintGlasshouse,
    diffs: [
      { x: 206, y: 98, r: 34, label: 'The butterfly changed colour' },
      { x: 516, y: 198, r: 36, label: 'The lamp went out' },
      { x: 85, y: 208, r: 38, label: 'A monstera leaf is missing' },
      { x: 292, y: 214, r: 40, label: 'The orchid blooms turned white' },
      { x: 408, y: 256, r: 46, label: 'One fern lost its S' },
      { x: 160, y: 268, r: 34, label: 'The thermometer fell' },
      { x: 465, y: 314, r: 42, label: 'The watering can turned blue' },
    ],
  },
  {
    id: 'observatory', name: 'Rooftop Observatory', sub: 'Postcard 3 · first stars', paint: paintObservatory,
    diffs: [
      { x: 142, y: 82, r: 40, label: 'A new star joined the constellation' },
      { x: 356, y: 72, r: 42, label: 'The planet lost its ring' },
      { x: 492, y: 62, r: 38, label: 'The moon changed phase' },
      { x: 292, y: 104, r: 34, label: 'The dome flag turned green' },
      { x: 325, y: 244, r: 34, label: 'A window went dark' },
      { x: 434, y: 204, r: 38, label: 'The owl fell asleep' },
      { x: 180, y: 324, r: 34, label: 'The cat gained a bow' },
    ],
  },
];
