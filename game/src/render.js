// The renderer: one frame of the game, top to bottom.
// One job: draw the current state. It never changes the state.

import { VIEW_W, VIEW_H, PAL } from './config.js';
import { SCENES, ITEMS, OBJECTIVE, OBJECTIVE_DONE, ENDING_TITLE, ENDING_LINES, TASKS } from './story.js';
import { paintCottage, paintCliff, paintLampRoom, drawPip, drawBram, drawItemIcon } from './art.js';
import { currentLine } from './dialogue.js';
import { STRIP, SLOT_W, SLOT_H, DIALOGUE_BOX, LABELS_BTN, SOUND_BTN, ENDING_RESTART } from './input.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function paintScene(ctx, game) {
  const t = game.frozenTime !== null ? game.frozenTime : game.time;
  if (game.scene === 'cottage') paintCottage(ctx, t, game);
  else if (game.scene === 'cliff') paintCliff(ctx, t, game);
  else paintLampRoom(ctx, t, game);
}

function drawHotspotHints(ctx, game) {
  const scene = SCENES[game.scene];
  const showAll = game.showLabels;
  const hovered = game.hover && game.hover.hotspot ? game.hover.hotspot.id : null;
  for (const h of scene.hotspots) {
    const [x, y, w, hh] = h.rect;
    const active = showAll || h.id === hovered;
    if (game.dialogue.open && !showAll) continue;
    if (active) {
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 207, 94, 0.85)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      roundRect(ctx, x, y, w, hh, 10);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    if (showAll || h.id === hovered) {
      const label = game.inv.selected ? `Use ${ITEMS[game.inv.selected].name} on ${h.label}` : h.label;
      ctx.font = 'bold 15px Georgia, serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(VIEW_W - tw - 20, x + w / 2 - tw / 2 - 8));
      const ly = Math.max(52, y - 26);
      ctx.fillStyle = 'rgba(8, 14, 28, 0.85)';
      roundRect(ctx, lx, ly, tw + 16, 22, 6);
      ctx.fill();
      ctx.fillStyle = PAL.accent;
      ctx.fillText(label, lx + 8, ly + 16);
    }
  }
}

function drawHud(ctx, game) {
  ctx.fillStyle = PAL.hudBar;
  ctx.fillRect(0, 0, VIEW_W, 44);
  ctx.fillStyle = PAL.textMain;
  ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('THE LIGHTKEEPER’S LAST NIGHT', 16, 29);
  const scene = SCENES[game.scene];
  ctx.fillStyle = PAL.textDim;
  ctx.font = '15px Georgia, serif';
  ctx.fillText(`— ${scene.name}`, 340, 28);
  // Objective.
  ctx.fillStyle = game.flags.lampLit ? PAL.accent : PAL.textDim;
  ctx.font = 'italic 14px Georgia, serif';
  const obj = game.flags.lampLit ? OBJECTIVE_DONE : OBJECTIVE;
  ctx.fillText(obj, 16, 62);
  // Task dots.
  const done = TASKS.filter((f) => game.flags[f]).length;
  ctx.fillStyle = PAL.textDim;
  ctx.font = '14px Georgia, serif';
  ctx.fillText(`Tasks ${done}/5`, 560, 62);
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(640 + i * 20, 57, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < done ? PAL.accent : 'rgba(185, 196, 214, 0.35)';
    ctx.fill();
  }
  // Buttons.
  for (const [btn, label] of [
    [LABELS_BTN, game.showLabels ? 'Labels ✓' : 'Labels (H)'],
    [SOUND_BTN, game.sound.muted ? 'Sound off (M)' : 'Sound on (M)'],
  ]) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.fillStyle = PAL.textMain;
    ctx.font = '13px Georgia, serif';
    ctx.fillText(label, btn.x + 10, btn.y + 19);
  }
}

function drawInventory(ctx, game) {
  ctx.fillStyle = PAL.hudBar;
  roundRect(ctx, STRIP.x, STRIP.y, STRIP.w, STRIP.h, 10);
  ctx.fill();
  ctx.fillStyle = PAL.textDim;
  ctx.font = '13px Georgia, serif';
  ctx.fillText('INVENTORY', STRIP.x + 12, STRIP.y + 20);
  const count = game.inv.items.length;
  const totalW = Math.max(1, count) * SLOT_W;
  const startX = STRIP.x + (STRIP.w - totalW) / 2 + 60;
  if (count === 0) {
    ctx.fillStyle = 'rgba(185, 196, 214, 0.6)';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText('Nothing yet — look around.', startX + 40, STRIP.y + 36);
  }
  game.inv.items.forEach((id, i) => {
    const x = startX + i * SLOT_W;
    const y = STRIP.y + 6;
    const selected = game.inv.selected === id;
    ctx.fillStyle = selected ? 'rgba(255, 207, 94, 0.28)' : 'rgba(255, 255, 255, 0.07)';
    roundRect(ctx, x, y, SLOT_W - 8, SLOT_H, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PAL.accent;
      ctx.lineWidth = 2;
      roundRect(ctx, x, y, SLOT_W - 8, SLOT_H, 8);
      ctx.stroke();
    }
    drawItemIcon(ctx, id, x + (SLOT_W - 8) / 2, y + SLOT_H / 2, 30);
    ctx.fillStyle = PAL.textMain;
    ctx.font = '11px Georgia, serif';
    const name = ITEMS[id].name;
    ctx.fillText(name, x + 6, y + SLOT_H - 4);
  });
  // Selected-item hint.
  if (game.inv.selected) {
    ctx.fillStyle = PAL.accent;
    ctx.font = 'italic 13px Georgia, serif';
    ctx.fillText(`Holding: ${ITEMS[game.inv.selected].name} — click a hotspot to use it, or click it again to put it away.`, 340, 726);
  }
}

function drawDialogue(ctx, game) {
  const line = currentLine(game.dialogue);
  if (!line) return;
  const b = DIALOGUE_BOX;
  ctx.fillStyle = PAL.dialogueBg;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = PAL.dialogueLine;
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.stroke();
  const who = line.who || 'Pip';
  ctx.fillStyle = who === 'Bram' ? '#9db8d8' : PAL.accent;
  ctx.font = 'bold 17px Georgia, serif';
  ctx.fillText(who, b.x + 22, b.y + 32);
  ctx.fillStyle = PAL.textMain;
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line.text, b.x + 22, b.y + 62, b.w - 44, 27);
  if (line.complete) {
    ctx.fillStyle = PAL.textDim;
    ctx.font = '13px Georgia, serif';
    ctx.fillText('Click to continue ▸', b.x + b.w - 140, b.y + b.h - 12);
  }
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawNarration(ctx, game) {
  if (!game.narration || game.narrationUntil < game.time) return;
  ctx.font = 'italic 18px Georgia, serif';
  const tw = ctx.measureText(game.narration).width;
  const x = Math.max(12, (VIEW_W - tw) / 2);
  ctx.fillStyle = 'rgba(8, 14, 28, 0.85)';
  roundRect(ctx, x - 14, 88, tw + 28, 34, 8);
  ctx.fill();
  ctx.fillStyle = PAL.textMain;
  ctx.fillText(game.narration, x, 111);
}

function drawEnding(ctx, game) {
  if (!game.ending) return;
  const t = game.time;
  // Dawn sky washing over the room.
  const dawn = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  dawn.addColorStop(0, 'rgba(255, 190, 110, 0.92)');
  dawn.addColorStop(0.6, 'rgba(255, 150, 90, 0.55)');
  dawn.addColorStop(1, 'rgba(20, 30, 60, 0.25)');
  ctx.fillStyle = dawn;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(ENDING_TITLE, VIEW_W / 2, 220);
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillStyle = '#3a2c1c';
  ENDING_LINES.forEach((line, i) => {
    ctx.fillText(line, VIEW_W / 2, 290 + i * 34);
  });
  ctx.textAlign = 'left';
  // Restart button.
  const b = ENDING_RESTART;
  ctx.fillStyle = '#8a2f24';
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffd27a';
  ctx.lineWidth = 2;
  roundRect(ctx, b.x, b.y, b.w, b.h, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff6dd';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('↻  Play again', VIEW_W / 2, b.y + 34);
  ctx.textAlign = 'left';
  void t;
}

export function render(ctx, game) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintScene(ctx, game);
  // Bram sits in the cottage; the gull perches on the cliff.
  if (game.scene === 'cottage') {
    drawBram(ctx, 956, 640, game.flags.pipeLit, game.frozenTime !== null ? game.frozenTime : game.time);
  }
  drawHotspotHints(ctx, game);
  drawHud(ctx, game);
  drawInventory(ctx, game);
  drawNarration(ctx, game);
  drawDialogue(ctx, game);
  // Pip walks in front of the dialogue box, so he stays visible while
  // someone is talking.
  const w = game.walker;
  drawPip(ctx, w.x, w.y, w.facing, w.phase, w.moving);
  // Hover tooltip follows the mouse.
  if (game.hover && game.hover.label && !game.dialogue.open && game.mouse) {
    ctx.font = '13px Georgia, serif';
    const tw = ctx.measureText(game.hover.label).width;
    const tx = Math.max(8, Math.min(VIEW_W - tw - 20, game.mouse.x + 14));
    const ty = Math.max(52, game.mouse.y - 30);
    ctx.fillStyle = 'rgba(8, 14, 28, 0.9)';
    roundRect(ctx, tx, ty, tw + 14, 22, 5);
    ctx.fill();
    ctx.fillStyle = PAL.textMain;
    ctx.fillText(game.hover.label, tx + 7, ty + 16);
  }
  drawEnding(ctx, game);
  // Controls footnote.
  if (!game.ending) {
    ctx.fillStyle = 'rgba(185, 196, 214, 0.75)';
    ctx.font = '12px Georgia, serif';
    ctx.fillText('Click to walk & use · H: hotspot labels · M: sound', 16, VIEW_H - 10);
  }
}
