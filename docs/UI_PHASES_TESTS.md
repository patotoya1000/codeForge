# UI phases: tasks and acceptance gates
Do them in order. Start the next only after the developer passes the gate.

## UI-1: Robot and Bolt on `f-filter`
Build: arm animation, line highlight, Bolt (output, three hints, help buttons, mute). Add hint and line-help content to the lesson.
- [ ] Starter code `f => true` puts all four fruits in the accepted box, and Bolt names the damaged ones
- [ ] Solution accepts Apple and Banana, rejects Orange and Mango
- [ ] Reversed test sorts the other way
- [ ] Syntax error: arm does not move, error is readable
- [ ] Hints appear one at a time and never show the solution
- [ ] Mute, Show me again, Stop and Reset work
- [ ] Reduced motion and text view work
- [ ] Other lessons behave as before

## UI-2: Full view and navigation drawer
- [ ] Code and stage visible together at 1366x768
- [ ] On a phone, stage is above code and Bolt covers neither until opened
- [ ] Full view enters and exits (button and Escape)
- [ ] Left drawer works with keyboard; focus returns on close
- [ ] Two drawers never overlap

## UI-3: What, How, Why
- [ ] All lessons have the three parts, checked for accuracy
- [ ] A lesson missing `how` or `why` still loads
- [ ] `docs/LESSONS.md` regenerated to match the data

## UI-4: Extend robot and Bolt
One lesson group at a time: conditions, filter, then map (juicer). Define actions for loops and variables before building them. Warehouse keeps its shelves.
- [ ] Each group passes a manual check with correct and wrong code

Conditions group (built):
- [ ] Solution sends the apple to the accepted box
- [ ] `damaged = true` or `ripe = false` sends it to the reject bin
- [ ] Step and Play never cut the arm animation

Filter group (built, filter-map):
- [ ] Damaged fruit goes to the reject bin and names print
- [ ] A wrong test (`f => true`) is reported by Bolt

Map group (built, f-map):
- [ ] Each fruit goes to the juicer output as juice
- [ ] `f => f` is reported by Bolt

Reviewer / date / browser:
