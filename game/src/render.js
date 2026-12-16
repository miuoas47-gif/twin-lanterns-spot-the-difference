// All painting of the frame around the two panels: header counter, timer,
// markers, hint ring, buttons and overlays. The scene itself is scenes.js.

import { VIEW, PANEL, LEVELS, DIFFERENCES } from './config.js';
import { drawScene } from './scenes.js';

const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const BUTTONS = {
  hint: { x: 28, y: 700, w: 196, h: 54, label: 'Hint' },
  pause: { x: 240, y: 700, w: 150, h: 54, label: 'Pause' },
  restart: { x: 406, y: 700, w: 170, h: 54, label: 'Restart' },
  sound: { x: 592, y: 700, w: 150, h: 54, label: 'Sound' },
  play: { x: 490, y: 560, w: 300, h: 68, label: 'Start hunting' },
  next: { x: 490, y: 540, w: 300, h: 64, label: 'Next scene' },
  again: { x: 490, y: 540, w: 300, h: 64, label: 'Try again' },
};
export const LEVEL_TABS = LEVELS.map((_, i) => ({ x: 770 + i * 162, y: 700, w: 150, h: 54 }));

function rr(ctx, x, y, w, h, r, fill, stroke, lineWidth = 2) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lineWidth; ctx.stroke(); }
}
function text(ctx, value, x, y, size, colour, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = colour; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}
export function panelOrigin(side) {
  return { x: side === 0 ? PANEL.leftX : PANEL.rightX, y: PANEL.y };
}
export function toPanelPixels(side, point) {
  const o = panelOrigin(side);
  return { x: o.x + (point.x / PANEL.w) * PANEL.px, y: o.y + (point.y / PANEL.h) * PANEL.py };
}

function drawBackground(ctx) {
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  bg.addColorStop(0, '#17233f'); bg.addColorStop(0.55, '#1d2c4e'); bg.addColorStop(1, '#14203a');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = 'rgba(255,209,102,.13)';
  for (let i = 0; i < 46; i++) {
    const x = (i * 173) % VIEW.width, y = (i * 97) % VIEW.height;
    ctx.beginPath(); ctx.arc(x, y, 2.1, 0, Math.PI * 2); ctx.fill();
  }
}

function drawHeader(ctx, state) {
  const level = state.level;
  const total = level.diffs.length;
  const found = state.found.size;
  const left = total - found;
  // Little lantern mark beside the title.
  ctx.beginPath(); ctx.arc(52, 44, 17, 0, Math.PI * 2); ctx.fillStyle = 'rgba(255,183,3,.22)'; ctx.fill();
  rr(ctx, 43, 31, 18, 26, 8, '#ffb703');
  ctx.strokeStyle = '#8a5a00'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(52, 31); ctx.lineTo(52, 57); ctx.stroke();
  text(ctx, 'TWIN LANTERNS', 82, 36, 34, '#fff6e5');
  text(ctx, 'Spot the difference', 83, 68, 19, '#a9bde0', 'left', 600);
  // The counter the whole game hangs on: big, centred, impossible to miss.
  rr(ctx, 428, 16, 424, 74, 20, left === 0 ? '#1d7874' : '#fff6e5');
  text(ctx, `FOUND ${found} / ${total}`, 548, 54, 37, left === 0 ? '#ffffff' : '#17233f', 'center', 800);
  rr(ctx, 690, 30, 146, 46, 14, left === 0 ? '#ffd166' : '#e4572e');
  text(ctx, left === 0 ? 'ALL FOUND' : `${left} LEFT`, 763, 54, left === 0 ? 21 : 27, left === 0 ? '#5a3d00' : '#ffffff', 'center', 800);
  // Timer and score, right-aligned.
  const secs = Math.max(0, Math.ceil(state.timeLeft));
  const clock = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  text(ctx, clock, 1252, 38, 40, state.timeLeft <= 30 && state.phase === 'playing' ? '#ff8a7a' : '#fff6e5', 'right', 800);
  text(ctx, `Score ${state.score} · Mistakes ${state.mistakes}`, 1252, 72, 19, '#a9bde0', 'right', 600);
  // Timer bar: the pressure you can feel without reading the clock.
  rr(ctx, 28, 104, 1224, 16, 8, 'rgba(255,255,255,.14)');
  const frac = Math.max(0, Math.min(1, state.timeLeft / level.seconds));
  const barColour = frac > 0.45 ? '#2a9d8f' : frac > 0.2 ? '#ffb703' : '#e4572e';
  if (frac > 0) rr(ctx, 28, 104, Math.max(16, 1224 * frac), 16, 8, barColour);
  text(ctx, `${level.name} — ${level.tagline}`, 28, 134, 17, '#8fa5c9', 'left', 600);
  text(ctx, 'Click either picture where they disagree', 1252, 134, 17, '#8fa5c9', 'right', 600);
}

function drawPanel(ctx, state, side) {
  const o = panelOrigin(side);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  rr(ctx, o.x - 5, o.y - 5, PANEL.px + 10, PANEL.py + 10, 16, '#fff6e5');
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.roundRect(o.x, o.y, PANEL.px, PANEL.py, 11); ctx.clip();
  ctx.translate(o.x, o.y);
  ctx.scale(PANEL.px / PANEL.w, PANEL.py / PANEL.h);
  drawScene(ctx, state.level, side, state.now);
  ctx.restore();
  text(ctx, side === 0 ? 'ORIGINAL' : 'THE TWIN', o.x + 14, o.y + PANEL.py - 16, 15,
    'rgba(23,35,63,.78)', 'left', 800);
}

function drawMarker(ctx, side, id, state, index) {
  const spot = DIFFERENCES[id];
  const at = toPanelPixels(side, spot);
  const age = state.now - (state.popAt[id] ?? -10);
  const pop = age < 0.45 ? 1 + Math.sin((age / 0.45) * Math.PI) * 0.45 : 1;
  const r = 27 * pop;
  ctx.beginPath(); ctx.arc(at.x, at.y, r + 5, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,229,.95)'; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.arc(at.x, at.y, r, 0, Math.PI * 2);
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 5; ctx.stroke();
  // Tick badge at the ring's shoulder.
  ctx.beginPath(); ctx.arc(at.x + r * 0.78, at.y - r * 0.78, 13, 0, Math.PI * 2);
  ctx.fillStyle = '#1d7874'; ctx.fill();
  ctx.strokeStyle = '#fff6e5'; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(at.x + r * 0.78 - 6, at.y - r * 0.78);
  ctx.lineTo(at.x + r * 0.78 - 1.5, at.y - r * 0.78 + 5);
  ctx.lineTo(at.x + r * 0.78 + 6.5, at.y - r * 0.78 - 5);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  text(ctx, String(index + 1), at.x, at.y + r + 15, 16, '#fff6e5', 'center', 800);
}

function drawHintRing(ctx, state) {
  if (!state.hintId || state.now > state.hintUntil) return;
  const spot = DIFFERENCES[state.hintId];
  const pulse = 52 + Math.sin(state.now * 5) * 9;
  for (const side of [0, 1]) {
    const at = toPanelPixels(side, spot);
    ctx.beginPath(); ctx.arc(at.x, at.y, pulse, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 5;
    ctx.setLineDash([13, 9]); ctx.lineDashOffset = -state.now * 36; ctx.stroke(); ctx.setLineDash([]);
  }
}

function drawWrongMarks(ctx, state) {
  for (const mark of state.wrongMarks) {
    const age = state.now - mark.at;
    if (age > 0.8) continue;
    const at = toPanelPixels(mark.side, mark);
    ctx.globalAlpha = 1 - age / 0.8;
    ctx.strokeStyle = '#ff5a4d'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(at.x - 15, at.y - 15); ctx.lineTo(at.x + 15, at.y + 15);
    ctx.moveTo(at.x + 15, at.y - 15); ctx.lineTo(at.x - 15, at.y + 15);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
}

function drawCursor(ctx, state) {
  if (!state.cursor.visible || state.phase !== 'playing') return;
  for (const side of [0, 1]) {
    const at = toPanelPixels(side, state.cursor);
    ctx.beginPath(); ctx.arc(at.x, at.y, 24, 0, Math.PI * 2);
    ctx.strokeStyle = side === state.cursor.side ? 'rgba(255,246,229,.95)' : 'rgba(255,246,229,.4)';
    ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(at.x + 17, at.y + 17); ctx.lineTo(at.x + 31, at.y + 31);
    ctx.strokeStyle = side === state.cursor.side ? '#ffd166' : 'rgba(255,209,102,.45)';
    ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }
}

function drawButton(ctx, rect, label, enabled, accent = false) {
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 15,
    !enabled ? 'rgba(255,255,255,.08)' : accent ? '#e4572e' : 'rgba(255,246,229,.13)',
    enabled ? 'rgba(255,246,229,.4)' : 'rgba(255,255,255,.12)');
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 22,
    enabled ? '#fff6e5' : '#7186ab', 'center', 800);
}

function drawBottom(ctx, state) {
  // Progress pips: one per difference, filled as they fall.
  const total = state.level.diffs.length;
  const pipW = 44, gap = 10;
  const startX = (VIEW.width - (total * pipW + (total - 1) * gap)) / 2;
  state.level.diffs.forEach((id, i) => {
    const x = startX + i * (pipW + gap);
    const got = state.found.has(id);
    rr(ctx, x, 620, pipW, 34, 11, got ? '#1d7874' : 'rgba(255,255,255,.1)',
      got ? '#2a9d8f' : 'rgba(255,255,255,.22)');
    text(ctx, got ? '✓' : String(i + 1), x + pipW / 2, 638, 19, got ? '#ffffff' : '#8fa5c9', 'center', 800);
  });
  const colour = state.messageKind === 'bad' ? '#ff9a8a' : state.messageKind === 'good' ? '#7be0c3' : '#dbe6f7';
  text(ctx, state.message, VIEW.width / 2, 680, 23, colour, 'center', 700);
  drawButton(ctx, BUTTONS.hint, `Hint · ${state.hintsLeft} left`, state.phase === 'playing' && state.hintsLeft > 0);
  drawButton(ctx, BUTTONS.pause, state.phase === 'paused' ? 'Resume' : 'Pause',
    state.phase === 'playing' || state.phase === 'paused');
  drawButton(ctx, BUTTONS.restart, 'Restart', true);
  drawButton(ctx, BUTTONS.sound, state.muted ? 'Sound off' : 'Sound on', true);
  LEVEL_TABS.forEach((tab, i) => {
    const active = i === state.levelIndex;
    const locked = i > state.unlocked;
    rr(ctx, tab.x, tab.y, tab.w, tab.h, 15,
      active ? '#ffd166' : 'rgba(255,246,229,.13)', 'rgba(255,246,229,.4)');
    text(ctx, `Scene ${i + 1}`, tab.x + tab.w / 2, tab.y + 20, 19,
      active ? '#5a3d00' : locked ? '#7186ab' : '#fff6e5', 'center', 800);
    text(ctx, locked ? 'locked' : `${LEVELS[i].diffs.length} to find`, tab.x + tab.w / 2, tab.y + 40, 15,
      active ? '#7a5a10' : '#8fa5c9', 'center', 600);
  });
  text(ctx, 'Mouse: click a difference · Arrows + Enter: mark with the magnifier · H hint · P pause · R restart',
    VIEW.width / 2, 782, 17, '#7186ab', 'center', 600);
}

function drawOverlayCard(ctx, title, lines) {
  ctx.fillStyle = 'rgba(10,16,32,.62)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  rr(ctx, 340, 196, 600, 430, 28, '#fff6e5');
  rr(ctx, 368, 214, 544, 8, 4, '#ffb703');
  text(ctx, title, VIEW.width / 2, 262, 46, '#17233f', 'center', 800);
  lines.forEach((line, i) => text(ctx, line, VIEW.width / 2, 322 + i * 36, 23, '#40506e', 'center', 600));
}

function drawOverlays(ctx, state) {
  if (state.phase === 'title') {
    drawOverlayCard(ctx, 'Twin Lanterns', [
      'Two pictures of one harbour village —',
      'but the twin has been quietly rearranged.',
      '',
      'Scene 1 · Harbour Morning — 7 differences',
      'Scene 2 · Market Midday — 9 differences',
      'Scene 3 · Lantern Night — 11 differences',
      '',
      'Wrong clicks cost 5 seconds. Hints cost score.',
    ]);
    drawButton(ctx, BUTTONS.play, 'Start hunting', true, true);
  } else if (state.phase === 'won') {
    const stars = state.mistakes === 0 ? '★ ★ ★' : state.mistakes <= 3 ? '★ ★ ☆' : '★ ☆ ☆';
    drawOverlayCard(ctx, `${state.level.name} solved!`, [
      stars,
      `All ${state.level.diffs.length} differences found`,
      `${Math.ceil(state.timeLeft)} seconds to spare · ${state.mistakes} mistake${state.mistakes === 1 ? '' : 's'}`,
      `Score ${state.score}`,
      state.levelIndex < LEVELS.length - 1 ? 'The next scene is unlocked.' : 'Every scene solved — master spotter!',
    ]);
    drawButton(ctx, BUTTONS.next, state.levelIndex < LEVELS.length - 1 ? 'Next scene' : 'Play again', true, true);
  } else if (state.phase === 'lost') {
    const left = state.level.diffs.length - state.found.size;
    drawOverlayCard(ctx, 'Out of time', [
      `${left} difference${left === 1 ? '' : 's'} stayed hidden.`,
      'The dashed rings show where they were.',
      `Score ${state.score}`,
    ]);
    drawButton(ctx, BUTTONS.again, 'Try again', true, true);
    // Reveal the unfound spots behind the card edges with dashed rings.
    for (const id of state.level.diffs) {
      if (state.found.has(id)) continue;
      for (const side of [0, 1]) {
        const at = toPanelPixels(side, DIFFERENCES[id]);
        ctx.beginPath(); ctx.arc(at.x, at.y, 30, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,209,102,.95)'; ctx.lineWidth = 4;
        ctx.setLineDash([9, 7]); ctx.stroke(); ctx.setLineDash([]);
      }
    }
  } else if (state.phase === 'paused') {
    ctx.fillStyle = 'rgba(10,16,32,.55)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    text(ctx, 'Paused', VIEW.width / 2, 370, 58, '#fff6e5', 'center', 800);
    text(ctx, 'Press P or Resume to keep hunting', VIEW.width / 2, 424, 24, '#a9bde0', 'center', 600);
  }
}

// Paint the whole frame for the current state.
export function drawFrame(ctx, state) {
  drawBackground(ctx);
  drawHeader(ctx, state);
  drawPanel(ctx, state, 0);
  drawPanel(ctx, state, 1);
  state.level.diffs.forEach((id, i) => {
    if (!state.found.has(id)) return;
    drawMarker(ctx, 0, id, state, i);
    drawMarker(ctx, 1, id, state, i);
  });
  drawHintRing(ctx, state);
  drawWrongMarks(ctx, state);
  drawCursor(ctx, state);
  drawBottom(ctx, state);
  drawOverlays(ctx, state);
}
