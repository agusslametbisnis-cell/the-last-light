# Build notes — The Last Light (Akun 4)

Original point-and-click adventure for the make.fun bounty
"Make the best point and click game" (best-point-and-click-game-20261206-2000).
Built 2026-12-07 from the kit's RULES.txt / competition.yaml. NOT submitted,
no GitHub repo created, no wallet/sign-in used for the build itself.

## The game

Mira, a young keeper-in-training, has one night to relight the beacon of
Tanjung Bay before dawn, or the fishing boats will not find home.

- **Scene:** the keeper's cottage, painted in canvas (wooden walls, round
  beacon window over a dusk sea, desk with the old chart, locked chest,
  shelf with lantern and oil can). Two characters: Mira (red scarf) and
  Keeper Bram (white beard, green cap), who remembers what the player did —
  his lines change after the first talk, after the chest opens, and after
  the lantern is lit.
- **Hotspots (6, all visibly dashed + labelled):** Brass Lantern, Oil Can,
  Old Chart, Keeper Bram, Beacon Window, Locked Chest.
- **Puzzles (story-driven, in order):** talk to Bram → read the chart
  (code 2-4-7: gull, star, wave) → open the chest with a 3-dial code panel
  (wrong code is rejected with a hint) → take wick, lantern, oil →
  combine wick+lantern, oil+lantern, matchbox+lantern in the inventory →
  use the lit lantern on the beacon window → dawn win screen with finish time.
- **Inventory:** strip at the bottom; starts with Matchbox + Torn Note
  (2 objects, as the screenshots show). Click an item to hold it, click a
  hotspot or another item to use it. Number keys 1–5 select items.
- **Keyboard + mouse:** Tab/Shift+Tab cycles hotspots, Enter uses the
  focused one, Space/Enter continues dialogue, Esc closes the lock / puts
  an item away, M toggles sound. Synthesized Web Audio blips only; no
  audio files, no network requests, no external fonts.
- **HUD:** "Tonight's work" checklist (4 tasks, checkmarks as they complete),
  night timer, dialogue box, best (fastest) finish in localStorage.

## Files

- `main.ts`, `serve.ts`, `LICENSE`, `vendor/makefun-game.ts` — copied
  unchanged from the kit's starter (verified with diff).
- `game/index.html`, `game/src/config.js` (tuning/layout),
  `game/src/story.js` (all dialogue), `game/src/world.js` (state + rules),
  `game/src/input.js` (mouse/keyboard), `game/src/render.js` (painted
  scene/characters/HUD), `game/src/sound.js` (Web Audio),
  `game/src/shots.js` (staged screenshot scenes), `game/src/main.js` (loop).
- `screenshots/` — 4 real renders, 1280x720 JPEG, each under 256 KiB:
  1-start (opening, Keeper's intro, 2 inventory items), 2-play (brass-lock
  code panel at 2-4-7), 3-puzzle (lit lantern, 3 tasks done),
  4-end (dawn win screen, all tasks done, beam across the room).
- `shots.json` — the four `?shot=` scenes used to take them.

## Tests run (all passing at the end)

- `node --check` on every `game/src/*.js` — OK.
- Static server (`node serve.ts`): `game/index.html` and modules return 200.
- Headless Chromium (sandbox wrapper, puppeteer-core, pipe mode) renders
  all four `?shot=` scenes with zero console/page errors and zero failed
  requests; screenshots inspected visually.
- **Full mouse playthrough** (17 checks, puppeteer, real clicks): title →
  start → talk to Bram → read chart → wrong code rejected → dials 2-4-7 →
  chest opens (wick) → take lantern + oil → combine wick/oil/match →
  lit lantern on beacon window → win screen. 0 failures, 0 console errors.
- **Keyboard playthrough:** Space starts, Enter finishes intro lines,
  Tab×3 + Enter talks to Bram. 0 errors.
- `MAKEFUN_OUTPUT_DIR=out node main.ts` — exit 0, writes `game/`,
  `screenshots/`, `dossier.json` (553,582 bytes, under the 1.5 MiB cap).
  Ran twice: the two outputs are byte-identical (`diff -r` clean).
  No `http(s)://` reference in any source under `game/`.

## Bugs found by testing and fixed

1. Opening dialogue swallowed the first hotspot click (any click advanced
   the dialogue). Fixed: only a click on the dialogue box advances it.
2. `inventorySlotAt` used x=24 as the slot origin while the renderer draws
   slots from x=94 — clicks landed one slot off. Fixed to match the render.
3. Combine pairs were compared pre-sort (`oil+lantern`) while the code
   sorts the pair first (`lantern+oil`), so oil/match combines never fired.
   Fixed to the sorted forms.
4. Rapid Tab presses coalesced into one focus move (bit flag read once per
   frame). Fixed: Tab presses are counted.
5. Chest lid drawn as a steep diagonal plank; beacon beam clipped inside
   the window. Lid re-hinged, beam now sweeps out of the window.

## Known limits / notes for the submitter

- The sandboxed Chromium cannot reach `localhost`, so play-testing ran
  over `file://` with `--allow-file-access-from-files`; the same static
  files were also served over HTTP (200s) and contain no network requests,
  so the served game is the same code path.
- `window.__world` is exposed in `main.js` for automated play-testing
  only; it carries no secret.
- Not done here (parent's job): create Akun 4's own GitHub repo, commit,
  bundle transcripts, submit. Deadline Tue 2026-12-08 03:00 WIB.
