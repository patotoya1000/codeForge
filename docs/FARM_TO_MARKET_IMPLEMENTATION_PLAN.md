# Farm-to-Market Redesign — Implementation Plan

**Status:** Proposed phased plan  
**Primary goal:** Evolve CodeLab's existing fruit-factory learning app into a playful, connected Farm-to-Market business simulation without replacing its JavaScript execution architecture.

## Agreed order (developer approved)
This plan leads on visuals and story. `ENHANCEMENT_PLAN.md` leads on teaching depth and practice; where FM phases overlap its Phases 4-8, do the work once under both.

FM-0 mapping check: all 45 lesson IDs and titles in `CODELAB_WORLD_MAP.md` match the six data files. Predict/Fix it/Build exists for `variables`, `conditions`, `loops`, `functions`, `f-foreach` and `scope`.

Next steps, one review each:
1. Apples in the `count` box for `variables` (existing renderer; other values keep today's boxes; large numbers show "+n").
2. A farmer who carries apples in or out following the real values; no success action on an error.
3. Test other values, the variation, errors, reduced motion, mobile and 640px height before using it elsewhere.
4. Later: `data/world-map.json` for region cards with progress, with no locking.

Held: shared business state (FM-1) until the capstone needs it.

## 1. Existing project baseline

The uploaded project is a vanilla HTML/CSS/JavaScript ES-module application. Relevant existing files include:

- `index.html` — application shell.
- `css/style.css` — shared UI styles and responsive behavior.
- `js/app.js` — home/world navigation and lesson presentation.
- `js/studio.js` — lesson workbench and simulation orchestration.
- `js/pixel.js` — pixel-art rendering primitives/assets.
- `js/robot.js` and `js/bolt.js` — robot and tutor behavior.
- `js/concepts-view.js`, `js/inspect-view.js`, `js/trace-view.js`, `js/async-view.js`, `js/dom-view.js` — concept-specific visualizations.
- `js/repo.js` — learner progress and persistence abstraction.
- `data/lessons.json` — 10 Basics lessons.
- `data/factory.json` — 6 Production Line lessons.
- `data/warehouse.json` — 10 Warehouse lessons.
- `data/shipping.json` — 4 Shipping Dock lessons.
- `data/errors.json` — 4 Quality Control lessons.
- `data/async.json` — 11 Async Lab lessons.
- `data/activities.json` — Predict/Fix it/Build activities for a subset of lessons.

There are 45 current lesson records across the six data files. Preserve stable lesson IDs and existing content fields.

## 2. Non-negotiable implementation principles

1. Keep the existing JavaScript execution, tracing, and validation architecture unless a separately approved technical change requires otherwise.
2. Keep the learner's code as the source of truth for simulation behavior.
3. Do not fake a successful visual result when code fails or produces another result.
4. Preserve lesson IDs, progress records, existing selectors/contracts, keyboard behavior, text alternatives, and reduced-motion support.
5. Keep UI components separate from business state and lesson content.
6. Use one shared business simulation model for continuity between regions where practical; do not create unrelated duplicate inventories per screen.
7. Do not add real accounts, payments, cloud APIs, or AI services as part of this visual/curriculum redesign.
8. Clearly distinguish implemented behavior from proposed behavior in documentation and status notes.

## 3. Phased implementation

### Phase FM-0 — Curriculum and data audit

**Goal:** Establish the map and identify exact existing lesson coverage before changing code.

Tasks:
- Confirm all 45 lesson IDs and titles against the six JSON files.
- Assign each lesson to one of the six regions in `docs/CODELAB_WORLD_MAP.md`.
- Record which lessons already have Predict/Fix it/Build activities.
- Identify missing topics as future curriculum work rather than silently inserting them into the current map.
- Confirm the region order and milestone rules with the project owner.

Deliverables:
- Approved world map document.
- Lesson-to-region mapping.
- Gap list for missing activities/topics.

Acceptance:
- Every current lesson ID appears exactly once in the main world-map assignment.
- No existing lesson is deleted or renamed.

### Phase FM-1 — Shared business-state model

**Goal:** Define how the business data moves between regions.

Tasks:
- Review and extend the conceptual entities in `docs/DATA_MODEL.md` only where needed.
- Keep existing entities: Fruit, Batch, Machine, Product, InventoryRecord, Shipment.
- Consider proposed entities: Order, OrderItem, Customer, Seller, and OrderStatus.
- Define transitions: harvested fruit → production input → finished product → inventory → order allocation → shipment → order status.
- Decide whether each lesson uses an isolated fixture or contributes to a persistent local business scenario. Prefer isolated deterministic lesson fixtures initially; use a capstone/shared campaign state later.
- Keep learner progress and business simulation data separate from immutable lesson content.

Acceptance:
- Entity ownership and quantity changes are documented.
- Production cannot create output without a defined input/result.
- Shipping cannot deduct more stock than is available.
- Lesson examples remain deterministic and resettable.

### Phase FM-2 — World map and region presentation

**Goal:** Make the six business departments visible as one growing world.

Tasks:
- Add a world-map configuration file (proposed: `data/world-map.json`) containing region IDs, names, order, artwork references, lesson IDs, prerequisites, and milestone requirements.
- Update `js/app.js` to render region cards/locations from this configuration.
- Show region states: locked, available, in progress, completed.
- Show total progress and region progress using existing repository progress data.
- Make Quality Control visually connected to the other departments as a shared inspection function.
- Keep previous lessons accessible after completion.

Acceptance:
- All six regions appear in the intended order.
- All 45 lessons are reachable through their assigned region.
- Region state reflects actual saved lesson progress.
- Existing navigation and progress behavior continue to work.

### Phase FM-3 — Farm visual pilot

**Goal:** Establish the human-led visual language in Basics.

Tasks:
- Create or refine a small farmer avatar and farm props (tree, fruit, basket, crate, sign/tag).
- Use the existing `js/pixel.js` renderer and crisp pixel scaling.
- Pilot on `variables`, `data-types`, and `operators` before expanding to all Basics lessons.
- For `variables`, show `const fruit = "apple"`, `let count = 10`, and a reassignment/subtraction action accurately.
- Show old and new values in the inspector/caption.
- Make the farmer's movement reflect the actual result, not a hardcoded number.
- Provide text view/captions for every important action.

Acceptance:
- Changing `10 - 5` to `10 - 2` changes the simulated removal and final count accordingly.
- An execution error does not play a success animation.
- `const` reassignment failure is represented as an error, not a successful crate update.
- Reduced motion and mobile layouts remain usable.

### Phase FM-4 — Production Line visual and task pilot

**Goal:** Connect farm outputs to manufacturing activities.

Tasks:
- Add worker/processing station visuals: receiving, sorting, juicing, bottling, packaging.
- Improve existing sorting and robot visuals without removing the human-worker identity.
- Pilot `f-filter`, `f-map`, and `f-line`.
- Show input batch, accepted/rejected items, transformed output, and production count.
- Distinguish `filter` (selects items) from `map` (transforms items) and `forEach` (performs an action and returns `undefined`).
- Add task variations with changed batch data.

Acceptance:
- The number and identity of output items match actual execution.
- Each array method has a visually and textually correct explanation.
- Re-running with different input produces the corresponding different result.

### Phase FM-5 — Warehouse and Shipping continuity

**Goal:** Make inventory operations and order fulfillment understandable and consistent.

Tasks:
- Refine warehouse shelf, crate, stock label, expiry tag, and inventory terminal visuals.
- Refine shipping worker, pick list, packing box, truck, and shipment status visuals.
- Use shared domain vocabulary across lesson text and scene captions.
- Make stock additions, updates, removals, and shipment records observable.
- Add invalid-quantity and insufficient-stock variations.

Acceptance:
- A stock update changes the displayed record and quantity.
- A rejected/invalid shipment does not deduct stock.
- A successful shipment records the quantity and resulting stock.

### Phase FM-6 — Quality Control and playful error challenges

**Goal:** Make errors part of the business story and a safe learning opportunity.

Tasks:
- Create inspector, warning, rejected lane, incident report, and recovery visuals.
- Pilot `e-throw`, `e-catch`, `e-finally`, and `e-batch`.
- Show the difference between an error being thrown, caught, and cleaned up.
- Avoid implying that every error should always be swallowed; explain when an error is handled or allowed to propagate.
- Provide repair challenges with realistic bad input.

Acceptance:
- Visual state matches the actual error path.
- `finally` behavior is explained accurately.
- Batch behavior distinguishes a failed item from the overall batch result.

### Phase FM-7 — Consumer/Seller Portal (Async Lab)

**Goal:** Present asynchronous JavaScript and browser interaction through the digital customer/seller experience.

Tasks:
- Design a customer-facing product list, product detail, order form, order confirmation, and order-status view.
- Design a seller-facing stock/order query view only to the extent needed by lessons.
- Keep requests/responses simulated and deterministic in the first implementation unless a real backend is separately approved.
- Use `a-timer`, `a-promise`, `a-await`, and `a-fetch` to explain waiting and data retrieval.
- Use `d-text`, `d-click`, `d-list`, and `d-form` to explain DOM and events.
- Use `c-class`, `c-method`, and `c-extends` to explain reusable models behind the portal.
- Clearly label simulated server responses so learners do not mistake them for a live service.

Acceptance:
- Pending, resolved, and rejected states are visible and explained.
- DOM changes correspond to actual code execution.
- Form submission and click behavior are driven by the learner's code.
- Classes remain identified as JavaScript language features, not async operations.

### Phase FM-8 — Playful lesson content expansion

**Goal:** Apply the same task loop to all lessons.

Tasks:
- Use `docs/PLAYFUL_LEARNING_DESIGN.md` as the standard.
- Expand Predict/Fix it/Build activities beyond the current subset in `data/activities.json`.
- Ensure Build challenges use multiple inputs or meaningful variations to discourage hardcoding.
- Add progressively revealed hints.
- Add common mistakes and a short mastery check where appropriate, following `docs/LESSON_CONTEXT_STANDARD.md`.
- Keep examples in task text distinct from the final solution where practical.

Acceptance:
- Every lesson has a clear mission, goal, code task, and feedback.
- Each lesson's activity tests the concept, not just the expected output string.
- Hints do not reveal the full answer immediately.

### Phase FM-9 — Integrated business capstone and QA

**Goal:** Demonstrate the full Farm-to-Market journey.

Capstone scenario:
- Harvest a batch of fruit.
- Sort and process the batch into juice.
- Add finished products to warehouse stock.
- Receive a customer order.
- Validate requested quantity and product status.
- Deduct stock and record a shipment.
- Handle an invalid order or processing error.
- Show the customer/seller portal's updated order status.

Tasks:
- Build a guided capstone using existing JavaScript concepts.
- Add a less-guided variation after the learner completes the guided version.
- Test all regions, lesson navigation, persistence, mobile layouts, keyboard navigation, and reduced motion.

Acceptance:
- The capstone's state transitions are consistent from harvest to order status.
- Learner code determines the outcome.
- A learner can explain the data flow and the JavaScript concepts used.

## 4. Suggested documentation and code additions

Proposed new documentation:

- `docs/CODELAB_WORLD_MAP.md` — region purpose and current lesson mapping.
- `docs/PLAYFUL_LEARNING_DESIGN.md` — mission/task/feedback standard.
- `docs/FARM_TO_MARKET_IMPLEMENTATION_PLAN.md` — phased implementation and acceptance checks.

Proposed future code/data additions (not existing yet):

- `data/world-map.json` — region metadata and lesson assignments.
- A small shared business-simulation module only if existing modules cannot safely own the shared state.
- Additional activity records in `data/activities.json`.
- New sprite arrays/palette entries or pixel-art assets through the existing renderer.

Do not create all proposed modules immediately. First inspect existing module responsibilities and add the smallest extension that meets the phase acceptance criteria.

## 5. Regression checklist

- [ ] All 45 existing lesson IDs still load.
- [ ] Existing lesson JSON fields remain supported.
- [ ] Existing lesson progress is preserved.
- [ ] Existing Run/Stop/Reset/step controls continue to work.
- [ ] The simulation is driven by actual execution results.
- [ ] Incorrect code cannot trigger a false success animation.
- [ ] Text/caption view remains available.
- [ ] Keyboard navigation and focus indicators remain functional.
- [ ] `aria-live` status updates remain meaningful.
- [ ] Reduced-motion behavior remains functional.
- [ ] Desktop and mobile layouts are checked.
- [ ] No real account, payment, cloud, or AI dependency is introduced unintentionally.

## 6. Recommended first coding task

Start with **FM-0 and FM-3**, not a full map rewrite:

1. Confirm the current 45 lesson assignments.
2. Build a small farmer + labelled crate + apples visual pilot for `variables`.
3. Drive the farmer's action and final crate count from the actual execution result.
4. Test alternate values and errors.
5. Once the metaphor is clear, reuse the same visual language for the rest of Basics.

This establishes the core identity before investing in a large world map or many new assets.
