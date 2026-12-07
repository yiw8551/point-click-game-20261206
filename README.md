# The Lightkeeper's Last Night

[![make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/yiw8551/point-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/yiw8551/point-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure for the make.fun bounty
[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000).
It plays offline in a desktop browser from its own files — no network, no
libraries, all art and sound drawn and synthesised in code.

## The story

Pip, apprentice to Old Bram, keeper of Gullstone Light, has one night to
light the great lamp before the lighthouse is retired at dawn. The lamp is
dark, the oil is locked in the shed, the flint is in Bram's drawer — and
Bram won't part with the key until his pipe is lit.

Three painted scenes (the keeper's cottage, the cliff path, the lamp room),
a keeper who remembers what you did for him, five story-driven puzzles,
click-to-walk, an inventory strip, dialogue, and an ending at dawn.

## Play

- **Click** a hotspot to walk over and use it; **click** the floor to walk.
- Pick up objects, then **click an inventory item** to hold it and click a
  hotspot to use it on that spot.
- **H** shows hotspot labels, **M** toggles sound, **Esc** puts an item away.
- `?shot=cover|cliff|lamp|ending` stages a scene; `?selftest=1` plays the
  whole game through and reports PASS/FAIL.

## Run it

```sh
cd game && python3 -m http.server 8000
# open http://localhost:8000
```

## Hand it in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `game/` and
`screenshots/` to the output directory and writes `dossier.json` with the
vendored `vendor/makefun-game.ts`.
