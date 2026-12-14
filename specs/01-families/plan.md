# Plan: Families

- Spec: specs/01-families/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build the rules in `lib/ration-desk.ts` as pure functions that return `Result`. Write the tests for R1–R10 first (49 tests, one per acceptance criterion), then implement `maskCnic`, the desk data holder, `registerFamily` and `getFamily`. The name must be checked as a string with at least one letter before anything else. The page only collects input, calls the rules and saves the desk data in the browser. Methods for later features stay as safe defaults so the contract compiles.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `maskCnic`, `createRationDesk`, `registerFamily`, `getFamily`; later-feature methods return safe defaults |
| tests/01-families.test.ts | new | 49 tests, one for every acceptance criterion |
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
- Name first: check `typeof name === "string"`, trim it, then require at least one letter. Empty, spaces-only and digits-only names are refused with `Family head name must contain valid text.`
- Trim the name, CNIC, phone and area before checking and before the duplicate lookup.
- Compute status by comparing income with `8000 × members` and `12000 × members` (no division, no rounding).
- Save the family only after every check passes, and compute the status before saving.

## 5. Screens
One Families page: a form with head name, CNIC, phone, an area dropdown of the five areas, members and income, and a Register button. After submit, show either the clear error or the saved family's status. Below the form, list registered families with head name, masked CNIC, area, members and status. The full CNIC is never rendered. Reloading the page keeps the families.

## 6. Test plan
All tests go in `tests/01-families.test.ts`. Each acceptance criterion has its own test.

| Test name | Checks criterion | Test file |
|---|---|---|
| R1-a valid family is saved as eligible | R1-a | tests/01-families.test.ts |
| R1-b blank or spaces-only name is refused and nothing is saved | R1-b | tests/01-families.test.ts |
| R1-c digits-only name is refused and nothing is saved | R1-c | tests/01-families.test.ts |
| R1-d letters with digits are accepted | R1-d | tests/01-families.test.ts |
| R1-e spaces around the name are trimmed before saving | R1-e | tests/01-families.test.ts |
| R1-f single-word name is accepted | R1-f | tests/01-families.test.ts |
| R1-g name with spaces between words is accepted | R1-g | tests/01-families.test.ts |
| R1-h a non-string name is refused and nothing is saved | R1-h | tests/01-families.test.ts |
| R2-a CNIC 42101-1234567-1 is accepted | R2-a | tests/01-families.test.ts |
| R2-b CNIC with a 4-digit start is refused | R2-b | tests/01-families.test.ts |
| R2-c CNIC with a 6-digit middle is refused | R2-c | tests/01-families.test.ts |
| R2-d CNIC with a 2-digit end is refused | R2-d | tests/01-families.test.ts |
| R2-e CNIC with a letter is refused | R2-e | tests/01-families.test.ts |
| R3-a phone 03001234567 is accepted | R3-a | tests/01-families.test.ts |
| R3-b 10-digit phone is refused | R3-b | tests/01-families.test.ts |
| R3-c 12-digit phone is refused | R3-c | tests/01-families.test.ts |
| R3-d phone not starting with 03 is refused | R3-d | tests/01-families.test.ts |
| R3-e phone with a letter is refused | R3-e | tests/01-families.test.ts |
| R4-a Orangi is accepted | R4-a | tests/01-families.test.ts |
| R4-b Naya Nazimabad is accepted | R4-b | tests/01-families.test.ts |
| R4-c Karachi is refused | R4-c | tests/01-families.test.ts |
| R4-d lowercase orangi is refused | R4-d | tests/01-families.test.ts |
| R5-a 1 member is accepted | R5-a | tests/01-families.test.ts |
| R5-b 0 members is refused | R5-b | tests/01-families.test.ts |
| R5-c 20 members is accepted | R5-c | tests/01-families.test.ts |
| R5-d 21 members is refused | R5-d | tests/01-families.test.ts |
| R5-e 4.5 members is refused | R5-e | tests/01-families.test.ts |
| R6-a income 0 is accepted | R6-a | tests/01-families.test.ts |
| R6-b income 25000 is accepted | R6-b | tests/01-families.test.ts |
| R6-c income 25000.5 is refused | R6-c | tests/01-families.test.ts |
| R6-d income -1 is refused | R6-d | tests/01-families.test.ts |
| R7-a duplicate CNIC with another name is refused | R7-a | tests/01-families.test.ts |
| R7-b duplicate CNIC with spaces is refused | R7-b | tests/01-families.test.ts |
| R8-a 1 member at 8000 is eligible | R8-a | tests/01-families.test.ts |
| R8-b 1 member at 7999 is eligible | R8-b | tests/01-families.test.ts |
| R8-c 1 member at 8001 is review | R8-c | tests/01-families.test.ts |
| R8-d 1 member at 12000 is review | R8-d | tests/01-families.test.ts |
| R8-e 1 member at 12001 is not eligible | R8-e | tests/01-families.test.ts |
| R8-f 2 members at 16000 is eligible | R8-f | tests/01-families.test.ts |
| R8-g 2 members at 16001 is review | R8-g | tests/01-families.test.ts |
| R8-h 3 members at 36000 is review | R8-h | tests/01-families.test.ts |
| R8-i 3 members at 36001 is not eligible | R8-i | tests/01-families.test.ts |
| R8-j 4 members at 24000 is eligible | R8-j | tests/01-families.test.ts |
| R8-k 4 members at income 0 is eligible | R8-k | tests/01-families.test.ts |
| R8-l 2 members at 8001 is eligible (Rs 4,000.50 each) | R8-l | tests/01-families.test.ts |
| R9-a maskCnic returns 42101-*******-1 | R9-a | tests/01-families.test.ts |
| R9-b the list shows only the masked CNIC | R9-b | tests/01-families.test.ts |
| R10-a invalid members saves nothing | R10-a | tests/01-families.test.ts |
| R10-b two bad fields show one message and save nothing | R10-b | tests/01-families.test.ts |

## 7. Risks
- A non-string name would throw on `.trim()`. Check `typeof name === "string"` first and return the name error.
- A digits-only name must be refused, but mixed text such as `Ali Khan123` must be accepted. Test for at least one letter, not a length or digit check.
- Threshold mistakes at Rs 8,000 and Rs 12,000. Compare with multiplication (`income <= 8000 * members`) instead of division to avoid floating-point errors.
- Masking off by one star. Test the exact string `42101-*******-1`.
- Duplicate check must run on the trimmed CNIC, or a spaced copy creates a second family.
- A failed registration must not save a partial family (R10). Validate everything before adding to the list.
- Two desks sharing data if the data sits at module level. Keep it inside `createRationDesk`.
- The screen accidentally showing a full CNIC. Render only the masked value.
- `createRationDesk(saved)` may receive old or incomplete data. Start from defaults and merge the saved data.
