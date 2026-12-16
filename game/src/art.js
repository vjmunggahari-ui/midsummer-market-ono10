// Shared painting primitives for the six postcards. Every scene is drawn from
// code (no images), with a seeded generator so a panel always paints the same
// picture: the two panels differ only where a level's differences say so.

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function sky(c, w, h, stops) {
  const g = c.createLinearGradient(0, 0, 0, h);
  for (const [at, col] of stops) g.addColorStop(at, col);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
}

export function circ(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}

export function ell(c, x, y, rx, ry, col, rot = 0) {
  c.fillStyle = col;
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); c.fill();
}

export function rect(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h);
}

export function rrect(c, x, y, w, h, r, col) {
  c.fillStyle = col;
  c.beginPath(); c.roundRect(x, y, w, h, r); c.fill();
}

export function poly(c, pts, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]);
  c.closePath(); c.fill();
}

export function line(c, x1, y1, x2, y2, col, w = 2) {
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
}

export function ring(c, x, y, r, col, w = 3) {
  c.strokeStyle = col; c.lineWidth = w;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
}

export function text(c, s, x, y, size, col, align = 'center', weight = 700, font = 'Georgia, serif') {
  c.fillStyle = col;
  c.font = `${weight} ${size}px ${font}`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}

export function shadow(c, x, y, rx, ry, alpha = 0.18) {
  ell(c, x, y, rx, ry, `rgba(30,20,10,${alpha})`);
}

export function cloud(c, x, y, s, col = 'rgba(255,255,255,0.92)') {
  ell(c, x, y, 34 * s, 13 * s, col);
  ell(c, x - 22 * s, y + 4 * s, 22 * s, 10 * s, col);
  ell(c, x + 24 * s, y + 4 * s, 24 * s, 11 * s, col);
  ell(c, x + 2 * s, y - 8 * s, 20 * s, 12 * s, col);
}

export function bird(c, x, y, s, col = '#33506b') {
  c.strokeStyle = col; c.lineWidth = 2.2 * s; c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x - 9 * s, y);
  c.quadraticCurveTo(x - 3 * s, y - 6 * s, x, y);
  c.quadraticCurveTo(x + 3 * s, y - 6 * s, x + 9 * s, y);
  c.stroke();
}

export function tree(c, x, y, s, greens = ['#2e7d4f', '#3c9a5f', '#57b96f']) {
  rect(c, x - 4 * s, y - 34 * s, 8 * s, 36 * s, '#6b4632');
  circ(c, x, y - 62 * s, 30 * s, greens[0]);
  circ(c, x - 24 * s, y - 44 * s, 21 * s, greens[1]);
  circ(c, x + 24 * s, y - 44 * s, 21 * s, greens[1]);
  circ(c, x - 8 * s, y - 78 * s, 19 * s, greens[2]);
  circ(c, x + 14 * s, y - 72 * s, 15 * s, greens[2]);
}

export function flower(c, x, y, s, petal, centre = '#ffd94d') {
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    ell(c, x + Math.cos(a) * 5 * s, y + Math.sin(a) * 5 * s, 4.6 * s, 3.4 * s, petal, a);
  }
  circ(c, x, y, 3 * s, centre);
}

export function bunting(c, x1, y1, x2, y2, sag, cols, n = 9, t = 0) {
  c.strokeStyle = 'rgba(60,40,20,0.65)'; c.lineWidth = 1.6;
  c.beginPath(); c.moveTo(x1, y1);
  c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke();
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const x = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * ((x1 + x2) / 2) + u * u * x2;
    const y = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * (Math.max(y1, y2) + sag) + u * u * y2;
    const sway = Math.sin(t * 1.6 + i * 1.3) * 1.5;
    poly(c, [[x - 7, y], [x + 7, y], [x + sway, y + 15]], cols[i % cols.length]);
  }
}

export function cat(c, x, y, s, body = '#e8913a', opts = {}) {
  const tail = opts.tail !== false;
  shadow(c, x, y + 3 * s, 20 * s, 4 * s, 0.16);
  if (tail) {
    c.strokeStyle = body; c.lineWidth = 5 * s; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 14 * s, y - 6 * s);
    c.quadraticCurveTo(x + 30 * s, y - 16 * s, x + 26 * s, y - 34 * s); c.stroke();
    circ(c, x + 26 * s, y - 35 * s, 3.4 * s, opts.tip || body);
  }
  ell(c, x, y - 10 * s, 17 * s, 11 * s, body);
  circ(c, x - 14 * s, y - 20 * s, 10 * s, body);
  poly(c, [[x - 22 * s, y - 26 * s], [x - 20 * s, y - 36 * s], [x - 14 * s, y - 28 * s]], body);
  poly(c, [[x - 11 * s, y - 29 * s], [x - 6 * s, y - 37 * s], [x - 3 * s, y - 27 * s]], body);
  circ(c, x - 17 * s, y - 21 * s, 1.6 * s, '#263238');
  circ(c, x - 10 * s, y - 21 * s, 1.6 * s, '#263238');
  ell(c, x - 13.5 * s, y - 16 * s, 2 * s, 1.4 * s, '#c65b6e');
  for (const dx of [-8, -2, 6, 12]) line(c, x + dx * s, y - 19 * s, x + dx * s, y - 12 * s, 'rgba(120,60,20,0.45)', 2.4 * s);
  if (opts.bow) {
    poly(c, [[x - 14 * s, y - 12 * s], [x - 22 * s, y - 16 * s], [x - 21 * s, y - 7 * s]], opts.bow);
    poly(c, [[x - 14 * s, y - 12 * s], [x - 6 * s, y - 16 * s], [x - 7 * s, y - 7 * s]], opts.bow);
    circ(c, x - 14 * s, y - 11.5 * s, 2.2 * s, opts.bow);
  }
}

export function person(c, x, y, s, skin, shirt, hat) {
  shadow(c, x, y + 2 * s, 13 * s, 3.4 * s, 0.16);
  rect(c, x - 6 * s, y - 26 * s, 5 * s, 26 * s, '#4a4e69');
  rect(c, x + 1.5 * s, y - 26 * s, 5 * s, 26 * s, '#3d405b');
  rrect(c, x - 9 * s, y - 52 * s, 18 * s, 29 * s, 6 * s, shirt);
  line(c, x - 9 * s, y - 47 * s, x - 15 * s, y - 30 * s, shirt, 5 * s);
  line(c, x + 9 * s, y - 47 * s, x + 15 * s, y - 30 * s, shirt, 5 * s);
  circ(c, x, y - 60 * s, 8.5 * s, skin);
  if (hat) {
    ell(c, x, y - 66 * s, 13 * s, 3.4 * s, hat);
    rrect(c, x - 7 * s, y - 75 * s, 14 * s, 9 * s, 3 * s, hat);
  }
}

export function balloon(c, x, y, s, col) {
  ell(c, x, y, 13 * s, 16 * s, col);
  ell(c, x - 4 * s, y - 6 * s, 4 * s, 6 * s, 'rgba(255,255,255,0.45)', -0.4);
  poly(c, [[x - 3 * s, y + 16 * s], [x + 3 * s, y + 16 * s], [x, y + 21 * s]], col);
  c.strokeStyle = 'rgba(70,50,30,0.6)'; c.lineWidth = 1.2;
  c.beginPath(); c.moveTo(x, y + 21 * s);
  c.quadraticCurveTo(x + 5 * s, y + 34 * s, x - 2 * s, y + 48 * s); c.stroke();
}

export function windowPane(c, x, y, w, h, lit, frame = '#5d4037') {
  rect(c, x - 3, y - 3, w + 6, h + 6, frame);
  rect(c, x, y, w, h, lit ? '#ffe9a3' : '#bfe3f2');
  line(c, x + w / 2, y, x + w / 2, y + h, frame, 2.4);
  line(c, x, y + h / 2, x + w, y + h / 2, frame, 2.4);
  if (!lit) poly(c, [[x + 3, y + h - 3], [x + w * 0.45, y + 3], [x + w * 0.65, y + 3], [x + w * 0.24, y + h - 3]], 'rgba(255,255,255,0.35)');
}

export function speckle(c, seed, x, y, w, h, n, cols, rMax = 2.2) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    circ(c, x + r() * w, y + r() * h, 0.8 + r() * rMax, cols[Math.floor(r() * cols.length)]);
  }
}

export function star(c, x, y, r, col) {
  c.fillStyle = col;
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 ? r * 0.45 : r;
    const px = x + Math.cos(a) * rad, py = y + Math.sin(a) * rad;
    if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
  }
  c.closePath(); c.fill();
}

export function lampPost(c, x, y, s, glow) {
  rect(c, x - 2.4 * s, y - 86 * s, 4.8 * s, 86 * s, '#37474f');
  ell(c, x, y, 9 * s, 3 * s, '#263238');
  if (glow) {
    const g = c.createRadialGradient(x, y - 94 * s, 2, x, y - 94 * s, 34 * s);
    g.addColorStop(0, 'rgba(255,224,130,0.85)');
    g.addColorStop(1, 'rgba(255,224,130,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(x, y - 94 * s, 34 * s, 0, Math.PI * 2); c.fill();
  }
  rrect(c, x - 8 * s, y - 104 * s, 16 * s, 20 * s, 4 * s, '#263238');
  rrect(c, x - 5.5 * s, y - 101 * s, 11 * s, 14 * s, 3 * s, glow ? '#ffe082' : '#cfd8dc');
  poly(c, [[x - 10 * s, y - 104 * s], [x + 10 * s, y - 104 * s], [x, y - 114 * s]], '#263238');
}
