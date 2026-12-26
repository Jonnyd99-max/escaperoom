# Escape Room — 10 Rooms

A 3D escape-room game for phone and desktop. Ten single-room levels, each
escalating: find hidden items, drag furniture to reveal what's underneath,
use inventory items, and crack codes deduced from clues in the room.

**Play:** https://jonnyd99-max.github.io/escaperoom/

## How to play
- **Tap** objects to search them and read clues (glowing markers show hotspots).
- **Drag** heavy furniture (rugs, crates, sofas, bookcases…) to move it.
- Tap an **inventory item** to select it, then tap where to use it.
- Tap a safe/keypad to enter a code — every code is deducible from clues.
- 💡 gives escalating hints. Progress and best times save on your device.

## Levels
The Study · The Kitchen · The Cabin · The Laboratory · The Library ·
The Hotel Room · The Garage · The Museum · The Starship · The Vault

## Tech
Static site, no build step. Three.js (vendored in `vendor/`, MIT) renders
real-time 3D rooms with procedural canvas textures, in the style of JD
Bowling. Puzzle logic lives in `game.mjs` (pure, DOM-free) and is covered
by `tests/game.test.mjs`, including a simulated intended-solution
playthrough of every level:

```sh
node --test tests/game.test.mjs
```

Run locally: `python3 -m http.server` then open http://localhost:8000
