// The walker: Pip's feet. Click a floor point, Pip walks there, then the
// queued action runs. One job: movement, nothing else.

import { WALK_SPEED } from './config.js';

export function createWalker(x, y) {
  return {
    x,
    y,
    targetX: x,
    moving: false,
    facing: 1, // 1 = right, -1 = left
    phase: 0, // walk-cycle phase for the leg swing
    onArrive: null, // function to run when the walk ends
  };
}

export function walkTo(w, x, onArrive) {
  w.targetX = x;
  w.onArrive = onArrive || null;
  w.moving = Math.abs(x - w.x) > 4;
  if (w.moving) w.facing = x >= w.x ? 1 : -1;
  if (!w.moving && w.onArrive) {
    const fn = w.onArrive;
    w.onArrive = null;
    fn();
  }
}

export function stopWalking(w) {
  w.moving = false;
  w.onArrive = null;
}

export function tickWalker(w, dt, minX, maxX) {
  if (!w.moving) return;
  const dx = w.targetX - w.x;
  const step = WALK_SPEED * dt;
  w.phase += dt * 9;
  if (Math.abs(dx) <= step) {
    w.x = Math.max(minX, Math.min(maxX, w.targetX));
    w.moving = false;
    if (w.onArrive) {
      const fn = w.onArrive;
      w.onArrive = null;
      fn();
    }
  } else {
    w.x += Math.sign(dx) * step;
    w.x = Math.max(minX, Math.min(maxX, w.x));
  }
}
