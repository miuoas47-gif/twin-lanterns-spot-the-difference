// Mouse and keyboard: clicks on either panel, a magnifier cursor for
// keyboard play, and the shortcut keys. All decisions live in main.js;
// this file only translates events into game actions.

import { VIEW, PANEL } from './config.js';
import { BUTTONS, LEVEL_TABS, panelOrigin } from './render.js';

function canvasPoint(canvas, event) {
  const box = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - box.left) / box.width) * VIEW.width,
    y: ((event.clientY - box.top) / box.height) * VIEW.height,
  };
}

function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
    point.y >= rect.y && point.y <= rect.y + rect.h;
}

// Which panel a canvas point falls in, in panel units, or null outside both.
export function panelPoint(point) {
  for (const side of [0, 1]) {
    const o = panelOrigin(side);
    if (point.x >= o.x && point.x <= o.x + PANEL.px &&
        point.y >= o.y && point.y <= o.y + PANEL.py) {
      return {
        side,
        x: ((point.x - o.x) / PANEL.px) * PANEL.w,
        y: ((point.y - o.y) / PANEL.py) * PANEL.h,
      };
    }
  }
  return null;
}

export function attachInput(canvas, actions) {
  canvas.addEventListener('pointermove', (event) => {
    const spot = panelPoint(canvasPoint(canvas, event));
    if (spot) actions.moveCursor(spot);
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(canvas, event);
    const spot = panelPoint(point);
    if (spot && actions.mark(spot)) return;
    for (const [name, rect] of Object.entries(BUTTONS)) {
      if (inside(point, rect)) { actions.button(name); return; }
    }
    LEVEL_TABS.forEach((tab, i) => {
      if (inside(point, tab)) actions.selectLevel(i);
    });
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key.startsWith('arrow')) {
      event.preventDefault();
      actions.nudgeCursor(key);
    } else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      actions.markCursor();
    } else if (key === 'h') actions.button('hint');
    else if (key === 'p') actions.button('pause');
    else if (key === 'r') actions.button('restart');
    else if (key === 'm') actions.button('sound');
    else if (key >= '1' && key <= '3') actions.selectLevel(Number(key) - 1);
  });
}
