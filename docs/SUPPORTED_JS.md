# Supported JavaScript v1

## Supported
- let, const; number, string, boolean, null, undefined; typeof; Number()
- + - * / %, =, +=, -=, ++, --, ===, !==, <, >, <=, >=, &&, ||, !
- condition ? a : b
- if/else, for, while, break, continue
- Function declarations, arrow functions, parameters, return
- Arrays: literals, index, length, push, pop, filter, map, forEach, find, reduce
- Objects: literals, dot and bracket access, object spread
- Math.floor, console.log

- throw, try/catch/finally, new Error(message)
- setTimeout (virtual clock), Promise, async/await, a practice fetch (/fruits, /stock, /offline)
- Also: ??, ?., destructuring, rest and spread, new Map, new Set

## Not supported
var, ==, static and private members, class fields, getters, prototypes, generators, modules, regex, real DOM (practice screen only: querySelector for #title #count #list #fruit #add #form, createElement, textContent, value, append, addEventListener), setInterval, top-level await, storage, eval, Function.

## Known limitations
- Runs stop after 2 seconds or 200 log lines.
- Output formatting follows Node for the lesson values; other values may differ.
