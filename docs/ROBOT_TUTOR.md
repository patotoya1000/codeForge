# Sorting robot, Bolt tutor and full view

Status: UI-1 to UI-3 built. UI-4 planned.

Where this differs from UI_DESIGN.md (layout, drawers, mobile tabs), this file wins.

## Sorting robot
- A robot arm takes one fruit at a time from the crate, checks it, and drops it in a box.
- The learner's code decides the box, using the run result (`js/sorting.js`). A wrong test must visibly sort wrongly.
- The fruit's state (pilot: `damaged`) is drawn on the sprite so the mistake can be seen.
- The line being run is highlighted while the arm moves.
- Reduced motion: no arm movement; show each result directly.
- A text version of both boxes stays available.

## Bolt, the floor supervisor
Scripted, built from lesson content and the run result. No AI service, server or API key.

| Part | Behaviour |
| --- | --- |
| Output | Says what happened, e.g. "Orange is damaged, but it went into the accepted box." Raw console and errors are one tap away. |
| Hints | Three steps, one per request: nudge, line to look at, similar example. Never the solution. |
| Help | "What does this line do?" (scripted per lesson), "Why did it fail?", "Show me again" (replays). |
| When | Reacts on Play or on request, not on typing. Can be muted; errors still show. |

## Full view
- Desktop: code on the left, robot stage on the right, Bolt below the stage.
- Phone: stage on top, code below, Bolt as an icon that opens on tap. Replaces the Code/Factory tabs.
- "Full view" button enlarges the workbench; code stays visible. Escape or the button exits.
- Navigation: drawer from the left. Tools drawer stays at the bottom. Only one drawer open at a time.

## What, How, Why
Three tabs in "Learn first", 2-3 sentences each. "Watch out" sits under How.

Pilot (`f-filter`):
- What: `filter` makes a new array of the items that pass your test.
- How: `batch.filter(f => !f.damaged)`: `f` is one fruit; returning true keeps it.
- Why: programs often need only some items, such as the fruit that is safe to ship.

New fields `guide.how` and `guide.why` are optional; lessons without them must still load. Bump `contentVersion` when content changes, if the versioning rules require it.

## Scene style
Brick wall, rail and claw, crates labelled batch[i] with OK/BAD, accepted box and reject bin, conveyor stripe. Controls: Play, Step, Reset, Shuffle (reorders the fruit lines in the code), Speed.
