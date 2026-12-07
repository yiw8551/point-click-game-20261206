// The dialogue box: a queue of lines, typed out one character at a time.
// One job: talking, and remembering who said what.

import { TYPE_SPEED } from './config.js';

export function createDialogue() {
  return {
    queue: [], // { who, text }
    current: null, // { who, text, shown }
    open: false,
  };
}

// Start a fresh conversation, replacing anything open.
export function startDialogue(dlg, lines) {
  dlg.queue = lines.slice();
  dlg.current = null;
  dlg.open = true;
  advanceDialogue(dlg);
}

export function advanceDialogue(dlg) {
  if (dlg.current && dlg.current.shown < dlg.current.text.length) {
    // Finish the line at once.
    dlg.current.shown = dlg.current.text.length;
    return true;
  }
  const next = dlg.queue.shift();
  if (!next) {
    dlg.current = null;
    dlg.open = false;
    return false;
  }
  dlg.current = { who: next.who, text: next.text, shown: 0 };
  return true;
}

export function tickDialogue(dlg, dt) {
  if (!dlg.open || !dlg.current) return;
  const c = dlg.current;
  if (c.shown < c.text.length) {
    c.shown = Math.min(c.text.length, c.shown + TYPE_SPEED * dt);
  }
}

export function dialogueDone(dlg) {
  return !dlg.open;
}

// The visible text of the current line (whole line once typed out).
export function currentLine(dlg) {
  if (!dlg.current) return null;
  return {
    who: dlg.current.who,
    text: dlg.current.text.slice(0, Math.floor(dlg.current.shown)),
    complete: dlg.current.shown >= dlg.current.text.length,
  };
}
