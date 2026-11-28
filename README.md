[![make.fun](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Rank](https://make.fun/badge/turkey-run-game-01/kuroro0125/makefun-turkey-game/rank.svg)](https://make.fun/bounty/turkey-run-game-01)
[![Reward](https://make.fun/badge/turkey-run-game-01/kuroro0125/makefun-turkey-game/reward.svg)](https://make.fun/bounty/turkey-run-game-01)

# Gobble & Go! — The Great Turkey Escape

Thanksgiving is coming, and you are the main course. You play a very
determined turkey fleeing Farmer Bramble across three side-scrolling
stages — his dawn farmyard, his orchard at dusk, and finally his kitchen,
where the Roast-O-Matic oven is already lit. Dodge the carving knives he
throws, hide in hay bales, barrels and cupboards to break his line of
sight, dash on a stamina meter, and reach the freedom gate at the end of
each stage to live to see Christmas.

## How to play

- **← → / A D** — run
- **↑ / W / Space** — jump fences, crates and counters
- **↓ / S** — crouch; crouching inside a hay bale, barrel stack or
  cupboard hides you: the farmer cannot see, grab or knife a hidden turkey
- **SHIFT** — dash (costs stamina; corn refills it, pumpkin pie restores a heart)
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
- `game/src/world.js` — the three stage layouts and the oven hazards
- `game/src/turkey.js` — the player: movement, dash, hiding, pickups, hits
- `game/src/farmer.js` — Farmer Bramble's stalk / chase / search AI
- `game/src/projectiles.js` — thrown carving knives and near-miss bonuses
- `game/src/particles.js` — feathers, dust, leaves and score popups
- `game/src/audio.js` — WebAudio sound effects and the chase music loop
- `game/src/render.js` — all canvas art, the HUD and the in-play scene
- `game/src/screens.js` — title, help, pause and end screens
- `main.ts` — the make.fun hand-in program (copies `game/` and
  `screenshots/`, writes `dossier.json`)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see `LICENSE`.
