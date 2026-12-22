// The Clockmaker's Vault — shell: canvas, HUD, inventory, panels, input.
// Rules live in logic.js, art in art.js, sound in audio.js. Animation runs
// on a fixed 120 Hz timestep; the room's randomness is seeded in art.js, so
// a given ?shot= scene renders the same frame every time.

import { drawRoom, drawItemIcon, drawGear, rr, HOTSPOTS, W, H } from './art.js';
import {
  freshState, clickHotspot, pressPad, turnDial, confirmDial,
  selectItem, hint, locksOpen, ITEMS,
} from './logic.js';
import { ensureAudio, play } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');

const ui = {
  screen: 'title',           // title | play
  panel: null,               // null | keypad | dial | note | help
  message: 'Three locks. One room. Everything you need is already here.',
  messageBad: false,
  hover: null,
  focusIdx: -1,
  elapsed: 0,
  t: 0,
  shake: 0,
  started: false,
};
let state = freshState();

function say(result) {
  if (!result) return;
  if (result.message) {
    ui.message = result.message;
    ui.messageBad = !result.ok;
    statusEl.textContent = result.message;
  }
  if (!result.ok) ui.shake = 0.28;
  play(result.sound || 'soft');
  if (state.won && ui.screen === 'play') ui.panel = null;
}

// ---- layout constants ------------------------------------------------------
const INV_Y = H - 78;
const slotX = (i) => W / 2 - 150 + i * 104;

function panelRect() {
  return { x: W / 2 - 215, y: 86, w: 430, h: 548 };
}
function padKeyRect(i) {
  const p = panelRect();
  const col = i % 3, row = (i / 3) | 0;
  return { x: p.x + 62 + col * 106, y: p.y + 196 + row * 76, w: 92, h: 62 };
}
const PAD_KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'E'];
function dialBtnRects() {
  const p = panelRect();
  return {
    left: { x: p.x + 52, y: p.y + 428, w: 92, h: 56 },
    seat: { x: p.x + 158, y: p.y + 428, w: 114, h: 56 },
    right: { x: p.x + 286, y: p.y + 428, w: 92, h: 56 },
  };
}
const inRect = (mx, my, r) => mx >= r.x && mx <= r.x + r.w && my >= r.y && my <= r.y + r.h;

// ---- actions ---------------------------------------------------------------
function activateHotspot(id) {
  ensureAudio();
  if (id === 'keypad') { ui.panel = 'keypad'; play('soft'); return; }
  if (id === 'dial') { ui.panel = 'dial'; play('soft'); return; }
  say(clickHotspot(state, id));
}

function onClick(mx, my) {
  ensureAudio();
  if (ui.screen === 'title') {
    if (inRect(mx, my, { x: W / 2 - 130, y: 452, w: 260, h: 60 })) startGame();
    return;
  }
  if (state.won) {
    if (inRect(mx, my, { x: W / 2 - 130, y: 486, w: 260, h: 56 })) resetGame();
    return;
  }
  // top-right buttons
  if (inRect(mx, my, { x: W - 216, y: 14, w: 92, h: 38 })) { say(hint(state)); return; }
  if (inRect(mx, my, { x: W - 112, y: 14, w: 92, h: 38 })) { ui.panel = ui.panel === 'help' ? null : 'help'; play('soft'); return; }

  if (ui.panel) {
    const p = panelRect();
    if (inRect(mx, my, { x: p.x + p.w - 52, y: p.y + 14, w: 38, h: 38 }) || !inRect(mx, my, p)) {
      ui.panel = null; play('soft'); return;
    }
    if (ui.panel === 'keypad') {
      for (let i = 0; i < 12; i++) {
        if (inRect(mx, my, padKeyRect(i))) {
          say(pressPad(state, PAD_KEYS[i]));
          if (state.locks.pad) ui.panel = null;
          return;
        }
      }
    } else if (ui.panel === 'dial') {
      const b = dialBtnRects();
      if (inRect(mx, my, b.left)) { say(turnDial(state, -1)); return; }
      if (inRect(mx, my, b.right)) { say(turnDial(state, 1)); return; }
      if (inRect(mx, my, b.seat)) {
        say(confirmDial(state));
        if (state.locks.dial) ui.panel = null;
        return;
      }
      // clicking the dial face turns it toward that side
      const dcx = W / 2, dcy = p.y + 268;
      if (Math.hypot(mx - dcx, my - dcy) < 128) { say(turnDial(state, mx < dcx ? -1 : 1)); return; }
    }
    return;
  }

  // inventory slots
  for (let i = 0; i < 3; i++) {
    const r = { x: slotX(i), y: INV_Y, w: 92, h: 64 };
    if (inRect(mx, my, r)) {
      const id = state.inventory[i];
      if (id === 'note' && state.selected !== 'note') { ui.panel = 'note'; play('soft'); return; }
      if (id) say(selectItem(state, id));
      return;
    }
  }
  const spot = HOTSPOTS.find((s) => inRect(mx, my, s));
  if (spot) activateHotspot(spot.id);
}

function startGame() {
  ui.screen = 'play';
  ui.started = true;
  play('hint');
  ui.message = 'The door has three locks: a keyhole, a keypad, a dial. Start anywhere — the rug, perhaps.';
  statusEl.textContent = ui.message;
}
function resetGame() {
  state = freshState();
  ui.panel = null; ui.elapsed = 0; ui.screen = 'play';
  ui.message = 'Again. Three locks, one room, and you know where everything is.';
  play('soft');
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'Tab') {
    e.preventDefault();
    ui.focusIdx = (ui.focusIdx + (e.shiftKey ? HOTSPOTS.length - 1 : 1)) % HOTSPOTS.length;
    ui.hover = HOTSPOTS[ui.focusIdx].id;
    return;
  }
  ensureAudio();
  if (ui.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) { startGame(); return; }
  if (state.won && e.key === 'Enter') { resetGame(); return; }
  if (e.key === 'Escape') { ui.panel = null; return; }
  if (ui.panel === 'keypad') {
    if (/^[0-9]$/.test(e.key)) say(pressPad(state, e.key));
    else if (e.key === 'Enter') { say(pressPad(state, 'E')); if (state.locks.pad) ui.panel = null; }
    else if (e.key === 'Backspace' || e.key.toLowerCase() === 'c') say(pressPad(state, 'C'));
    return;
  }
  if (ui.panel === 'dial') {
    if (e.key === 'ArrowLeft' || e.key.toLowerCase() === 'a') say(turnDial(state, -1));
    else if (e.key === 'ArrowRight' || e.key.toLowerCase() === 'd') say(turnDial(state, 1));
    else if (e.key === 'Enter' || e.key === ' ') { say(confirmDial(state)); if (state.locks.dial) ui.panel = null; }
    return;
  }
  if (ui.panel) return;
  const k = e.key.toLowerCase();
  if (k === 'h') say(hint(state));
  else if (['1', '2', '3'].includes(k)) {
    const id = state.inventory[Number(k) - 1];
    if (id) say(selectItem(state, id));
  } else if (e.key === 'Enter' && ui.focusIdx >= 0) {
    activateHotspot(HOTSPOTS[ui.focusIdx].id);
  }
});

function toLogical(e) {
  const r = canvas.getBoundingClientRect();
  return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
}
canvas.addEventListener('pointermove', (e) => {
  const { x, y } = toLogical(e);
  const spot = ui.panel || ui.screen !== 'play' || state.won
    ? null : HOTSPOTS.find((s) => inRect(x, y, s));
  ui.hover = spot ? spot.id : null;
  canvas.style.cursor = spot || ui.panel || ui.screen === 'title' ? 'pointer' : 'default';
});
canvas.addEventListener('pointerdown', (e) => {
  const { x, y } = toLogical(e);
  onClick(x, y);
});

// ---- drawing: HUD ----------------------------------------------------------
function fmtTime(s) {
  const m = (s / 60) | 0, sec = (s % 60) | 0;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

function pill(x, y, w, h, fill) {
  ctx.fillStyle = fill;
  rr(ctx, x, y, w, h, h / 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.22)'; ctx.lineWidth = 1;
  rr(ctx, x, y, w, h, h / 2); ctx.stroke();
}

function drawHUD() {
  // title chip
  pill(16, 14, 252, 38, 'rgba(10,16,14,0.62)');
  ctx.fillStyle = '#f2e7cf'; ctx.font = '600 16px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText("THE CLOCKMAKER'S VAULT", 34, 34);
  // locks + timer chip
  pill(W / 2 - 150, 14, 300, 38, 'rgba(10,16,14,0.62)');
  const names = [['key', 'KEY'], ['pad', 'CODE'], ['dial', 'DIAL']];
  names.forEach(([id, label], i) => {
    const cx = W / 2 - 128 + i * 66;
    ctx.fillStyle = state.locks[id] ? '#5ee08a' : 'rgba(240,230,210,0.28)';
    ctx.beginPath(); ctx.arc(cx, 33, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = state.locks[id] ? '#b8f2cc' : 'rgba(240,230,210,0.65)';
    ctx.font = '700 10px -apple-system, "Segoe UI", sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(label, cx + 10, 34);
  });
  ctx.fillStyle = '#f2e7cf'; ctx.font = '600 15px "SF Mono", Menlo, monospace'; ctx.textAlign = 'right';
  ctx.fillText(fmtTime(ui.elapsed), W / 2 + 132, 34);
  // buttons
  for (const [x, label] of [[W - 216, 'Hint'], [W - 112, 'How to play']]) {
    pill(x, 14, 92, 38, 'rgba(10,16,14,0.62)');
    ctx.fillStyle = '#f2e7cf'; ctx.font = '600 14px -apple-system, "Segoe UI", sans-serif';
    ctx.textAlign = 'center'; ctx.fillText(label, x + 46, 34);
  }
}

function drawInventory() {
  // bar
  const bx = W / 2 - 238, bw = 476;
  ctx.fillStyle = 'rgba(8,12,11,0.72)';
  rr(ctx, bx, INV_Y - 12, bw, 88, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.16)'; rr(ctx, bx, INV_Y - 12, bw, 88, 18); ctx.stroke();
  ctx.fillStyle = 'rgba(242,231,207,0.75)';
  ctx.font = '700 10px -apple-system, "Segoe UI", sans-serif'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.save();
  ctx.translate(bx + 22, INV_Y + 32); ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center'; ctx.fillText('I N V E N T O R Y', 0, 0);
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const x = slotX(i), y = INV_Y;
    const id = state.inventory[i];
    const selected = id && state.selected === id;
    ctx.fillStyle = selected ? 'rgba(201,164,78,0.30)' : 'rgba(255,248,230,0.07)';
    rr(ctx, x, y, 92, 64, 12); ctx.fill();
    ctx.strokeStyle = selected ? '#e3bc5e' : 'rgba(255,240,210,0.18)';
    ctx.lineWidth = selected ? 2.4 : 1.2;
    rr(ctx, x, y, 92, 64, 12); ctx.stroke();
    if (id) {
      drawItemIcon(ctx, id, x + 46, y + 27, 1);
      ctx.fillStyle = '#f2e7cf'; ctx.font = '600 11.5px -apple-system, "Segoe UI", sans-serif';
      ctx.textAlign = 'center'; ctx.fillText(ITEMS[id].name, x + 46, y + 54);
    } else {
      ctx.strokeStyle = 'rgba(242,231,207,0.14)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(x + 46, y + 32, 11, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.fillStyle = 'rgba(242,231,207,0.4)'; ctx.font = '700 10px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(String(i + 1), x + 8, y + 11);
  }
  // moves / hints readout
  ctx.fillStyle = 'rgba(242,231,207,0.65)';
  ctx.font = '600 11px -apple-system, "Segoe UI", sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`${state.moves} moves`, bx + bw - 76, INV_Y + 20);
  ctx.fillText(`${state.hintsUsed} hints`, bx + bw - 76, INV_Y + 40);
}

function wrapText(text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines.slice(0, 2);
}

function drawMessage() {
  ctx.font = '500 16.5px Georgia, serif';
  const lines = wrapText(ui.message, 760);
  const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 48;
  const h = lines.length * 23 + 20;
  const x = W / 2 - w / 2, y = INV_Y - 26 - h;
  ctx.fillStyle = ui.messageBad ? 'rgba(46,16,14,0.82)' : 'rgba(8,14,12,0.82)';
  rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = ui.messageBad ? 'rgba(255,150,130,0.4)' : 'rgba(255,240,210,0.2)';
  ctx.lineWidth = 1; rr(ctx, x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = '#f6ecd6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, W / 2, y + 21 + i * 23));
}

function drawHover() {
  if (!ui.hover || ui.panel || ui.screen !== 'play' || state.won) return;
  const s = HOTSPOTS.find((h) => h.id === ui.hover);
  if (!s) return;
  ctx.strokeStyle = 'rgba(255,222,150,0.85)'; ctx.lineWidth = 2;
  ctx.setLineDash([7, 6]);
  rr(ctx, s.x, s.y, s.w, s.h, 10); ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = '600 13.5px -apple-system, "Segoe UI", sans-serif';
  const w = ctx.measureText(s.label).width + 26;
  const x = Math.min(Math.max(s.x + s.w / 2 - w / 2, 10), W - w - 10);
  const y = Math.max(s.y - 40, 62);
  pill(x, y, w, 30, 'rgba(10,16,14,0.85)');
  ctx.fillStyle = '#ffe9bb'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(s.label, x + w / 2, y + 16);
}

// ---- drawing: panels -------------------------------------------------------
function panelShell(title, subtitle) {
  ctx.fillStyle = 'rgba(4,8,10,0.55)'; ctx.fillRect(0, 0, W, H);
  const p = panelRect();
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, p.x + 6, p.y + 10, p.w, p.h, 24); ctx.fill();
  const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  g.addColorStop(0, '#26332c'); g.addColorStop(1, '#17211c');
  ctx.fillStyle = g; rr(ctx, p.x, p.y, p.w, p.h, 24); ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,210,0.25)'; ctx.lineWidth = 1.4;
  rr(ctx, p.x, p.y, p.w, p.h, 24); ctx.stroke();
  ctx.fillStyle = '#f2e7cf'; ctx.font = '600 25px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(title, W / 2, p.y + 44);
  ctx.fillStyle = 'rgba(242,231,207,0.7)'; ctx.font = 'italic 14.5px Georgia, serif';
  ctx.fillText(subtitle, W / 2, p.y + 74);
  // close button
  ctx.fillStyle = 'rgba(255,248,230,0.1)';
  ctx.beginPath(); ctx.arc(p.x + p.w - 33, p.y + 33, 17, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f2e7cf'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(p.x + p.w - 39, p.y + 27); ctx.lineTo(p.x + p.w - 27, p.y + 39);
  ctx.moveTo(p.x + p.w - 27, p.y + 27); ctx.lineTo(p.x + p.w - 39, p.y + 39);
  ctx.stroke();
  return p;
}

function drawKeypadPanel() {
  const p = panelShell('The Keypad Lock', 'Four digits. The hour, as HHMM — someone left it written in plain sight.');
  // display
  ctx.fillStyle = '#0a141c'; rr(ctx, p.x + 62, p.y + 102, 306, 66, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(127,212,255,0.35)'; rr(ctx, p.x + 62, p.y + 102, 306, 66, 12); ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const cx = p.x + 116 + i * 66, cy = p.y + 135;
    ctx.strokeStyle = 'rgba(127,212,255,0.3)'; ctx.lineWidth = 1.6;
    rr(ctx, cx - 24, cy - 24, 48, 48, 9); ctx.stroke();
    ctx.fillStyle = '#aee6ff'; ctx.font = '700 30px "SF Mono", Menlo, monospace';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.padEntry[i] || '·', cx, cy + 1);
  }
  PAD_KEYS.forEach((key, i) => {
    const r = padKeyRect(i);
    const isEnter = key === 'E';
    ctx.fillStyle = isEnter ? '#2e7d5b' : 'rgba(255,248,230,0.09)';
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = isEnter ? 'rgba(140,255,190,0.5)' : 'rgba(255,240,210,0.18)';
    ctx.lineWidth = 1.2; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
    ctx.fillStyle = '#f6ecd6';
    ctx.font = isEnter ? '700 17px -apple-system, sans-serif' : '600 24px -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(isEnter ? 'ENTER' : key, r.x + r.w / 2, r.y + r.h / 2 + 1);
  });
  ctx.fillStyle = 'rgba(242,231,207,0.55)'; ctx.font = '13px -apple-system, sans-serif';
  ctx.fillText('Type digits, Enter to submit, Esc to step back.', W / 2, p.y + p.h - 26);
}

function drawDialPanel() {
  const p = panelShell('The Rotary Dial', 'Three stops, in order. Turn, then seat each stop with the centre button.');
  const dcx = W / 2, dcy = p.y + 268, R = 128;
  // entered stops
  for (let i = 0; i < 3; i++) {
    const cx = W / 2 - 52 + i * 52, cy = p.y + 112;
    const filled = state.dialEntered[i] !== undefined;
    ctx.fillStyle = filled ? 'rgba(201,164,78,0.32)' : 'rgba(255,248,230,0.07)';
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = filled ? '#e3bc5e' : 'rgba(255,240,210,0.25)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy, 19, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#f6ecd6'; ctx.font = '700 17px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(filled ? String(state.dialEntered[i]) : '·', cx, cy + 1);
  }
  // marker at top
  ctx.fillStyle = '#e3bc5e';
  ctx.beginPath();
  ctx.moveTo(dcx - 11, dcy - R - 16); ctx.lineTo(dcx + 11, dcy - R - 16); ctx.lineTo(dcx, dcy - R - 2);
  ctx.closePath(); ctx.fill();
  // dial face: numbers rotate so the current stop sits under the marker
  const face = ctx.createRadialGradient(dcx - 40, dcy - 46, 10, dcx, dcy, R);
  face.addColorStop(0, '#98a1ad'); face.addColorStop(0.7, '#5c646f'); face.addColorStop(1, '#363d47');
  ctx.fillStyle = face; ctx.beginPath(); ctx.arc(dcx, dcy, R, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1d2129'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dcx, dcy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,24,30,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.arc(dcx, dcy, R - 34, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = ((i - state.dialAt) / 12) * Math.PI * 2 - Math.PI / 2;
    const nx = dcx + Math.cos(a) * (R - 20), ny = dcy + Math.sin(a) * (R - 20);
    const current = i === state.dialAt;
    if (current) {
      ctx.fillStyle = 'rgba(227,188,94,0.9)';
      ctx.beginPath(); ctx.arc(nx, ny, 16, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = current ? '#241a08' : '#eef1f6';
    ctx.font = '700 19px Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(i), nx, ny + 1);
    ctx.fillStyle = 'rgba(20,24,30,0.65)';
    ctx.beginPath(); ctx.arc(dcx + Math.cos(a) * (R - 42), dcy + Math.sin(a) * (R - 42), 3, 0, Math.PI * 2); ctx.fill();
  }
  // hub
  const hub = ctx.createRadialGradient(dcx - 14, dcy - 16, 4, dcx, dcy, 56);
  hub.addColorStop(0, '#e3bc5e'); hub.addColorStop(1, '#7a5c24');
  ctx.fillStyle = hub; ctx.beginPath(); ctx.arc(dcx, dcy, 54, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(58,44,16,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(dcx, dcy, 54, 0, Math.PI * 2); ctx.stroke();
  drawGear(ctx, dcx, dcy, 26, 9, ui.t * 0.25, 'rgba(58,44,16,0.75)');
  // buttons
  const b = dialBtnRects();
  for (const [r, label, primary] of [[b.left, '◀  Turn', false], [b.seat, 'Seat stop', true], [b.right, 'Turn  ▶', false]]) {
    ctx.fillStyle = primary ? '#2e7d5b' : 'rgba(255,248,230,0.09)';
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill();
    ctx.strokeStyle = primary ? 'rgba(140,255,190,0.5)' : 'rgba(255,240,210,0.18)';
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.stroke();
    ctx.fillStyle = '#f6ecd6'; ctx.font = '600 16.5px -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, r.x + r.w / 2, r.y + r.h / 2 + 1);
  }
  ctx.fillStyle = 'rgba(242,231,207,0.55)'; ctx.font = '13px -apple-system, sans-serif';
  ctx.fillText('Arrow keys turn · Enter seats the stop · Esc steps back', W / 2, p.y + p.h - 26);
}

function drawNotePanel() {
  const p = panelShell('The Torn Note', 'Found in the desk drawer, under the screwdriver.');
  ctx.save();
  ctx.translate(W / 2, p.y + 300); ctx.rotate(-0.025);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, -158, -128, 316, 272, 6); ctx.fill();
  ctx.fillStyle = '#efe4c8'; rr(ctx, -164, -136, 316, 272, 6); ctx.fill();
  ctx.fillStyle = 'rgba(160,130,80,0.18)';
  for (let i = 0; i < 6; i++) ctx.fillRect(-164, -136 + i * 46, 316, 1.4);
  ctx.fillStyle = '#3d3226'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'italic 600 27px Georgia, serif';
  ctx.fillText('She left at the hour', 0, -66);
  ctx.fillText('the clock keeps.', 0, -28);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('— M', 84, 44);
  ctx.font = 'italic 16px Georgia, serif'; ctx.fillStyle = 'rgba(61,50,38,0.7)';
  ctx.fillText('(the rest is torn away)', 0, 96);
  ctx.restore();
  ctx.fillStyle = 'rgba(242,231,207,0.55)'; ctx.font = '13px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Click outside the card, or press Esc, to put it away.', W / 2, p.y + p.h - 26);
}

function drawHelpPanel() {
  const p = panelShell('How to Play', 'One room, three locks, no timers ticking against you.');
  const lines = [
    ['Look', 'Move the mouse — anything outlined can be examined. Click to look closer.'],
    ['Take', 'Found things go to your inventory along the bottom (keys 1–3 select).'],
    ['Use', 'Select an item, then click where it belongs: a key in a lock, a tool on screws.'],
    ['Locks', 'The door wears three: a keyhole, a keypad, and a rotary dial. Open all three, then click the door.'],
    ['Clues', 'Everything is in plain sight — a stopped clock, a plaque, an etching, a note.'],
    ['Stuck?', 'The Hint button always knows the next step. It costs nothing but pride.'],
  ];
  lines.forEach(([head, body], i) => {
    const y = p.y + 128 + i * 64;
    ctx.fillStyle = '#e3bc5e'; ctx.font = '700 16px Georgia, serif';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(head, p.x + 44, y);
    ctx.fillStyle = 'rgba(246,236,214,0.92)'; ctx.font = '15px -apple-system, sans-serif';
    wrapText(body, 300).forEach((l, j) => ctx.fillText(l, p.x + 128, y - 10 + j * 20));
  });
}

// ---- drawing: title & win --------------------------------------------------
function drawTitle() {
  ctx.fillStyle = 'rgba(5,9,11,0.45)'; ctx.fillRect(0, 0, W, H);
  drawGear(ctx, W / 2 - 372, 196, 26, 10, ui.t * 0.3, 'rgba(227,188,94,0.7)');
  drawGear(ctx, W / 2 + 372, 196, 26, 10, -ui.t * 0.3, 'rgba(227,188,94,0.7)');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(242,231,207,0.8)';
  ctx.font = '700 14px -apple-system, sans-serif';
  ctx.fillText('A  O N E - R O O M   E S C A P E', W / 2, 148);
  ctx.fillStyle = '#f6ecd6'; ctx.font = '600 64px Georgia, serif';
  ctx.fillText("The Clockmaker's Vault", W / 2, 202);
  ctx.fillStyle = 'rgba(246,236,214,0.88)'; ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('Rain on the window. A clock stopped at 7:19. A door with three locks —', W / 2, 262);
  ctx.fillText('a brass keyhole, a keypad, and a rotary dial. Everything you need is in plain sight.', W / 2, 292);
  // the three locks, previewed
  const chips = [['KEY', 'find it'], ['CODE', 'read the room'], ['DIAL', 'three stops']];
  chips.forEach(([a, b], i) => {
    const x = W / 2 - 252 + i * 176;
    ctx.fillStyle = 'rgba(10,16,14,0.66)'; rr(ctx, x, 336, 160, 66, 16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,0.22)'; rr(ctx, x, 336, 160, 66, 16); ctx.stroke();
    ctx.fillStyle = '#e3bc5e'; ctx.font = '700 17px Georgia, serif';
    ctx.fillText(a, x + 80, 360);
    ctx.fillStyle = 'rgba(246,236,214,0.8)'; ctx.font = '14px -apple-system, sans-serif';
    ctx.fillText(b, x + 80, 384);
  });
  // start button
  const bx = W / 2 - 130, by = 452;
  const g = ctx.createLinearGradient(0, by, 0, by + 60);
  g.addColorStop(0, '#37936c'); g.addColorStop(1, '#256b4c');
  ctx.fillStyle = g; rr(ctx, bx, by, 260, 60, 30); ctx.fill();
  ctx.strokeStyle = 'rgba(170,255,205,0.55)'; ctx.lineWidth = 1.4; rr(ctx, bx, by, 260, 60, 30); ctx.stroke();
  ctx.fillStyle = '#f2fff6'; ctx.font = '700 20px -apple-system, sans-serif';
  ctx.fillText('Step inside', W / 2, by + 31);
  ctx.fillStyle = 'rgba(246,236,214,0.65)'; ctx.font = '14px -apple-system, sans-serif';
  ctx.fillText('Mouse + keyboard · sound on for rain and clockwork · about five minutes', W / 2, 548);
}

function drawWin() {
  ctx.fillStyle = 'rgba(20,14,18,0.34)'; ctx.fillRect(0, 0, W, H);
  const cw = 560, ch = 380, cx = W / 2 - cw / 2, cy = 150;
  ctx.fillStyle = 'rgba(12,16,18,0.86)'; rr(ctx, cx, cy, cw, ch, 26); ctx.fill();
  ctx.strokeStyle = 'rgba(255,226,170,0.4)'; ctx.lineWidth = 1.4; rr(ctx, cx, cy, cw, ch, 26); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#e3bc5e'; ctx.font = '700 13px -apple-system, sans-serif';
  ctx.fillText('T H E   D O O R   S T A N D S   O P E N', W / 2, cy + 52);
  ctx.fillStyle = '#f6ecd6'; ctx.font = '600 52px Georgia, serif';
  ctx.fillText('You are out.', W / 2, cy + 106);
  ctx.font = 'italic 18px Georgia, serif'; ctx.fillStyle = 'rgba(246,236,214,0.88)';
  ctx.fillText('Dawn, wet pavement, and a clock somewhere', W / 2, cy + 158);
  ctx.fillText('starting again. She would have approved.', W / 2, cy + 186);
  const stats = [[fmtTime(ui.elapsed), 'time'], [String(state.moves), 'moves'], [String(state.hintsUsed), 'hints']];
  stats.forEach(([v, label], i) => {
    const x = W / 2 - 160 + i * 160;
    ctx.fillStyle = '#f6ecd6'; ctx.font = '700 30px Georgia, serif';
    ctx.fillText(v, x, cy + 248);
    ctx.fillStyle = 'rgba(246,236,214,0.65)'; ctx.font = '13px -apple-system, sans-serif';
    ctx.fillText(label, x, cy + 276);
  });
  const bx = W / 2 - 130, by = 486;
  const g = ctx.createLinearGradient(0, by, 0, by + 56);
  g.addColorStop(0, '#37936c'); g.addColorStop(1, '#256b4c');
  ctx.fillStyle = g; rr(ctx, bx, by, 260, 56, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(170,255,205,0.55)'; rr(ctx, bx, by, 260, 56, 28); ctx.stroke();
  ctx.fillStyle = '#f2fff6'; ctx.font = '700 18px -apple-system, sans-serif';
  ctx.fillText('Lock me in again', W / 2, by + 29);
}

// ---- frame -----------------------------------------------------------------
function draw() {
  ctx.save();
  if (ui.shake > 0) {
    const s = ui.shake * 14;
    ctx.translate(Math.sin(ui.t * 90) * s * 0.4, 0);
  }
  drawRoom(ctx, state, ui.t);
  ctx.restore();
  if (ui.screen === 'title') { drawTitle(); return; }
  drawHUD();
  drawHover();
  drawMessage();
  drawInventory();
  if (state.won) drawWin();
  else if (ui.panel === 'keypad') drawKeypadPanel();
  else if (ui.panel === 'dial') drawDialPanel();
  else if (ui.panel === 'note') drawNotePanel();
  else if (ui.panel === 'help') drawHelpPanel();
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
  canvas.width = Math.round(W * scale * dpr);
  canvas.height = Math.round(H * scale * dpr);
  ctx.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
}
window.addEventListener('resize', resize);
resize();

// Screenshot staging: drive the real rules into each scene, freeze the clock.
function stageShot(name) {
  ui.screen = 'play';
  ui.t = 12.34;
  const take = (id) => clickHotspot(state, id);
  if (name === 'room') {
    take('rug');
    selectItem(state, 'key'); take('drawer');
    selectItem(state, 'key'); take('doorKey');
    ui.elapsed = 96;
    ui.message = 'One lock down. The keypad wants an hour; the clock has been showing it all along.';
    ui.hover = 'clock';
  } else if (name === 'keypad') {
    take('rug');
    selectItem(state, 'key'); take('drawer');
    selectItem(state, 'key'); take('doorKey');
    pressPad(state, '0'); pressPad(state, '7');
    ui.panel = 'keypad';
    ui.elapsed = 154;
    ui.message = '“She left at the hour the clock keeps.” The clock stopped at 7:19.';
  } else if (name === 'dial') {
    take('rug');
    selectItem(state, 'key'); take('drawer');
    selectItem(state, 'key'); take('doorKey');
    for (const d of '0719') pressPad(state, d);
    pressPad(state, 'E');
    selectItem(state, 'screwdriver'); take('vent');
    turnDial(state, 3); confirmDial(state);
    turnDial(state, 4); confirmDial(state);
    turnDial(state, -5); // resting on II, about to seat the last stop
    ui.panel = 'dial';
    ui.elapsed = 231;
    ui.message = 'III · VII · II — etched behind the vent. One stop to go.';
  } else if (name === 'win') {
    take('rug');
    selectItem(state, 'key'); take('drawer');
    selectItem(state, 'key'); take('doorKey');
    for (const d of '0719') pressPad(state, d);
    pressPad(state, 'E');
    selectItem(state, 'screwdriver'); take('vent');
    turnDial(state, 3); confirmDial(state);
    turnDial(state, 4); confirmDial(state);
    turnDial(state, -5); confirmDial(state);
    take('door');
    ui.elapsed = 274;
    ui.message = 'Rain, moonlight, and the whole wet street. You are out.';
  }
  statusEl.textContent = ui.message;
}

if (shot) stageShot(shot);

// Fixed-timestep animation (120 Hz), decoupled from the display refresh.
const STEP = 1 / 120;
let last = performance.now();
let acc = 0;
function frame(now) {
  acc += Math.min((now - last) / 1000, 0.1);
  last = now;
  while (acc >= STEP) {
    acc -= STEP;
    if (!shot) {
      ui.t += STEP;
      if (ui.screen === 'play' && !state.won) ui.elapsed += STEP;
      if (ui.shake > 0) ui.shake = Math.max(0, ui.shake - STEP);
    }
  }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for the headless solve-path check; harmless in play.
window.__vault = { get state() { return state; }, locksOpen: () => locksOpen(state) };
