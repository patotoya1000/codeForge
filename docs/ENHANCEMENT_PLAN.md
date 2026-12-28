# Enhancement plan

Show what is already written, fix the debugger view, then deepen and widen.
Each phase should pass its check before the next starts. Phase 4b was built early, at the developer's request.

| Phase | Work | Passes when | Status |
|---|---|---|---|
| 1. Stabilise | Repair `factory.py`, `guide.py`, `persist.py`, `switch.py`; one command for all checks; update Curriculum page, README, `LESSONS.md` | All checks pass and the pages match the app | Built; review open |
| 2. Show the hidden teaching | Show `explanation` after a pass, offer the variation, reveal hints one at a time, ask for a prediction with a Skip option | All 10 Basics lessons show explanation, variation and stepped hints | Built; manual check open |
| 3. Fix the debugger view | Code, stage, caption and controls on one screen; collapse the guide after Play; wrap long lines | No page scrolling at 1366x768 during a run | Not started (avatar and crate label glitches fixed in 4b) |
| 4. Explain each step | Captions that say what changed; show the changed DOM element; hide internal timer steps; show the promise queue | A tester can say what each step did from the caption | Not started |
| 4b. Factory floor pilot | Inspection line for `filter`: real in-between values, a guess prompt, click-to-damage fruit | A beginner can explain why each fruit was kept or left out | Built; manual check open |
| 5. Deepen lessons | Prerequisites, common mistake, mastery check. Pilot on Product Record and Count the stock | A beginner completes both pilots without coaching | Not started |
| 6. Practice and proof | Predict, Fix it and Build for the other 39 lessons, tested with several inputs | Typing the expected output no longer passes practice | Not started |
| 7. Fill the curriculum | `while`, `break`, `continue`; more `reduce`; string methods, templates; `sort`, `some`, `every`; closures; split DOM and classes out of the Async lab | Each new concept has a lesson, a visual and practice | Not started |
| 8. Tie it together | Review checkpoints, skill map, warehouse capstone | A learner solves a mixed task with no starter hints | Not started |

## Next factory scenes (after 4b passes its manual check)

| Code idea | Factory action | Interaction |
|---|---|---|
| Variable | Labelled bin; old value drops out | Predict the new label |
| if / else | Scanner throws a track switch | Flip a condition |
| for | Belt advances one slot, counter clicks | Change `<=` to `<` |
| Function | Ingredients in, product out | Feed a different input |
| map | Press turns fruit into juice on a new belt | Compare belts |
| reduce | Scale with a running total | Guess the next reading |
| Object reference | Two tags tied to one crate | Change it through either tag |
| throw / catch | Line jams; side lane takes the bad item | Remove `catch` |
| Async | Ovens with timers, then a queue | Predict which comes out first |

Rules: every movement comes from the real run; ask before revealing; move only what changed; respect reduced motion.
