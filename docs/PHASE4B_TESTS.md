# Phase 4b: inspection line (Quality inspection, `f-filter`)

Automated: start a server, then `python tests/inspect_line.py`.

## Manual check
- [ ] Press Play: it stops at the second and fourth fruit and asks Keep or Leave out
- [ ] After a guess, play continues and shows `!f.damaged`, `!true`, `false`
- [ ] Pressing Play at a question skips it
- [ ] Click a fruit: the code changes, and the next run treats that fruit differently
- [ ] Change the test to `f.damaged`: the other fruit are kept and Bolt says why
- [ ] Reduced motion and "Factory as text" work
- [ ] A beginner can explain why each fruit was kept or left out

## Limits
- Only `f-filter` uses this scene. The Basics `filter-map` lesson is unchanged.
- In-between values are recorded for tests written inline in `.filter(...)`, or passed by the name of a function declared in the code.
- At most 40 values per item, 30 items per call and 12 calls.
- Click-to-damage needs records written as `name: "...", damaged: true/false`.

Reviewer / date / browser:
