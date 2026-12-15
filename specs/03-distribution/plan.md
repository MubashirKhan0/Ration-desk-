# Plan: Distribution

- Spec: specs/03-distribution/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build `distribute` in `lib/ration-desk.ts` as one function that checks a family in a fixed order and changes nothing when it refuses. Keep successful distributions in a closure list, check stock for all five items before taking any, and make the slip number from the date plus the count of earlier slips on that date. Write the 26 tests first (one per acceptance criterion), then build the checks, the stock reduction and the slip. The page only collects the CNIC and date, calls the rule and saves the desk data in the browser.

Feature 2 Stock must be built first: distribution reads `getStock`, reduces stock, and reuses the package sizes. The current `lib/ration-desk.ts` still has the stock stubs, so the distribution tests cannot pass until those are replaced.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | `distribute`, distribution list, date and 30-day checks, package lookup, stock reduction, slip numbers; `getData` includes distributions |
| tests/03-distribution.test.ts | new | 26 tests, one for every acceptance criterion |
| app/distribution/page.tsx | new | CNIC and date form, refusal message and the finished slip |
| app/page.tsx | changed | home link to the Distribution page |
| app/globals.css | changed | small style for the visible slip |

## 3. Data
```
{
  families: [
    { name: "Ayesha Khan", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ],
  stock: { flour: 15, rice: 5, sugar: 3, oil: 3, daal: 3 },
  distributions: [
    {
      slip: "2026-12-14-001",
      cnic: "42101-1234567-1",
      name: "Ayesha Khan",
      area: "Orangi",
      date: "2026-12-14",
      packageSize: "Small",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 }
    }
  ]
}
```
- `distributions` holds only successful rations. A refusal adds no record.
- The latest `date` for a CNIC drives the 30-full-day wait. The latest date is used, not the last record added, because a past date can be entered for late entry.
- The next slip is the count of distributions with the same `date`, plus one, padded to three digits.
- Saved distributions are filtered on load: keep only records with a valid slip, CNIC, date, package size and five whole-number amounts. Bad saved data must not crash the desk.
- `getData()` returns copies of the families, stock and distributions, so the page can save all three.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| distribute(cnic, date) | CNIC text, date text | `{ ok: true, slip, package }` or `{ ok: false, error }` | R16–R21 |
| packageFor(members) | family size | the Small or Large package amounts | R19 |
| createRationDesk(saved?) | optional saved data | a desk with its own distributions, restored from saved data | R18, R21 |
| getData() | none | `{ families, stock, distributions }` | R18, R21 |

- Check in this order and stop at the first problem: registered CNIC → eligible status → real date and not in the future → 30-full-day wait → enough stock.
- `distribute` trims the CNIC before the lookup. A CNIC that is not registered is refused before any other check.
- Review and not-eligible families get their own clear messages. A review family is never given ration in this version.
- A date must be `YYYY-MM-DD` and a real calendar date. Compare it with today's date as a string; a date greater than today is future and is refused.
- The wait is measured in whole days between the latest successful date for that CNIC and the new date. A gap of 30 or less is refused; 31 or more is accepted. A negative gap (a past date before the latest ration) is also refused.
- `packageFor` returns Small for 1–4 members and Large for 5–20 members, built from one table keyed by `ITEMS`. Reuse the table from Feature 2 if it exists.
- Before taking stock, check all five items against the package. If any item is short, return an error and change nothing. Only after every item passes, subtract all five and add the distribution record.
- Build the slip as `date + "-" + String(sameDateCount + 1).padStart(3, "0")`. A refused attempt adds no record, so it does not move the sequence.
- The slip shown to the volunteer is assembled from the saved family (`getFamily`), the entered date, `packageFor` and the package returned by `distribute`. The page masks the CNIC; the rules never return it for display.
- Keep the distribution list inside `createRationDesk`. Two desks must not share slips or distributions.

## 5. Screens
One Distribution page:
- A CNIC field and a date field. The date defaults to today.
- A Give ration button.
- On a refusal, show the clear message from the rule and no slip, and leave the form values in place so the volunteer can fix them.
- On success, show the slip on screen: slip number, family name, masked CNIC, area, date, package size (Small or Large) and the five amounts.
- Keep the full CNIC out of the slip and the page; use `maskCnic`.
- Save the desk data after every successful ration, so stock, the 30-day wait and the next slip survive a refresh.
- A Home link.

## 6. Test plan
All tests go in `tests/03-distribution.test.ts`. Each acceptance criterion has its own test.

| Test name | Checks criterion | Test file |
|---|---|---|
| R16-a: an eligible family gets ration and a slip | R16-a | tests/03-distribution.test.ts |
| R16-b: a review family is refused and nothing changes | R16-b | tests/03-distribution.test.ts |
| R16-c: a not-eligible family is refused and nothing changes | R16-c | tests/03-distribution.test.ts |
| R17-a: an unregistered CNIC is refused and nothing changes | R17-a | tests/03-distribution.test.ts |
| R17-b: a registered CNIC is not refused as unregistered | R17-b | tests/03-distribution.test.ts |
| R18-a: 29 days after the last ration is refused (just below) | R18-a | tests/03-distribution.test.ts |
| R18-b: 30 days after the last ration is refused (at the limit) | R18-b | tests/03-distribution.test.ts |
| R18-c: 31 days after the last ration is accepted (just above) | R18-c | tests/03-distribution.test.ts |
| R18-d: a family that never got ration is accepted | R18-d | tests/03-distribution.test.ts |
| R18-e: a second ration on the same date is refused | R18-e | tests/03-distribution.test.ts |
| R18-f: a future date is refused | R18-f | tests/03-distribution.test.ts |
| R18-g: a past date is accepted for late entry | R18-g | tests/03-distribution.test.ts |
| R19-a: exactly enough stock for a Small package is accepted | R19-a | tests/03-distribution.test.ts |
| R19-b: one flour short refuses the Small package and changes nothing | R19-b | tests/03-distribution.test.ts |
| R19-c: one flour above the need is accepted and leaves 1 | R19-c | tests/03-distribution.test.ts |
| R19-d: exactly enough stock for a Large package is accepted | R19-d | tests/03-distribution.test.ts |
| R19-e: one daal short refuses the Large package and changes nothing | R19-e | tests/03-distribution.test.ts |
| R20-a: a Small ration reduces all five items | R20-a | tests/03-distribution.test.ts |
| R20-b: a Large ration reduces all five items | R20-b | tests/03-distribution.test.ts |
| R20-c: a Small ration can bring all five items to 0 | R20-c | tests/03-distribution.test.ts |
| R20-d: two rations on the same date reduce stock one after the other | R20-d | tests/03-distribution.test.ts |
| R21-a: the first slip of a date is 2026-12-14-001 | R21-a | tests/03-distribution.test.ts |
| R21-b: the second slip of the same date is 2026-12-14-002 | R21-b | tests/03-distribution.test.ts |
| R21-c: the next date starts again at 2026-12-15-001 | R21-c | tests/03-distribution.test.ts |
| R21-d: the slip shows the family, masked CNIC, area, date, package and amounts | R21-d | tests/03-distribution.test.ts |
| R21-e: a refused ration uses no slip number | R21-e | tests/03-distribution.test.ts |

## 7. Risks
- The current `lib/ration-desk.ts` still has the Feature 2 stock stubs. The distribution tests seed stock with `addStock`; build Stock first or every R19/R20 test fails for the wrong reason.
- Date math can be off by one through time zones. Compare date-only values and measure whole days from the date parts, not from the current clock time.
- “Today” changes the future-date tests. Use Vitest fake timers (`vi.setSystemTime`) and restore real timers after each test.
- Day 30 must be refused and day 31 accepted. Test 29, 30 and 31 explicitly.
- A past date entered after a later ration must be refused; use the latest date, not the last record added.
- A refusal must not change stock, add a distribution or move the slip number. Check every condition before touching stock or the list.
- Checking and reducing stock in separate loops can take a partial package. Check all five first, then subtract all five.
- Counting slips by `date` is the source of truth. A separate counter can drift when saved data is old or when a refusal happens.
- Old saved data may have no `distributions`. Start from an empty list and keep only valid records.
- Two desks sharing distributions if the list sits at module level. Keep it inside `createRationDesk`.
- The screen could show the full CNIC from `getFamily`. Render only `maskCnic(family.cnic)`.
- A package amount copied into the page can drift from the rule. Use `packageFor` for the slip display too.
