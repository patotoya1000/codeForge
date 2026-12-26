# Data model

## Factory entities
| Entity | Fields |
|---|---|
| Fruit | id, name, damaged |
| Batch | id, fruitIds |
| Machine | id, type, inputType, outputType |
| Product | id, name, type, productionDate, expiryDate |
| InventoryRecord | id, productId, quantity, status, location |
| Shipment | id, inventoryRecordId, quantity, shippedAt |

## Learner data (kept apart from lesson content)
| Record | Fields |
|---|---|
| Learner | id ("local" for now) |
| Progress | learnerId, lessonId, contentVersion, state, mastery, updatedAt |
| Attempt | id, learnerId, lessonId, contentVersion, prediction, code, passed, createdAt |
| Warehouse | learnerId, records, shipments, updatedAt |

States: not_started, in_progress, passed, failed, locked. Dates are ISO 8601 strings.
