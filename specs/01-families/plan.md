# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build the rules in `lib/ration-desk.ts` as pure functions that return `Result`. Write the tests for R1–R10 first, then implement `maskCnic`, the desk data holder, `registerFamily` and `getFamily`. The page only collects input, calls the rules and saves the desk data in the browser. Methods for later features stay as safe defaults so the contract compiles.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`; later-feature methods return safe defaults |
| tests/01-families.test.ts | new | tests for R1–R10 |
| app/families/page.tsx | new | register form, result message and family list |
| app/page.tsx | changed | home link to the Families page |
| app/globals.css | changed | minimal styles for the form and list |

## 3. Data
```
{
  families: [
    { name: "Ayesha Khan", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ]
}
```
- The data lives inside `createRationDesk` in a closure, so two desks never share families.
- Later features add `stock`, `distributions` and `slipCounter`; do not add them in Feature 1.
- The page saves the result of `getData()` in the browser and passes it back to `createRationDesk` on the next visit.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| maskCnic(cnic) | CNIC text | masked CNIC, e.g. `42101-*******-1` | R9 |
| createRationDesk(saved?) | optional saved data | a desk with its own data | R7 |
| registerFamily(input) | name, cnic, phone, area, members, income | `{ ok: true, status }` or `{ ok: false, error }` | R1–R8, R10 |
| getFamily(cnic) | CNIC text | the family or nothing | R7, R9 |

- Check fields in this order and stop at the first problem: name → CNIC → phone → area → members → income.
- Trim the name, CNIC, phone and area before checking and before the duplicate lookup.
- Compute status by comparing income with `8000 × members` and `12000 × members` (no division, no rounding).
- Save the family only after every check passes, and compute the status before saving.

## 5. Screens
One Families page: a form with head name, CNIC, phone, an area dropdown of the five areas, members and income, and a Register button. After submit, show either the clear error or the saved family's status. Below the form, list registered families with head name, masked CNIC, area, members and status. The full CNIC is never rendered. Reloading the page keeps the families.

## 6. Test plan
| Test name | Checks criterion | Test file |
|---|---|---|
| Mask hides the middle of the CNIC | R9-a | tests/01-families.test.ts |
| The list shows only the masked CNIC | R9-b | tests/01-families.test.ts |
| Name is required and blank names are refused | R1-a, R1-b | tests/01-families.test.ts |
| CNIC format is accepted and wrong shapes refused | R2-a to R2-e | tests/01-families.test.ts |
| Phone needs 11 digits and the 03 start | R3-a to R3-e | tests/01-families.test.ts |
| Area must be one of the five, exact | R4-a to R4-d | tests/01-families.test.ts |
| Members are a whole number from 1 to 20 | R5-a to R5-e | tests/01-families.test.ts |
| Income is whole rupees, 0 allowed | R6-a to R6-d | tests/01-families.test.ts |
| A duplicate CNIC is refused, even with spaces | R7-a, R7-b | tests/01-families.test.ts |
| Income per person boundaries are correct | R8-a to R8-j | tests/01-families.test.ts |
| Invalid input saves nothing | R10-a, R10-b | tests/01-families.test.ts |

## 7. Risks
- Threshold mistakes at Rs 8,000 and Rs 12,000. Compare with multiplication (`income <= 8000 * members`) instead of division to avoid floating-point errors.
- Masking off by one star. Test the exact string `42101-*******-1`.
- Duplicate check must run on the trimmed CNIC, or a spaced copy creates a second family.
- A failed registration must not save a partial family (R10). Validate everything before adding to the list.
- Two desks sharing data if the data sits at module level. Keep it inside `createRationDesk`.
- The screen accidentally showing a full CNIC. Render only the masked value.
- `createRationDesk(saved)` may receive old or incomplete data. Start from defaults and merge the saved data.
