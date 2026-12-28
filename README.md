# CodeLab
Run in this folder: `python -m http.server 8000` (or `python3`), then open http://localhost:8000
Opening index.html directly will not work.

## Checks
`python tests/all.py` runs every check. It starts its own server, so stop yours first.
One-time setup: `pip install playwright` then `playwright install chromium`.

## Lessons
45 lessons in six areas: Basics, Production line, Warehouse, Shipping dock, Quality control and Async lab.
After editing lesson data, run `python tools/lessons_doc.py` to rebuild `docs/LESSONS.md`.


## Project documentation

- [Enhancement plan and phase status](docs/ENHANCEMENT_PLAN.md)
- [Phase 4b checks: inspection line](docs/PHASE4B_TESTS.md)
- [Curriculum map](docs/CURRICULUM.md)
- [Lesson context standard and recommended quality checklist](docs/LESSON_CONTEXT_STANDARD.md)
- [Generated lesson reference](docs/LESSONS.md)
- [Manual test plan](docs/TEST_PLAN.md)
- [Robot tutor and full view](docs/ROBOT_TUTOR.md)
- [Concept visuals and lesson text](docs/VISUALS_PHASE.md)
- [UI upgrade phases and implementation plan](docs/UI_UPGRADE_PHASES.md)
- [UI phases and acceptance gates](docs/UI_PHASES_TESTS.md)

The Lesson Context Standard describes recommended educational improvements. Its proposed metadata fields are not yet implemented in the lesson runtime.
