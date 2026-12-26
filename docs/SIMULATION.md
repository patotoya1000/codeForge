# Simulation-to-code mapping
| Station | Source |
|---|---|
| Receiving | the array named batch (state at end of run) |
| Machine: filter / map / forEach | the real calls made during the run, per item |
| Machine: your function | each call of a named function, with inputs and return value (last 8) |
| Output | the array named output |
| Batch items not in output | same-object comparison with output |

Test dataset: data/factory.json (Apple, Orange damaged, Banana, Mango damaged).
Limits: 12 machine calls, 30 items shown. A stopped or failed run shows no result.
To inspect a machine's inputs, locals and return value, use Trace.
