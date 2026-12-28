# Next phase: concept visuals and richer lesson text (planned)
One visual per idea, reused by every lesson that teaches it.

| Idea | Visual |
|---|---|
| Variables | Labelled boxes; `const` has a lock |
| Conditions | Track switch sending fruit left or right |
| Loops | Carousel with a visible counter `i` |
| Functions, forEach | Machine with input slot and output tray; forEach leaves it empty (`undefined`) |
| filter, map | Existing robot sorter and juicer |
| Scope | Rooms with one-way windows |
| Objects, references | Name tags tied by string to a crate |
| Async | Waiting area and queue beside the worker |
| Classes | Blueprint stamping out machines |

## Every lesson explains
1. What it does, in plain words.
2. What it gives back, and why it was designed that way.
3. Line by line, linked to the animation.
4. A common mistake.
5. "Try changing this", with a prediction first.

## Order and gates
Start the next step only after the developer passes the one before.

### V-1: pilot on `f-foreach` (built, manual gate open)
- [ ] Machine runs once per fruit and the output tray stays empty, showing `undefined`
- [ ] Text has all five parts and says `forEach` always returns `undefined`, even if the callback returns a value
- [ ] Reduced motion and text view work
- [ ] The developer confirms the idea is clearer than with the conveyor belt

### V-2: variables on `variables` (built, manual gate open)
- [ ] Each variable is a labelled box; `const` shows a lock and `let` does not
- [ ] A reassigned value drops into the box and shows what it was before
- [ ] `fruit = "Mango"` turns that box red and stops with an error
- [ ] Text has all five parts; reduced motion and "Factory as text" work
- [ ] The developer confirms boxes are clearer than the crates

Developer reported: `const` shows the lock tag and `let` shows none. Other boxes not reported.

### V-3: conditions on `conditions` (built, manual gate open)
The switch replaces the sorting arm on this lesson; Bolt stays.
- [ ] The switch goes to `true` or `false` as the real test did
- [ ] Changing `damaged` to `true` sends the fruit the other way
- [ ] `||` in place of `&&` shows the wrong choice and Bolt says so
- [ ] Text has all five parts; reduced motion and "Factory as text" work

### V-4: loops on `loops` (built, manual gate open)
- [ ] One crate is added per pass and the big counter matches it
- [ ] The last test shows `false` and "loop stops"
- [ ] Changing `<=` to `<` gives one pass fewer
- [ ] Text has all five parts; reduced motion and "Factory as text" work

### V-5: functions on `functions` (built, manual gate open)
- [ ] Arguments show going in and the return value lands in the tray
- [ ] A function without `return` shows `undefined`

## Practice problems (every lesson, a batch per phase)
Each lesson gets Predict, Fix it and Build in `data/activities.json`. Lesson text must use a different example from the answer.
Done: `variables`, `conditions`, `loops`, `functions`, `f-foreach`, `scope`. Later phases add theirs with the visual; remaining lessons follow.
- [ ] A wrong prediction does not pass
- [ ] Build problems fail when only the sample input is handled
- [ ] No lesson text shows the answer

### V-6: scope on `scope` (built, manual gate open)
- [ ] The function's room appears inside Global only while it runs
- [ ] After the call the room is closed and its names are listed without values
- [ ] Reading an inner name from outside turns the closed room red
- [ ] The side menu opens from the right

### V-7 onward: one idea at a time, in the table's order
- [ ] Each passes a manual check with correct and wrong code

Reviewer / date / browser:
