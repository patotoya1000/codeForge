# Trace event model
One execution records the steps; stepping only replays the record.

Step: { line, note, scopes: [{ label, vars: [{ name, value, type, ref, locked }] }], hidden: [names not accessible here] }
- note "": the line is about to run. Others: Condition is true/false, Called name, Returns value, Finished.
- ref: same number means same object.
- locked: true for names declared with const.

## Limitations
- 500 steps; a longer trace is labelled incomplete.
- Steps are per statement, condition, call and return, not per expression.
- Nested shared objects are not marked. Long values are shortened.
- Converting a function to text shows the instrumented code.
