# Phase log
- Phase 0: docs read and approved by developer.
- Phase 1: manual check passed (reported by developer).
- Phase 2: built; 32 automated checks passed in Chromium; manual test pending.
- Phase 2: developer said to proceed (manual results not recorded).
- Phase 3: built; trace and execution checks passed in Chromium; manual test pending.
- Phase 3: manual check passed (reported by developer).
- Phase 4: built; automated checks passed in Chromium; manual test pending.
- Phase 4: UI revision prototype on the full production line lesson; manual test pending, gate open.
- Phase 5: built; automated checks passed in Chromium; manual test pending. Phase 4 screen revision still unconfirmed.
- Phase 4 fix: all lessons use the two-panel screen; named function calls appear as machines. Manual retest pending.
- Screen: larger layout, sorting boxes with movement, tools drawer (console, step, stop, reset, variables, text). Manual retest pending.
- Phase 6: built (local saving, pass states, attempts, backup); manual test pending. JSON/localStorage lesson not built. Phase 5 manual test still unrecorded.
- Phase 7: built (four shipping lessons, loading truck, graded on final inventory and shipments); manual test pending. Phase 6 manual test unrecorded.
- Phase 8: built (throw, try/catch/finally, four lessons); manual test pending. Phase 7 manual test unrecorded.
- Learn-first guides added to the 10 Basics lessons (pilot); manual review pending.
- Learn-first guides added to the other 24 lessons; manual review pending.
- console.log results animate as tickets under the factory view; long crate text no longer cut off at the edge. Manual check pending.
- Phase 9a: built (timers, promises, async/await, practice fetch; timer queue shown, promise queue not shown); manual test pending. 9b (DOM, events, forms) not started.
- UI-1 to UI-4 (sorting robot, Bolt tutor, full view, What/How/Why): planned, not started. See ROBOT_TUTOR.md and UI_PHASES_TESTS.md.
- UI-1: built on f-filter (robot arm, Bolt); automated checks (tests/bolt.py) passed in Chromium; manual gate open.
- UI-2: built (full view, left drawer, stage-first phone layout, Bolt icon); tests/layout.py passed in Chromium; manual gate open.
- UI-3: built (What/How/Why on all 38 lessons); tests/guide.py passed in Chromium; content accuracy review open. LESSONS.md unchanged: it does not list guide text.
- UI-1 restyle: robot scene follows the developer's reference photo; tests/robot.py passed in Chromium; manual gate open.
- Speed slider removed; robot steps are paced to the animation. UI-4 conditions group built; manual gate open. Filter/map groups and 9b not started.
- UI-4 filter group built (filter-map); manual gate open. Map group and 9b not started.
- UI-4 map group built (f-map juicer); manual gate open. 9b not started.
- Phase 9b: built (practice screen shown as console lines, four DOM/events/forms lessons); manual test pending.
- Phase 10a: classes (constructor, this, methods, extends) with three lessons; manual test pending. Rest of Phase 10 not started.
- Next phase: V-1 concept visuals pilot on f-foreach. Planned, not started. See VISUALS_PHASE.md.
- V-1 built (forEach machine, five-part text); manual gate open.
- V-1: developer asked for the next phase (manual results not recorded).
- V-2 built (variable boxes with const lock, five-part text on `variables`); tests/boxes.py passed in Chromium; manual gate open. Conditions visual (V-3) not started.
- V-2: developer reported the const lock and let no-lock check passed.
- V-3 built (track switch on `conditions`, five-part text); tests/switch.py passed in Chromium; manual gate open. Loops visual (V-4) not started.
- V-3: developer said to proceed (manual results not recorded).
- V-4 built (loop carousel on `loops`, five-part text); tests/carousel.py passed in Chromium; manual gate open. Functions visual (V-5) not started.
- V-4: developer tested it and reported that Line by line showed the answer; asked for practice problems in every lesson.
- V-5 built (function machine), answers removed from lesson text, practice problems for 5 lessons; tests/activities.py passed in Chromium; manual gate open.
- V-5: developer said to proceed (manual results not recorded).
- V-6 built (scope rooms, five-part text, practice problems); side menu moved to the right; tests/rooms.py passed in Chromium; manual gate open. Objects visual (V-7) not started.

## Finder scene (pilot on w-find)
Shelf boxes with tags, scanner arm and search screen driven by real find() checks. Added `? :`. Manual check: open.

## Focus layout (pilot on w-find)
Learn/Hint side sheets, prediction prompt on Play, code drawer, full-width stage, live comparison line. Manual check: open.

## Landscape scene (w-find)
Wide canvas fitted to screen height, code slides over, Full view uses browser full screen. Manual check: open.
- Phase 4b built (inspection line for `filter`: in-between values from the run, guess prompt, click-to-damage; Bolt avatar and crate label fixed); tests/inspect_line.py passed in Chromium; manual gate open. Built before Phases 1-4 at the developer's request. factory.py, guide.py, persist.py and switch.py fail as they did before this change.
- Enhancement Phase 1 (stabilise): repaired factory.py, guide.py, persist.py and switch.py; added tests/all.py and tools/lessons_doc.py; updated Curriculum page, README and LESSONS.md. Developer review open. Phase 4b manual check still open.
- Enhancement Phase 1: developer said to proceed (review not recorded).
- Enhancement Phase 2: explanation and variation after a pass, one-at-a-time hints, skippable prediction prompt on the 10 Basics lessons; added tests/teach.py. All checks passed; inspect_line.py failed once on "named block test", then passed 4 reruns. Manual check open.
- Fix from developer check: variation tasks now state exact names and values, each variation has its own starter code, and a failed run says output must match exactly. inspect_line.py is intermittent (different case than before); not fixed.
- Enhancement Phase 3 (debugger view): run layout fits 1366x768 and 1366x640, guide folds on Play, editor lines wrap, practice tabs hide until Reset; added tests/one_screen.py. Fixed the intermittent inspect_line.py failure (test read the stage before it redrew). Manual check open.
- Farm-to-Market: added the four documents to docs/, recorded the agreed order and FM-0 mapping check, corrected NAVIGATION.md. No code changes.
- Grading change from developer check: the expected lines must be the last ones printed; earlier console.log lines no longer fail a lesson. Trade-off: a loop that prints many values ending in the right one also passes.
- Farm-to-Market step 1: fruit drawn in the count box on variables (up to 5, then +n; other values unchanged); added tests/apples.py. Developer review open. Next: farmer. Fullscreen controls trial not yet approved.
- Farm-to-Market step 2: farmer on a floor strip under the variables boxes carries fruit in or out on real count changes; none on an error. Developer review and mobile check open.
- Farm-to-Market: replaced the fruit-in-box and floor strip with a side-view scene from the developer sketch (js/farm-view.js): walk and carry animation, slow 2.8 s walk at 1x on count changes, plain boxes for other variables or values. Developer review and mobile check open.
- Farm-to-Market step 3: checked the farm scene for variation, const error, large and invalid counts, reduced motion, 390px and 640px height. Fix: on desktop an error no longer opens the console panel; the caption turns red. Next: region cards from data/world-map.json.
- Farm-to-Market step 4: six region cards with progress on the home page from data/world-map.json; no locking; lesson lists unchanged. Added tests/world_map.py. Developer review open.
- Farm-to-Market FM-3 (rest of Basics pilot): farm scenes for Read the Tag and Price the Box (js/basics-scenes.js); apples pack only after the printed count is right; added tests/farm_basics.py. apples.py "no farmer action on an error" fails as before this change. Developer review open.
