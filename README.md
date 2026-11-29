[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/kuroro0125/makefun-turkey-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/kuroro0125/makefun-turkey-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble & Go! — The Great Turkey Escape

Thanksgiving is coming, and you are the main course. You play a very
determined turkey fleeing Farmer Bramble across three side-scrolling
stages — his dawn farmyard (hop the hay-bale maze), his orchard at dusk
(cross the river on drifting logs, or wade and lose precious seconds),
and finally his kitchen, where the Roast-O-Matic oven is already lit
and Mrs Bramble the Cook guards the back door — a pincer. Dodge the
carving knives he throws, hide in hay bales, barrels and cupboards to
break his line of sight, dash on a stamina meter, and reach the freedom
gate at the end of each stage to live to see Christmas.

The signature move: press **F** to drop a **feather decoy** — a rustling
pile of your own tail feathers with a fake head on a stick. For a few
seconds the farmer chases, searches and throws knives at the decoy
instead of you; if he pounces on it you score a **FOOLED bonus (+150)**
and he stands stunned in a pile of feathers while you run. Two decoys
per stage — feathers do not grow back mid-chase.

## How to play

- **← → / A D** — run
- **↑ / W / Space** — jump fences, crates and counters
- **↓ / S** — crouch; crouching inside a hay bale, barrel stack or
  cupboard hides you: the farmer cannot see, grab or knife a hidden turkey
- **SHIFT** — dash (costs stamina; corn refills it, pumpkin pie restores a heart)
- **F** — drop a feather decoy (2 per stage): the farmer chases IT
  instead of you; if he pounces on it, +150 FOOLED bonus and he is stunned
- **G** — gobble taunt, +25 points… but he hears you, and gobbling from a
  hiding spot gives you away completely
- **P / Esc** — pause · **M** — mute · **R** — restart from an end screen

The farmer stalks, spots (watch his **?** meter fill), chases at **!** —
faster than your run, so dash, jump and hide — throws carving knives,
and searches your last-seen spot when he loses you, poking the nearest
hiding spot with his fork: stay hidden too long beside him and you will
be flushed out. Three hearts; a grab
or a hit costs one. Ovens flash **!** before they belch flame. Your best
score and time persist between sessions.

## Running it

Open `game/index.html` in a desktop browser, or serve the folder:

```
python3 -m http.server -d game 8080   # then http://localhost:8080
```

No build step, no dependencies, no network: every script is a file under
`game/`, and all sound is synthesised live with WebAudio.

## Layout

- `game/index.html` — page shell and styles
- `game/src/main.js` — state machine, camera, score, frame loop
- `game/src/config.js` — all tuning numbers and the autumn palette
- `game/src/input.js` — keyboard and mouse
- `game/src/world.js` — the three stage layouts, the stage-2 river and
  its drifting logs, and the oven hazards
- `game/src/turkey.js` — the player: movement, dash, hiding, pickups, hits
- `game/src/farmer.js` — Farmer Bramble's stalk / chase / search AI
- `game/src/decoy.js` — the feather decoy: the signature move (F key)
- `game/src/cook.js` — Mrs Bramble, the stage-3 pincer chaser
- `game/src/projectiles.js` — thrown carving knives and near-miss bonuses
- `game/src/particles.js` — feathers, dust, leaves and score popups
- `game/src/audio.js` — WebAudio sound effects and the chase music loop
- `game/src/render.js` — scene composition, stage tint, river and decoy
- `game/src/render-background.js` — sky, parallax layers and ground
- `game/src/render-objects.js` — obstacles, hiding spots, pickups, ovens, gate
- `game/src/render-sprites.js` — the turkey, the farmer and the cook
- `game/src/render-hud.js` — hearts, score, progress, stamina, decoy stock
- `game/src/screens.js` — title, help, pause and end screens
- `main.ts` — the make.fun hand-in program (copies `game/` and
  `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
