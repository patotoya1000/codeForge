# Phase 0 checks

## Manual tests
- [ ] A beginner reads the brief and can explain what they do in lesson 1.
- [ ] Walk through lessons 1-10: each step has a clear action and expected outcome.
- [ ] Every lesson has a measurable result and a variation.
- [ ] Every curriculum row is tagged Factory, Lab or Later.
- [ ] No first-release requirement needs accounts, cloud or an AI API.

## Acceptance gate
- [ ] Developer approves the first-release scope.
- [ ] 8-12 lessons have objectives, tasks, results, hints, variations.
- [ ] Supported and unsupported features are documented.
- [ ] No open design question blocks Phase 1.

Reviewer / date:


## Recommended lesson-context quality gate

Use [`LESSON_CONTEXT_STANDARD.md`](LESSON_CONTEXT_STANDARD.md) when reviewing lesson depth. This is a recommended content-quality gate, not a claim that all items are currently implemented.

- [ ] Objective states an observable learner capability.
- [ ] Lesson explains what the concept is, why it exists and how it behaves.
- [ ] Example, solution and expected output have been manually verified in the supported runner.
- [ ] Prediction prompt checks understanding before execution.
- [ ] Hints progress from a nudge to a more direct clue.
- [ ] Common misconceptions are addressed where relevant.
- [ ] A variation or independent challenge checks transfer to a changed problem.
- [ ] Learner can explain the result, not only produce the expected output.
- [ ] Mastery is not awarded solely for running code or viewing the solution.

## Future schema / renderer regression checks

Before new lesson-context fields become part of the runtime:

- [ ] Existing lesson records without the new fields still load.
- [ ] Optional sections render safely when absent.
- [ ] New lesson fields are validated and treated as content, not executable code.
- [ ] Generated `docs/LESSONS.md` matches `data/lessons.json` after regeneration.
- [ ] Changes to lesson content update `contentVersion` where required by progress/versioning rules.
