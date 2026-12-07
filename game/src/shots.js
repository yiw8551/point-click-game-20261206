// Screenshot staging and the self-test.
// One job: put the game into a known state for a picture, or prove the
// whole puzzle chain plays from start to finish. Both use the same public
// engine functions the clicks use — no shortcuts around the rules.

import { giveItem } from './inventory.js';
import { advanceDialogue, dialogueDone } from './dialogue.js';
import { SCENES } from './story.js';

function hotspotIn(sceneId, id) {
  return SCENES[sceneId].hotspots.find((h) => h.id === id);
}

function closeDialogue(game) {
  let guard = 0;
  while (!dialogueDone(game.dialogue) && guard < 20) {
    advanceDialogue(game.dialogue);
    guard++;
  }
}

// Stage a deterministic state for one screenshot. Frozen time keeps the
// fire, the sea and the lamp beam identical on every run.
export function stageShot(api, name) {
  const { game, switchScene } = api;
  // Clear the opening dialogue: a staged shot shows its own lines only.
  game.dialogue.queue = [];
  game.dialogue.current = null;
  game.dialogue.open = false;
  game.narration = '';
  game.showLabels = true;
  game.frozenTime = 4.2;
  const f = game.flags;
  if (name === 'cover') {
    // The cottage, after the pipe is lit: Pip holds the brass key and the
    // flint, and Bram tells him what the lamp still needs.
    game.scene = 'cottage';
    game.walker.x = 720;
    game.walker.y = 668;
    game.walker.facing = 1;
    f.matchesTaken = true;
    f.metBram = true;
    f.pipeLit = true;
    f.keyGiven = true;
    f.flintTaken = true;
    f.drawerOpen = true;
    giveItem(game.inv, 'key');
    giveItem(game.inv, 'flint');
    api.say(game, [{ who: 'Bram', text: "Oil's in the shed, flint's in the drawer. The lamp wants both before she'll catch." }]);
    // Type the line out at once so the shot shows the whole sentence.
    const c = game.dialogue.current;
    if (c) c.shown = c.text.length;
  } else if (name === 'cliff') {
    // The cliff path: shed locked, gull on its post, lighthouse ahead.
    switchScene(game, 'cliff', 500);
    game.walker.facing = 1;
    f.matchesTaken = true;
    f.metBram = true;
    f.pipeLit = true;
    f.keyGiven = true;
    f.flintTaken = true;
    f.drawerOpen = true;
    giveItem(game.inv, 'key');
    giveItem(game.inv, 'flint');
    api.narrate(game, 'Locked tight. The brass key should fit.');
    game.narrationUntil = 99999;
  } else if (name === 'lamp') {
    // The lamp room: oil and flint in hand, the great lamp still dark.
    switchScene(game, 'lamp', 480);
    game.walker.facing = 1;
    f.matchesTaken = true;
    f.metBram = true;
    f.pipeLit = true;
    f.keyGiven = true;
    f.flintTaken = true;
    f.drawerOpen = true;
    f.shedOpen = true;
    f.oilTaken = true;
    giveItem(game.inv, 'oil');
    giveItem(game.inv, 'flint');
    api.narrate(game, 'The great lamp. Cold, dark glass. She needs oil — and a spark.');
    game.narrationUntil = 99999;
  } else if (name === 'ending') {
    // The ending: the lamp lit, dawn breaking, the end card up.
    game.showLabels = false;
    switchScene(game, 'lamp', 480);
    game.walker.facing = 1;
    f.matchesTaken = true;
    f.metBram = true;
    f.pipeLit = true;
    f.keyGiven = true;
    f.flintTaken = true;
    f.drawerOpen = true;
    f.shedOpen = true;
    f.oilTaken = true;
    f.oilInLamp = true;
    f.lampLit = true;
    giveItem(game.inv, 'flint');
    game.ending = true;
  }
}

// Play the whole game through the engine's own functions and check each
// beat. Returns a one-line summary plus a step log.
export function runSelfTest(api) {
  const { game, doAction, useItemOn, switchScene } = api;
  const log = [];
  let pass = 0;
  let total = 0;
  function check(name, cond) {
    total++;
    if (cond) {
      pass++;
      log.push(`ok ${name}`);
    } else {
      log.push(`FAIL ${name}`);
    }
  }

  // Fresh start.
  api.resetGame(game);
  closeDialogue(game);
  check('starts in the cottage', game.scene === 'cottage');
  check('starts with an empty inventory', game.inv.items.length === 0);

  // 1. Take the matches from the mantelpiece.
  const mantel = hotspotIn('cottage', 'mantel');
  doAction(game, mantel);
  closeDialogue(game);
  check('matches taken', game.flags.matchesTaken && game.inv.items.includes('matches'));

  // Wrong use first: matches on the drawer must fail, not break anything.
  const drawer = hotspotIn('cottage', 'drawer');
  useItemOn(game, 'matches', drawer);
  check('matches on drawer refused', !game.flags.flintTaken && game.narration.length > 0);

  // Drawer before the pipe is lit: Bram refuses.
  doAction(game, drawer);
  check('drawer refused before pipe', !game.flags.flintTaken);

  // 2. Light Bram's pipe: key given, matches spent.
  const bram = hotspotIn('cottage', 'bram');
  useItemOn(game, 'matches', bram);
  closeDialogue(game);
  check('pipe lit', game.flags.pipeLit);
  check('key given', game.flags.keyGiven && game.inv.items.includes('key'));
  check('matches spent', !game.inv.items.includes('matches'));

  // 3. The drawer now opens: flint taken.
  doAction(game, drawer);
  closeDialogue(game);
  check('flint taken', game.flags.flintTaken && game.inv.items.includes('flint'));

  // 4. Out to the cliff, unlock the shed, take the oil.
  switchScene(game, 'cliff', 130);
  check('moved to the cliff', game.scene === 'cliff');
  const shed = hotspotIn('cliff', 'shed');
  doAction(game, shed);
  check('locked shed stays shut', !game.flags.oilTaken);
  useItemOn(game, 'key', shed);
  closeDialogue(game);
  check('shed unlocked', game.flags.shedOpen);
  doAction(game, shed);
  closeDialogue(game);
  check('oil taken', game.flags.oilTaken && game.inv.items.includes('oil'));

  // The gull answers.
  const gull = hotspotIn('cliff', 'gull');
  doAction(game, gull);
  closeDialogue(game);
  check('gull met', game.flags.gullMet);

  // 5. Up to the lamp room. Flint before oil must fail.
  switchScene(game, 'lamp', 1170);
  check('moved to the lamp room', game.scene === 'lamp');
  const lamp = hotspotIn('lamp', 'lamp');
  useItemOn(game, 'flint', lamp);
  check('flint refused while dry', !game.flags.lampLit);
  useItemOn(game, 'oil', lamp);
  closeDialogue(game);
  check('oil poured', game.flags.oilInLamp && !game.inv.items.includes('oil'));

  // 6. Strike the flint: the lamp lights, the ending follows.
  useItemOn(game, 'flint', lamp);
  closeDialogue(game);
  check('lamp lit', game.flags.lampLit);
  // The frame loop lands the pending ending once the dialogue closes;
  // drive that same transition here so the test sees it.
  api.finishDialogueIfEnding(game);
  check('ending reached', game.ending);

  // Restart works.
  api.resetGame(game);
  check('restart resets', game.scene === 'cottage' && !game.flags.lampLit && game.inv.items.length === 0);

  const summary = pass === total
    ? `SELFTEST PASS ${pass}/${total}`
    : `SELFTEST FAIL ${pass}/${total}`;
  return `${summary}\n${log.join('\n')}`;
}

