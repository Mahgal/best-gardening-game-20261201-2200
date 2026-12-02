# Sunpatch Garden

[![make.fun competition](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Mahgal/best-gardening-game-20261201-2200/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Mahgal/best-gardening-game-20261201-2200/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A small sunny plot worked day by day across a four-season year. Sow
seeds in twelve beds, keep the soil watered, watch six original crops
grow through five visible stages, harvest them into the basket, sell
the harvest and fulfil orders — reach 150 coins to win.

Every crop keeps its own schedule: Pearl Turnips race up in two days,
Moon Melons take a week and pay for it, Frost Kale thrives when winter
slows everything else. Soil moisture and fertility carry between days,
rain soaks the beds, and each season speeds the crops that love it, so
"plant fast now" and "plant what the coming season rewards" are
genuinely different plays.

The whole game is static files under `game/` with a hand-rolled canvas
engine: no libraries, no build step, no network requests. All art and
sound are generated in code.

## How to play

Open `game/index.html` in any desktop browser, or serve the folder
with a static file server of your choice.

- **Tools**: click Plant / Water / Harvest, or press `1` / `2` / `3`.
- **Beds**: click a bed to use the tool on it, or move with the arrow
  keys (or `WASD`) and press `Space`.
- **Seeds**: click a seed row to select it; `Q` / `E` cycle; Buy adds
  three seeds.
- **Day cycle**: `N` (or End day) sleeps — crops grow by what the soil
  can give them, and a summary reports the night.
- **Money**: `S` sells the harvest basket; `F` fulfils the current
  order when the basket holds enough.
- **Help**: `H`. **Restart**: `R`.

## Layout

- `game/src/config.js` — crop catalogue, seasons, growth stages.
- `game/src/random.js` — seeded weather and orders.
- `game/src/state.js` — garden state and the day cycle (pure logic).
- `game/src/audio.js` — synthesized sound effects.
- `game/src/render.js` — beds, plants at every stage, the gardener.
- `game/src/hud.js` — calendar, inventories, order card, overlays.
- `game/src/input.js` — keyboard and mouse.
- `game/src/shots.js` — deterministic screenshot states.
- `game/src/main.js` — boot and frame loop.
- `main.ts` — hands the game in (copies `game/` and `screenshots/` to
  `/output`, writes `dossier.json`).
