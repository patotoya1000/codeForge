# Curriculum map

Tags: **Factory** (in the simulation), **Lab** (focused experiment), **Later** (after first release).

| Concept | Tag | Lesson |
|---|---|---|
| Variables, data types, conversion | Factory | variables, data-types |
| Operators, comparisons | Factory | operators |
| Truthy/falsy | Later | - |
| if/else, logical operators | Factory | conditions |
| switch, do...while | Later | - |
| for | Factory | loops |
| while, break, continue | Factory | planned |
| Functions, parameters, return | Factory | functions |
| Arrow functions | Factory | filter-map |
| Scope | Factory | scope |
| Hoisting, closures, recursion, this | Later | - |
| Arrays: index, push/pop | Factory | arrays |
| filter, map | Factory | filter-map |
| find, reduce, forEach | Factory | planned (Phases 4-5) |
| some/every, sort, slice/splice | Later | - |
| Objects, references, spread | Factory | objects |
| Destructuring, optional chaining, nullish | Factory | planned (Phase 5) |
| Map, Set | Lab | planned (Phase 5) |
| WeakMap, WeakSet | Later | - |
| JSON, localStorage | Factory | planned (Phase 6) |
| sessionStorage, IndexedDB | Later | - |
| throw, try/catch/finally | Factory | planned (Phase 8) |
| DOM, events, forms | Lab | Phase 9 |
| Timers, promises, async, fetch, event loop | Lab | Phase 9 |
| Classes, prototypes, iterators, generators, Symbol, regex, modules | Later | Phase 10 |
| Debugging, tests, npm, APIs, security | Later | Phase 10 |
| Web Workers, File, Clipboard, URL, Canvas APIs | Later | - |

## Language vs browser APIs
- **Language:** variables, control flow, functions, arrays, objects, Map/Set, JSON, errors, promises.
- **Browser/host:** console, DOM, events, localStorage, timers, fetch, Web Workers.

## Current lesson specification

The current `data/lessons.json` lesson record uses: `id`, `contentVersion`, `title`, `concepts`, `objective`, `starterCode`, `task`, `predictionPrompt`, `solutionCode`, `expectedOutput`, `explanation`, `hints`, and `variation` (`task`, `solutionCode`, `expectedOutput`).

These are the existing fields. Do not assume the richer lesson-context fields below are implemented in the runtime.

## Recommended lesson-context expansion

Use [`LESSON_CONTEXT_STANDARD.md`](LESSON_CONTEXT_STANDARD.md) as the educational-content standard. It recommends adding, where appropriate:

- `prerequisites`
- `introduction`
- `conceptExplanation` (`what`, `why`, `how`)
- `workedExample` and `walkthrough`
- `commonMistakes`
- `debugChallenge`
- `independentChallenge`
- `realWorldApplication`
- `knowledgeCheck`
- `masteryCriteria`

Treat these as proposed optional fields until the data schema, validator, renderer and tests are updated. Preserve the current fields and backward compatibility. The standard includes an example data shape and a manual acceptance checklist.
