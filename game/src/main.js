// The engine: game state, the loop, clicks, and the puzzle rules.
// One job: run the game. Data lives in story.js, drawing in render.js.

import { VIEW_W, VIEW_H, FLOORS, NARRATION_MS } from './config.js';
import { SCENES, LINES, LOOKS, FAILS, ITEMS } from './story.js';
import { createDialogue, startDialogue, advanceDialogue, tickDialogue, dialogueDone } from './dialogue.js';
import { createInventory, giveItem, takeItem, toggleSelect, hasItem } from './inventory.js';
import { createWalker, walkTo, stopWalking, tickWalker } from './walk.js';
import { createSound, playClick, playPickup, playSuccess, playCreak, playSquawk, playIgnite } from './audio.js';
import { attachInput, hotspotAt } from './input.js';
import { render } from './render.js';
import { stageShot, runSelfTest } from './shots.js';

function freshFlags() {
  return {
    metBram: false,
    pipeLit: false,
    keyGiven: false,
    matchesTaken: false,
    drawerOpen: false,
    flintTaken: false,
    shedOpen: false,
    oilTaken: false,
    oilInLamp: false,
    lampLit: false,
    gullMet: false,
  };
}

export function createGame() {
  return {
    scene: 'cottage',
    time: 0,
    frozenTime: null, // set by ?shot= so staged frames are identical
    flags: freshFlags(),
    inv: createInventory(),
    walker: createWalker(1120, FLOORS.cottage.y),
    dialogue: createDialogue(),
    narration: '',
    narrationUntil: 0,
    hover: null,
    mouse: null,
    showLabels: false,
    sound: createSound(),
    ending: false,
    pendingEnding: false,
  };
}

function narrate(game, text) {
  game.narration = text;
  game.narrationUntil = game.time + NARRATION_MS / 1000;
}

function say(game, lines) {
  startDialogue(game.dialogue, lines);
}

function switchScene(game, sceneId, spawnX) {
  const floor = FLOORS[SCENES[sceneId].floor];
  game.scene = sceneId;
  stopWalking(game.walker);
  game.walker.x = spawnX;
  game.walker.y = floor.y;
  game.walker.targetX = spawnX;
  game.walker.facing = spawnX < VIEW_W / 2 ? 1 : -1;
  game.hover = null;
}

function finishDialogueIfEnding(game) {
  if (game.pendingEnding && dialogueDone(game.dialogue)) {
    game.pendingEnding = false;
    game.ending = true;
  }
}

// --- the puzzle rules -------------------------------------------------------

function doAction(game, hotspot) {
  const f = game.flags;
  switch (hotspot.act) {
    case 'talk-bram': {
      if (!f.metBram) {
        f.metBram = true;
        say(game, LINES.bramFirst);
      } else if (!f.pipeLit) {
        say(game, [LINES.bramFirst[2]]);
      } else if (!f.lampLit) {
        say(game, LINES.bramWaiting);
      } else {
        narrate(game, LOOKS.bramLit);
      }
      break;
    }
    case 'take-matches': {
      if (!f.matchesTaken) {
        f.matchesTaken = true;
        giveItem(game.inv, 'matches');
        playPickup(game.sound);
        say(game, LINES.takeMatches);
      } else {
        narrate(game, LOOKS.mantelTaken);
      }
      break;
    }
    case 'drawer': {
      if (!f.pipeLit) {
        say(game, LINES.bramPipeRefuse);
      } else if (!f.flintTaken) {
        f.drawerOpen = true;
        f.flintTaken = true;
        giveItem(game.inv, 'flint');
        playPickup(game.sound);
        say(game, LINES.takeFlint);
      } else {
        narrate(game, LOOKS.drawerOpen);
      }
      break;
    }
    case 'shed': {
      if (!f.shedOpen) {
        narrate(game, LOOKS.shedLocked);
      } else if (!f.oilTaken) {
        f.oilTaken = true;
        giveItem(game.inv, 'oil');
        playPickup(game.sound);
        say(game, LINES.takeOil);
      } else {
        narrate(game, LOOKS.shedOpen);
      }
      break;
    }
    case 'gull': {
      f.gullMet = true;
      playSquawk(game.sound);
      say(game, f.lampLit ? LINES.gullAfterLight : LINES.gullSquawk);
      break;
    }
    case 'lamp': {
      if (f.lampLit) narrate(game, LOOKS.lampLit);
      else if (f.oilInLamp) narrate(game, LOOKS.lampOiled);
      else narrate(game, LOOKS.lampDry);
      break;
    }
    case 'exit-cliff': {
      playCreak(game.sound);
      switchScene(game, 'cliff', 130);
      break;
    }
    case 'exit-cottage': {
      playCreak(game.sound);
      switchScene(game, 'cottage', 1140);
      break;
    }
    case 'enter-lamp': {
      playCreak(game.sound);
      switchScene(game, 'lamp', 1170);
      break;
    }
    case 'examine': {
      narrate(game, LOOKS[hotspot.look] || 'Nothing unusual.');
      break;
    }
    default: {
      narrate(game, 'Nothing happens.');
    }
  }
}

function useItemOn(game, itemId, hotspot) {
  const f = game.flags;
  const key = `${itemId}:${hotspot.id}`;
  // The four story beats.
  if (itemId === 'matches' && hotspot.id === 'bram') {
    if (f.pipeLit) {
      narrate(game, FAILS['matches:bram-lit']);
      return;
    }
    f.pipeLit = true;
    f.keyGiven = true;
    takeItem(game.inv, 'matches');
    giveItem(game.inv, 'key');
    playSuccess(game.sound);
    say(game, LINES.bramAfterPipe);
    return;
  }
  if (itemId === 'key' && hotspot.id === 'shed') {
    if (f.shedOpen) {
      narrate(game, 'The shed is already open.');
      return;
    }
    f.shedOpen = true;
    playCreak(game.sound);
    say(game, LINES.shedUnlocked);
    return;
  }
  if (itemId === 'oil' && hotspot.id === 'lamp') {
    if (f.oilInLamp) {
      narrate(game, FAILS['oil:lamp-ready']);
      return;
    }
    f.oilInLamp = true;
    takeItem(game.inv, 'oil');
    playPickup(game.sound);
    say(game, LINES.pourOil);
    return;
  }
  if (itemId === 'flint' && hotspot.id === 'lamp') {
    if (f.lampLit) {
      narrate(game, LOOKS.lampLit);
      return;
    }
    if (!f.oilInLamp) {
      narrate(game, FAILS['flint:lamp-dry']);
      return;
    }
    f.lampLit = true;
    playIgnite(game.sound);
    say(game, LINES.lampIgnites);
    game.pendingEnding = true;
    return;
  }
  // Everything else: a sensible refusal, never a silent nothing.
  narrate(game, FAILS[key] || FAILS.generic);
}

// --- clicks -----------------------------------------------------------------

function onSceneClick(game, x, y) {
  if (game.ending) return;
  playClick(game.sound);
  const hotspot = hotspotAt(game.scene, x, y);
  const floor = FLOORS[SCENES[game.scene].floor];
  if (hotspot) {
    const target = game.inv.selected
      ? () => useItemOn(game, game.inv.selected, hotspot)
      : () => doAction(game, hotspot);
    walkTo(game.walker, Math.max(floor.minX, Math.min(floor.maxX, hotspot.walk.x)), target);
    return;
  }
  // Empty floor: just walk there.
  const tx = Math.max(floor.minX, Math.min(floor.maxX, x));
  walkTo(game.walker, tx, null);
}

function resetGame(game) {
  const fresh = createGame();
  for (const k of Object.keys(fresh)) game[k] = fresh[k];
  game.walker = createWalker(1120, FLOORS.cottage.y);
}

// --- boot -------------------------------------------------------------------

export function startGame(canvas) {
  const game = createGame();
  const ctx = canvas.getContext('2d');

  const api = { game, doAction, useItemOn, switchScene, narrate, say, resetGame, finishDialogueIfEnding };

  attachInput(canvas, game, {
    onToggleLabels: () => {
      game.showLabels = !game.showLabels;
      playClick(game.sound);
    },
    onToggleSound: () => {
      game.sound.muted = !game.sound.muted;
      playClick(game.sound);
    },
    onRestart: () => {
      playClick(game.sound);
      resetGame(game);
    },
    onDialogueClick: () => {
      playClick(game.sound);
      advanceDialogue(game.dialogue);
      finishDialogueIfEnding(game);
    },
    onInventoryClick: (slot) => {
      playClick(game.sound);
      const id = game.inv.items[slot];
      if (id) toggleSelect(game.inv, id);
    },
    onSceneClick: (x, y) => onSceneClick(game, x, y),
    onEscape: () => {
      game.inv.selected = null;
    },
  });

  // Opening beat: Pip arrives, Bram speaks first.
  say(game, [
    { who: '', text: 'Gullstone Light, past midnight. The lamp has been dark three nights — and tonight is the last night before they retire her.' },
    { who: 'Pip', text: 'Right. Oil, flint, and a lit lamp before dawn. Bram will know where to start.' },
  ]);

  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    game.time += dt;
    const floor = FLOORS[SCENES[game.scene].floor];
    tickWalker(game.walker, dt, floor.minX, floor.maxX);
    tickDialogue(game.dialogue, dt);
    finishDialogueIfEnding(game);
    render(ctx, game);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // Screenshot staging and self-test, driven by the URL.
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    // Let one frame run first so the canvas exists, then stage.
    setTimeout(() => stageShot(api, shot), 60);
  }
  if (params.get('selftest') === '1') {
    setTimeout(() => {
      const result = runSelfTest(api);
      const node = document.getElementById('selftest');
      if (node) node.textContent = result;
      document.title = result.split('\n')[0];
    }, 120);
  }
  return game;
}
