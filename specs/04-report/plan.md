# Plan: Monthly Report

- Spec: specs/04-report/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build `getMonthlyReport(month)` in `lib/ration-desk.ts` as a read-only function over the saved families and distributions. Filter distributions by the month prefix, count distinct CNICs, add each record's package to the item totals, add its area to the area totals, and build the not-served list from eligible families with no record in the month. Add `getMonthlyDistributions(month)` so the CSV can list the month's successful rations. Put the month checks and the CSV text in a small pure `lib/report.ts` so the page and the tests share one version of the rules without React. Write the 33 tests first (one per acceptance criterion), then build the counts, the not-served list, the page and the CSV download. The page only reads saved data and downloads the month's rows and totals; it never writes anything.

Features 1–3 are already built. The current `getMonthlyReport` is a stub that always returns zeros, so every R22–R26 test fails until it is replaced.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | real `getMonthlyReport`: month filter, distinct family count, area counts, item totals and the not-served list; `getMonthlyDistributions` for the CSV rows; saved distributions must have a known area |
| lib/report.ts | new | pure helpers: current month, real-month check, refusal message, CSV text (family rows plus totals) and CSV file name |
| tests/04-report.test.ts | new | 33 tests, one for every acceptance criterion |
| app/report/page.tsx | new | month picker, summary, area table, item table, not-served list and CSV download |
| app/page.tsx | changed | home link to the Report page |
| app/globals.css | changed | small styles for the report tables and the download button |

## 3. Data
The report adds no saved data. It reads the data already saved by Families, Stock and Distribution:
```
{
  families: [
    { name: "Ayesha Khan", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" },
    { name: "Farah Bibi", cnic: "42101-5678901-5", phone: "03005678901",
      area: "Naya Nazimabad", members: 2, income: 16000, status: "eligible" }
  ],
  stock: { flour: 15, rice: 5, sugar: 3, oil: 3, daal: 3 },
  distributions: [
    { slip: "2026-12-01-001", cnic: "42101-1234567-1", name: "Ayesha Khan",
      area: "Orangi", date: "2026-12-01", packageSize: "Small",
      package: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 } }
  ]
}
```
What `getMonthlyReport("2026-12")` returns for the data above:
```
{
  familiesServed: 1,
  byArea: { "Naya Nazimabad": 0, Orangi: 1, Korangi: 0, Lyari: 0, Malir: 0 },
  stockUsed: { flour: 10, rice: 5, sugar: 2, oil: 2, daal: 2 },
  notServed: ["42101-5678901-5"]
}
```
- `notServed` holds CNICs because that is the fixed contract shape. The page looks each one up with `getFamily` and shows the name, `maskCnic(cnic)` and area. The CSV lists only the served families, and every family row carries the masked CNIC, never the full CNIC.
- `byArea` and `stockUsed` always contain all five keys, zero when nothing was used.
- A family counts once even if the saved data holds two slips for it in the same month.
- The report never changes families, stock or distributions.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| getMonthlyReport(month) | month text like `2026-12` | `{ familiesServed, byArea, stockUsed, notServed }` | R22–R25 |
| getMonthlyDistributions(month) | month text like `2026-12` | the month's successful distributions, in saved order | R26 |
| currentMonth(now?) | optional date | the current month as `YYYY-MM` | R22 |
| isRealMonth(month) | month text | true when it is a real `YYYY-MM` month | R22 |
| monthError(month, now?) | month text, optional date | a clear message, or `null` when the month can be reported | R22 |
| reportFileName(month) | month text | `ration-report-2026-12.csv` | R26 |
| reportToCsv(month, report, rows) | month text, report, month's distributions | the CSV text: one family row per distribution, then the item totals | R26 |

- `getMonthlyReport` trims the month and returns the empty report (0 families, every area 0, every item 0, empty list) when `monthError` is not `null`, including a malformed or future month.
- A distribution belongs to the month when its saved date starts with `month + "-"`. Both the first and the last day belong to the month; the day before and the day after do not.
- `familiesServed` is the size of a set of the CNICs of the records in the month, so one family is counted once.
- `byArea` starts with all five areas at 0 and adds 1 for each record in the month. Every saved distribution must have an area from `AREAS`; tighten the saved-data check so an unknown area cannot break the total.
- `stockUsed` starts with all five items at 0 and adds `record.package[item]` for each record in the month. Only successful distributions are saved, so refusals add nothing.
- `notServed` is built from `families` in their saved order: keep a family when its status is `eligible` and its CNIC is not in the month's served set, and return its CNIC. No registration date is stored, so a family registered later still appears for an earlier month.
- `currentMonth` uses local date parts, like the Distribution page's today value, so the default month matches the volunteer's calendar.
- `isRealMonth` accepts only four digits, a dash and `01` to `12`. `monthError` first rejects a malformed month, then rejects a month greater than `currentMonth`; both messages are clear and shown by the page.
- `reportToCsv` builds the fixed order from the spec: the month, families served, a header row, one row for every distribution in the month (slip, date, family name, masked CNIC, area, package size and the five item amounts), then the item totals with units. Rows are sorted by date and then by slip number, so the oldest date comes first. Lines are joined with `\n`, values are plain whole numbers, and a value with a comma, quote or line break is wrapped in double quotes. The CSV never contains a full CNIC.
- The page calls `monthError` before showing a report or downloading. On an error it shows the message and no report and no download.

## 5. Screens
One Report page:
- A month field (`YYYY-MM`), defaulting to the current month, that changes the whole report when changed.
- A summary: families served and families not served for the month.
- A table of all five areas with the families served in each, fixed order, zeros included.
- A table of all five items with the amount used, labels and units (Flour (kg), Rice (kg), Sugar (kg), Oil (litres), Daal (kg)), zeros included.
- A not-served list with family name, masked CNIC and area, in registration order. When it is empty, show "None".
- A Download CSV button that downloads `ration-report-YYYY-MM.csv` with one row per served family and the monthly item totals, matching the screen. Every family row shows the masked CNIC, never the full CNIC, and the not-served list and area summary stay on the screen only.
- A clear message for a malformed or future month, with no report and no download.
- A Home link. The page is read-only and never shows a full CNIC.

## 6. Test plan
All tests go in `tests/04-report.test.ts`. Each acceptance criterion has its own test. The tests build a desk, register families, add stock, give ration on fixed dates, then call `getMonthlyReport`; the month and CSV helpers are tested directly with a fixed date.

| Test name | Checks criterion | Test file |
|---|---|---|
| R22-a: a November ration is outside the December report | R22-a | tests/04-report.test.ts |
| R22-b: December 1 and December 31 are both counted | R22-b | tests/04-report.test.ts |
| R22-c: a January 1 ration is outside the December report | R22-c | tests/04-report.test.ts |
| R22-d: a month with no ration shows 0 families | R22-d | tests/04-report.test.ts |
| R22-e: one family with one slip counts once | R22-e | tests/04-report.test.ts |
| R22-f: the report opens on the current month | R22-f | tests/04-report.test.ts |
| R22-g: the malformed month 2026-13 is refused | R22-g | tests/04-report.test.ts |
| R22-h: the future month 2027-01 is refused | R22-h | tests/04-report.test.ts |
| R22-i: a malformed month gives the empty report | R22-i | tests/04-report.test.ts |
| R23-a: all five areas are shown, including zeros | R23-a | tests/04-report.test.ts |
| R23-b: one area has 1 and the other four have 0 | R23-b | tests/04-report.test.ts |
| R23-c: an empty month shows every area 0 | R23-c | tests/04-report.test.ts |
| R23-d: the area counts add up to the families served | R23-d | tests/04-report.test.ts |
| R23-e: a ration outside the month is not counted in its area | R23-e | tests/04-report.test.ts |
| R24-a: a Small package adds its five amounts | R24-a | tests/04-report.test.ts |
| R24-b: a Small and a Large package add together | R24-b | tests/04-report.test.ts |
| R24-c: an empty month shows every item 0 | R24-c | tests/04-report.test.ts |
| R24-d: last month's ration is not counted in this month | R24-d | tests/04-report.test.ts |
| R24-e: a refused ration adds no item amount | R24-e | tests/04-report.test.ts |
| R25-a: a served family is not listed and an unserved one is | R25-a | tests/04-report.test.ts |
| R25-b: the list is empty when every eligible family was served | R25-b | tests/04-report.test.ts |
| R25-c: the list follows registration order | R25-c | tests/04-report.test.ts |
| R25-d: review and not-eligible families are never listed | R25-d | tests/04-report.test.ts |
| R25-e: exactly Rs 8,000 per person is listed; Rs 8,001 is not | R25-e | tests/04-report.test.ts |
| R25-f: last month's ration does not remove a family from the list | R25-f | tests/04-report.test.ts |
| R25-g: the list shows the masked CNIC, not the full CNIC | R25-g | tests/04-report.test.ts |
| R25-h: a January ration leaves the family on the December list | R25-h | tests/04-report.test.ts |
| R26-a: the December CSV has two family rows and the month totals | R26-a | tests/04-report.test.ts |
| R26-b: an empty month CSV has no family rows and zero totals | R26-b | tests/04-report.test.ts |
| R26-c: every family row shows the masked CNIC only | R26-c | tests/04-report.test.ts |
| R26-d: a future month is refused before download | R26-d | tests/04-report.test.ts |
| R26-e: a malformed month is refused before download | R26-e | tests/04-report.test.ts |
| R26-f: the CSV totals equal the screen and the family rows | R26-f | tests/04-report.test.ts |

## 7. Risks
- Month filtering with a `Date` object can be off by one through time zones. Match the saved `YYYY-MM-DD` text prefix instead.
- `2026-13` must fail the real-month check before the future comparison; otherwise it is treated as a future month by accident. Test it on its own.
- “Current month” changes with the clock. Use Vitest fake timers (`vi.setSystemTime`) in the R22/R26 month tests and restore real timers after each test.
- Counting slips instead of distinct families makes R22 too high. Use a set of CNICs, and test two slips for one family if the data allows it.
- `notServed` must use the families' current status and their saved order. No registration date is stored; the client accepted that a family registered later appears for an earlier month.
- The saved-data check for distributions currently accepts any area text. An unknown area would not match any of the five keys and would break the “areas add up” rule. Require an area from `AREAS` on load.
- The page could render the raw CNICs in `notServed`. Always pass them through `maskCnic`, and never show the full CNIC.
- The CSV could leak a full CNIC. Build every family row with `maskCnic` and test the exact text.
- The CSV format can drift from the screen if the CSV totals are computed twice. Build the row totals from `report.stockUsed` and test the exact text; the family rows come from `getMonthlyDistributions`.
- An empty month must still show all five areas and all five items as 0, not hide them.
- The default month is computed in the browser after mount, so server and client do not disagree. Do not read `window` or the clock during the first render.
- A downloaded file needs a temporary link and a Blob URL. Revoke the URL after the click so the browser does not keep it.
- The report must stay read-only. Do not call `save` or any desk action from the page; `getMonthlyReport` returns copies and changes nothing.
- A malformed or future month still gets an empty report from the rules. The page must show the clear message instead of that empty report, and must not offer the CSV.
- Two desks must not share report data. The report reads the desk instance created from saved data; no module-level list.
