// Postcards 4-6: the seaside bakery, the alpine station and the coral
// atelier. Same contract as scenes.js: `v` branches only at the seven
// listed differences, everything else paints identically on both panels.

import { sky, circ, ell, rect, rrect, poly, line, ring, text, shadow, cloud, bird, tree, flower, bunting, cat, person, windowPane, speckle, star, lampPost, rng } from './art.js';
import { PW, PH } from './scenes.js';

function paintBakery(c, v, t) {
  sky(c, PW, PH, [[0, '#ffe8c9'], [0.7, '#fff3e0'], [1, '#ffe0bd']]);
  // wallpaper stripes + wainscot
  for (let x = 0; x < PW; x += 36) rect(c, x, 0, 18, 252, 'rgba(232,140,90,0.13)');
  rect(c, 0, 252, PW, 108, '#b56545');
  for (let x = 0; x < PW; x += 70) rect(c, x, 252, 4, 108, 'rgba(90,50,30,0.35)');
  rect(c, 0, 246, PW, 8, '#8d4f33');
  // big arched window to the sea (diff: sail colour)
  rrect(c, 36, 36, 168, 176, 80, '#7fb3c8');
  c.save();
  c.beginPath(); c.roundRect(36, 36, 168, 176, 80); c.clip();
  rect(c, 36, 36, 168, 92, '#aee3f7');
  circ(c, 176, 66, 17, '#ffd94d');
  cloud(c, 88, 66, 0.55);
  rect(c, 36, 128, 168, 84, '#2a9d8f');
  for (let i = 0; i < 7; i++) {
    c.strokeStyle = 'rgba(255,255,255,0.65)'; c.lineWidth = 2.2;
    c.beginPath();
    c.arc(52 + i * 24, 150 + (i % 3) * 18, 9, Math.PI * 1.05, Math.PI * 1.95);
    c.stroke();
  }
  poly(c, [[104, 150], [140, 150], [132, 162], [112, 162]], '#6d4c2f');
  line(c, 122, 150, 122, 106, '#6d4c2f', 3);
  poly(c, [[124, 108], [124, 146], [146, 146]], v ? '#ef476f' : '#ffffff');
  poly(c, [[120, 114], [120, 146], [104, 146]], '#ffd166');
  bird(c, 70, 92, 0.8); bird(c, 168, 102, 0.65);
  c.restore();
  c.strokeStyle = '#8d6238'; c.lineWidth = 7;
  c.beginPath(); c.roundRect(36, 36, 168, 176, 80); c.stroke();
  line(c, 120, 40, 120, 212, '#8d6238', 5);
  // shelves with jars (diff: one jar missing)
  for (const y of [92, 152]) {
    rect(c, 238, y, 286, 8, '#8d6238');
    const r = rng(y * 3);
    for (let i = 0; i < 7; i++) {
      if (v && y === 92 && i === 4) continue;
      const x = 258 + i * 40;
      rrect(c, x, y - 34, 26, 34, 6, ['#ffd9a0', '#ffb4a2', '#b7e4c7', '#ffc8dd'][i % 4]);
      rect(c, x + 2, y - 40, 22, 8, '#6d4c2f');
      circ(c, x + 13, y - 17, 6, 'rgba(255,255,255,0.55)');
      if (r() > 0.5) flower(c, x + 13, y - 17, 0.6, '#ef476f');
    }
  }
  // menu board (diff: price)
  rrect(c, 404, 176, 128, 66, 8, '#37474f');
  text(c, 'TODAY', 468, 192, 14, '#ffd166', 'center', 800);
  text(c, 'sourdough', 468, 210, 14, '#ffffff');
  text(c, v ? '9 coins' : '6 coins', 468, 228, 14, '#ffffff');
  // counter with cakes (diff: cherry)
  rrect(c, 226, 252, 310, 76, 8, '#8d6238');
  rect(c, 226, 252, 310, 12, '#a9764a');
  rrect(c, 240, 196, 150, 58, 10, 'rgba(210,240,250,0.55)');
  for (let i = 0; i < 3; i++) {
    const x = 262 + i * 46;
    ell(c, x, 246, 19, 5, '#ffffff');
    rrect(c, x - 15, 224, 30, 22, 5, ['#ff8fab', '#ffd166', '#90e0c0'][i]);
    ell(c, x, 224, 15, 6, '#fff6e0');
    if (!(v && i === 1)) circ(c, x, 216, 5, '#d90429');
  }
  // croissant basket + bread loaves
  poly(c, [[66, 292], [150, 292], [138, 332], [78, 332]], '#a9764a');
  for (let i = 0; i < 4; i++) {
    ell(c, 84 + i * 18, 288, 13, 8, '#e8a94e', -0.3 + i * 0.2);
    ell(c, 84 + i * 18, 288, 7, 4, '#c97e2c', -0.3 + i * 0.2);
  }
  for (let i = 0; i < 3; i++) {
    ell(c, 448 + i * 34, 246, 17, 9, '#d98e4a');
    line(c, 440 + i * 34, 241, 456 + i * 34, 241, '#b5651d', 2.4);
  }
  // pendant lamps (diff: one dark)
  for (const [x, on] of [[120, true], [300, v === 0], [470, true]]) {
    line(c, x, 0, x, 30, '#5d4037', 2.6);
    if (on) {
      const g = c.createRadialGradient(x, 52, 2, x, 52, 44);
      g.addColorStop(0, 'rgba(255,224,130,0.75)'); g.addColorStop(1, 'rgba(255,224,130,0)');
      c.fillStyle = g; c.beginPath(); c.arc(x, 52, 44, 0, Math.PI * 2); c.fill();
    }
    poly(c, [[x - 20, 52], [x + 20, 52], [x + 9, 30], [x - 9, 30]], '#2a7f7f');
    circ(c, x, 54, 6, on ? '#ffe082' : '#b0bec5');
  }
  // baker + cat (diff: hat stripe / bow)
  person(c, 196, 336, 1.05, '#c68863', '#ffffff', null);
  rrect(c, 184, 262, 24, 14, 6, '#ffffff');
  ell(c, 196, 260, 15, 8, '#ffffff');
  if (v) rect(c, 184, 268, 24, 5, '#ef476f');
  cat(c, 512, 344, 0.9, '#e8913a');
  // bunting + clock (diff: hands) is the seventh: wall clock left of menu
  circ(c, 262, 196, 0, '#fff');
  circ(c, 356, 196, 17, '#fffaf0');
  ring(c, 356, 196, 17, '#6d4c2f', 3.4);
  const a = v ? 0.6 : -1.9;
  line(c, 356, 196, 356 + Math.cos(a) * 9, 196 + Math.sin(a) * 9, '#37474f', 3);
  line(c, 356, 196, 356, 184, '#37474f', 2.4);
  bunting(c, 210, 24, 380, 18, 26, ['#ef476f', '#ffd166', '#06d6a0'], 7, t);
  speckle(c, 21, 0, 300, PW, 54, 40, ['rgba(255,255,255,0.5)'], 1.6);
}

function paintAlpine(c, v, t) {
  sky(c, PW, PH, [[0, '#8ec9ee'], [0.6, '#d8f0fd'], [1, '#fff6e8']]);
  circ(c, 506, 50, 26, '#ffd94d');
  cloud(c, 120, 44, 0.8); cloud(c, 330, 34, 0.6);
  // mountains
  const peak = (x, w, h, col) => {
    poly(c, [[x - w / 2, 240], [x, 240 - h], [x + w / 2, 240]], col);
    poly(c, [[x - w * 0.17, 240 - h * 0.66], [x, 240 - h], [x + w * 0.17, 240 - h * 0.66], [x + w * 0.07, 240 - h * 0.74], [x, 240 - h * 0.64], [x - w * 0.07, 240 - h * 0.74]], '#ffffff');
  };
  peak(90, 230, 168, '#7d93b2');
  peak(280, 270, 196, '#68809f');
  peak(478, 240, 158, '#7d93b2');
  // pines
  for (const [x, y, s] of [[36, 268, 1], [78, 282, 0.8], [500, 274, 0.95], [536, 288, 0.75], [150, 262, 0.65]]) {
    poly(c, [[x - 18 * s, y], [x, y - 62 * s], [x + 18 * s, y]], '#1d5c43');
    poly(c, [[x - 14 * s, y - 30 * s], [x, y - 82 * s], [x + 14 * s, y - 30 * s]], '#27795a');
    poly(c, [[x - 8 * s, y - 62 * s], [x, y - 82 * s], [x + 8 * s, y - 62 * s]], '#ffffff');
    rect(c, x - 3 * s, y, 6 * s, 12 * s, '#5d4037');
  }
  // station house (diff: sign text, window)
  rect(c, 356, 196, 150, 92, '#f3e2c2');
  poly(c, [[346, 200], [431, 156], [516, 200]], '#8d4f33');
  poly(c, [[346, 200], [431, 156], [516, 200], [500, 200], [431, 168], [362, 200]], '#ffffff');
  rect(c, 372, 158, 16, 34, '#a8573c'); // chimney (diff: smoke)
  if (!v) { circ(c, 380, 146, 8, 'rgba(255,255,255,0.92)'); circ(c, 392, 132, 11, 'rgba(255,255,255,0.85)'); circ(c, 408, 116, 14, 'rgba(255,255,255,0.75)'); }
  rrect(c, 378, 206, 106, 24, 5, '#37474f');
  text(c, v ? 'ALPINE' : 'ALPINA', 431, 219, 16, '#ffd166', 'center', 800);
  windowPane(c, 374, 244, 26, 32, true);
  windowPane(c, 462, 244, 26, 32, v === 0);
  rrect(c, 416, 244, 30, 44, 12, '#6d4c2f');
  // snow ground + platform
  rect(c, 0, 286, PW, 74, '#ffffff');
  ell(c, 90, 330, 120, 26, '#eaf4fc'); ell(c, 440, 340, 150, 28, '#eaf4fc');
  rect(c, 0, 300, PW, 10, '#c9d6e2');
  // train (diff: carriage colour, smoke, headlamp)
  const trainY = 252;
  rrect(c, 30, trainY, 128, 44, 10, '#c0392b');
  rrect(c, 30, trainY - 26, 52, 30, 6, '#922b21');
  windowPane(c, 42, trainY - 20, 30, 20, true, '#5d4037');
  rect(c, 118, trainY - 34, 16, 36, '#37474f');
  const puff = (x, y, r) => circ(c, x, y, r, 'rgba(255,255,255,0.92)');
  puff(126, trainY - 48, 10); puff(140, trainY - 64, 13);
  if (!v) puff(160, trainY - 82, 16);
  circ(c, 158, trainY + 16, 8, v ? '#90a4ae' : '#ffe082');
  if (!v) {
    const g = c.createRadialGradient(158, trainY + 16, 2, 158, trainY + 16, 34);
    g.addColorStop(0, 'rgba(255,224,130,0.7)'); g.addColorStop(1, 'rgba(255,224,130,0)');
    c.fillStyle = g; c.beginPath(); c.arc(158, trainY + 16, 34, 0, Math.PI * 2); c.fill();
  }
  const carCols = ['#2471a3', v ? '#7b2d8b' : '#229954'];
  carCols.forEach((col, i) => {
    const x = 168 + i * 96;
    rrect(c, x, trainY - 6, 88, 50, 8, col);
    rect(c, x, trainY - 14, 88, 10, '#ffffff');
    for (let wI = 0; wI < 3; wI++) windowPane(c, x + 10 + wI * 27, trainY + 6, 19, 22, true, '#37474f');
  });
  for (const x of [52, 96, 140, 192, 240, 288, 336]) {
    circ(c, x, trainY + 50, 11, '#263238');
    circ(c, x, trainY + 50, 4.5, '#90a4ae');
  }
  rect(c, 0, trainY + 60, PW, 5, '#78909c');
  for (let x = 6; x < PW; x += 26) rect(c, x, trainY + 58, 14, 9, '#8d6238');
  // snowman (diff: scarf) + skier + cat
  circ(c, 492, 330, 17, '#ffffff'); circ(c, 492, 304, 12, '#ffffff');
  circ(c, 488, 301, 1.8, '#263238'); circ(c, 496, 301, 1.8, '#263238');
  poly(c, [[492, 305], [506, 308], [492, 310]], '#fb8500');
  if (!v) { rrect(c, 480, 313, 24, 7, 3, '#e63946'); rect(c, 498, 318, 7, 16, '#e63946'); }
  person(c, 96, 348, 0.85, '#f2c29b', '#118ab2', '#ef476f');
  line(c, 74, 352, 122, 352, '#37474f', 3);
  cat(c, 402, 346, 0.85, '#5b6b7a');
  lampPost(c, 330, 344, 0.85, true);
  speckle(c, 31, 0, 0, PW, 240, 90, ['rgba(255,255,255,0.9)'], 2);
}

function paintCoral(c, v, t) {
  sky(c, PW, PH, [[0, '#0b5e7a'], [0.55, '#12809e'], [1, '#1aa6b7']]);
  // god rays
  for (let i = 0; i < 5; i++) {
    poly(c, [[60 + i * 110, 0], [104 + i * 110, 0], [150 + i * 110, PH], [70 + i * 110, PH]], 'rgba(190,245,255,0.10)');
  }
  // distant reef silhouettes
  ell(c, 70, 352, 130, 60, 'rgba(6,70,92,0.65)');
  ell(c, 500, 356, 140, 66, 'rgba(6,70,92,0.65)');
  rect(c, 0, 322, PW, 38, '#f2d492');
  speckle(c, 43, 0, 326, PW, 30, 80, ['#e0bc76', '#fff0c9', '#d9a05b'], 1.8);
  // coral fans + branches (diff: one fan colour)
  const fan = (x, y, s, col) => {
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.32;
      line(c, x, y, x + Math.cos(a) * 52 * s, y + Math.sin(a) * 52 * s, col, 4.4 * s);
      circ(c, x + Math.cos(a) * 52 * s, y + Math.sin(a) * 52 * s, 4 * s, col);
    }
  };
  fan(66, 332, 1, '#ff7b9c');
  fan(500, 336, 1.1, v ? '#ffd166' : '#c77dff');
  fan(250, 342, 0.75, '#ff9e6e');
  const branch = (x, y, s, col) => {
    line(c, x, y, x, y - 44 * s, col, 7 * s);
    line(c, x, y - 26 * s, x - 20 * s, y - 48 * s, col, 5.4 * s);
    line(c, x, y - 34 * s, x + 18 * s, y - 58 * s, col, 5.4 * s);
    circ(c, x, y - 46 * s, 5 * s, col); circ(c, x - 21 * s, y - 50 * s, 4.4 * s, col); circ(c, x + 19 * s, y - 60 * s, 4.4 * s, col);
  };
  branch(150, 338, 1, '#ff8c69');
  branch(420, 342, 0.85, '#ff6b9d');
  // seaweed (diff: one strand missing)
  const weed = (x, h, col, ph) => {
    c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, 344);
    c.quadraticCurveTo(x + Math.sin(t + ph) * 12, 344 - h * 0.55, x + Math.sin(t * 1.2 + ph) * 16, 344 - h);
    c.stroke();
  };
  weed(196, 96, '#2a9d6e', 0); weed(216, 74, '#35b57f', 2);
  if (!v) weed(348, 88, '#2a9d6e', 4);
  weed(368, 66, '#35b57f', 1);
  // turtle (diff: shell spots)
  const tx = 300 + Math.sin(t * 0.5) * 4, ty = 128 + Math.cos(t * 0.7) * 3;
  ell(c, tx - 52, ty + 16, 20, 9, '#5da271', 0.7);
  ell(c, tx + 46, ty + 20, 20, 9, '#5da271', -0.6);
  ell(c, tx, ty, 58, 34, '#3e7d54');
  ell(c, tx, ty - 4, 48, 27, '#57a06b');
  for (const [dx, dy] of [[-26, -12], [0, -18], [26, -10], [-13, 4], [15, 5]]) {
    ell(c, tx + dx, ty + dy, 11, 8, v && dx === 0 ? '#ffd166' : '#2f6644');
  }
  circ(c, tx + 66, ty - 6, 14, '#6db584');
  circ(c, tx + 71, ty - 10, 2.6, '#17301f');
  ell(c, tx + 58, ty + 24, 20, 9, '#5da271', -0.8);
  // fish school (diff: one fish colour) + clownfish + angelfish
  const fish = (x, y, s, col, dir = 1) => {
    ell(c, x, y, 15 * s, 8 * s, col);
    poly(c, [[x - dir * 14 * s, y], [x - dir * 24 * s, y - 8 * s], [x - dir * 24 * s, y + 8 * s]], col);
    circ(c, x + dir * 8 * s, y - 2 * s, 2 * s, '#12303c');
    poly(c, [[x - 2 * s, y - 7 * s], [x + 4 * s, y - 14 * s], [x + 7 * s, y - 6 * s]], col);
  };
  for (let i = 0; i < 6; i++) {
    fish(86 + (i % 3) * 44, 86 + Math.floor(i / 3) * 34 + Math.sin(t * 2 + i) * 2, 0.85, i === 4 && v ? '#ef476f' : '#ffd166');
  }
  fish(452, 120, 1.15, '#ff8c42', -1);
  ell(c, 446, 120, 5, 11, '#ffffff'); ell(c, 466, 120, 4, 10, '#ffffff');
  fish(120, 208, 1.3, '#c77dff');
  ell(c, 112, 208, 5, 13, '#5a189a');
  if (!v) fish(478, 214, 1.05, '#4cc9f0', -1); // diff: blue fish gone
  // treasure chest (diff: gem) + starfish + shells
  rrect(c, 252, 296, 76, 42, 7, '#7a4a2b');
  c.fillStyle = '#8d5a33';
  c.beginPath(); c.arc(290, 298, 38, Math.PI, 0); c.fill();
  rect(c, 252, 292, 76, 8, '#5d3a1f');
  rrect(c, 282, 292, 16, 22, 4, '#ffd166');
  circ(c, 290, 303, 4, '#6d4c2f');
  if (!v) { star(c, 290, 268, 11, '#4cc9f0'); }
  for (let i = 0; i < 6; i++) circ(c, 262 + i * 11, 292, 5, '#ffd94d');
  star(c, 176, 336, 15, '#ff9e6e');
  star(c, 452, 340, 12, '#ff7b9c');
  ell(c, 392, 342, 15, 9, '#ffd9e8');
  ell(c, 392, 342, 9, 5.5, '#ffabc7');
  // bubbles (diff: bubble column count) + jellyfish
  const bub = (x, n) => {
    for (let i = 0; i < n; i++) {
      const y = 300 - i * 34 - ((t * 14 + i * 9) % 12);
      ring(c, x + Math.sin(i * 2.1) * 5, y, 4 + (i % 3) * 1.8, 'rgba(220,250,255,0.85)', 1.8);
    }
  };
  bub(206, 5);
  bub(520, v ? 2 : 5);
  const jx = 470, jy = 62 + Math.sin(t * 1.3) * 4;
  c.fillStyle = 'rgba(255,171,199,0.9)';
  c.beginPath(); c.arc(jx, jy, 21, Math.PI, 0); c.fill();
  for (let i = 0; i < 5; i++) {
    c.strokeStyle = 'rgba(255,171,199,0.85)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(jx - 16 + i * 8, jy);
    c.quadraticCurveTo(jx - 20 + i * 8 + Math.sin(t * 3 + i) * 4, jy + 22, jx - 16 + i * 8, jy + 42);
    c.stroke();
  }
  circ(c, jx - 7, jy - 8, 2.2, '#7d2a4a'); circ(c, jx + 7, jy - 8, 2.2, '#7d2a4a');
}

export const LEVELS_B = [
  {
    id: 'bakery', name: 'Seaside Bakery', sub: 'Postcard 4 · warm croissants', paint: paintBakery,
    diffs: [
      { x: 128, y: 128, r: 44, label: 'The sail turned pink' },
      { x: 418, y: 70, r: 36, label: 'A jam jar vanished' },
      { x: 468, y: 228, r: 40, label: 'The sourdough costs more' },
      { x: 308, y: 224, r: 36, label: 'A cherry was eaten' },
      { x: 300, y: 44, r: 38, label: 'A pendant lamp went dark' },
      { x: 196, y: 266, r: 36, label: 'The baker gained a hat stripe' },
      { x: 356, y: 196, r: 32, label: 'The bakery clock jumped' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Station', sub: 'Postcard 5 · first snow train', paint: paintAlpine,
    diffs: [
      { x: 431, y: 219, r: 48, label: 'The station lost a letter' },
      { x: 475, y: 260, r: 34, label: 'A station window went dark' },
      { x: 150, y: 182, r: 40, label: 'A puff of steam is missing' },
      { x: 158, y: 268, r: 34, label: 'The headlamp went out' },
      { x: 308, y: 246, r: 52, label: 'A carriage turned plum' },
      { x: 492, y: 316, r: 40, label: 'The snowman lost his scarf' },
      { x: 392, y: 132, r: 44, label: 'The chimney smoke vanished' },
    ],
  },
  {
    id: 'coral', name: 'Coral Atelier', sub: 'Postcard 6 · under the lagoon', paint: paintCoral,
    diffs: [
      { x: 500, y: 292, r: 52, label: 'The coral fan turned gold' },
      { x: 348, y: 292, r: 44, label: 'A seaweed strand vanished' },
      { x: 300, y: 110, r: 52, label: 'A turtle shell spot turned gold' },
      { x: 130, y: 120, r: 48, label: 'One fish blushed pink' },
      { x: 478, y: 214, r: 40, label: 'The blue fish swam away' },
      { x: 290, y: 272, r: 40, label: 'The chest gem is gone' },
      { x: 520, y: 220, r: 44, label: 'Fewer bubbles are rising' },
    ],
  },
];
