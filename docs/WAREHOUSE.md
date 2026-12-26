# Product schema
| Field | Rule |
|---|---|
| id | text, unique |
| name, type, status, location | non-empty text |
| quantity | whole number, 0 or more |
| productionDate, expiryDate | real date, YYYY-MM-DD; expiry not before production |

- Today is fixed at 2026-06-15. A product is expired only after its expiry date.
- Expiry is derived from dates; the typed status is never trusted for it.
- A record that breaks a rule is shown as QUARANTINE, with its reasons when tapped.
- The shelves show the variable named inventory. Nothing is saved yet (Phase 6).

Operations: add (push), find, update, filter expired, total (reduce), remove shipped (filter).
Not covered: object method shorthand (needs this). Arrow-function properties work.
