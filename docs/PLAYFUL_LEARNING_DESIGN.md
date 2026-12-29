# CodeLab Playful Learning Design

**Status:** Proposed learning and task-design standard  
**Applies to:** All existing and future CodeLab lessons  
**Core promise:** Learn JavaScript by doing meaningful work in a growing fruit business.

## 1. Design goal

Make lessons playful without turning them into unrelated mini-games. Each activity must teach a JavaScript idea through a business task that makes sense in the current region.

The learner should feel like a farmer, production worker, stock manager, shipper, inspector, or portal user. The human avatar is the main character in the early worlds. As the business grows, introduce coworkers, vehicles, machines, and eventually digital interfaces and automation.

The game layer supports learning; it must never hide what the JavaScript actually does.

## 2. The standard lesson loop

Every lesson should use a repeatable loop:

1. **Story / mission:** Explain the business situation in one or two short sentences.
2. **Goal:** State exactly what the learner must accomplish.
3. **Meet the scene:** Show the relevant character, object, resource, or interface.
4. **Predict:** Ask what the code will do or what value/state will result. Allow a skip option where appropriate, but do not treat an incorrect prediction as code mastery.
5. **Code:** Let the learner inspect and edit real JavaScript.
6. **Run:** Execute the learner's code through the existing execution system.
7. **Watch:** Animate only the actions supported by the actual execution trace/result.
8. **Inspect:** Let the learner inspect variables, objects, arrays, and resulting business state.
9. **Explain:** Connect the executed line to the visible change in plain language.
10. **Try again:** Offer a small variation, a repair task, and an independent build task.
11. **Reward:** Give feedback for understanding and completion, not just speed or repeated clicking.

Suggested short labels in the UI: `Mission → Predict → Code → Run → Inspect → Improve`.

## 3. Playful task types

Use a mix of task types. A lesson does not need every type, but should normally include a guided task and at least one opportunity to apply the concept independently.

### A. Predict the result

The learner sees a short code snippet and predicts a value, route, quantity, or final state.

Examples:
- How many apples remain after five are removed from a crate containing ten?
- Which fruit passes the quality gate?
- How many times will the farmer repeat the harvesting action?
- Which products will remain after filtering?

### B. Fix the problem

Present a believable business problem caused by a small code mistake.

Examples:
- The farmer accidentally adds five apples instead of removing five.
- The sorting gate accepts damaged fruit because the condition is reversed.
- The warehouse total is wrong because one record is skipped.
- The shipping worker deducts stock before checking availability.
- The portal displays an empty list because the response has not arrived yet.

The learner should diagnose and change the code, not just click a correct answer.

### C. Build the solution

Give the learner a goal and useful input data, but leave part of the implementation to them.

Examples:
- Create a variable for harvested apples and update its quantity.
- Write a function that converts a fruit batch into juice products.
- Find a product by ID in warehouse records.
- Validate an order before deducting stock.
- Display the status of a customer's order after a request completes.

### D. Choose a route

Use a visible decision when teaching conditions, validation, and error handling. The route must be determined by the real condition in the learner's code.

### E. Complete a batch

Use multiple fruits, products, stock records, or orders so the learner must handle more than one example. This helps prevent hardcoding a single expected answer.

### F. Business milestone

At the end of a region, combine previously learned concepts into a short scenario. A milestone is a learning checkpoint, not a long management game that distracts from JavaScript.

## 4. Region-specific playful task examples

### Farm — Basics

- **Label the Crate:** Declare `const fruit = "apple"` and `let count = 10`. Show a labelled crate and its contents.
- **Harvest Adjustment:** Run `count = count - 5`; a farmer removes five apples and the crate changes from 10 to 5.
- **Read the Tag:** Identify whether a value is a string, number, or boolean using fruit labels and condition tags.
- **Price the Box:** Calculate a total using operators and quantities.
- **Quality Gate:** Route ripe and damaged fruit using `if/else`.
- **Count the Harvest:** Repeat an action and show the loop counter.
- **Build a Machine:** Provide inputs to a reusable farm task and show its return value.
- **Load the Tray:** Store and retrieve multiple fruits from an array.

### Production Line

- **Sort the Batch:** Send good fruit to processing and damaged fruit to rejects.
- **Reuse the Juicer:** Call the same function with different batches.
- **Keep Only Good Fruit:** Show `filter` retaining matching items.
- **Turn Fruit into Juice:** Show `map` transforming each input into a new output item.
- **Inspect Every Bottle:** Show `forEach` performing an action per item; explicitly show that its return value is `undefined`.
- **Run the Whole Line:** Connect receiving, sorting, processing, and packaging.

### Warehouse

- **Receive a Delivery:** Add finished products to stock.
- **Find the Missing Crate:** Locate a record by ID.
- **Correct the Shelf Count:** Update a quantity and show the new value.
- **Expiry Patrol:** Find and flag expired products.
- **Stocktake:** Calculate totals across records.
- **No Duplicate Categories:** Use `Set` to track unique types.
- **Find by Product Code:** Use `Map` for key-based lookup.
- **Two Labels, One Crate:** Demonstrate object references and shared mutation.
- **Unpack the Delivery Note:** Use destructuring/rest to extract fields.

### Shipping Dock

- **Pick the Order:** Find requested products.
- **Can This Leave the Warehouse?:** Validate availability and quantity.
- **Load and Deduct:** Deduct stock only after the validation rule passes.
- **Rush Hour:** Process multiple orders and show each outcome.

### Quality Control

- **Reject an Invalid Order:** Throw a meaningful error for invalid input.
- **Recover from a Jam:** Catch an error and show a recovery path.
- **Always Clean Up:** Use `finally` for cleanup or final status work.
- **Keep Other Orders Moving:** Demonstrate appropriate per-item error handling in a batch.

### Consumer and Seller Portal — Async Lab

- **Check the Shop:** Request product information and wait for the result.
- **Order Confirmation:** Show a pending promise resolving or rejecting.
- **Wait for Required Details:** Use `await` where the next step depends on the result.
- **Ask the Business Server:** Fetch product or order data; distinguish a simulated/local response from a real server.
- **Update the Product Sign:** Change a DOM element when product data changes.
- **Customer Click:** Respond to an event on a product or order button.
- **Show Available Products:** Render a returned list in the page.
- **Submit an Order:** Read and validate a form.
- **Create an Order Blueprint:** Use a class to model an order or product.

## 5. Visual and interaction rules

1. **The human avatar is the early-game actor.** Farmers and workers physically carry, count, harvest, inspect, and move resources. Later regions can introduce machines and robots.
2. **Objects represent data.** Crates, tags, baskets, fruit, products, stock records, order slips, and status boards must map to understandable values or structures.
3. **Keep the visual metaphor accurate.** A crate quantity represents a numeric value; a crate label can represent a variable name. A string value such as `"apple"` is the fruit name, not the number of apples.
4. **Code controls the scene.** Do not play a pre-scripted success animation if the learner's code failed or produced a different result.
5. **Animate only meaningful changes.** Move the object that changed; avoid unrelated background motion during execution.
6. **Show before and after.** When a variable or stock value changes, make the old and new value understandable.
7. **Make mistakes safe and visible.** A wrong result should show what happened and why, without shaming the learner.
8. **Use concise feedback.** Bolt or the scene caption should explain the executed line in beginner-friendly language.
9. **Offer a text equivalent.** Important visual changes must also be available through captions/text view and accessible status announcements.
10. **Respect reduced motion.** When reduced motion is enabled, show the final state and explanatory text without continuous or interpolated animation.

## 6. Example: variable lesson interaction

Code:

```js
const fruit = "apple";
let count = 10;
count = count - 5;
```

Expected teaching sequence:

1. `const fruit = "apple"`: show a fixed fruit-name tag labelled `fruit` with the text `apple`.
2. `let count = 10`: show a crate labelled `count` containing ten apples.
3. `count = count - 5`: show the farmer removing five apples; update the crate count from 10 to 5.
4. Inspector: `fruit: "apple"`, `count: 5`.
5. Explanation: `fruit` stores a string naming the fruit; `count` stores a number. The farmer action is a metaphor for the arithmetic update, not a literal operation performed by JavaScript.

The scene must be driven by the actual evaluated result and trace. If the learner changes the code to subtract two, the farmer removes two and the crate ends at eight. If the code fails, do not show a successful removal.

## 7. Rewards and motivation

Use modest rewards that reinforce learning:

- Region progress and milestone badges.
- Unlocking the next business area.
- Cosmetic improvements to the farm/business (new crate, tool, shelf, machine skin, vehicle color).
- A visible business growth summary (fruit harvested, products made, stock organized, orders fulfilled).
- Optional challenge medals for completing a task without hints or handling multiple inputs correctly.

Do not reward only speed. Do not make random rewards or grinding necessary to learn the curriculum. A learner who uses hints and takes longer should still be able to complete the lesson.

## 8. Lesson content standard

The existing lesson records use fields such as `id`, `contentVersion`, `title`, `concepts`, `objective`, `starterCode`, `task`, `predictionPrompt`, `solutionCode`, `expectedOutput`, `explanation`, `hints`, and `variation`. Preserve these fields and stable IDs.

The existing `data/activities.json` contains Predict, Fix it, and Build activity groups for only a subset of lessons. Expand this content deliberately; do not assume every lesson already has all three activity types.

Use `docs/LESSON_CONTEXT_STANDARD.md` for optional richer teaching content such as prerequisites, concept explanation, worked example, common mistakes, debug challenge, independent challenge, real-world application, knowledge check, and mastery criteria. These are proposed additions until the schema, validator, renderer, and tests support them.

## 9. Assessment and mastery

A lesson should not pass solely because the learner copied the displayed solution or clicked Run.

Where practical:

- Check the actual result against the task's requirements.
- Use more than one input for Build challenges.
- Include at least one variation that changes input or condition.
- Keep prediction accuracy separate from code correctness.
- Give hints progressively (nudge → concept hint → structural hint); reveal a full solution only when the lesson design permits it.
- Preserve attempt history and progress through the existing repository layer.

## 10. Acceptance checklist for each playful lesson

- [ ] The mission belongs naturally to its business region.
- [ ] The learner knows the goal before editing code.
- [ ] The visual metaphor accurately represents the JavaScript concept.
- [ ] The learner can predict, run, inspect, and explain the result.
- [ ] The animation follows actual code execution and output.
- [ ] Wrong code produces an honest failure or different result.
- [ ] A Fix it or Build challenge tests understanding beyond copying.
- [ ] At least one variation tests a changed input or condition.
- [ ] Text/caption alternatives and keyboard accessibility remain available.
- [ ] Reduced-motion behavior is supported.
- [ ] Existing lesson IDs, execution contracts, and progress behavior remain intact.
