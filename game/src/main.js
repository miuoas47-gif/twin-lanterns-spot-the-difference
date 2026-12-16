// Twin Lanterns — game state and rules. Two near-identical harbour scenes,
// a shrinking clock, streak scoring, limited hints and three scenes of
// rising difficulty. Rendering is render.js, the scene is scenes.js.

import { VIEW, LEVELS, DIFFERENCES, SCORE } from './config.js';
import { drawFrame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';
import { playFind, playWrong, playHint, playTick, playWin, playLose, setMuted } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');

const state = {
  levelIndex: 0,
  level: LEVELS[0],
  phase: 'title',
  found: new Set(),
  popAt: {},
  wrongMarks: [],
  score: 0,
  mistakes: 0,
  streak: 0,
  hintsLeft: LEVELS[0].hints,
  timeLeft: LEVELS[0].seconds,
  unlocked: 0,
  hintId: null,
  hintUntil: 0,
  message: 'Find every change hiding in the twin.',
  messageKind: 'info',
  cursor: { x: 50, y: 37, side: 0, visible: false },
  muted: false,
  now: 0,
  frozen: false,
  lastTickSecond: -1,
};

function announce() {
  const left = state.level.diffs.length - state.found.size;
  status.textContent = `${state.level.name}: found ${state.found.size} of ` +
    `${state.level.diffs.length}, ${left} left, ${Math.ceil(state.timeLeft)} seconds. ${state.message}`;
}

function startLevel(index) {
  state.levelIndex = index;
  state.level = LEVELS[index];
  state.phase = 'playing';
  state.found = new Set();
  state.popAt = {};
  state.wrongMarks = [];
  state.mistakes = 0;
  state.streak = 0;
  state.hintsLeft = state.level.hints;
  state.timeLeft = state.level.seconds;
  state.hintId = null;
  state.hintUntil = 0;
  state.lastTickSecond = -1;
  state.message = `${state.level.name}: ${state.level.diffs.length} differences are hiding.`;
  state.messageKind = 'info';
  announce();
}

function nearestDifference(spot) {
  let best = null;
  for (const id of state.level.diffs) {
    if (state.found.has(id)) continue;
    const target = DIFFERENCES[id];
    const dist = Math.hypot(spot.x - target.x, (spot.y - target.y) * 1.15);
    if (dist <= target.r && (!best || dist < best.dist)) best = { id, dist };
  }
  return best?.id ?? null;
}

function mark(spot) {
  if (state.phase !== 'playing') return false;
  state.cursor = { x: spot.x, y: spot.y, side: spot.side, visible: true };
  const id = nearestDifference(spot);
  if (id) {
    state.found.add(id);
    state.popAt[id] = state.now;
    state.streak += 1;
    const gained = SCORE.find + (state.streak - 1) * SCORE.streakBonus;
    state.score += gained;
    if (state.hintId === id) state.hintId = null;
    const left = state.level.diffs.length - state.found.size;
    state.message = `Found: ${DIFFERENCES[id].label}  +${gained}` +
      (left > 0 ? ` — ${left} to go!` : '');
    state.messageKind = 'good';
    playFind(state.streak);
    if (left === 0) winLevel();
  } else {
    state.mistakes += 1;
    state.streak = 0;
    state.score = Math.max(0, state.score - SCORE.wrongPoints);
    state.timeLeft = Math.max(0, state.timeLeft - SCORE.wrongSeconds);
    state.wrongMarks.push({ x: spot.x, y: spot.y, side: spot.side, at: state.now });
    state.message = `Not there — minus ${SCORE.wrongSeconds} seconds. Look again…`;
    state.messageKind = 'bad';
    playWrong();
    if (state.timeLeft <= 0) loseLevel();
  }
  announce();
  return true;
}

function winLevel() {
  state.phase = 'won';
  state.score += Math.ceil(state.timeLeft) * 2;
  state.unlocked = Math.max(state.unlocked, Math.min(LEVELS.length - 1, state.levelIndex + 1));
  state.message = 'Every difference found!';
  playWin();
}

function loseLevel() {
  state.phase = 'lost';
  state.timeLeft = 0;
  state.message = 'Out of time — the rings show what hid.';
  state.messageKind = 'bad';
  playLose();
}

function useHint() {
  if (state.phase !== 'playing' || state.hintsLeft <= 0) return;
  const remaining = state.level.diffs.filter((id) => !state.found.has(id));
  if (!remaining.length) return;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - SCORE.hintPoints);
  state.hintId = remaining[Math.floor(remaining.length / 2)];
  state.hintUntil = state.now + 3.2;
  state.message = `Hint: watch the golden ring (−${SCORE.hintPoints} score).`;
  state.messageKind = 'info';
  playHint();
  announce();
}

const actions = {
  moveCursor(spot) {
    state.cursor = { x: spot.x, y: spot.y, side: spot.side, visible: true };
  },
  mark,
  markCursor() {
    if (state.phase === 'title') { startLevel(state.levelIndex); return; }
    state.cursor.visible = true;
    mark({ ...state.cursor });
  },
  nudgeCursor(key) {
    const step = 2.2;
    state.cursor.visible = true;
    if (key === 'arrowleft') state.cursor.x = Math.max(1, state.cursor.x - step);
    if (key === 'arrowright') state.cursor.x = Math.min(99, state.cursor.x + step);
    if (key === 'arrowup') state.cursor.y = Math.max(1, state.cursor.y - step);
    if (key === 'arrowdown') state.cursor.y = Math.min(74, state.cursor.y + step);
  },
  selectLevel(index) {
    if (index > state.unlocked) {
      state.message = `Scene ${index + 1} unlocks when you solve scene ${index}.`;
      state.messageKind = 'info';
      return;
    }
    startLevel(index);
  },
  button(name) {
    if (name === 'hint') useHint();
    else if (name === 'pause') {
      if (state.phase === 'playing') state.phase = 'paused';
      else if (state.phase === 'paused') state.phase = 'playing';
    } else if (name === 'restart') startLevel(state.levelIndex);
    else if (name === 'sound') {
      state.muted = !state.muted;
      setMuted(state.muted);
    } else if (name === 'play' && state.phase === 'title') startLevel(state.levelIndex);
    else if (name === 'next' && state.phase === 'won') {
      startLevel(state.levelIndex < LEVELS.length - 1 ? state.levelIndex + 1 : 0);
    } else if (name === 'again' && state.phase === 'lost') startLevel(state.levelIndex);
    announce();
  },
};

attachInput(canvas, actions);

const shot = new URLSearchParams(location.search).get('shot');
if (!applyShot(state, shot, startLevel)) startLevel(0), state.phase = 'title';
announce();

let previous = performance.now();
function frame(timestamp) {
  const dt = Math.min(0.05, (timestamp - previous) / 1000);
  previous = timestamp;
  if (!state.frozen) {
    state.now += dt;
    if (state.phase === 'playing') {
      state.timeLeft = Math.max(0, state.timeLeft - dt);
      const second = Math.ceil(state.timeLeft);
      if (second <= 10 && second !== state.lastTickSecond && second > 0) {
        state.lastTickSecond = second;
        playTick();
      }
      if (state.timeLeft <= 0) loseLevel();
    }
    state.wrongMarks = state.wrongMarks.filter((m) => state.now - m.at < 0.9);
  }
  drawFrame(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
