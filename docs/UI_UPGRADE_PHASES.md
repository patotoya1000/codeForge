# CodeLab UI & Visual Upgrade Phases

This document defines a concrete, incremental roadmap to unify CodeLab's front-end design system, fix layout and editor ergonomics, and bring bespoke concept visuals to every lesson across all 6 worlds (45 lessons + 18 practice activities).

> **Hard constraints for every phase**
> 1. **Zero build step:** Pure HTML/CSS/ES modules (`index.html`, `css/style.css`, `js/*.js`, `data/*.json`). No bundlers or npm dependencies.
> 2. **Preserve existing Playwright test contracts:** Keep required element IDs, classes, and behaviors intact (`#main`, `#menu`, `#navdrawer`, `#guide` as `<details>`, `.parts button`, `#editor textarea` writable without `readonly` so `page.fill()` works, `#predict`, `#verdict`, `#caption`, `#printed`, `#play`, `#stop`, `#back`, `#fwd`, `#reset`, `#full`, `#tools`, `#drawer`, `.controls`, `.bolt`, `.bolt .say`, `#text`, `#vars`, `#output`, `progress`).
> 3. **Accessibility & reduced motion:** Preserve skip links, keyboard focus rings (`:focus-visible`), `aria-live` / `role="status"` announcements, text-view equivalents (`#text`), and instant transitions when `prefers-reduced-motion: reduce` matches.
> 4. **Verify after each phase:** Run the relevant `tests/*.py` scripts in headless Chromium against `python -m http.server 8000` before starting the next phase.

---

## Phase U-1: Design System, Workbench Shell, Unified Transport & Editor Fixes

**Goal:** Eliminate append-only CSS conflicts, establish a unified light/dark token palette, make the Studio Workbench usable above the fold on desktop (`1366×768`) without drawer overlap, fix the editor's active-line highlight drift, and surface `Step` / `Reset` / `Stop` / scrubber / speed controls uniformly across all 45 lessons.

### Scope & Exact Changes
1. **CSS Design System & Cleanup ([css/style.css](file:///c:/Game%20Development/codelab/css/style.css)):**
   - Replace conflicting duplicate blocks (lines 36–53, 57) with a clean tokenized stylesheet:
     - Light tokens (`:root`): `--bg`, `--surface-1`, `--surface-2`, `--surface-3`, `--line`, `--ink`, `--muted`, `--belt`, `--belt-dim`, `--link`, `--ok`, `--ok-bg`, `--bad`, `--bad-bg`, `--radius: 10px`, `--header-h: 52px`, `--shadow`.
     - Dark tokens (`@media (prefers-color-scheme: dark)`): high-contrast equivalents for all tokens above.
   - Restore `image-rendering: pixelated` on `.studio canvas` (undoing the accidental `image-rendering: auto` override).
   - Remove dead styles (`.station`, `.chip`) and delete unused legacy [js/factory-view.js](file:///c:/Game%20Development/codelab/js/factory-view.js) (verify no imports remain).
   - Style `.ticket` using theme tokens (`var(--surface-2)`, `var(--ink)`, `var(--line)`) instead of hardcoded `#fff` / `#1d2b34`.
   - Style `.controls` cleanly with tokens instead of the hardcoded `#0f1d46` `.controls.robot` override, keeping the `.controls` class contract intact.
2. **Workbench Layout & Docked Collapsible Tray ([js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js), [css/style.css](file:///c:/Game%20Development/codelab/css/style.css)):**
   - Keep header compact (`--header-h: 52px`), top studio strip compact (`.studio-head`, `#practice`, `#task`), and cap/style `#guide` (`Learn first`) cleanly with `max-height` + internal scroll or compact spacing so `.studio` (code + stage) stays visible on `1366×768`.
   - Style `.guess` (`#predict`) and `#verdict` as clear structured cards (distinct pass/fail badges using `--ok`/`--ok-bg` and `--bad`/`--bad-bg`).
   - Show a non-blocking read-only reminder badge on `kind === 'predict'` practice activities (without setting HTML `readonly` on `textarea`, preserving `tests/activities.py`).
   - Keep `#drawer` toggled by `#tools` (`aria-expanded`) and mutually exclusive with `#navdrawer` ([js/nav.js](file:///c:/Game%20Development/codelab/js/nav.js)), styled as a clean docked bottom/panel tray (`--surface-1`) that never covers `.controls`.
   - In `body.full` mode, keep a compact headerless workbench where `#task` and `#verdict` remain accessible or compactly surfaced without breaking `tests/layout.py` (`exited: page.is_visible('header')` must remain `false` in full view and `true` after `Escape`).
3. **Unified Transport Bar ([js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js)):**
   - Move `#back` (`◀ Step`), `#fwd` (`Step ▶`), `#stop` (`Stop`), and `#reset` (`Reset`) into `.controls` directly so **every** lesson has playback, stepping, stop, and reset without opening `#drawer`.
   - Add a timeline scrubber `<input id="scrub" type="range" min="0" max="0" value="0" aria-label="Execution step">`, step indicator `<span id="step-badge">`, and speed toggle `<button id="speed">1×</button>` (`0.5×`, `1×`, `2×` scaling `delay`) inside `.controls`.
   - Keep `Shuffle` and `Step` behavior compatible with `tests/robot.py` (when `lesson.bolt` is present, clicking `Step` starts a paused recording if not yet run, or advances `at + 1` once recorded).
4. **Editor Active-Line Highlight Fix ([js/editor.js](file:///c:/Game%20Development/codelab/js/editor.js)):**
   - Replace `area.style.background = linear-gradient(...)` with an `.editor-stage` wrapper containing a positioned `.editor-line-highlight` element synced via `top` / `transform` on both `mark(line)` and `area` `scroll` events, so manual scrolling never leaves the highlight stranded.
   - Add `Tab` / `Shift+Tab` 2-space indentation support (toggleable or with standard editor UX; ensure `Escape` blurs or doesn't trap focus).
5. **Canvas Hygiene & Bug Fixes ([js/robot.js](file:///c:/Game%20Development/codelab/js/robot.js), [js/bolt.js](file:///c:/Game%20Development/codelab/js/bolt.js), [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js)):**
   - Reset `armPos` via an exported `resetRobot()` called on mount and `stale()` in [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js) so the claw arm never glides in from a previous lesson's coordinates.
   - Set `ctx.imageSmoothingEnabled = false` consistently inside a shared `prepCanvas(canvas, ctx, w, h)` helper in [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js).
   - Fix `filter-map` variable-name mismatch: detect `batch` vs `fruits` in [js/robot.js](file:///c:/Game%20Development/codelab/js/robot.js) (`CRATE STORAGE`) and accept either array name in `judgeSort` ([js/bolt.js](file:///c:/Game%20Development/codelab/js/bolt.js)).
   - Give each juice flavor in `f-map` (`paintRobot` with `sort.juice`) a distinct bottle fill color (`apple` red, `orange` orange, `banana` yellow, `mango` gold-red, `kiwi` green) instead of one identical orange bottle.

### Acceptance Gates (Phase U-1)
- [ ] `tests/run.py`, `tests/layout.py`, `tests/bolt.py`, `tests/robot.py`, `tests/guide.py`, `tests/activities.py`, `tests/boxes.py`, `tests/switch.py`, `tests/carousel.py`, `tests/rooms.py`, `tests/screens.py`, `tests/studio.py`, `tests/warehouse.py`, `tests/dom.py`, `tests/classes.py`, `tests/async.py` all pass with zero `pageerror`s.
- [ ] On `1366×768`, code editor, canvas stage, and `.controls` (Play, Step Back, Step Forward, Scrubber, Speed, Reset, Full view, Tools) are visible without scrolling past a bloated header.
- [ ] Scrolling the editor after pausing on a traced step keeps the highlighted line aligned with the code line number.
- [ ] `canvas` pixel art renders crisp (`image-rendering: pixelated`) in both light and dark OS themes.

---

## Phase U-2: Interactive DOM Live Screen & Async Event-Loop Visuals

**Goal:** Eliminate the worst pedagogical gap in World 6 (`Async lab`, 11 lessons in [data/async.json](file:///c:/Game%20Development/codelab/data/async.json)): give the 4 DOM/Event lessons (`d-text`, `d-click`, `d-list`, `d-form`) a real interactive HTML preview screen, and give the 4 Async lessons (`a-timer`, `a-promise`, `a-await`, `a-fetch`) a visual call-stack / queue / virtual-clock / promise-state stage.

### Scope & Exact Changes
1. **DOM Mini-Screen Visual (`visual: "dom"` in `data/async.json` + `js/dom-view.js`):**
   - Add `"visual": "dom"` to `d-text`, `d-click`, `d-list`, `d-form` in [data/async.json](file:///c:/Game%20Development/codelab/data/async.json).
   - Emit structured DOM snapshots in [js/worker.js](file:///c:/Game%20Development/codelab/js/worker.js) on each recorded step / action (`pageState: { title, count, list, input, lastAction }` alongside existing `log` lines so `tests/dom.py` continues to pass unchanged).
   - Create `js/dom-view.js` rendering a crisp miniature browser card inside `.plant` (toggled cleanly when `lesson.visual === 'dom'`):
     - Shows `#title` banner (`"Closed"` → `"Open"`), `#count` counter badge (`0` → `3`), `#fruit` text input showing typed value (`"Apple"`, `"Mango"`, `"Banana"`), `#add` button with animated click ring when `User: click` fires, `#list` (`<ul>`) items appearing one by one, and `#form` reload warning flash if `preventDefault()` was forgotten.
     - Keep `#text` (`Factory as text`) populated with the step's DOM state for screen readers and tests.
2. **Async & Event-Loop Visual (`visual: "async"` in `data/async.json` + `js/async-view.js`):**
   - Add `"visual": "async"` to `a-timer`, `a-promise`, `a-await`, `a-fetch` in [data/async.json](file:///c:/Game%20Development/codelab/data/async.json).
   - Extend [js/worker.js](file:///c:/Game%20Development/codelab/js/worker.js) step snapshots with lightweight async telemetry: virtual `clock` (`ms`), pending `timers` (`[{ id, due }]`), tracked `promises` (`[{ id, label, state: 'pending'|'fulfilled'|'rejected', value }]`), and `fetches` (`[{ url, status, ok }]`).
   - Create `js/async-view.js` (canvas or structured pixel-styled stage) drawing:
     - **Now Running** (left column: active sync frame or resumed `await` line) + **Virtual Clock** pill (`0 ms → 500 ms → 1000 ms`).
     - **Waiting Area** (right column: timer tickets with remaining `ms`, Promise badges flipping `Pending` → `Fulfilled`, and a mini `/fruits` `200 OK` vs `/missing` `404` server badge for `a-fetch`).
     - Populate `#text` and `hits` for every timer/promise/fetch item.

### Acceptance Gates (Phase U-2)
- [ ] `tests/dom.py` and `tests/async.py` pass with zero regressions.
- [ ] On `d-text`..`d-form`, stepping through execution visibly animates input typing, button clicks, title changes, and list additions inside the live mini-screen preview.
- [ ] On `a-timer`..`a-fetch`, stepping shows the virtual clock advancing, timers draining in `due` order, promises resolving, and `fetch` HTTP status badges.

---

## Phase U-3: Remaining Concept Visuals (Data Types, Refs, Pipelines, Errors, Classes, Warehouse)

**Goal:** Eliminate the generic crate fallback across the remaining 20+ lessons so **every single lesson in all 6 worlds** has a concept-matched visual.

### Scope & Exact Changes
1. **Types & Operators (`visual: "types"` / `"packing"`):**
   - `data-types`: Render typed value cards distinguishing `"150"` (quoted string badge) vs `150` (number block) vs `true`/`false` (boolean switch) and showing `typeof` + `Number()` conversion steps.
   - `operators`: Render a pixel packing grid (apples grouped into `boxSize`-apple crates + leftover apples outside the boxes for `%`).
2. **Arrays, Objects & Shared References (`visual: "refs"`):**
   - Target lessons: `arrays`, `objects`, `w-copy`, `w-unpack`, `w-types`, `w-map`.
   - Note: `w-copy`, `w-unpack`, `w-types`, `w-map` currently set `warehouse: true` and show static `inventory` shelves! Override their canvas via `lesson.visual === 'refs'` in `paint()` so `w-copy` shows `box` and `copy` with a **wire/string** connecting shared `place` (`#2`), `w-unpack` shows destructured `name` vs `...rest` card, `w-types` shows a `Set` deduplication bucket, and `w-map` shows a `Map` key → value table.
   - `arrays`: Indexed slot rail (`[0]`, `[1]`, `[2]`) with `push`/`pop` slide animation and `.length` badge.
   - `objects`: Variable name tags (`product`, `sameBox`) wired by colored lines to a single shared `#1` object card so mutation through `sameBox` visibly updates the shared card.
3. **Production Line Pipeline (`visual: "pipeline"` & `f-conditions` upgrade):**
   - Upgrade `f-conditions` to use `paintRobot()` (`bolt` optional or lightweight) so it matches `f-filter`/`f-map`, retiring the old `paintSort()` path.
   - `f-functions`, `f-line`: Replace duplicate stacked `Machine:` + `map()` rows with a clean horizontal multi-station pipeline (`Receiving → inspect → processFruit → pack → Output`) highlighting the active station per step.
4. **Errors & Control Flow (`visual: "flow"` on `e-throw`, `e-catch`, `e-finally`, `e-batch`):**
   - Draw three lanes: `try` (green track), `catch` (amber recovery lane), and `finally` (blue guaranteed exit gate). When an error is thrown, draw an animated red fault arc jumping from the `try` line directly into `catch`, then routing through `finally` (and on `e-batch`, show each order `[3, 20, 4]` as green/red/green tickets).
5. **Classes & Blueprints (`visual: "blueprint"` on `c-class`, `c-method`, `c-extends`):**
   - Left side: dashed cyan blueprint (`class Fruit` / `class Machine` → `class Juicer extends Machine` inheritance arrow).
   - Right side: stamped instance cards (`apple`, `c`, `Juicer`) showing property slots (`name`, `count`) and highlighting `this` when a method runs.
6. **Warehouse & Shipping Active Highlights ([js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js) `paintStock`):**
   - Highlight changed/added shelf rows in `w-add`, `w-update`, `w-ship`.
   - Highlight the active `find` / `expired` / `pick` / `canShip` target row (`P2`, `P3`) in `w-find`, `w-expired`, `s-pick`, `s-check`, show a running `sum` counter in `w-total`, and show a brief `REFUSED` badge on rejected orders in `s-orders`.

### Acceptance Gates (Phase U-3)
- [ ] Zero lessons fall back to generic unstyled variable crates (`#text` remains complete and accurate on every lesson).
- [ ] `tests/warehouse.py`, `tests/classes.py`, `tests/screens.py`, `tests/persist.py` pass with zero regressions.
- [ ] Canvas hover/click inspection (`hits`) shows an inline selection ring and crisp tooltip on every canvas visual.

---

## Phase U-4: World Map Redesign, Bolt Expansion & Learning Loop Polish

**Goal:** Turn `#home` into a clear World Map, extend Bolt's pixel-art presence and hints across worlds, and unify the 5-part educational guide format.

### Scope & Exact Changes
1. **World Map Redesign ([js/app.js](file:///c:/Game%20Development/codelab/js/app.js), [css/style.css](file:///c:/Game%20Development/codelab/css/style.css)):**
   - Add a **"Continue next lesson"** hero card alongside the overall progress bar (`passed / 45`).
   - Upgrade `.line li` into rich Station Cards displaying: lesson index/icon, title, concept pills (`lesson.concepts` where present), lesson pass status badge, and practice activity status dots (`Predict · Fix · Build` from [data/activities.json](file:///c:/Game%20Development/codelab/data/activities.json)).
   - Unify Basics `<ol>` and other `<ul>` semantics cleanly without duplicate manual numbering inconsistencies.
2. **Bolt Pixel Avatar & Verdict Diff Card ([js/pixel.js](file:///c:/Game%20Development/codelab/js/pixel.js), [js/bolt.js](file:///c:/Game%20Development/codelab/js/bolt.js), [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js)):**
   - Add a `bolt` 8×8 (or 12×12) pixel sprite to [js/pixel.js](file:///c:/Game%20Development/codelab/js/pixel.js) and render it as a crisp canvas/SVG icon inside `.bolt` instead of `🤖`.
   - Upgrade `#verdict` from a plain `<p>` to a structured comparison card (`Predicted` vs `Actual Output`) with clear pass/fail styling while preserving `innerText('#verdict').startsWith('✓')` and `'Passed.' in ...` for `tests/activities.py` and `tests/persist.py`.
3. **Guide Unification & Interactive Line-by-Line:**
   - Extend `guide.parts` (5-tab format: *What*, *Gives back*, *Line by line*, *Mistake*, *Try*) across remaining lessons (maintaining backward compatibility with `what`/`how`/`why` for `tests/guide.py`).
   - Allow clicking lines in `Line by line` to highlight matching constructs in `#editor`.

### Acceptance Gates (Phase U-4)
- [ ] All `tests/*.py` scripts pass in headless Chromium.
- [ ] `#home` displays concept tags, practice dots for lessons with `activities`, and a working Continue CTA.
- [ ] `#verdict` passes all automated substring checks (`Passed.`, `✓`) while visually contrasting prediction vs. output.

---

## Implementation Status Log
- **Phase U-1:** Implemented ([index.html](file:///c:/Game%20Development/codelab/index.html), [css/style.css](file:///c:/Game%20Development/codelab/css/style.css), [js/editor.js](file:///c:/Game%20Development/codelab/js/editor.js), [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js), [js/robot.js](file:///c:/Game%20Development/codelab/js/robot.js), [js/bolt.js](file:///c:/Game%20Development/codelab/js/bolt.js); removed unused `js/factory-view.js`). Browser/Playwright runtime checks pending (neither Playwright nor Chrome DevTools MCP is installed in this environment).
- **Phase U-2:** Implemented ([data/async.json](file:///c:/Game%20Development/codelab/data/async.json), [js/worker.js](file:///c:/Game%20Development/codelab/js/worker.js), [js/dom-view.js](file:///c:/Game%20Development/codelab/js/dom-view.js), [js/async-view.js](file:///c:/Game%20Development/codelab/js/async-view.js), [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js), [css/style.css](file:///c:/Game%20Development/codelab/css/style.css)). Browser/Playwright runtime checks pending.
- **Phase U-3:** Implemented ([js/concepts-view.js](file:///c:/Game%20Development/codelab/js/concepts-view.js), [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js), [data/lessons.json](file:///c:/Game%20Development/codelab/data/lessons.json), [data/factory.json](file:///c:/Game%20Development/codelab/data/factory.json), [data/warehouse.json](file:///c:/Game%20Development/codelab/data/warehouse.json), [data/errors.json](file:///c:/Game%20Development/codelab/data/errors.json), [data/async.json](file:///c:/Game%20Development/codelab/data/async.json)). Browser/Playwright runtime checks pending.
- **Phase U-4:** Implemented ([js/pixel.js](file:///c:/Game%20Development/codelab/js/pixel.js), [js/bolt.js](file:///c:/Game%20Development/codelab/js/bolt.js), [js/app.js](file:///c:/Game%20Development/codelab/js/app.js), [js/studio.js](file:///c:/Game%20Development/codelab/js/studio.js), [css/style.css](file:///c:/Game%20Development/codelab/css/style.css)). Browser/Playwright runtime checks pending.
