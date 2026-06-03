# 退廃の遊園地 — Decadence Park

A five-stage first-person horror walking game set in an abandoned carnival.
Built with Three.js + Vite (ES Modules, no framework).

## Quick Start

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # production bundle → dist/
npm run preview    # preview built bundle
```

## Controls

| Key | Action |
|-----|--------|
| W A S D | Move |
| Mouse / Drag | Look around |
| F | Toggle flashlight |
| E | Interact (shown when near an object) |

Click the canvas to capture the mouse pointer (ESC to release).

## Stage Overview

| # | Title | Mechanic |
|---|-------|---------|
| 1 | 廃園 / The Outer Grounds | Collect 3 keys, unlock the north gate |
| 2 | 観覧車 / The Wheel | Restore power via 2 breakers, ride the gondola out |
| 3 | 鏡の館 / Hall of Mirrors | Navigate a mirror maze, find the real exit among fakes |
| 4 | 木馬の回廊 / Carousel Crypt | Decode a 4-symbol sequence from the horses, enter it on the panel |
| 5 | 中央塔 / The Heart | Activate 3 terminals in near-darkness, then flee |

## Adding a New Stage

1. Create `src/stages/stage6.js` exporting a stage definition object:

```js
export default {
  id: 'stage6',
  title: '新しいステージ',
  subtitle: 'Something wicked.',
  cleared: 'Stage VI — Cleared',
  clearText: 'クリアテキスト。',

  bounds: { x: 20, z: 20 },
  gateZ: -20,
  spawn: { x: 0, z: 18, lookY: Math.PI },

  build(ctx) {
    // ctx.add(prop)           — add a prop to the scene + collision
    // ctx.interact(obj, label, range, fn) — register an E-key interactable
    // ctx.setObjective(text)  — set HUD objective text
    // ctx.setCollection(n,m)  — set HUD counter (e.g. keys collected)
    // ctx.toast(msg)          — show toast message
    // ctx.audio.sfxPickup()   — trigger a sound effect
    // ctx.complete()          — trigger stage clear
  },

  update(dt, ctx) {
    // called every frame — check exit condition etc.
  },
};
```

2. Register it in `src/stages/index.js`:

```js
import stage6 from './stage6.js';
export const stages = [stage1, stage2, stage3, stage4, stage5, stage6];
```

That's it — the StageManager handles loading, unloading, and the transition card automatically.

## Architecture

```
src/
  main.js                 Bootstrap
  core/                   Engine subsystems (renderer, input, physics, audio, HUD)
  atmosphere/             Art-direction constants (palette, fog, lighting helpers)
  props/                  Reusable 3D props (Carousel, Gate, Key, Lurker…)
  stages/                 Stage definitions + StageManager
  ui/                     DOM UI layers (TitleScreen, StageCard, EndingScreen)
```

## Art Direction Assumptions

- Canvas CSS filter: `saturate(0.42) brightness(0.92) contrast(1.06) sepia(0.08)`
- Fog density escalates from 0.055 (stage 1) to 0.092 (stage 5)
- No shadow maps — depth from fog + flashlight attenuation only
- Google Fonts: **Zen Old Mincho** (JP) + **IM Fell English** (EN)
- Audio: Web Audio API — drone oscillators + procedural SFX
- PixelRatio capped at 1.5 for performance

## Known Browser Notes

- Pointer Lock requires a user gesture (click) before activating
- On browsers that block Pointer Lock, drag-to-look fallback is used automatically
- Web Audio is initialized on first user interaction to comply with autoplay policies
