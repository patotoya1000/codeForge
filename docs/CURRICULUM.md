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
| while, break, continue | Factory | planned (enhancement Phase 7) |
| Functions, parameters, return | Factory | functions |
| Arrow functions | Factory | filter-map |
| Scope | Factory | scope |
| Hoisting, closures, recursion | Later | - |
| Arrays: index, push/pop | Factory | arrays |
| filter, map | Factory | filter-map |
| find, reduce, forEach | Factory | w-find, w-total, f-foreach |
| some/every, sort, slice/splice | Later | - |
| Objects, references, spread | Factory | objects |
| Destructuring, rest | Factory | w-unpack |
| Map, Set | Factory | w-map, w-types |
| WeakMap, WeakSet | Later | - |
| JSON, localStorage | Later | - (progress saving uses it, no lesson yet) |
| sessionStorage, IndexedDB | Later | - |
| throw, try/catch/finally | Factory | e-throw, e-catch, e-finally, e-batch |
| DOM, events, forms | Lab | d-text, d-click, d-list, d-form |
| Timers, promises, async, fetch, event loop | Lab | a-timer, a-promise, a-await, a-fetch |
| Classes, this, inheritance | Lab | c-class, c-method, c-extends |
| Prototypes, iterators, generators, Symbol, regex, modules | Later | - |
| Debugging, tests, npm, APIs, security | Later | - |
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
