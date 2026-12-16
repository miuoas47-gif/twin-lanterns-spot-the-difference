// Deterministic screenshot states: ?shot=cover|morning|night|won freezes the
// clock and animation at a fixed instant and pre-finds some differences, so
// the maker's screenshots are real renders of exactly this state.

export const SHOT_TIME = 2.4;

export function applyShot(state, name, startLevel) {
  if (!name) return false;
  state.frozen = true;
  state.now = SHOT_TIME;
  if (name === 'cover') {
    startLevel(1);
    state.unlocked = 2;
    findFirst(state, 4);
    state.score = 475; state.mistakes = 1; state.hintsLeft = 2;
    state.timeLeft = 96;
    state.hintId = state.level.diffs[5];
    state.hintUntil = SHOT_TIME + 99;
    state.message = 'Hint ring shown — 5 still hiding. Can you see them?';
    state.messageKind = 'info';
  } else if (name === 'morning') {
    startLevel(0);
    findFirst(state, 3);
    state.score = 350; state.mistakes = 0;
    state.timeLeft = 121;
    state.message = 'Found: The roof cat slipped off  +125';
    state.messageKind = 'good';
  } else if (name === 'night') {
    startLevel(2);
    state.unlocked = 2;
    findFirst(state, 5);
    state.score = 650; state.mistakes = 2; state.hintsLeft = 1;
    state.timeLeft = 74;
    state.message = 'Found: The roof cat slipped off  +150';
    state.messageKind = 'good';
  } else if (name === 'won') {
    startLevel(0);
    findFirst(state, state.level.diffs.length);
    state.phase = 'won';
    state.score = 940; state.mistakes = 1; state.timeLeft = 58;
    state.message = 'Every difference found!';
    state.messageKind = 'good';
  } else if (name === 'title') {
    startLevel(0);
    state.phase = 'title';
  } else {
    return false;
  }
  state.frozen = true;
  state.now = SHOT_TIME;
  return true;
}

function findFirst(state, count) {
  state.level.diffs.slice(0, count).forEach((id) => {
    state.found.add(id);
    state.popAt[id] = -10; // settled markers, no pop mid-frame
  });
  state.phase = 'playing';
}
