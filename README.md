# Twin Lanterns — Spot the Difference

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/miuoas47-gif/twin-lanterns-spot-the-difference/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/miuoas47-gif/twin-lanterns-spot-the-difference/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Two pictures of one harbour village, side by side — but the twin has been
quietly rearranged. A flag changes colour, a gull goes missing, the roof cat
slips off… Find every change before the clock runs out.

An entry for the make.fun bounty
[Make the best spot the difference game](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400).

## How to play

- **Click either picture** where the two disagree. A coral ring and a tick
  mark each find on both panels, and the big counter up top always shows how
  many are left.
- **Keyboard:** arrow keys move the magnifier, Enter marks, `H` hint,
  `P` pause, `R` restart, `M` mute, `1`–`3` switch scene.
- Wrong clicks cost 5 seconds and break your streak. Streaks pay bonus
  score; hints ring a hiding spot but cost score.
- Three scenes of rising difficulty: **Harbour Morning** (7 differences),
  **Market Midday** (9) and **Lantern Night** (11). Solve one to unlock the
  next, and finish with stars for a clean hunt.

## Run it

The game is plain static files under `game/` with no build step and no
network requests — every scene is drawn with canvas shapes and every sound
is synthesized with WebAudio.

```sh
node serve.ts          # serves game/ on http://localhost:8080
```

Hand-in (writes `game/`, `screenshots/` and `dossier.json` to the output
directory):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

Screenshots are deterministic renders of the game itself:
`?shot=cover`, `?shot=morning`, `?shot=night` and `?shot=won` freeze the
clock at fixed states (see `shots.json`).

## Layout

- `game/index.html` — the page
- `game/src/config.js` — scenes, palettes and the difference catalogue
- `game/src/scenes.js` — the village, drawn twice with quiet changes
- `game/src/render.js` — counter, timer, markers, hint ring, overlays
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesized chimes, thuds and fanfares
- `game/src/shots.js` — deterministic screenshot states
- `game/src/main.js` — game state and rules
- `main.ts` — hand-in program; `vendor/makefun-game.ts` — the kit library
- `screenshots/` — four renders of the game

## License

MIT — see [LICENSE](LICENSE).

---

Built for [make.fun](https://make.fun/?ref=6gvkzysc) — join with referral
code `6gvkzysc`: https://make.fun/r/6gvkzysc
