// Midsummer Market — Spot the Seven.
// Six hand-painted postcards, seven differences each. Click either panel,
// or steer the crosshair with the keyboard. Hints pulse a ring, the lens
// magnifies, streaks multiply the score, and every postcard earns stars.

import { LEVELS_A, PW, PH } from './scenes.js';
import { LEVELS_B } from './scenes2.js';
import { circ, ell, rect, rrect, poly, line, ring, text, star, rng } from './art.js';
import { sfxFound, sfxMiss, sfxHint, sfxWin, sfxClick, setMuted, isMuted } from './audio.js';

const LEVELS = [...LEVELS_A, ...LEVELS_B];
const W = 1280;
const H = 480;
const PANELS = [
  { x: 42, y: 92 },
  { x: 678, y: 92 },
]; // scene origins; frames sit 14px outside these
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const off = [document.createElement('canvas'), document.createElement('canvas')];
for (const o of off) { o.width = PW; o.height = PH; }

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const S = {
  mode: 'menu', // menu | play | pause | won
  level: 0,
  found: new Set(),
  score: 0,
  streak: 0,
  mistakes: 0,
  hints: 3,
  hintAt: -1,
  hintUntil: 0,
  seconds: 0,
  startedAt: 0,
  message: '',
  messageUntil: 0,
  shakeUntil: 0,
  lens: false,
  mouse: { x: -99, y: -99 },
  cross: { x: PW / 2, y: PH / 2, panel: 0, show: false },
  confetti: [],
  stars: loadStars(),
  frozen: false,
};

function loadStars() {
  try { return JSON.parse(localStorage.getItem('spot-seven-stars') || '{}'); } catch { return {}; }
}
function saveStars() {
  try { localStorage.setItem('spot-seven-stars', JSON.stringify(S.stars)); } catch { /* private mode */ }
}

function announce(s) { statusEl.textContent = s; }
function say(s, secs = 3.2) {
  S.message = s;
  S.messageUntil = performance.now() / 1000 + secs;
  announce(s);
}

function startLevel(i) {
  S.level = i;
  S.found = new Set();
  S.score = 0;
  S.streak = 0;
  S.mistakes = 0;
  S.hints = 3;
  S.hintAt = -1;
  S.seconds = 0;
  S.startedAt = performance.now() / 1000;
  S.confetti = [];
  S.mode = 'play';
  say(`${LEVELS[i].name}: find all seven differences.`, 3.6);
}

function remaining() { return LEVELS[S.level].diffs.length - S.found.size; }

function elapsed(now) {
  if (S.frozen || S.mode !== 'play') return S.seconds;
  return S.seconds + (now - S.startedAt);
}
function fmt(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function guess(px, py) {
  if (S.mode !== 'play') return;
  const diffs = LEVELS[S.level].diffs;
  for (let i = 0; i < diffs.length; i++) {
    const d = diffs[i];
    if (S.found.has(i)) continue;
    if (Math.hypot(px - d.x, py - d.y) <= d.r) {
      S.found.add(i);
      S.streak += 1;
      const gain = 150 + (S.streak - 1) * 25;
      S.score += gain;
      sfxFound(S.streak);
      say(`${d.label}. +${gain} · ${remaining()} remaining.`);
      if (remaining() === 0) win();
      return;
    }
  }
  S.mistakes += 1;
  S.streak = 0;
  S.score = Math.max(0, S.score - 40);
  S.seconds += 5; // time penalty, folded into the base
  S.shakeUntil = performance.now() / 1000 + 0.35;
  sfxMiss();
  say('Not there. −40 points and +5 seconds.');
}

function win() {
  const now = performance.now() / 1000;
  S.seconds = elapsed(now);
  S.mode = 'won';
  const bonus = Math.max(0, 600 - Math.floor(S.seconds) * 2) + S.hints * 75 - S.mistakes * 30;
  S.score += Math.max(0, bonus);
  const stars = S.mistakes === 0 && S.hints === 3 ? 3 : S.mistakes <= 3 ? 2 : 1;
  S.wonStars = stars;
  const id = LEVELS[S.level].id;
  if ((S.stars[id] || 0) < stars) { S.stars[id] = stars; saveStars(); }
  const r = rng(1234 + S.level);
  S.confetti = Array.from({ length: 150 }, () => ({
    x: r() * W, y: -20 - r() * 220, vy: 55 + r() * 85, vx: (r() - 0.5) * 36,
    rot: r() * Math.PI, col: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#c77dff'][Math.floor(r() * 5)],
    w: 6 + r() * 7,
  }));
  sfxWin();
  say(`Postcard complete in ${fmt(S.seconds)} with ${S.mistakes} mistake${S.mistakes === 1 ? '' : 's'}.`);
}

function useHint(now) {
  if (S.mode !== 'play' || S.hints <= 0) return;
  const open = LEVELS[S.level].diffs.map((d, i) => i).filter((i) => !S.found.has(i));
  if (!open.length) return;
  S.hints -= 1;
  S.score = Math.max(0, S.score - 100);
  S.hintAt = open[Math.floor(Math.random() * open.length)];
  S.hintUntil = now + 2.6;
  sfxHint();
  say(`Hint: watch for the pulsing ring. ${S.hints} hints left.`);
}

// ---------- drawing ----------

function backdrop(c) {
  const g = c.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#3a2a1c');
  g.addColorStop(0.5, '#2b2118');
  g.addColorStop(1, '#1f1710');
  c.fillStyle = g;
  c.fillRect(0, 0, W, H);
  const r = rng(77);
  for (let i = 0; i < 260; i++) circ(c, r() * W, r() * H, 1.1, 'rgba(255,220,170,0.07)');
}

function button(c, x, y, w, label, active = false) {
  rrect(c, x, y, w, 34, 17, active ? '#ffd166' : 'rgba(255,246,224,0.14)');
  c.strokeStyle = 'rgba(255,220,170,0.45)'; c.lineWidth = 1.4;
  c.beginPath(); c.roundRect(x, y, w, 34, 17); c.stroke();
  text(c, label, x + w / 2, y + 18, 15, active ? '#5b3a1a' : '#ffe9c4', 'center', 700, 'Verdana, sans-serif');
  return { x, y, w, h: 34 };
}

let buttons = [];

function header(c, now) {
  text(c, 'Midsummer Market', 42, 30, 27, '#ffd166', 'left', 800);
  text(c, 'SPOT THE SEVEN', 44, 56, 12.5, '#e8c9a0', 'left', 700, 'Verdana, sans-serif');
  const lv = LEVELS[S.level];
  text(c, lv.name, 330, 30, 21, '#fff6e0', 'left', 700);
  text(c, lv.sub, 332, 54, 13, '#cdb59a', 'left', 400, 'Verdana, sans-serif');
  // remaining counter: the heart of the HUD
  const rem = remaining();
  rrect(c, 548, 12, 184, 52, 26, rem === 0 ? '#06d6a0' : '#ef476f');
  text(c, rem === 0 ? 'ALL FOUND!' : `${rem} REMAINING`, 640, 32, 21, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  for (let i = 0; i < 7; i++) {
    circ(c, 592 + i * 16, 52, 5, S.found.has(i) ? '#ffffff' : 'rgba(255,255,255,0.38)');
  }
  text(c, `Score ${S.score}`, 756, 30, 19, '#ffe9c4', 'left', 700, 'Verdana, sans-serif');
  text(c, `Time ${fmt(elapsed(now))} · Mistakes ${S.mistakes}`, 758, 54, 13.5, '#cdb59a', 'left', 400, 'Verdana, sans-serif');
  buttons = [
    { id: 'hint', ...button(c, 958, 16, 92, `Hint ×${S.hints}`) },
    { id: 'lens', ...button(c, 1058, 16, 76, 'Lens', S.lens) },
    { id: 'sound', ...button(c, 1142, 16, 52, isMuted() ? 'Muted' : 'Sound') },
    { id: 'menu', ...button(c, 1202, 16, 52, 'Cards') },
  ];
}

function panel(c, idx, t, now, shake) {
  const p = PANELS[idx];
  const ox = shake ? Math.sin(now * 70) * 4 : 0;
  // frame + mat
  rrect(c, p.x - 14 + ox, p.y - 14, PW + 28, PH + 28, 14, '#6d4c2f');
  rrect(c, p.x - 8 + ox, p.y - 8, PW + 16, PH + 16, 10, '#fff6e0');
  const oc = off[idx].getContext('2d');
  oc.clearRect(0, 0, PW, PH);
  LEVELS[S.level].paint(oc, idx, t);
  c.drawImage(off[idx], p.x + ox, p.y);
  // found markers on both panels
  for (const i of S.found) {
    const d = LEVELS[S.level].diffs[i];
    const x = p.x + d.x + ox, y = p.y + d.y;
    ring(c, x, y, d.r * 0.72, '#ffffff', 5.5);
    ring(c, x, y, d.r * 0.72, '#06d6a0', 3.2);
    circ(c, x + d.r * 0.52, y - d.r * 0.52, 10, '#06d6a0');
    text(c, '✓', x + d.r * 0.52, y - d.r * 0.52 + 1, 13, '#ffffff', 'center', 800, 'Verdana, sans-serif');
  }
  // hint pulse
  if (S.hintAt >= 0 && now < S.hintUntil && !S.found.has(S.hintAt)) {
    const d = LEVELS[S.level].diffs[S.hintAt];
    const pulse = d.r * (0.85 + Math.sin(now * 7) * 0.22);
    ring(c, p.x + d.x + ox, p.y + d.y, pulse, '#ffd166', 4.5);
    ring(c, p.x + d.x + ox, p.y + d.y, pulse * 0.62, 'rgba(255,209,102,0.65)', 3);
  }
  text(c, idx === 0 ? 'ORIGINAL' : 'ALTERED', p.x + PW - 6, p.y + PH - 12, 11.5, 'rgba(255,255,255,0.92)', 'right', 800, 'Verdana, sans-serif');
}

function lens(c) {
  if (!S.lens || S.mode !== 'play') return;
  for (let idx = 0; idx < 2; idx++) {
    const p = PANELS[idx];
    const mx = S.mouse.x - p.x, my = S.mouse.y - p.y;
    if (mx < 0 || my < 0 || mx > PW || my > PH) continue;
    const R = 74, zoom = 2.1;
    c.save();
    c.beginPath(); c.arc(S.mouse.x, S.mouse.y, R, 0, Math.PI * 2); c.clip();
    c.drawImage(off[idx], mx - R / zoom, my - R / zoom, (2 * R) / zoom, (2 * R) / zoom,
      S.mouse.x - R, S.mouse.y - R, 2 * R, 2 * R);
    c.restore();
    ring(c, S.mouse.x, S.mouse.y, R, '#ffd166', 4);
    line(c, S.mouse.x + R * 0.72, S.mouse.y + R * 0.72, S.mouse.x + R * 1.25, S.mouse.y + R * 1.25, '#8d6238', 10);
  }
}

function crosshair(c) {
  if (!S.cross.show || S.mode !== 'play') return;
  const p = PANELS[S.cross.panel];
  const x = p.x + S.cross.x, y = p.y + S.cross.y;
  ring(c, x, y, 17, '#ffffff', 4.5);
  ring(c, x, y, 17, '#ef476f', 2.6);
  line(c, x - 26, y, x - 10, y, '#ef476f', 2.6);
  line(c, x + 10, y, x + 26, y, '#ef476f', 2.6);
  line(c, x, y - 26, x, y - 10, '#ef476f', 2.6);
  line(c, x, y + 10, x, y + 26, '#ef476f', 2.6);
}

function messageBar(c, now) {
  const msg = now < S.messageUntil ? S.message
    : 'Click a difference on either postcard · H hint · L lens · arrows + Enter · P pause · 1–6 postcards';
  rrect(c, 240, H - 26, 800, 21, 10, 'rgba(20,14,8,0.55)');
  text(c, msg, W / 2, H - 15, 13.5, '#ffe9c4', 'center', 600, 'Verdana, sans-serif');
}

function menu(c, t) {
  backdrop(c);
  text(c, 'Midsummer Market', W / 2, 62, 46, '#ffd166', 'center', 800);
  text(c, 'SPOT THE SEVEN — six postcards, seven differences hiding in each', W / 2, 100, 16, '#e8c9a0', 'center', 600, 'Verdana, sans-serif');
  buttons = [];
  LEVELS.forEach((lv, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = 92 + col * 386, y = 132 + row * 162, w = 352, h = 142;
    rrect(c, x, y, w, h, 14, '#6d4c2f');
    rrect(c, x + 6, y + 6, w - 12, h - 12, 10, '#fff6e0');
    const oc = off[0].getContext('2d');
    oc.clearRect(0, 0, PW, PH);
    lv.paint(oc, 0, t);
    c.save();
    c.beginPath(); c.roundRect(x + 12, y + 12, w - 24, 92, 8); c.clip();
    c.drawImage(off[0], 0, 40, PW, 300, x + 12, y + 12, w - 24, 92);
    c.restore();
    text(c, `${i + 1}. ${lv.name}`, x + 18, y + 122, 17, '#4a3220', 'left', 800);
    const st = S.stars[lv.id] || 0;
    for (let s = 0; s < 3; s++) star(c, x + w - 66 + s * 24, y + 122, 10, s < st ? '#ffb703' : 'rgba(120,90,60,0.3)');
    buttons.push({ id: `level-${i}`, x, y, w, h });
  });
  text(c, 'Click a postcard or press 1–6. Wrong guesses cost points and time; hints and the lens are yours to spend wisely.',
    W / 2, H - 18, 13.5, '#cdb59a', 'center', 500, 'Verdana, sans-serif');
}

function wonOverlay(c, now, dt) {
  for (const p of S.confetti) {
    if (!S.frozen) {
      p.y += p.vy * dt; p.x += p.vx * dt; p.rot += dt * 3;
      if (p.y > H + 24) { p.y = -24; }
    }
    c.save();
    c.translate(p.x, p.y); c.rotate(p.rot);
    rect(c, -p.w / 2, -3, p.w, 6, p.col);
    c.restore();
  }
  rrect(c, 390, 128, 500, 224, 20, 'rgba(43,33,24,0.92)');
  c.strokeStyle = '#ffd166'; c.lineWidth = 2.4;
  c.beginPath(); c.roundRect(390, 128, 500, 224, 20); c.stroke();
  text(c, 'Postcard complete!', W / 2, 172, 34, '#ffd166', 'center', 800);
  for (let s = 0; s < 3; s++) star(c, W / 2 - 44 + s * 44, 216, 20, s < (S.wonStars || 1) ? '#ffb703' : 'rgba(255,255,255,0.25)');
  text(c, `${LEVELS[S.level].name} · ${fmt(S.seconds)} · ${S.mistakes} mistake${S.mistakes === 1 ? '' : 's'} · score ${S.score}`,
    W / 2, 254, 16.5, '#fff6e0', 'center', 600, 'Verdana, sans-serif');
  buttons = [
    { id: 'next', ...button(c, 470, 282, 150, S.level < 5 ? 'Next postcard' : 'Play again') },
    { id: 'menu', ...button(c, 640, 282, 150, 'All postcards') },
  ];
  text(c, 'Press N for the next postcard', W / 2, 336, 13, '#cdb59a', 'center', 500, 'Verdana, sans-serif');
}

function pauseOverlay(c) {
  rect(c, 0, 0, W, H, 'rgba(24,17,11,0.72)');
  text(c, 'Paused', W / 2, 208, 42, '#ffd166', 'center', 800);
  text(c, 'The postcards are covered. Press P or click to keep looking.', W / 2, 248, 16, '#ffe9c4', 'center', 500, 'Verdana, sans-serif');
}

let lastNow = 0;
function frame(ms) {
  const now = ms / 1000;
  const dt = Math.min(0.05, now - lastNow || 0.016);
  lastNow = now;
  const t = S.frozen ? 2.4 : now;
  // fit 1280x480 into the window, letterboxed
  const scale = Math.min(innerWidth / W, innerHeight / H);
  canvas.width = Math.round(innerWidth * devicePixelRatio);
  canvas.height = Math.round(innerHeight * devicePixelRatio);
  ctx.setTransform(devicePixelRatio * scale, 0, 0, devicePixelRatio * scale,
    (innerWidth - W * scale) / 2 * devicePixelRatio, (innerHeight - H * scale) / 2 * devicePixelRatio);
  S.viewScale = scale;
  S.viewOx = (innerWidth - W * scale) / 2;
  S.viewOy = (innerHeight - H * scale) / 2;

  if (S.mode === 'menu') {
    menu(ctx, t);
  } else {
    backdrop(ctx);
    header(ctx, now);
    const shake = now < S.shakeUntil;
    panel(ctx, 0, t, now, shake);
    panel(ctx, 1, t, now, shake);
    lens(ctx);
    crosshair(ctx);
    messageBar(ctx, now);
    if (S.mode === 'won') wonOverlay(ctx, now, dt);
    if (S.mode === 'pause') pauseOverlay(ctx);
  }
  if (!S.frozen) requestAnimationFrame(frame);
}

function toLogical(e) {
  return {
    x: (e.clientX - S.viewOx) / S.viewScale,
    y: (e.clientY - S.viewOy) / S.viewScale,
  };
}

canvas.addEventListener('pointermove', (e) => { S.mouse = toLogical(e); });
canvas.addEventListener('pointerdown', (e) => {
  const p = toLogical(e);
  S.mouse = p;
  const now = performance.now() / 1000;
  for (const b of buttons) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) {
      sfxClick();
      if (b.id === 'hint') useHint(now);
      else if (b.id === 'lens') S.lens = !S.lens;
      else if (b.id === 'sound') setMuted(!isMuted());
      else if (b.id === 'menu') S.mode = 'menu';
      else if (b.id === 'next') startLevel((S.level + 1) % LEVELS.length);
      else if (b.id.startsWith('level-')) startLevel(Number(b.id.slice(6)));
      return;
    }
  }
  if (S.mode === 'pause') { resume(); return; }
  for (let idx = 0; idx < 2; idx++) {
    const o = PANELS[idx];
    if (p.x >= o.x && p.x <= o.x + PW && p.y >= o.y && p.y <= o.y + PH) {
      S.cross = { x: p.x - o.x, y: p.y - o.y, panel: idx, show: S.cross.show };
      guess(p.x - o.x, p.y - o.y);
      return;
    }
  }
});

function pause() {
  if (S.mode !== 'play') return;
  S.seconds = elapsed(performance.now() / 1000);
  S.mode = 'pause';
}
function resume() {
  if (S.mode !== 'pause') return;
  S.startedAt = performance.now() / 1000;
  S.mode = 'play';
}

addEventListener('keydown', (e) => {
  const now = performance.now() / 1000;
  const k = e.key.toLowerCase();
  if (k >= '1' && k <= '6' && S.mode !== 'play') { startLevel(Number(k) - 1); return; }
  if (S.mode === 'menu') return;
  if (k === 'p' || k === 'escape') { S.mode === 'pause' ? resume() : pause(); return; }
  if (S.mode === 'won' && (k === 'n' || k === 'enter')) { startLevel((S.level + 1) % LEVELS.length); return; }
  if (S.mode !== 'play') return;
  const step = e.shiftKey ? 26 : 11;
  if (k.startsWith('arrow') || 'wasd'.includes(k)) {
    S.cross.show = true;
    if (k === 'arrowleft' || k === 'a') S.cross.x -= step;
    if (k === 'arrowright' || k === 'd') S.cross.x += step;
    if (k === 'arrowup' || k === 'w') S.cross.y -= step;
    if (k === 'arrowdown' || k === 's') S.cross.y += step;
    if (S.cross.x < 0 && S.cross.panel === 1) { S.cross.panel = 0; S.cross.x = PW; }
    if (S.cross.x > PW && S.cross.panel === 0) { S.cross.panel = 1; S.cross.x = 0; }
    S.cross.x = Math.max(0, Math.min(PW, S.cross.x));
    S.cross.y = Math.max(0, Math.min(PH, S.cross.y));
    e.preventDefault();
  } else if (k === 'enter' || k === ' ') {
    S.cross.show = true;
    guess(S.cross.x, S.cross.y);
    e.preventDefault();
  } else if (k === 'h') useHint(now);
  else if (k === 'l') S.lens = !S.lens;
  else if (k === 'm') setMuted(!isMuted());
  else if (k === 'r') startLevel(S.level);
});

// Screenshot poses: real game state, frozen clock and animation, so the
// renders in screenshots/ are honest frames of play. ?shot=1..4
function poseShot(n) {
  S.frozen = true;
  const poses = {
    1: { level: 0, found: [0, 2, 5], score: 1240, seconds: 83, hints: 2, mistakes: 1,
         msg: 'The purple balloon is gone. +175 · 4 remaining.' },
    2: { level: 2, found: [2, 5], score: 860, seconds: 127, hints: 3, mistakes: 0,
         msg: 'The owl fell asleep. +175 · 5 remaining.' },
    3: { level: 1, found: [0, 3, 6], score: 1410, seconds: 96, hints: 1, mistakes: 2,
         msg: 'The watering can turned blue. +200 · 4 remaining.' },
    4: { level: 4, found: [0, 1, 2, 3, 4, 5, 6], score: 2380, seconds: 154, hints: 2, mistakes: 1,
         msg: 'Postcard complete in 02:34 with 1 mistake.' },
  };
  const pose = poses[n] || poses[1];
  startLevel(pose.level);
  S.found = new Set(pose.found);
  S.score = pose.score;
  S.seconds = pose.seconds;
  S.hints = pose.hints;
  S.mistakes = pose.mistakes;
  S.streak = pose.found.length;
  if (n === 4) {
    S.mode = 'won';
    S.wonStars = 2;
    const r = rng(99);
    S.confetti = Array.from({ length: 150 }, () => ({
      x: r() * W, y: r() * H, vy: 0, vx: 0, rot: r() * Math.PI,
      col: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#c77dff'][Math.floor(r() * 5)],
      w: 6 + r() * 7,
    }));
  }
  S.message = pose.msg;
  S.messageUntil = performance.now() / 1000 + 9999;
  requestAnimationFrame(frame);
}

if (shot) poseShot(Number(shot));
else if (params.get('level')) { startLevel(Math.min(5, Math.max(0, Number(params.get('level')) - 1))); requestAnimationFrame(frame); }
else requestAnimationFrame(frame);
