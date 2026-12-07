// Input: mouse and keyboard, translated into game actions.
// One job: listen, hit-test, and tell main.js what the player meant.
// Layout constants here are shared with render.js.

import { VIEW_W, VIEW_H } from './config.js';
import { SCENES } from './story.js';

export const STRIP = { x: 340, y: 732, w: 600, h: 60 };
export const SLOT_W = 84;
export const SLOT_H = 48;
export const DIALOGUE_BOX = { x: 90, y: 596, w: 1100, h: 128 };
export const LABELS_BTN = { x: 1032, y: 8, w: 108, h: 28 };
export const SOUND_BTN = { x: 1148, y: 8, w: 116, h: 28 };
export const ENDING_RESTART = { x: 490, y: 596, w: 300, h: 52 };

export function hotspotAt(sceneId, x, y) {
  const scene = SCENES[sceneId];
  if (!scene) return null;
  for (const h of scene.hotspots) {
    const [hx, hy, hw, hh] = h.rect;
    if (x >= hx && x <= hx + hw && y >= hy && y <= hy + hh) return h;
  }
  return null;
}

export function inventorySlotAt(x, y, count) {
  if (y < STRIP.y || y > STRIP.y + STRIP.h) return -1;
  const totalW = Math.max(1, count) * SLOT_W;
  const startX = STRIP.x + (STRIP.w - totalW) / 2;
  if (x < startX || x > startX + totalW) return -1;
  return Math.floor((x - startX) / SLOT_W);
}

function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}

export function attachInput(canvas, game, handlers) {
  function pos(ev) {
    const r = canvas.getBoundingClientRect();
    return {
      x: ((ev.clientX - r.left) / r.width) * VIEW_W,
      y: ((ev.clientY - r.top) / r.height) * VIEW_H,
    };
  }

  canvas.addEventListener('mousemove', (ev) => {
    const p = pos(ev);
    game.mouse = p;
    // Hover priority: HUD buttons, inventory, dialogue, hotspots, floor.
    if (inRect(p.x, p.y, LABELS_BTN)) {
      game.hover = { kind: 'button', label: 'Show hotspot labels (H)' };
    } else if (inRect(p.x, p.y, SOUND_BTN)) {
      game.hover = { kind: 'button', label: game.sound.muted ? 'Sound off — click for on (M)' : 'Sound on — click for off (M)' };
    } else if (game.ending && inRect(p.x, p.y, ENDING_RESTART)) {
      game.hover = { kind: 'button', label: 'Play again' };
    } else if (game.dialogue.open) {
      game.hover = { kind: 'dialogue', label: 'Click to continue' };
    } else if (inventorySlotAt(p.x, p.y, game.inv.items.length) >= 0) {
      const i = inventorySlotAt(p.x, p.y, game.inv.items.length);
      game.hover = { kind: 'item', label: game.inv.items[i] ? `Use ${game.inv.items[i]}` : '' };
    } else {
      const h = hotspotAt(game.scene, p.x, p.y);
      if (h) {
        const label = game.inv.selected
          ? `Use ${game.inv.selected} on ${h.label}`
          : h.label;
        game.hover = { kind: 'hotspot', label, hotspot: h };
      } else {
        game.hover = { kind: 'floor', label: 'Walk here' };
      }
    }
    canvas.style.cursor = game.hover.kind === 'floor' ? 'default'
      : game.hover.kind === 'hotspot' || game.hover.kind === 'item' || game.hover.kind === 'button' || game.hover.kind === 'dialogue'
        ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (ev) => {
    const p = pos(ev);
    if (inRect(p.x, p.y, LABELS_BTN)) return handlers.onToggleLabels();
    if (inRect(p.x, p.y, SOUND_BTN)) return handlers.onToggleSound();
    if (game.ending && inRect(p.x, p.y, ENDING_RESTART)) return handlers.onRestart();
    if (game.dialogue.open) return handlers.onDialogueClick();
    const slot = inventorySlotAt(p.x, p.y, game.inv.items.length);
    if (slot >= 0 && game.inv.items[slot]) return handlers.onInventoryClick(slot);
    handlers.onSceneClick(p.x, p.y);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'h' || ev.key === 'H') handlers.onToggleLabels();
    if (ev.key === 'm' || ev.key === 'M') handlers.onToggleSound();
    if (ev.key === 'Escape') handlers.onEscape();
  });
}
