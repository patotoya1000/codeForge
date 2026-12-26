# Lesson Context Standard

**Status:** Recommended educational-content standard (not yet implemented in the lesson runtime).
**Applies to:** Beginner JavaScript lessons in the Fruit Factory, Warehouse and focused Lab activities.

## 1. Purpose

CodeLab should teach learners to understand and reason about JavaScript, not only reproduce code that passes an exercise. Each lesson should help a beginner explain a concept, predict its behavior, observe execution, diagnose mistakes and transfer the idea to a new problem.

Keep the existing learning loop:

**Challenge → Predict → Edit → Run → Inspect → Compare → Variation**

The additions in this document deepen that loop; they do not replace it or require every lesson to become a long article.

## 2. Five questions every lesson should answer

1. **What is it?** Define the concept in beginner-friendly language.
2. **Why does it exist?** Explain the problem it helps solve.
3. **How does it work?** Describe the relevant JavaScript behavior and execution steps.
4. **When is it useful?** Give a practical situation where a programmer would choose it.
5. **What can go wrong?** Explain a common mistake, misconception or edge case.

Answers should be accurate for the JavaScript subset CodeLab actually supports. Do not teach syntax as executable if the current runner does not support it; label future concepts as previews or planned content.

## 3. Recommended lesson structure

Use the following as a content checklist. A short lesson may combine sections, and not every lesson needs a separate visual or debugging activity. Do not add empty fields merely to satisfy a schema.

| Section | Required? | Guidance |
|---|---|---|
| Objective | Yes | State an observable action the learner can perform. |
| Prerequisites | Recommended | Name the concepts needed first; link to earlier lessons where possible. |
| Introduction / scenario | Yes | Explain the task in the factory, warehouse or another familiar setting. |
| Concept explanation | Yes | Explain what, why and how, using plain language. |
| Worked example | Yes | Show a small example and explain important lines. |
| Starter code and task | Yes | Give the learner a specific action, not a vague instruction. |
| Prediction prompt | Yes | Ask for a concrete output or behavior before execution. |
| Execution walkthrough | Recommended | Show important state changes in order; use Trace where it adds value. |
| Hints | Yes | Progress from a small nudge to a more direct clue without immediately giving away the answer. |
| Common mistakes | Recommended | Show a realistic incorrect approach, its symptom and the reason it fails. |
| Debug challenge | Recommended | Ask the learner to identify and repair a defect. |
| Solution and explanation | Yes | Provide a verified solution and explain why it works. |
| Variation | Yes | Change data or requirements so the learner must adapt the idea. |
| Independent challenge | Recommended | Require a new solution with less scaffolding than the guided task. |
| Real-world transfer | Recommended | Connect the concept to a practical application beyond the exact exercise. |
| Knowledge check | Recommended | Test understanding with a question that cannot be answered by merely copying the solution. |
| Mastery criteria | Recommended | Define observable evidence that the learner can use the concept independently. |

## 4. Three learning depths

A lesson can move through these depths without becoming three separate lessons.

### Level 1 — Foundation

The learner recognizes the syntax and can explain its basic behavior.

Example: Explain what `array.push(item)` does and predict the new array length.

### Level 2 — Application

The learner combines the concept with other known concepts to complete a practical task.

Example: Add a product to an inventory array and calculate the updated stock count.

### Level 3 — Problem solving

The learner diagnoses unexpected behavior or adapts the concept to a changed requirement.

Example: Repair an inventory update that changes the wrong product record, then explain the cause.

Do not force Level 3 into the first exposure of a difficult concept. Build toward it as prerequisites are learned.

## 5. Example: enriching `objects` / Product Record

The current lesson introduces properties, references and mutation with two variables pointing to the same object. Keep that introductory exercise, then deepen it in small steps:

1. **Discover:** Predict the result after `sameBox.quantity` changes.
2. **Explain:** Clarify that assigning an object to another variable copies the reference, not a separate object.
3. **Experiment:** Create a shallow copy with object spread and compare the original and copy after changing a top-level property.
4. **Debug:** Present a short example where a learner mistakenly assumes assignment created a copy.
5. **Apply:** Update one inventory record and verify that a different record is unchanged.
6. **Transfer:** Ask the learner to decide whether shared mutation or a separate copy is appropriate for a new requirement.

Important accuracy note: object spread makes a **shallow** copy. Nested objects remain shared unless copied separately. Teach this nuance when nested objects are introduced; do not imply spread deeply clones an object.

## 6. Example: enriching `reduce`

When the planned Warehouse content teaches `reduce`, do more than ask learners to calculate a total.

- Identify the accumulator, current item and initial value.
- Show the accumulator before and after each iteration.
- Ask the learner to predict the final value.
- Include a common mistake, such as starting with the wrong initial value or returning the wrong expression.
- Apply it to a meaningful task such as total inventory quantity.
- Ask the learner to explain why `reduce` is suitable for producing one accumulated result.

## 7. Content quality rules

- Use one primary new idea per beginner lesson where practical.
- Define technical terms before relying on them.
- Keep examples small enough to inspect.
- Explain meaningful lines, not every punctuation mark.
- Distinguish a JavaScript language feature from a browser API or CodeLab-specific simulation behavior.
- Ensure starter code, solution code, expected output and variation agree.
- Make prediction prompts answerable from the code shown.
- Make hints progressively more helpful; avoid hints that simply reveal the entire solution immediately.
- Include realistic mistakes, not trick questions or intentionally confusing wording.
- Use examples that reinforce the simulation's business rules without suggesting those rules are built into JavaScript itself.
- Avoid unnecessary jargon, excessive text and unrelated concepts that overload beginners.
- Keep content accessible: short paragraphs, descriptive headings, code examples and plain-language explanations.

## 8. Suggested content data model

The current lesson records in `data/lessons.json` use fields such as `objective`, `starterCode`, `task`, `predictionPrompt`, `solutionCode`, `explanation`, `hints`, `variation` and `expectedOutput`.

The following is a **proposed future extension**, not a description of the current schema:

```json
{
  "prerequisites": ["arrays"],
  "introduction": "A short scenario that explains the problem.",
  "conceptExplanation": {
    "what": "What the concept means.",
    "why": "Why programmers use it.",
    "how": "How it behaves in this example."
  },
  "workedExample": {
    "code": "const total = 2 + 3;",
    "walkthrough": ["Read the two values.", "Evaluate the addition.", "Store the result."]
  },
  "commonMistakes": [
    {
      "mistake": "A realistic incorrect assumption.",
      "symptom": "What the learner observes.",
      "reason": "Why it happens.",
      "correction": "How to fix or avoid it."
    }
  ],
  "debugChallenge": {
    "task": "Find and repair the defect.",
    "starterCode": "",
    "expectedBehavior": ""
  },
  "independentChallenge": {
    "task": "A new task with less scaffolding.",
    "acceptanceCriteria": ["Observable criterion"]
  },
  "realWorldApplication": "A practical use beyond the current exercise.",
  "knowledgeCheck": [
    {
      "question": "A conceptual question.",
      "answer": "The correct explanation."
    }
  ],
  "masteryCriteria": [
    "Learner predicts the behavior correctly.",
    "Learner explains why the behavior occurs.",
    "Learner completes a changed task without copying the solution."
  ]
}
```

### Schema and compatibility guidance

- Do not rename or remove current fields as part of this educational-content improvement.
- Add new fields incrementally and make them optional initially so existing lessons continue to load.
- Update the lesson validator, renderer and tests before making any new field mandatory.
- Keep lesson content separate from learner progress and attempts, consistent with `DATA_MODEL.md`.
- If content changes affect a learner's existing progress, increment `contentVersion` according to the project's progress/versioning rules.
- Treat lesson content as data. Do not execute arbitrary code stored in explanatory text or new metadata fields.
- Keep `docs/LESSONS.md` identified as generated output from `data/lessons.json`; update the source data and regenerate the document rather than editing generated output by hand.

## 9. Manual lesson acceptance checklist

A lesson meets the recommended standard when a reviewer can confirm:

- [ ] The objective describes an observable learner capability.
- [ ] Prerequisite concepts are known or introduced first.
- [ ] The introduction explains why the task matters.
- [ ] The explanation covers what, why and how.
- [ ] The worked example and solution are valid in the supported runner.
- [ ] The learner can make a meaningful prediction before running code.
- [ ] The expected output matches actual execution.
- [ ] Hints provide gradual assistance.
- [ ] At least one likely misconception is addressed when the concept has a common pitfall.
- [ ] A changed task checks transfer, not just memorization.
- [ ] The learner has a way to explain the result in their own words.
- [ ] Mastery is based on evidence beyond merely pressing Run or viewing the solution.

Reviewer / date:

## 10. Recommended implementation order

1. **Content audit:** Review the existing 10 lessons against this checklist. Mark gaps; do not rewrite all lessons at once.
2. **Pilot:** Enrich one lesson with the largest teaching opportunity (recommended: `objects`) and one data-processing lesson (recommended: `filter-map` or the planned `reduce` lesson).
3. **Manual review:** Ask a beginner to complete the pilot without coaching. Record where they hesitate or misunderstand.
4. **Schema design:** Decide which new fields are needed based on the pilot, then document the versioned schema.
5. **Renderer and validation:** Add optional rendering and validation for the approved fields.
6. **Regression tests:** Confirm all existing lessons still load and all expected outputs remain correct.
7. **Rollout:** Enrich the remaining lessons gradually, prioritizing prerequisites and concepts used by later lessons.

Do not expand the number of lessons simply to make the curriculum appear larger. Prefer a smaller set of lessons that produces demonstrable understanding.
