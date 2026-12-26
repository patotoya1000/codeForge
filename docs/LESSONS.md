# Lessons (generated from data/lessons.json)

## 1. Label the Crate (`variables`)

**Concepts:** let, const, reassignment

**Objective:** Store a value and change it.

**Starter code**

```js
const fruit = "Apple";
let count = 3;
// Add 2 to count
console.log(fruit, count);
```

**Task:** Two more apples arrive. Update count.

**Predict:** What will be printed after your change?

**Solution**

```js
const fruit = "Apple";
let count = 3;
count = count + 2;
console.log(fruit, count);
```

**Expected output:** `Apple 5`

**Explanation:** let can be reassigned; const cannot.

**Hints:** (1) Assign a new value to count. (2) Use the old count on the right side.

**Variation:** Start with 10 bananas and remove 4.

```js
const fruit = "Banana";
let count = 10;
count = count - 4;
console.log(fruit, count);
```

**Variation output:** `Banana 6`

## 2. Read the Tag (`data-types`)

**Concepts:** string, number, boolean, typeof, conversion

**Objective:** Tell value types apart and convert text to a number.

**Starter code**

```js
const weight = "150";
console.log(typeof weight);
// Convert weight, then add 50
```

**Task:** Print the type, then the weight plus 50 as a number.

**Predict:** What two lines will be printed?

**Solution**

```js
const weight = "150";
console.log(typeof weight);
console.log(Number(weight) + 50);
```

**Expected output:** `string`, then `200`

**Explanation:** "150" is text. Number() turns it into a number so + adds instead of joining.

**Hints:** (1) typeof shows the type. (2) Wrap weight in Number().

**Variation:** Print whether the converted weight is greater than 100.

```js
const weight = "90";
console.log(Number(weight) > 100);
```

**Variation output:** `false`

## 3. Price the Box (`operators`)

**Concepts:** arithmetic, remainder, comparison

**Objective:** Calculate full boxes and leftovers.

**Starter code**

```js
const apples = 17;
const boxSize = 5;
// Print full boxes, then leftovers
```

**Task:** Print the number of full boxes and the leftover apples.

**Predict:** What two numbers will appear?

**Solution**

```js
const apples = 17;
const boxSize = 5;
console.log(Math.floor(apples / boxSize));
console.log(apples % boxSize);
```

**Expected output:** `3`, then `2`

**Explanation:** Math.floor drops the fraction; % gives the remainder.

**Hints:** (1) Divide first. (2) % finds what is left over.

**Variation:** Do it again with 24 apples and boxes of 6.

```js
const apples = 24;
const boxSize = 6;
console.log(Math.floor(apples / boxSize));
console.log(apples % boxSize);
```

**Variation output:** `4`, then `0`

## 4. Quality Gate (`conditions`)

**Concepts:** if/else, boolean logic

**Objective:** Choose a branch from a condition.

**Starter code**

```js
const damaged = false;
const ripe = true;
// Print "accept" or "reject"
```

**Task:** Accept only fruit that is ripe and not damaged.

**Predict:** Which word will be printed?

**Solution**

```js
const damaged = false;
const ripe = true;
if (ripe && !damaged) {
  console.log("accept");
} else {
  console.log("reject");
}
```

**Expected output:** `accept`

**Explanation:** && needs both sides to be true; ! flips a boolean.

**Hints:** (1) Use if and else. (2) Combine ripe and !damaged.

**Variation:** The fruit is now damaged.

```js
const damaged = true;
const ripe = true;
if (ripe && !damaged) {
  console.log("accept");
} else {
  console.log("reject");
}
```

**Variation output:** `reject`

## 5. Count the Conveyor (`loops`)

**Concepts:** for, counter

**Objective:** Repeat work a known number of times.

**Starter code**

```js
let total = 0;
// Add 1, 2, 3 and 4 with a for loop
console.log(total);
```

**Task:** Total the fruit in four crates holding 1, 2, 3 and 4.

**Predict:** What will total be?

**Solution**

```js
let total = 0;
for (let i = 1; i <= 4; i++) {
  total = total + i;
}
console.log(total);
```

**Expected output:** `10`

**Explanation:** The loop runs while its condition is true.

**Hints:** (1) Start i at 1. (2) Stop after i is 4.

**Variation:** Total the crates 1 through 6.

```js
let total = 0;
for (let i = 1; i <= 6; i++) {
  total = total + i;
}
console.log(total);
```

**Variation output:** `21`

## 6. Build a Machine (`functions`)

**Concepts:** function, parameter, argument, return

**Objective:** Write a function that returns a value.

**Starter code**

```js
function label(name) {
  // return "Fresh " followed by the name
}
console.log(label("Apple"));
```

**Task:** Make the machine return the label.

**Predict:** What will be printed once it works?

**Solution**

```js
function label(name) {
  return "Fresh " + name;
}
console.log(label("Apple"));
```

**Expected output:** `Fresh Apple`

**Explanation:** The argument fills the parameter; return sends the result back.

**Hints:** (1) Use return, not console.log, inside. (2) Join strings with +.

**Variation:** Call the same machine for Mango.

```js
function label(name) {
  return "Fresh " + name;
}
console.log(label("Mango"));
```

**Variation output:** `Fresh Mango`

## 7. Inside the Machine (`scope`)

**Concepts:** local scope, outer scope

**Objective:** See which variables a function can reach.

**Starter code**

```js
const factory = "North";
function stamp() {
  const code = "A1";
  // return factory and code joined by "-"
}
console.log(stamp());
console.log(typeof code);
```

**Task:** Return the stamp. Then explain the second line of output.

**Predict:** What two lines will be printed?

**Solution**

```js
const factory = "North";
function stamp() {
  const code = "A1";
  return factory + "-" + code;
}
console.log(stamp());
console.log(typeof code);
```

**Expected output:** `North-A1`, then `undefined`

**Explanation:** The function can read factory, but code exists only inside it.

**Hints:** (1) The outer variable is visible inside. (2) code is not visible outside.

**Variation:** Change the factory to "South" and the code to "B2".

```js
const factory = "South";
function stamp() {
  const code = "B2";
  return factory + "-" + code;
}
console.log(stamp());
console.log(typeof code);
```

**Variation output:** `South-B2`, then `undefined`

## 8. Load the Tray (`arrays`)

**Concepts:** index, length, push, pop

**Objective:** Read and change a list.

**Starter code**

```js
const tray = ["Apple", "Orange"];
// Add "Banana", then print the first item and the length
```

**Task:** Add a fruit, then report the first item and the count.

**Predict:** What two lines will be printed?

**Solution**

```js
const tray = ["Apple", "Orange"];
tray.push("Banana");
console.log(tray[0]);
console.log(tray.length);
```

**Expected output:** `Apple`, then `3`

**Explanation:** Indexes start at 0. push adds to the end.

**Hints:** (1) Use push. (2) The first index is 0.

**Variation:** Remove the last item, then print the length.

```js
const tray = ["Apple", "Orange", "Banana"];
tray.pop();
console.log(tray.length);
```

**Variation output:** `2`

## 9. Product Record (`objects`)

**Concepts:** properties, reference, mutation

**Objective:** Model a product and see shared references.

**Starter code**

```js
const product = { name: "Apple", quantity: 3 };
const sameBox = product;
// Change quantity through sameBox
console.log(product.quantity);
```

**Task:** Set the quantity to 8 using sameBox.

**Predict:** What will product.quantity be?

**Solution**

```js
const product = { name: "Apple", quantity: 3 };
const sameBox = product;
sameBox.quantity = 8;
console.log(product.quantity);
```

**Expected output:** `8`

**Explanation:** Both names point to one object.

**Hints:** (1) Use dot notation. (2) No second object was created.

**Variation:** Make a copy with spread, change the copy, and print the original.

```js
const product = { name: "Apple", quantity: 3 };
const copy = { ...product };
copy.quantity = 8;
console.log(product.quantity);
```

**Variation output:** `3`

## 10. Inspection Line (`filter-map`)

**Concepts:** filter, map, arrow function

**Objective:** Select items, then transform them.

**Starter code**

```js
const fruits = [
  { name: "Apple", damaged: false },
  { name: "Orange", damaged: true },
  { name: "Banana", damaged: false },
  { name: "Mango", damaged: true }
];
// Keep undamaged fruit, then print their names
```

**Task:** Filter out damaged fruit and map the rest to names.

**Predict:** Which fruit will pass?

**Solution**

```js
const fruits = [
  { name: "Apple", damaged: false },
  { name: "Orange", damaged: true },
  { name: "Banana", damaged: false },
  { name: "Mango", damaged: true }
];
const accepted = fruits.filter(f => !f.damaged);
console.log(accepted.map(f => f.name));
```

**Expected output:** `[ 'Apple', 'Banana' ]`

**Explanation:** filter returns a new array of matches; map returns a new array of transformed items.

**Hints:** (1) The predicate returns true to keep an item. (2) Chain map after filter.

**Variation:** Print the names of the damaged fruit instead.

```js
const fruits = [
  { name: "Apple", damaged: false },
  { name: "Orange", damaged: true },
  { name: "Banana", damaged: false },
  { name: "Mango", damaged: true }
];
console.log(fruits.filter(f => f.damaged).map(f => f.name));
```

**Variation output:** `[ 'Orange', 'Mango' ]`
