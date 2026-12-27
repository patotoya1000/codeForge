# CodeLab — UI Sketch, Layout & Design Spec

This document captures the UI redesign spec for the next revision of CodeLab, combining an **educator's learning loop**, **game-feel transport & animation**, and a **clean full-viewport split workbench** built on the existing 8×8 2D-array pixel art engine (`js/pixel.js`).
> Layout, drawers and mobile tabs are superseded by [ROBOT_TUTOR.md](ROBOT_TUTOR.md) for the planned UI phases.


## 1. Core Design Principles

1. **Predict before Run, Compare after Run** — Keep the learner's prediction visible right above the code editor, and compare it against the actual factory output inside a clear verdict banner when execution completes.

2. **Never hide primary playback controls** — `Play/Pause`, `Step Back`, `Step Forward`, timeline scrubber, speed toggle (`0.5× / 1× / 2×`), and `Reset` live in a docked Transport Bar directly beneath the canvas.

3. **Preserve the 2D-array pixel art identity** — Render `SPRITES` and `PALETTE` from `js/pixel.js` with `image-rendering: pixelated` and `ctx.imageSmoothingEnabled = false`.

4. **One screen on desktop, zero drawer overlap** — Lock the Studio Workbench to `calc(100dvh - var(--header-h))` with a collapsible tabbed tray (`Console · Variables · Text view`) instead of a fixed `40vh` overlay.

5. **Respect accessibility & reduced motion** — Preserve skip links, `aria-live` status updates, keyboard focus outlines, and fall back to instant frame swaps when `prefers-reduced-motion: reduce` is enabled.

## 2. Layout Sketches

### A. Desktop Studio Workbench (`> 860px`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ ● CodeLab   [ Studio Workbench | World Map ]      [Status: Ready]       │
├─────────────────────────────┬───────────────────────────────────────────┤
│ 3. Sorting Belt    [? Hint] │ RECEIVING BELT    Click fruit to inspect  │
│ Keep only fresh fruit...    │ ┌───────────────────────────────────────┐ │
│ ┌─────────────────────────┐ │ │ [🍎] [🍌] [🍊] [🥭] [🥝]   [Machine] │ │
│ │ PREDICT  [ e.g. 3     ] │ │ │ ═════════════════════════════════════ │ │
│ └─────────────────────────┘ │ │ ┌───────────────┐ ┌─────────────────┐ │ │
├─────────────────────────────┤ │ │ ACCEPTED (n)  │ │ REJECTED (n)    │ │ │
│ sorting.js       Live Trace │ │ └───────────────┘ └─────────────────┘ │ │
│ 1  // Return true to keep   │ └───────────────────────────────────────┘ │
│ 2  function inspect(f) {    │ ┌───────────────────────────────────────┐ │
│ 3▌   if (f.damaged)         │ │ ✓ Step 5/5 — Passed   [Next Station→] │ │
│ 4      return false;        │ │ Predicted: 3 · Factory produced: 3    │ │
│ 5    return true;           │ └───────────────────────────────────────┘ │
│ 6  }                        ├───────────────────────────────────────────┤
│                             │ ▶ Play  ◀  ━━━●━━━━━━  ▶  1×   ↺ Reset   │
│                             ├───────────────────────────────────────────┤
│                             │ [Console] [Variables] [Text view]  ⌄      │
│                             │ Apple: accepted · Banana: rejected ...    │
└─────────────────────────────┴───────────────────────────────────────────┘

```

### B. Mobile Studio (`<= 860px`)

```
┌──────────────────────────────┐
│ ● CodeLab        [☰ / Worlds]│
├──────────────────────────────┤
│ [ Code ]  [ Factory ● ]      │  <-- Sticky tab bar (dot on new error/output)
├──────────────────────────────┤
│ Active pane (100% width)     │
│ - Task + Predict             │
│ - Editor OR Pixel Canvas     │
├──────────────────────────────┤
│ ▶ Play  ◀  ━━●━━  ▶  ↺ Reset │  <-- Sticky bottom transport bar
└──────────────────────────────┘

```

### C. World Map (Home / `#home`)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ Fruit Factory                           ┌─────────────────────────────┐ │
│ Write real JavaScript to run stations.  │ Overall Progress    3 / 6   │ │
│                                         │ ▓▓▓▓▓▓▓▓░░░░░░░░░░░░░       │ │
│                                         └─────────────────────────────┘ │
│ BASICS                                                                  │
│ ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐        │
│ │ ✓ Passed         │  │ ✓ Passed         │  │ ● In progress    │        │
│ │ 1. Boxes/Labels  │  │ 2. Quality Gate  │  │ 3. Sorting Belt  │        │
│ └──────────────────┘  └──────────────────┘  └──────────────────┘        │
│                                                                         │
│ PRODUCTION LINE & WAREHOUSE                                             │
│ ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐        │
│ │ Ready            │  │ Ready            │  │ Locked           │        │
│ │ 4. Juice Press   │  │ 5. Shelf Stock   │  │ 6. Shipping Dock │        │
│ └──────────────────┘  └──────────────────┘  └──────────────────┘        │
└─────────────────────────────────────────────────────────────────────────┘

```

## 3. Design Tokens (`css/style.css`)

```
:root {
  color-scheme: light dark;
  --bg: #0f171c;
  --surface-1: #162129;
  --surface-2: #1d2b35;
  --surface-3: #243542;
  --line: #2d4252;
  --ink: #ecf2f6;
  --muted: #93a9b8;
  --belt: #f2b705;
  --belt-dim: rgba(242, 183, 5, 0.16);
  --link: #5ec2f2;
  --ok: #3dd68c;
  --ok-bg: rgba(61, 214, 140, 0.14);
  --bad: #ff6b63;
  --bad-bg: rgba(255, 107, 99, 0.14);
  --radius: 10px;
  --header-h: 52px;
}

```

*Keep a matching `@media (prefers-color-scheme: light)` override block so both themes meet WCAG contrast.*

## 4. Pixel Art & Animation Spec (`js/pixel.js` + `js/studio.js`)

* **Sprites**: Use the existing 8×8 2D-array `SPRITES` (`apple`, `orange`, `banana`, `mango`, `juice`, `box`, `kiwi`, `other`, `machine`) and `PALETTE` from `js/pixel.js`.

* **Crisp scaling**: Set `canvas.width = W * 2; canvas.height = H * 2; ctx.setTransform(2, 0, 0, 2, 0, 0); ctx.imageSmoothingEnabled = false;` and CSS `image-rendering: pixelated;`.

* **Animation states** (driven by a single `requestAnimationFrame` loop):

  1. **Conveyor slats**: Scroll left while playing (`beltOffset = (beltOffset + 0.6 * speed) % 16`).

  2. **Machine indicator**: Blink between `#3dd68c` and `#ffd62e` while running.

  3. **Sorting arc**: Interpolate the most recently processed fruit along a parabolic curve (`-Math.sin(slide * Math.PI) * 32`) from its belt slot into the Accepted or Rejected box over `460ms / speed`.

  4. **Damaged overlay**: Draw a crisp `#1d2b34` bruise block over the sprite when `fruit.damaged` is true.

  5. **Reduced motion**: When `prefers-reduced-motion: reduce` matches, skip belt scrolling and arc interpolation and render the final state immediately.

## 5. Revision Checklist (Mapping to Existing Files)

| File | Planned Change | 
| ----- | ----- | 
| `index.html` | Keep skip link & header; align nav height with `--header-h: 52px`. | 
| `css/style.css` | Replace duplicated `.studio` / `.editor` / `canvas` overrides (lines 36–53) with the single split-workbench grid, design tokens, and collapsible `.tray`. | 
| `js/app.js` | Upgrade `#home` to the World Map station cards with an overall progress bar (`passed / total`). Persist lesson pass state when `localStorage` is added in Phase 6. | 
| `js/studio.js` | Move `#back`, `#fwd`, `#reset`, speed toggle, and a timeline `<input type="range">` scrubber out of `#drawer` into the docked `.transport` bar. Add tiered hints (`Nudge → Pattern → Solution`) and the Prediction vs. Output verdict banner. | 
| `js/pixel.js` | Keep the 8×8 2D-array `SPRITES` and `PALETTE` intact; ensure `draw()` rounds coordinates (`Math.round`) for crisp pixel alignment. | 
