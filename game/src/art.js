// All art is drawn with canvas paths at runtime — no image files.
// One room, one frame: a clockmaker's study at night, rain on the window,
// a stopped grandfather clock, and a door wearing three locks and a chain.

export const W = 1280;
export const H = 720;

// Hotspots in priority order (small, specific things before the big door).
export const HOTSPOTS = [
  { id: 'keypad', label: 'Keypad lock', x: 978, y: 142, w: 78, h: 112 },
  { id: 'dial', label: 'Rotary dial lock', x: 1062, y: 252, w: 104, h: 104 },
  { id: 'doorKey', label: 'Key lock', x: 1032, y: 428, w: 96, h: 72 },
  { id: 'vent', label: 'Vent grille', x: 344, y: 68, w: 122, h: 42 },
  { id: 'drawer', label: 'Desk drawer', x: 700, y: 446, w: 168, h: 70 },
  { id: 'lamp', label: "Banker's lamp", x: 664, y: 330, w: 84, h: 84 },
  { id: 'clock', label: 'Grandfather clock — stopped at 7:19', x: 526, y: 80, w: 108, h: 404 },
  { id: 'painting', label: 'Painting of a lighthouse', x: 664, y: 92, w: 204, h: 158 },
  { id: 'books', label: 'Bookshelf', x: 308, y: 118, w: 194, h: 366 },
  { id: 'window', label: 'Window — rain, and freedom', x: 60, y: 80, w: 218, h: 310 },
  { id: 'plant', label: 'Fern', x: 116, y: 424, w: 96, h: 140 },
  { id: 'desk', label: "Clockmaker's desk", x: 644, y: 396, w: 272, h: 154 },
  { id: 'rug', label: 'Rug', x: 372, y: 536, w: 420, h: 96 },
  { id: 'door', label: 'The door — three locks', x: 958, y: 68, w: 246, h: 570 },
];

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [o, c] of stops) g.addColorStop(o, c);
  return g;
}

// Deterministic pseudo-random from an integer seed (mulberry32) so the room
// — book spines, rain, dust — is identical on every load and screenshot.
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const BOOK_COLORS = ['#7a3b2e', '#2e5a50', '#31456e', '#8a6d2f', '#5d2e4e', '#71563a', '#274043', '#93452f', '#3d5a2e', '#6e3140'];

function drawWallAndFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 500, [[0, '#22382f'], [0.6, '#1b2e27'], [1, '#16241f']]);
  ctx.fillRect(0, 0, W, 492);
  // wall panels
  ctx.strokeStyle = 'rgba(255,235,200,0.07)';
  ctx.lineWidth = 2;
  for (const x of [24, 292, 508, 648, 936]) {
    rr(ctx, x, 70, x === 648 ? 272 : 196, 330, 6); ctx.stroke();
  }
  // wainscot + chair rail
  ctx.fillStyle = '#2a1f16'; ctx.fillRect(0, 404, W, 88);
  ctx.fillStyle = '#3a2a1c'; ctx.fillRect(0, 400, W, 8);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  for (let x = 30; x < W; x += 92) { rr(ctx, x, 418, 66, 58, 4); ctx.stroke(); }
  // floor: planks in perspective
  ctx.fillStyle = grad(ctx, 0, 492, 0, H, [[0, '#4a3520'], [1, '#2b1d10']]);
  ctx.fillRect(0, 492, W, H - 492);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  for (let i = -6; i <= 14; i++) {
    ctx.beginPath(); ctx.moveTo(640 + i * 58, 492); ctx.lineTo(640 + i * 118, H); ctx.stroke();
  }
  for (const y of [516, 548, 588, 636, 692]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,110,0.05)'; ctx.fillRect(0, 492, W, 26);
}

function drawWindow(ctx, t) {
  const x = 76, y = 92, w = 186, h = 286;
  // cool light shaft
  const shaft = grad(ctx, x, y, x + 330, y + h + 160, [[0, 'rgba(150,190,230,0.16)'], [1, 'rgba(150,190,230,0)']]);
  ctx.fillStyle = shaft;
  ctx.beginPath();
  ctx.moveTo(x, y + 20); ctx.lineTo(x + w, y + 20); ctx.lineTo(x + w + 210, y + h + 170); ctx.lineTo(x + 60, y + h + 170);
  ctx.closePath(); ctx.fill();
  // frame with arched top
  ctx.fillStyle = '#241811';
  ctx.beginPath();
  ctx.moveTo(x - 10, y + h); ctx.lineTo(x - 10, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 52, x + w + 10, y + 60);
  ctx.lineTo(x + w + 10, y + h); ctx.closePath(); ctx.fill();
  // night sky
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 60);
  ctx.quadraticCurveTo(x + w / 2, y - 40, x + w, y + 60);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#0d1b33'], [0.7, '#16304f'], [1, '#1d3d5c']]);
  ctx.fillRect(x, y - 50, w, h + 50);
  // moon + halo
  const halo = ctx.createRadialGradient(x + 132, y + 52, 4, x + 132, y + 52, 62);
  halo.addColorStop(0, 'rgba(240,246,255,0.85)'); halo.addColorStop(0.25, 'rgba(200,220,250,0.28)'); halo.addColorStop(1, 'rgba(200,220,250,0)');
  ctx.fillStyle = halo; ctx.fillRect(x + 60, y - 20, 150, 150);
  ctx.fillStyle = '#eef3fb';
  ctx.beginPath(); ctx.arc(x + 132, y + 52, 19, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(180,195,220,0.5)';
  for (const [cx, cy, r] of [[126, 46, 4], [140, 60, 3], [130, 62, 2.4]]) {
    ctx.beginPath(); ctx.arc(x + cx, y + cy, r, 0, Math.PI * 2); ctx.fill();
  }
  // rooftops
  ctx.fillStyle = '#0a1424';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 238); ctx.lineTo(x + 44, y + 214); ctx.lineTo(x + 88, y + 238);
  ctx.lineTo(x + 120, y + 224); ctx.lineTo(x + 152, y + 244); ctx.lineTo(x + w, y + 232); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,196,96,0.9)';
  for (const [wx, wy] of [[26, 254], [58, 264], [132, 256], [162, 268]]) ctx.fillRect(x + wx, y + wy, 7, 9);
  // rain streaks (seeded, animated)
  const rand = rng(7101);
  ctx.strokeStyle = 'rgba(190,215,245,0.5)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  for (let i = 0; i < 70; i++) {
    const rx = x + rand() * w;
    const speed = 260 + rand() * 220;
    const ry = y - 30 + ((rand() * 400 + t * speed) % 400);
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 13);
  }
  ctx.stroke();
  ctx.restore();
  // muntins
  ctx.strokeStyle = '#241811'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y - 26); ctx.lineTo(x + w / 2, y + h); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 150); ctx.lineTo(x + w, y + 150); ctx.stroke();
  // sill + curtains
  ctx.fillStyle = '#2e2013'; ctx.fillRect(x - 16, y + h, w + 32, 12);
  for (const side of [0, 1]) {
    const cx = side ? x + w - 26 : x - 4;
    ctx.fillStyle = grad(ctx, cx, 0, cx + 34, 0, [[0, '#4a2430'], [0.5, '#65313f'], [1, '#3c1d27']]);
    ctx.beginPath();
    ctx.moveTo(cx, y - 6);
    ctx.quadraticCurveTo(cx + 30, y + 120, cx + 12, y + h - 30);
    ctx.quadraticCurveTo(cx + 4, y + h + 4, cx - 6, y + h - 6);
    ctx.quadraticCurveTo(cx - 2, y + 120, cx, y - 6);
    ctx.fill();
  }
}

function drawBookshelf(ctx) {
  const x = 318, y = 126, w = 174, h = 356;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 8, y + 10, w, h, 6); ctx.fill();
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#3d2a18'], [0.5, '#4d3620'], [1, '#33240f']]);
  rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = '#1d130a'; ctx.fillRect(x + 12, y + 12, w - 24, h - 24);
  const rand = rng(4242);
  for (let shelf = 0; shelf < 4; shelf++) {
    const sy = y + 22 + shelf * 86;
    let bx = x + 18;
    while (bx < x + w - 34) {
      const bw = 13 + rand() * 13;
      const bh = 52 + rand() * 16;
      const lean = rand() < 0.08;
      ctx.save();
      ctx.translate(bx + bw / 2, sy + 66);
      if (lean) ctx.rotate(-0.13);
      ctx.fillStyle = BOOK_COLORS[(rand() * BOOK_COLORS.length) | 0];
      rr(ctx, -bw / 2, -bh, bw, bh, 2); ctx.fill();
      ctx.fillStyle = 'rgba(232,201,138,0.75)';
      ctx.fillRect(-bw / 2 + 2, -bh + 7, bw - 4, 2);
      ctx.fillRect(-bw / 2 + 2, -13, bw - 4, 2);
      ctx.restore();
      bx += bw + 2.5;
      if (rand() < 0.1) bx += 12; // a gap where a book was taken
    }
    ctx.fillStyle = '#4d3620'; ctx.fillRect(x + 10, sy + 66, w - 20, 8);
  }
  // the gilt-ticked book: a quiet echo of the dial combination
  ctx.fillStyle = '#274043'; rr(ctx, x + 118, y + 22 + 86 + 6, 20, 60, 2); ctx.fill();
  ctx.fillStyle = '#e8c98a'; ctx.font = '700 9px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('III', x + 128, y + 148); ctx.fillText('VII', x + 128, y + 161); ctx.fillText('II', x + 128, y + 174);
}

function drawVent(ctx, open) {
  const x = 352, y = 74, w = 106, h = 32;
  ctx.fillStyle = '#14100c'; rr(ctx, x - 4, y - 4, w + 8, h + 8, 5); ctx.fill();
  if (open) {
    ctx.fillStyle = '#05070a'; rr(ctx, x, y, w, h, 4); ctx.fill();
    ctx.fillStyle = '#cfe3d8'; ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('III · VII · II', x + w / 2, y + 22);
    // grille swung aside
    ctx.save(); ctx.translate(x + w + 4, y); ctx.rotate(0.5);
    ctx.fillStyle = '#5a6068'; rr(ctx, 0, 0, 10, h, 3); ctx.fill(); ctx.restore();
  } else {
    ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#7c838d'], [1, '#4c525a']]);
    rr(ctx, x, y, w, h, 4); ctx.fill();
    ctx.fillStyle = '#2c3036';
    for (let i = 0; i < 4; i++) ctx.fillRect(x + 10, y + 6 + i * 6.5, w - 20, 3);
    ctx.fillStyle = '#22262c';
    for (const [sx, sy] of [[6, 6], [w - 6, 6], [6, h - 6], [w - 6, h - 6]]) {
      ctx.beginPath(); ctx.arc(x + sx, y + sy, 3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9aa2ac'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + sx - 2, y + sy); ctx.lineTo(x + sx + 2, y + sy); ctx.stroke();
    }
  }
}

function drawClock(ctx, t) {
  const x = 534, y = 88, w = 92, h = 394;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 7, y + 9, w, h, 10); ctx.fill();
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#3a2716'], [0.5, '#54381e'], [1, '#2f2010']]);
  rr(ctx, x, y, w, h, 10); ctx.fill();
  // hood + face
  ctx.fillStyle = '#2b1c0e';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 58, 44, Math.PI, 0); ctx.lineTo(x + w / 2 + 44, y + 116); ctx.lineTo(x + w / 2 - 44, y + 116); ctx.closePath(); ctx.fill();
  const fx = x + w / 2, fy = y + 62;
  ctx.fillStyle = '#e9dfc8'; ctx.beginPath(); ctx.arc(fx, fy, 37, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx, fy, 37, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2b2118'; ctx.font = '700 10px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, fx + Math.cos(a) * 27, fy + Math.sin(a) * 27);
  });
  // hands frozen at 7:19 — the clue in plain sight
  const hourA = ((7 + 19 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const minA = (19 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#1d150c'; ctx.lineCap = 'round';
  ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(hourA) * 19, fy + Math.sin(hourA) * 19); ctx.stroke();
  ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(minA) * 29, fy + Math.sin(minA) * 29); ctx.stroke();
  ctx.fillStyle = '#8a6d2f'; ctx.beginPath(); ctx.arc(fx, fy, 3.5, 0, Math.PI * 2); ctx.fill();
  // glass trunk + pendulum (still swinging, out of habit)
  ctx.fillStyle = 'rgba(10,14,18,0.85)'; rr(ctx, x + 16, y + 128, w - 32, 210, 6); ctx.fill();
  const swing = Math.sin(t * 2.4) * 0.32;
  const px = fx + Math.sin(swing) * 128, py = y + 150 + Math.cos(swing) * 128;
  ctx.strokeStyle = '#c9a44e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(fx, y + 150); ctx.lineTo(px, py); ctx.stroke();
  const bob = ctx.createRadialGradient(px - 5, py - 5, 2, px, py, 17);
  bob.addColorStop(0, '#f2d98c'); bob.addColorStop(1, '#9a742a');
  ctx.fillStyle = bob; ctx.beginPath(); ctx.arc(px, py, 16, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(200,225,255,0.10)';
  ctx.beginPath(); ctx.moveTo(x + 20, y + 336); ctx.lineTo(x + 44, y + 132); ctx.lineTo(x + 58, y + 132); ctx.lineTo(x + 34, y + 336); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e4f26'; ctx.lineWidth = 2; rr(ctx, x + 16, y + 128, w - 32, 210, 6); ctx.stroke();
  // plinth
  ctx.fillStyle = '#2b1c0e'; rr(ctx, x - 4, y + h - 34, w + 8, 34, 5); ctx.fill();
}

function drawPainting(ctx) {
  const x = 676, y = 102, w = 180, h = 138;
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 6, y + 8, w, h, 4); ctx.fill();
  ctx.fillStyle = grad(ctx, x, y, x + w, y + h, [[0, '#8a6d2f'], [0.5, '#c9a44e'], [1, '#7a5c24']]);
  rr(ctx, x, y, w, h, 4); ctx.fill();
  ctx.save();
  ctx.beginPath(); ctx.rect(x + 10, y + 10, w - 20, h - 20); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#2c3e63'], [0.55, '#7a5a6e'], [0.72, '#d9905f'], [1, '#274b63']]);
  ctx.fillRect(x + 10, y + 10, w - 20, h - 20);
  // sea sparkle
  const rand = rng(99);
  ctx.fillStyle = 'rgba(255,214,150,0.55)';
  for (let i = 0; i < 42; i++) ctx.fillRect(x + 14 + rand() * (w - 28), y + 96 + rand() * 30, 5 + rand() * 8, 1.6);
  // rock + lighthouse
  ctx.fillStyle = '#1c2430';
  ctx.beginPath(); ctx.moveTo(x + 96, y + 128); ctx.lineTo(x + 118, y + 84); ctx.lineTo(x + 146, y + 128); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#e8e2d4' : '#a33b2e';
    const ly = y + 84 - i * 13;
    ctx.beginPath();
    ctx.moveTo(x + 122 - i * 0.8, ly); ctx.lineTo(x + 140 + i * 0.8, ly);
    ctx.lineTo(x + 139 + i * 0.8, ly - 13); ctx.lineTo(x + 123 - i * 0.8, ly - 13);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#1c2430'; ctx.fillRect(x + 121, y + 26, 20, 8);
  ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(x + 131, y + 30, 4.5, 0, Math.PI * 2); ctx.fill();
  const beam = grad(ctx, x + 131, y + 30, x + 20, y + 52, [[0, 'rgba(255,233,168,0.5)'], [1, 'rgba(255,233,168,0)']]);
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(x + 131, y + 30); ctx.lineTo(x + 16, y + 40); ctx.lineTo(x + 16, y + 66); ctx.closePath(); ctx.fill();
  ctx.restore();
  // plaque
  ctx.fillStyle = '#c9a44e'; rr(ctx, x + w / 2 - 58, y + h + 6, 116, 18, 3); ctx.fill();
  ctx.fillStyle = '#3a2c10'; ctx.font = 'italic 11px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('“For the hour she left.”', x + w / 2, y + h + 15.5);
}

function drawDesk(ctx, t, drawerOpen) {
  const x = 652, y = 404, w = 256, h = 146;
  // lamp glow first (under everything on the desk)
  const flicker = 1 + Math.sin(t * 11) * 0.015 + Math.sin(t * 23.7) * 0.01;
  const glow = ctx.createRadialGradient(706, 356, 8, 706, 356, 300 * flicker);
  glow.addColorStop(0, 'rgba(255,205,120,0.34)');
  glow.addColorStop(0.45, 'rgba(255,180,90,0.13)');
  glow.addColorStop(1, 'rgba(255,180,90,0)');
  ctx.fillStyle = glow; ctx.fillRect(380, 60, 640, 590);
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(x + w / 2, y + h + 14, w / 2 + 16, 16, 0, 0, Math.PI * 2); ctx.fill();
  // body
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#43301c'], [0.5, '#573f24'], [1, '#382713']]);
  rr(ctx, x, y + 18, w, h - 18, 6); ctx.fill();
  // top
  ctx.fillStyle = grad(ctx, 0, y, 0, y + 22, [[0, '#6e512e'], [1, '#4d3620']]);
  rr(ctx, x - 8, y, w + 16, 24, 5); ctx.fill();
  // pedestal panels
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2;
  rr(ctx, x + 16, y + 44, 66, 88, 4); ctx.stroke();
  rr(ctx, x + w - 82, y + 44, 66, 88, 4); ctx.stroke();
  // drawer
  const dx = x + 56, dy = y + 42, dw = 152, dh = 62;
  if (drawerOpen) {
    ctx.fillStyle = '#120b05'; rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.fillStyle = grad(ctx, 0, dy + dh - 6, 0, dy + dh + 34, [[0, '#6e512e'], [1, '#43301c']]);
    ctx.beginPath();
    ctx.moveTo(dx - 8, dy + dh + 34); ctx.lineTo(dx + 8, dy + dh - 4);
    ctx.lineTo(dx + dw - 8, dy + dh - 4); ctx.lineTo(dx + dw + 8, dy + dh + 34);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#e9dfc8'; rr(ctx, dx + 22, dy + 14, 46, 30, 2); ctx.fill(); // papers left behind
    ctx.fillStyle = '#31456e'; rr(ctx, dx + 88, dy + 18, 40, 24, 2); ctx.fill();
  } else {
    ctx.fillStyle = grad(ctx, 0, dy, 0, dy + dh, [[0, '#5d4226'], [1, '#453016']]);
    rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = 'rgba(232,201,138,0.25)'; rr(ctx, dx + 7, dy + 7, dw - 14, dh - 14, 3); ctx.stroke();
  }
  // drawer pull + keyhole
  ctx.fillStyle = '#c9a44e';
  ctx.beginPath(); ctx.arc(dx + dw / 2, dy + dh - 12, 7, 0, Math.PI); ctx.fill();
  ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 20, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1d150c';
  ctx.beginPath(); ctx.arc(dx + dw / 2, dy + 19, 2.6, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(dx + dw / 2 - 1.6, dy + 19, 3.2, 7);
  // on the desk: escapement parts, loupe, papers, ink
  ctx.fillStyle = '#e9dfc8'; rr(ctx, x + 108, y - 6, 74, 16, 2); ctx.fill();
  ctx.strokeStyle = 'rgba(60,50,40,0.5)'; ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x + 116, y - 1 + i * 4); ctx.lineTo(x + 172, y - 1 + i * 4); ctx.stroke(); }
  drawGear(ctx, x + 210, y + 2, 13, 9, t * 0.15, '#c9a44e');
  drawGear(ctx, x + 232, y + 6, 9, 8, -t * 0.2, '#9aa2ac');
  ctx.strokeStyle = '#2b2118'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x + 92, y + 2, 10, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 99, y + 9); ctx.lineTo(x + 112, y + 16); ctx.stroke();
  ctx.fillStyle = 'rgba(190,220,240,0.35)';
  ctx.beginPath(); ctx.arc(x + 92, y + 2, 9, 0, Math.PI * 2); ctx.fill();
  // banker's lamp
  ctx.fillStyle = '#8a6d2f'; ctx.beginPath(); ctx.ellipse(706, y + 2, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#8a6d2f'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(706, y); ctx.quadraticCurveTo(706, y - 44, 700, y - 58); ctx.stroke();
  const shade = grad(ctx, 0, y - 84, 0, y - 44, [[0, '#2e7d5b'], [0.6, '#1f5c40'], [1, '#17452f']]);
  ctx.fillStyle = shade;
  ctx.beginPath();
  ctx.moveTo(664, y - 46);
  ctx.quadraticCurveTo(664, y - 86, 706, y - 86);
  ctx.quadraticCurveTo(748, y - 86, 748, y - 46);
  ctx.quadraticCurveTo(706, y - 34, 664, y - 46);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,230,170,0.9)';
  ctx.beginPath(); ctx.ellipse(706, y - 45, 36, 6, 0, 0, Math.PI * 2); ctx.fill();
}

export function drawGear(ctx, cx, cy, r, teeth, rot, color) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const a2 = a + (Math.PI / teeth) * 0.55;
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    ctx.lineTo(Math.cos(a + 0.12) * r * 1.22, Math.sin(a + 0.12) * r * 1.22);
    ctx.lineTo(Math.cos(a2 - 0.12) * r * 1.22, Math.sin(a2 - 0.12) * r * 1.22);
    ctx.lineTo(Math.cos(a2) * r, Math.sin(a2) * r);
  }
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(20,14,8,0.85)';
  ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawRugAndPlant(ctx, rugMoved) {
  // rug (trapezoid, folded corner until searched)
  const rugX = rugMoved ? 452 : 382;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(rugX + 40, 548); ctx.lineTo(rugX + 380, 548); ctx.lineTo(rugX + 420, 632); ctx.lineTo(rugX, 632);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#5d2430'; ctx.fillRect(rugX, 548, 420, 84);
  ctx.strokeStyle = '#c9a44e'; ctx.lineWidth = 3;
  ctx.strokeRect(rugX + 22, 560, 376, 60);
  ctx.strokeStyle = 'rgba(232,201,138,0.5)'; ctx.lineWidth = 1.6;
  ctx.strokeRect(rugX + 36, 568, 348, 44);
  ctx.fillStyle = 'rgba(232,201,138,0.65)';
  for (let i = 0; i < 7; i++) {
    const cx = rugX + 70 + i * 48, cy = 590;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 13); ctx.lineTo(cx + 13, cy); ctx.lineTo(cx, cy + 13); ctx.lineTo(cx - 13, cy);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  if (!rugMoved) {
    // folded corner — the invitation
    ctx.fillStyle = '#7a3140';
    ctx.beginPath(); ctx.moveTo(382, 632); ctx.lineTo(446, 632); ctx.lineTo(408, 592); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,160,0.25)';
    ctx.beginPath(); ctx.moveTo(408, 592); ctx.lineTo(446, 632); ctx.lineTo(428, 632); ctx.closePath(); ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(230,215,180,0.13)'; ctx.fillRect(382, 548, 70, 84); // pale patch
  }
  // fern in a brass pot
  const px = 164, py = 556;
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath(); ctx.ellipse(px, py + 8, 52, 10, 0, 0, Math.PI * 2); ctx.fill();
  const rand = rng(31337);
  for (let i = 0; i < 26; i++) {
    const a = -Math.PI / 2 + (rand() - 0.5) * 1.9;
    const len = 62 + rand() * 66;
    const ex = px + Math.cos(a) * len, ey = py - 34 + Math.sin(a) * len * 0.9;
    ctx.strokeStyle = `hsl(${128 + rand() * 26}, 38%, ${24 + rand() * 16}%)`;
    ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px, py - 34);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.5, py - 34 + Math.sin(a) * len * 0.62 - 14, ex, ey + 16);
    ctx.stroke();
  }
  ctx.fillStyle = grad(ctx, px - 34, 0, px + 34, 0, [[0, '#8a6d2f'], [0.5, '#c9a44e'], [1, '#6e551f']]);
  ctx.beginPath();
  ctx.moveTo(px - 36, py - 40); ctx.lineTo(px + 36, py - 40); ctx.lineTo(px + 26, py + 6); ctx.lineTo(px - 26, py + 6);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a8842f'; rr(ctx, px - 40, py - 48, 80, 12, 4); ctx.fill();
}

function drawChain(ctx, x0, y0, x1, y1, sag, alpha) {
  const mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + sag;
  ctx.strokeStyle = `rgba(24,26,30,${alpha})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.strokeStyle = `rgba(170,178,190,${alpha})`; ctx.lineWidth = 2.4;
  ctx.setLineDash([7, 6]);
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  ctx.setLineDash([]);
}

function drawDoor(ctx, state, t) {
  const x = 966, y = 76, w = 230, h = 562;
  // frame
  ctx.fillStyle = '#1d130a'; rr(ctx, x - 12, y - 12, w + 24, h + 12, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(232,201,138,0.18)'; ctx.lineWidth = 2; rr(ctx, x - 12, y - 12, w + 24, h + 12, 8); ctx.stroke();
  if (state.won) {
    // open doorway: dawn street
    const sky = grad(ctx, 0, y, 0, y + h, [[0, '#f7c873'], [0.45, '#e8906a'], [0.75, '#7a5a72'], [1, '#3c3a55']]);
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#fff3cf'; ctx.beginPath(); ctx.arc(x + w / 2, y + 210, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(40,34,58,0.9)';
    ctx.beginPath();
    ctx.moveTo(x, y + h); ctx.lineTo(x, y + 330); ctx.lineTo(x + 52, y + 300); ctx.lineTo(x + 104, y + 336);
    ctx.lineTo(x + 150, y + 308); ctx.lineTo(x + w, y + 342); ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,220,150,0.95)';
    for (const [wx, wy] of [[24, 380], [70, 402], [160, 388], [196, 420], [110, 440]]) ctx.fillRect(x + wx, y + wy, 9, 12);
    // wet street shine
    ctx.fillStyle = grad(ctx, 0, y + 470, 0, y + h, [[0, 'rgba(247,200,115,0)'], [1, 'rgba(247,200,115,0.35)']]);
    ctx.fillRect(x, y + 470, w, h - 470);
    // the door itself, swung toward the viewer on its right hinge
    ctx.save();
    ctx.translate(x + w, y);
    ctx.transform(0.34, 0.06, 0, 1, 0, 0);
    ctx.fillStyle = grad(ctx, -w, 0, 0, 0, [[0, '#4a3520'], [1, '#2e2013']]);
    ctx.fillRect(-w, 0, w, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 3;
    rr(ctx, -w + 26, 34, w - 52, 200, 6); ctx.stroke();
    rr(ctx, -w + 26, 290, w - 52, 220, 6); ctx.stroke();
    ctx.restore();
    return;
  }
  // closed door slab
  ctx.fillStyle = grad(ctx, x, 0, x + w, 0, [[0, '#4d3620'], [0.5, '#5d4226'], [1, '#3d2a18']]);
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + i * (w / 5), y); ctx.lineTo(x + i * (w / 5), y + h); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  rr(ctx, x + 24, y + 26, w - 48, 168, 6); ctx.stroke();
  rr(ctx, x + 24, y + 368, w - 48, 160, 6); ctx.stroke();
  // handle
  ctx.fillStyle = '#c9a44e';
  ctx.beginPath(); ctx.arc(x + 34, y + 300, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a6d2f'; ctx.beginPath(); ctx.arc(x + 34, y + 300, 6, 0, Math.PI * 2); ctx.fill();

  const open = state.locks;
  // chains (each slackens and fades as its lock opens)
  drawChain(ctx, x + 6, y + 96, x + w - 6, y + 150, open.pad ? 64 : 12, open.pad ? 0.25 : 0.95);
  drawChain(ctx, x + 6, y + 250, x + w - 6, y + 196, open.dial ? 70 : 12, open.dial ? 0.25 : 0.95);
  drawChain(ctx, x + 6, y + 420, x + w - 6, y + 372, open.key ? 66 : 12, open.key ? 0.25 : 0.95);

  // — keypad lock (top left of door)
  const kx = 984, ky = 148;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, kx + 4, ky + 5, 66, 100, 9); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, ky, 0, ky + 100, [[0, '#3c424c'], [1, '#22262e']]);
  rr(ctx, kx, ky, 66, 100, 9); ctx.fill();
  ctx.fillStyle = open.pad ? '#12351f' : '#0d1a24'; rr(ctx, kx + 8, ky + 8, 50, 20, 4); ctx.fill();
  ctx.fillStyle = open.pad ? '#5ee08a' : '#7fd4ff';
  ctx.font = '700 14px "SF Mono", Menlo, monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(open.pad ? 'OPEN' : '····', kx + 33, ky + 19);
  ctx.fillStyle = '#596270';
  for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
    rr(ctx, kx + 9 + c * 17, ky + 36 + r * 15, 13, 11, 3); ctx.fill();
  }
  ctx.fillStyle = open.pad ? '#5ee08a' : '#e05e5e';
  ctx.beginPath(); ctx.arc(kx + 58, ky + 16, 3.4, 0, Math.PI * 2); ctx.fill();

  // — rotary dial lock (centre)
  const dcx = 1114, dcy = 304;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.arc(dcx + 4, dcy + 5, 50, 0, Math.PI * 2); ctx.fill();
  const dialFace = ctx.createRadialGradient(dcx - 14, dcy - 16, 6, dcx, dcy, 50);
  dialFace.addColorStop(0, '#8b939f'); dialFace.addColorStop(0.7, '#565e6a'); dialFace.addColorStop(1, '#333943');
  ctx.fillStyle = dialFace; ctx.beginPath(); ctx.arc(dcx, dcy, 50, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1d2129'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dcx, dcy, 50, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#e8ecf2'; ctx.font = '700 12px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(String(i), dcx + Math.cos(a) * 39, dcy + Math.sin(a) * 39);
  }
  const spin = open.dial ? t * 0.6 : 0;
  ctx.save(); ctx.translate(dcx, dcy); ctx.rotate(spin);
  const hub = ctx.createRadialGradient(-6, -7, 2, 0, 0, 26);
  hub.addColorStop(0, '#c9a44e'); hub.addColorStop(1, '#7a5c24');
  ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(0, 0, 25, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2c10';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(Math.cos(a) * 16, Math.sin(a) * 16, 4.4, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = open.dial ? '#5ee08a' : '#e05e5e';
  ctx.beginPath(); ctx.arc(dcx, dcy - 58, 4, 0, Math.PI * 2); ctx.fill();

  // — key lock plate (lower centre)
  const px = 1040, py = 434, pw = 80, ph = 56;
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, px + 4, py + 5, pw, ph, 8); ctx.fill();
  ctx.fillStyle = grad(ctx, 0, py, 0, py + ph, [[0, '#c9a44e'], [1, '#8a6d2f']]);
  rr(ctx, px, py, pw, ph, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(58,44,16,0.6)'; ctx.lineWidth = 2; rr(ctx, px + 5, py + 5, pw - 10, ph - 10, 6); ctx.stroke();
  ctx.fillStyle = '#241a08';
  ctx.beginPath(); ctx.arc(px + pw / 2, py + 22, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(px + pw / 2 - 4.5, py + 26); ctx.lineTo(px + pw / 2 + 4.5, py + 26); ctx.lineTo(px + pw / 2 + 7, py + 44); ctx.lineTo(px + pw / 2 - 7, py + 44);
  ctx.closePath(); ctx.fill();
  if (open.key) {
    ctx.strokeStyle = '#5ee08a'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(px + pw - 20, py + 16); ctx.lineTo(px + pw - 14, py + 23); ctx.lineTo(px + pw - 6, py + 10); ctx.stroke();
  }
}

function drawDust(ctx, t) {
  const rand = rng(2026);
  ctx.fillStyle = 'rgba(255,226,170,0.5)';
  for (let i = 0; i < 46; i++) {
    const bx = 90 + rand() * 820, by = 90 + rand() * 460;
    const dx = Math.sin(t * 0.24 + i * 1.7) * 14, dy = Math.cos(t * 0.19 + i * 2.3) * 10;
    ctx.globalAlpha = 0.10 + 0.16 * (0.5 + 0.5 * Math.sin(t * 0.7 + i));
    ctx.beginPath(); ctx.arc(bx + dx, by + dy, 1.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** Draw the whole room for `state` at animation time `t` (seconds). */
export function drawRoom(ctx, state, t) {
  drawWallAndFloor(ctx);
  drawWindow(ctx, t);
  drawVent(ctx, state.ventOpen);
  drawBookshelf(ctx);
  drawClock(ctx, t);
  drawPainting(ctx);
  drawRugAndPlant(ctx, state.rugMoved);
  drawDesk(ctx, t, state.drawerOpen);
  drawDoor(ctx, state, t);
  drawDust(ctx, t);
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2 - 30, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,6,10,0.52)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, W, H);
}

// ---- inventory icons -------------------------------------------------------

export function drawItemIcon(ctx, id, cx, cy, s) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  if (id === 'key') {
    ctx.strokeStyle = '#e3bc5e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(-13, 0, 9, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(22, 0); ctx.stroke();
    ctx.lineWidth = 4.4;
    ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(14, 8); ctx.moveTo(21, 0); ctx.lineTo(21, 10); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,200,0.8)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-13, 0, 9, Math.PI * 0.9, Math.PI * 1.6); ctx.stroke();
  } else if (id === 'screwdriver') {
    ctx.rotate(-0.7);
    ctx.fillStyle = '#b8bfc9'; ctx.fillRect(2, -2.2, 24, 4.4);
    ctx.fillStyle = '#8b939f'; ctx.beginPath();
    ctx.moveTo(26, -2.2); ctx.lineTo(31, 0); ctx.lineTo(26, 2.2); ctx.closePath(); ctx.fill();
    const handle = grad(ctx, 0, -8, 0, 8, [[0, '#e09a3e'], [0.5, '#c47a24'], [1, '#9a5c16']]);
    ctx.fillStyle = handle; rr(ctx, -26, -7.5, 28, 15, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(90,50,10,0.55)'; ctx.lineWidth = 2;
    for (const hx of [-19, -12, -5]) { ctx.beginPath(); ctx.moveTo(hx, -6); ctx.lineTo(hx, 6); ctx.stroke(); }
  } else if (id === 'note') {
    ctx.rotate(-0.08);
    ctx.fillStyle = '#efe4c8'; rr(ctx, -17, -21, 34, 42, 3); ctx.fill();
    ctx.fillStyle = 'rgba(160,130,80,0.35)';
    ctx.beginPath(); ctx.moveTo(17, 21); ctx.lineTo(6, 21); ctx.lineTo(17, 10); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(70,58,44,0.75)'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-11, -12 + i * 8);
      ctx.bezierCurveTo(-4, -15 + i * 8, 3, -9 + i * 8, 11 - (i === 3 ? 7 : 0), -12 + i * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}
