# CodeLab World Map — Farm-to-Market Business Journey

**Status:** Proposed curriculum/world-map redesign  
**Product direction:** Learn JavaScript by operating and growing one connected fruit business.  
**Compatibility goal:** Reuse the existing lesson records and execution system wherever possible. This document describes the intended experience; it does not claim that all regions, unlock rules, or shared business-state behaviors are implemented.

## 1. Core concept

The learner starts as a small fruit farmer and gradually operates a complete fruit business. Each world is a department in the same business, not a disconnected programming mini-game.

The business flow is:

1. **Basics — Farm:** produce and harvest raw fruit.
2. **Production Line — Processing Factory:** sort fruit and manufacture juice or other products.
3. **Warehouse — Inventory:** organize and manage finished stock.
4. **Shipping Dock — Fulfillment:** prepare, validate, and dispatch customer orders.
5. **Quality Control — Business-wide inspection:** handle invalid data, rejected work, and operational errors.
6. **Async Lab — Consumer and Seller Portal:** let customers and sellers query products, place orders, and retrieve order information through a digital interface.

The intended physical flow is Farm → Production → Quality Check → Warehouse → Shipping → Customer. The learning-world navigation keeps the current curriculum's six-region sequence, with Quality Control after Shipping Dock, because its lessons teach error handling that applies across the whole business. The visual map may show Quality Control as a shared department connected to multiple regions rather than a one-way physical stop.

## 2. Region definitions and current lesson mapping

Keep the existing stable lesson IDs. The titles below are from the current project data files.

### Region 1 — Basics: The Farm

**Business purpose:** Grow, harvest, count, and handle raw fruit.  
**Player fantasy:** The learner is a farmer managing a small orchard, baskets, and labelled crates. Human characters perform the actions.

| Existing lesson ID | Current title | Farm activity / visual metaphor |
|---|---|---|
| `variables` | Label the Crate | A labelled crate stores a value; reassignment changes its contents. `const` is shown as a fixed label/locked value and `let` as changeable. |
| `data-types` | Read the Tag | Read a fruit name, quantity, ripe/damaged status, and other values from tags. |
| `operators` | Price the Box | Calculate quantities, totals, and changes in harvested stock. |
| `conditions` | Quality Gate | A farmer or simple gate checks whether fruit meets a condition and routes it accordingly. |
| `loops` | Count the Conveyor | Repeat a harvesting or counting action for each tree/item; show the iteration counter. |
| `functions` | Build a Machine | Treat a repeatable farm task as a reusable procedure: provide input, perform work, return a result. |
| `scope` | Inside the Machine | Show local work areas or a farmer's work shed: names created inside a task are not automatically available outside it. |
| `arrays` | Load the Tray | Put several harvested fruits into one basket/tray and access them by position. |
| `objects` | Product Record | Represent one fruit/product with named properties such as name, quantity, and condition. |
| `filter-map` | Inspection Line | Introduce selection and transformation using a small farm sorting/processing station; later Production lessons deepen this. |

**Region completion outcome:** The learner can represent farm resources in JavaScript and perform basic operations on them.

### Region 2 — Production Line: The Processing Factory

**Business purpose:** Turn harvested fruit into sellable products, such as apple juice.  
**Player fantasy:** Workers carry fruit from the farm to a small processing facility. Sorting belts, juicers, bottling stations, and packaging equipment are introduced progressively.

| Existing lesson ID | Current title | Production activity / visual metaphor |
|---|---|---|
| `f-conditions` | Sorting by hand | A worker inspects fruit and sends it to the accepted or rejected lane. |
| `f-functions` | One machine, two batches | Reuse the same machine/function to process two different batches. |
| `f-filter` | Quality inspection | Filter a batch so only suitable fruit continues to production. |
| `f-map` | Processing | Transform each input fruit into a product record or juice item. |
| `f-foreach` | Inspection log | A worker checks each item and records an action; make clear that `forEach` itself returns `undefined`. |
| `f-line` | The full production line | Combine receiving, sorting, processing, and output into one connected production workflow. |

**Region completion outcome:** The learner can use functions and array operations to process a batch and understand the difference between selecting items and transforming items.

**Business-state rule:** Raw fruit is consumed or marked as processed; finished products (for example, bottled apple juice) are created as output. Do not silently create finished stock without a corresponding production result.

### Region 3 — Warehouse: Inventory Management

**Business purpose:** Receive, organize, locate, update, and monitor finished products.  
**Player fantasy:** Warehouse staff move crates and bottles into shelves, bins, and storage zones. A stock manager uses an inventory terminal.

| Existing lesson ID | Current title | Warehouse activity / visual metaphor |
|---|---|---|
| `w-add` | Receive a product | Receive a finished batch into warehouse stock. |
| `w-find` | Find by ID | Locate a product or stock record by its identifier. |
| `w-update` | Update a quantity | Change the amount in a stock record and show the updated shelf/crate. |
| `w-expired` | Check expiry dates | Inspect date labels and flag expired products. |
| `w-total` | Count the stock | Count total stock across records or categories. |
| `w-ship` | Ship and remove | Remove dispatched quantity from warehouse stock; coordinate with the Shipping Dock. |
| `w-types` | Unique types (Set) | Track unique product types/categories without duplicates. |
| `w-map` | Look up by key (Map) | Use a key-based stock lookup, such as product ID → stock record. |
| `w-copy` | Copies and nested objects | Demonstrate references and copying with two labels/views connected to stored stock data. |
| `w-unpack` | Destructuring and rest | Unpack a product record into useful fields for a stock report. |

**Region completion outcome:** The learner can organize finished products, query inventory, and update stock reliably.

### Region 4 — Shipping Dock: Order Fulfillment

**Business purpose:** Pick available products, validate an order, deduct stock, and record dispatch.  
**Player fantasy:** Warehouse workers pick products, pack boxes, load delivery vehicles, and update shipment records.

| Existing lesson ID | Current title | Shipping activity / visual metaphor |
|---|---|---|
| `s-pick` | Pick a product | Find and collect the requested product from storage. |
| `s-check` | Can it ship? | Validate that requested quantity and product status allow fulfillment. |
| `s-deduct` | Ship and record | Deduct stock and create a shipment/dispatch record. |
| `s-orders` | A day of orders | Process multiple customer orders and show each order's result. |

**Region completion outcome:** The learner can fulfill orders without shipping unavailable stock or losing track of dispatched items.

### Region 5 — Quality Control: Error Handling Across the Business

**Business purpose:** Handle failures and invalid operations without losing control of the whole business.  
**Player fantasy:** Inspectors, warning lights, rejected-product lanes, incident reports, and recovery procedures.

| Existing lesson ID | Current title | Quality-control activity / visual metaphor |
|---|---|---|
| `e-throw` | Refuse bad orders | An invalid order is rejected with a meaningful error. |
| `e-catch` | Catch it | A worker catches an operational failure and routes it to a recovery desk. |
| `e-finally` | Always count | A cleanup/finalization action runs whether the operation succeeds or fails. |
| `e-batch` | Keep the line running | Handle a failed item/order while allowing other batch work to continue when appropriate. |

**Region completion outcome:** The learner can recognize, throw, catch, and recover from errors. Quality Control is a shared business department: its practices apply to farm, production, inventory, shipping, and digital orders.

### Region 6 — Async Lab: Consumer and Seller Portal

**Business purpose:** Connect customers and sellers to product information, stock availability, and order status through a digital portal.  
**Player fantasy:** The learner switches perspective from business staff to a customer or seller using a shop page, order form, and status screen. Behind the screen, requests travel to the business system and responses return.

| Existing lesson ID | Current title | Portal activity / visual metaphor |
|---|---|---|
| `a-timer` | Wait your turn | Show a scheduled task or delayed response; distinguish waiting from blocking the whole interface. |
| `a-promise` | A promise | A pending order/request later resolves or rejects. |
| `a-await` | Await in order | The portal waits for required information before showing the next step. |
| `a-fetch` | Ask the server | A customer/seller requests product or order information and receives a response. |
| `d-text` | Change the sign | Update product availability, price, or order status in the page (DOM). |
| `d-click` | Count the clicks | Respond to a customer clicking a product or action button (event). |
| `d-list` | Fill the shelf | Render a list of available products or order results in the page. |
| `d-form` | Send the order | Collect and validate customer order details from a form. |
| `c-class` | Build a blueprint | Define a reusable software model/blueprint for products, orders, or users. |
| `c-method` | Teach it a task | Add behavior to a model through a method. |
| `c-extends` | Upgrade a machine | Demonstrate extending a model for a specialized seller/customer/product behavior. |

**Region completion outcome:** The learner can connect a user interface to asynchronous data operations and understand how data is displayed and requested.

**Important curriculum distinction:** The consumer/seller portal is the scenario for learning these topics. DOM and events are browser APIs; timers, promises, `async`/`await`, and fetch are asynchronous/runtime concepts; classes are JavaScript language features. Keep these distinctions explicit in lesson explanations.

## 3. World-map navigation and unlocks

Proposed region order:

`Farm → Production Line → Warehouse → Shipping Dock → Quality Control → Consumer/Seller Portal`

- Keep completed regions revisitable.
- Unlock the next region through an explicit region milestone, not merely by opening the last lesson.
- A milestone should require the region's required lessons or a region capstone to pass. The exact rule should be configurable in world-map metadata.
- Show locked, available, in-progress, and completed states distinctly.
- Do not lock the learner out of previously completed lessons.
- Optional practice challenges should not block the main route unless explicitly marked as required.
- Quality Control should be visually connected to all business regions even if it appears after Shipping in the learning route.

## 4. Shared business continuity

The regions should tell one continuous business story. A conceptual end-to-end flow is:

`Harvested Fruit → Production Batch → Finished Product → Inventory Record → Customer Order → Shipment → Order Status`

Suggested conceptual entities (some already appear in `docs/DATA_MODEL.md`):

- `Fruit`: raw fruit identity and condition.
- `Batch`: a group of fruit being processed.
- `Machine`: processing operation and input/output type.
- `Product`: finished product, production date, expiry date.
- `InventoryRecord`: product, quantity, status, storage location.
- `Order`: customer request and status (proposed).
- `OrderItem`: product and requested quantity (proposed).
- `Shipment`: dispatched inventory and timestamp.
- `Customer` / `Seller`: portal identity or role (proposed simulation data; not a requirement for accounts in the first release).

Do not add authentication, payments, real network services, or a multi-user backend just to tell this story. Simulated customer/seller data and deterministic local responses are enough for the learning experience unless a separate product decision expands scope.

## 5. Scope and non-goals

This redesign changes the world presentation, lesson framing, tasks, and connected simulation behavior. It does not automatically authorize:

- Replacing the JavaScript execution engine.
- Rewriting all lesson records or changing stable IDs.
- Adding real customer accounts, payments, or production APIs.
- Adding AI-generated evaluation or a live AI tutor.
- Claiming that every proposed visual, mission, unlock, or business entity already exists.

## 6. Success criteria

A learner should be able to explain:

1. What the business does in each region.
2. What input arrives from the previous department and what output leaves the current one.
3. Which JavaScript concept is being practiced and why it matters to the activity.
4. How a code change causes the visible character, object, inventory, or portal state to change.
5. How the complete business flow connects from harvest to customer order.
