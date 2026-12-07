# the-last-light

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/agusslametbisnis-cell/the-last-light/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/agusslametbisnis-cell/the-last-light/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Last Light is a point-and-click adventure set in the lighthouse keeper's cottage at Tanjung Bay. Mira, the young keeper-in-training, has one night to light the beacon before dawn — or the fishing boats will not find their way home.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser. No build step, no network request: every file the game loads lives under `game/`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=ayq1qtk9&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>

## The story

Talk to Keeper Bram, read the old chart on his desk (it hides the chest code: gull 2, star 4, wave 7), open the locked chest for a spare wick, then prepare the brass lantern — wick, oil, match — and carry its flame to the beacon window. The keeper remembers everything you have done, and his words change as the night goes on.

## How to play

- **Click** a glowing hotspot to look, take, or use it. Hovering shows its name.
- **Click an inventory item** to hold it, then click a hotspot — or another item — to use it. Number keys `1`–`5` select items, `Esc` puts one away.
- **Tab / Shift+Tab** moves between hotspots, **Enter** uses the focused one.
- Click a dialogue line, or press Space, to continue a conversation.
- **M** toggles the sound.

## Files

- `game/index.html` — the page, canvas and status line.
- `game/src/config.js` — tuning numbers, colours, hotspot layout.
- `game/src/story.js` — every dialogue line, hint and task label.
- `game/src/world.js` — the state and the puzzle rules.
- `game/src/input.js` — mouse and keyboard, translated to logical coordinates.
- `game/src/render.js` — the painted room, characters, dialogue and inventory.
- `game/src/sound.js` — small synthesized sounds (Web Audio, no files).
- `game/src/shots.js` — the four staged screenshot scenes.
- `game/src/main.js` — boot, the game loop, and click handling.
- `main.ts` — the make.fun hand-in program (Node 22, standard library only).
