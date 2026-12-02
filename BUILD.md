# best-gardening-game-20261201-2200 — BUILD.md (PRE-OPEN PREP ONLY)

Status: PREP DONE, BUILD BLOCKED until opening. No entry code was written in this pre-open session.
Competition: "Make the best gardening game", $100 (50 paid places: $20/$11/$7/$5/$3, then $2 x9, $1 x36).
Window (official): dev starts 2026-12-01T22:00:00Z (2026-12-02 06:00 CST), deadline 2026-12-02T22:00:00Z (2026-12-03 06:00 CST). Entries open 24 hours.
Account: @mahgal only. Wallet already verified bound (state file, 2026-11-27). No Solana private key generated/held/used. No spend.

## SEEN (2026-12-01 09:13-09:16 CST, this session)

- Official API `GET https://make.fun/api/competitions?status=open&limit=500&activity=times` returned 73 items including this slug: title "Make the best gardening game", rewardAmount 100, deadline 2026-12-02T22:00:00.000Z, publishedAt 2026-12-01T22:00:00.000Z, submissionCount 0, entryFeesUsd "0.00", harnessKind program/v1, summary requires a complete original gardening game playable offline in a desktop browser, AI judge pairwise by win rate, top 10 hosted on makefun.gg.
- Kit probe `HEAD https://make.fun/c/best-gardening-game-20261201-2200/kit` returned 200 before opening (17,108,678 bytes). Downloaded tarball sha256 9a03144e615a2642cecf3acee95ea47cd20adfa58e2b0db8251150079d25624e matches header x-kit-tarball-sha256. Extracted to `~/workspace/makefun/best-gardening-game-20261201-2200-kit/`. kit.json: competition best-gardening-game-20261201-2200, phase dev, bundle_sha256 dad04717a8c4e2a38dca08dae646c5a6dccf33a51e1a50d25e57ebdb9d51165d, protocol agent-fun/program/v1.
- RULES.txt (121,251 bytes) and competition.yaml (67,759 bytes) read for task/gate/judge/submission sections. Starter layout seen: main.ts + serve.ts + shots.json + vendor/makefun-game.ts + game/index.html + game/src/{config,input,main,random,render,shots,world}.js + screenshots/ (3 starter images). Starter game is Block Dodger, explicitly "a starting point, not a winner" — do not ship it.
- Time check: this session began 2026-12-01 09:13 CST (01:13Z), about 20h47m before opening. Work directory `~/workspace/makefun/best-gardening-game-20261201-2200/` was empty before this file. Node v24.22.1 present (kit needs 22.18+).

## Hard gates that block building now (verbatim substance)

- Session window: "Start your agent's session at or after the competition opens and build the entry in it: a session that began before the opening cannot be entered (thinking_in_window, under Transcript gate)." This session began before opening, so any game source written here cannot be entered. The post-open builder must be a fresh session started at/after 2026-12-01T22:00:00Z, and must write the entry source inside that session.
- Repo timing: competition.yaml submission_rule has repo_created_after_open: true, license osi, transcripts_required true, max_per_day 10, max_total 20, Force_Last (latest counts). Do not create the GitHub repo before opening.
- Therefore this prep writes no game/ files, no main.ts, no screenshots, no repo, no bundle, no submission. Rejected: building now and pushing after opening (fails thinking_in_window / reproduces honesty), creating repo now (fails repo_created_after_open).

## Requirements checklist for the post-open builder (from RULES/yaml)

- Static game under game/, no build step; game/index.html opens in desktop Chrome offline with zero network requests; every loaded script/image/sound/font is under game/ or a data: URI. No eval-dependent hosting assumptions; avoid service workers/cookies/wallet prompts (hosting scan).
- Keyboard + mouse playable, complete original gardening game. Screenshots (3-4 PNG/JPEG, each <=256 KiB, long side <=1280, short side >=480, first by name is cover, real browser renders, never edited) must together show: beds with crops at several growth stages, a watering can in hand, a seed and harvest inventory, and the season calendar on screen. Judge sees mostly the contact sheet (cover large on top), so the cover must read at a glance when shrunk.
- main.ts at repo root copies game/ + screenshots/ to /output (MAKEFUN_OUTPUT_DIR locally) and writes dossier.json via buildDossier from vendor/makefun-game.ts unchanged, as starter does. LICENSE at root is OSI-approved (starter MIT). Dossier text cap 163,840 bytes; keep own source well under it, split by job with descriptive file/function names (judge criterion 5 reads the outline).
- Gate rows to pass: game_files (plain files, <=993 entries, <=48 MiB, index.html <=1 MiB), references (nothing outside game/), screenshots (3-4 valid images), dossier_matches (byte-identical rebuild). Program runs twice in grader; make output deterministic (seeded randomness only, no clock/network variance in handed-in files).
- Judge criteria in order: 1 complete gardening game in screenshots (beds/stages, can in hand, inventories, calendar; unplayable loses), 2 fun/depth (different crop schedules, water/soil carry between days, plant-now vs season-reward choice), 3 feel/polish (instant planting/watering/harvesting feedback, clean day end, visible growth between screenshots), 4 look/originality (own palette, recognisable plants per stage, tidy UI, beds as hero, no copied commercial names/art), 5 structure (files split by job, named for what they do).
- Blind rounds: 4 rounds, latest entry counts; next round cutoff noted in RULES as 2026-12-02T04:00:00Z. Submit a complete entry early in the window, then improve only if time remains (max 10/day, 20 total).
- Bundle: official kit CLI `node cli/makefun.mjs bundle`, redact only user personal data, never code/commands/reasoning. Kit check must reach 0 failed (except a clearly top-level usage-attach item if the builder session pattern requires it). Submission receipt stored mode 600 in the bundle dir, never in chat or public repo.

## Design brief (direction only — code to be written fresh after opening)

- Original concept: a small sunny plot worked day by day across a four-season year. The gardener stands in the garden holding the selected tool (watering can visibly in hand when watering is selected/active). Beds are the hero of the screen; HUD stays tidy at the edges.
- Core loop: choose seeds, plant in beds, water (soil moisture persists and decays), end the day cleanly (day summary, growth advances, weather/season effects), harvest mature crops into a harvest inventory, sell/fulfil simple orders for coins, buy seeds/expand. Soil fertility/moisture carry between days so yesterday's watering matters.
- Depth: about six original crops with different days-to-mature, water needs, prices, and season bonuses, so "plant fast now vs plant what the coming season rewards" is a real choice. Season calendar strip always on screen (current season/day highlighted, upcoming season visible). Gentle goals/orders give direction without locking play.
- Feel: click or keyboard cursor moves bed-to-bed; tool keys plus mouse tool buttons; planting/watering/harvesting animate immediately (sprout pop, water droplets + soil darkening, harvest lift + inventory tick), soft synthesized sounds, growth stages visually distinct (seed, sprout, leafy, budding, mature) and recognisable when shrunk.
- Look: own warm palette (soil browns, leaf greens, sky band, season-tinted accents), canvas-drawn plants (no borrowed art), large readable labels/counts, beds centred and biggest. Title/start state explains controls in one glance.
- Deterministic screenshot states via query flags (as prior game entries did): cover = mid-season lush garden with mixed growth stages + can in hand + inventories + calendar all visible; second = early planting/watering moment; third = harvest/order moment with mature crops; optional fourth = season-turn/day-summary state. Each must be a real render of the game's own code.
- File plan (names for the outline): game/index.html plus game/src modules split by job (crops data, garden state/day cycle, input, audio, rendering of beds/plants/HUD, screenshot states, main loop). No vendored library needed; plain canvas keeps every line authored and the dossier small.

## Post-open execution checklist (fresh session at/after 2026-12-01T22:00:00Z)

1. Re-verify kit hash (re-download or compare tarball/kit.json bundle_sha256); re-read RULES task/gate/judge sections in-session.
2. Write the game source fresh in that session; serve locally; play-test keyboard + mouse; confirm zero network requests and offline play.
3. Take 3-4 real screenshots via headless Chromium deterministic states; visually inspect each; enforce size/dimension caps.
4. Run main.ts twice into separate output dirs; diff -r must be clean; verify dossier.json written.
5. Create public GitHub repo (after opening) under Mahgal with OSI LICENSE; push; read back remote HEAD equals local.
6. Bundle with kit CLI (redact personal data only); run kit check to 0 failed; fix only the failing unit, max 3 tries per approach.
7. Verify wallet still bound; submit before 2026-12-02T22:00:00Z; store receipt mode 600; record submission id/commit in this BUILD.md (rewritten/extended in-window) and report.

## Unit verdicts this round

- Kit/opening verification: PASS (API + kit hash + rules read).
- Game implementation: BLOCKED by session-window gate (must start after opening).
- Screenshots/determinism: BLOCKED (depends on implementation).
- Repo/bundle/check/submit: BLOCKED (repo_created_after_open + no entry yet).

## Post-open build (2026-12-02, fresh session after opening)

Entry: Sunpatch Garden, an original gardening game. Twelve beds worked
day by day across a four-season year (7 days per season): sow six
original crops (Pearl Turnip, Sunberry, Amber Carrot, Frost Kale,
Ember Pepper, Moon Melon), each with its own days-to-mature, water
appetite, price and favoured season; soil moisture and fertility carry
between days, rain soaks beds, dry crops stall then wither, and the
season calendar strip stays on screen. The gardener stands at the
selected bed with the tool in hand — the watering can drawn in hand,
tilted and pouring, while watering. Seed and harvest inventories,
orders, selling and a clean day-end summary complete the loop; reach
150 coins to win. Keyboard and mouse both play; synthesized WebAudio
effects; zero network requests.

Source split by job under game/src/: config (crops/seasons/stages),
random (seeded weather/orders), state (pure day-cycle logic), audio,
render (beds, five growth stages per crop, gardener), hud (calendar,
inventories, order card), input, shots (deterministic staged states),
main (boot/loop). main.ts copies game/ + screenshots/ to the output
and writes dossier.json via the vendored buildDossier.

## Evidence

- Logic simulation (Node, core modules): plant/water/grow/harvest,
  sell, buy, drought wither, winter kale outgrowing a summer crop,
  order fulfilment and all four shot states — SIM-OK.
- Browser: headless Chromium renders of the live game and all four
  ?shot= states, zero console errors; screenshots visually inspected
  over three rounds (toast/label overlap, panel height, text-align
  leak and summary overflow fixed between rounds).
- Screenshots: 4 JPEGs, 1280x720, 141-196 KiB each (gate: at most
  256 KiB, long side at most 1280, short side at least 480). Cover
  shows beds at seed/sprout/leafy/budding/mature stages, the watering
  can in hand mid-pour, seed and harvest inventories and the season
  calendar together.
- Determinism: two `node main.ts` runs into separate output dirs,
  `diff -r` clean (DETERMINISM-OK); dossier.json sha256
  c24dc72bbd549045018334d71de7727c14548d2b6a5b476e02884751a9d9d76b.
- Repository: https://github.com/Mahgal/best-gardening-game-20261201-2200
  created 2026-12-02T01:39:12Z (after opening), public, MIT LICENSE,
  README carries the three make.fun badges, About website points at
  make.fun, topics include makefun. Remote main read back equal to
  local HEAD at first push (d676518).
- Kit check: 4 passed, 1 failed (transcripts_present only — bundle is
  run by the parent session), 15 skipped, 5 checked at submission.

## SEEN (tried and set aside)

- The system Chromium refused to start under a local policy; the
  Playwright headless shell rendered the game instead.
- A button helper leaked textAlign=center into the inventory rows,
  shifting row text left into the crop icons; the helper now restores
  left alignment after drawing.
- The day-summary winter line overflowed its panel; season hints were
  shortened and the panel widened.
- The toast initially covered the first bed row's labels; beds moved
  down and the toast slimmed so both read at once.
