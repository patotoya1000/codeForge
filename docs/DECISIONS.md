# Decisions

## D1. Ready for multi-user, built as single-user (requested)
Rules from Phase 1 onward:
1. All learner records carry learnerId, even while it is "local".
2. UI never touches storage directly. It calls a repository (getProgress, saveProgress, addAttempt, getWarehouse, saveWarehouse).
3. Repository methods are async, so a server can replace localStorage without rewriting screens.
4. Lessons are read-only content with stable ids and contentVersion; progress is separate.
5. Generated ids use crypto.randomUUID(); saved data has a schemaVersion.

## Later migration (after Phase 11)
1. Add sign-in and a server database with per-user access rules.
2. Write a server repository with the same methods.
3. On first sign-in, import local data and map "local" to the account id.
4. Do not trust pass/fail sent by the browser if it matters (grades, certificates); re-check on the server, in isolation.
5. Test that one user cannot read or change another's data.

## Proposed for Phase 1 (awaiting approval)
- Plain HTML/CSS/JS modules, no build step, textarea editor.
- Desktop first (1366x768); panels stack on phones.
- Screens: Home, Lesson, Curriculum Coverage, Known Limitations; Warehouse and Shipping locked.
- Run button disabled until Phase 2.

## D2. Robot tutor and full view
- Bolt is scripted first. Real AI is a possible later step, through a server so no API key is in the browser.
- The learner's code, not the fruit's state, drives the robot.
- Full view keeps the code visible.
- Confirmed: UI phases start before Phase 9b.
