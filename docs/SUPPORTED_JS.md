# Supported JavaScript v1

## Supported
- let, const; number, string, boolean, null, undefined; typeof; Number()
- + - * / %, =, +=, -=, ++, --, ===, !==, <, >, <=, >=, &&, ||, !
- if/else, for, while, break, continue
- Function declarations, arrow functions, parameters, return
- Arrays: literals, index, length, push, pop, filter, map, forEach, find, reduce
- Objects: literals, dot and bracket access, object spread
- Math.floor, console.log

- throw, try/catch/finally, new Error(message)
- Also: ??, ?., destructuring, rest and spread, new Map, new Set

## Not supported
var, ==, classes, this, prototypes, generators, async/promises, modules, regex, DOM, timers, fetch, storage, eval, Function.

## Known limitations
- Runs stop after 2 seconds or 200 log lines.
- Output formatting follows Node for the lesson values; other values may differ.
