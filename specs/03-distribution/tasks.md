# Tasks: Distribution

- Plan: specs/03-distribution/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

> Prerequisite: Feature 2 Stock must be built first (`addStock`, `getStock`, saved stock and `packageFor`). The current `lib/ration-desk.ts` still has the stock stubs, so the R19/R20 tests cannot pass until Stock is done.

- [x] 1 (R16, R17): Write failing tests for eligible, review, not-eligible and unregistered families (5 tests) | Files: tests/03-distribution.test.ts | Done when: `npm test` runs and the new tests fail
- [x] 2 (R18): Write failing tests for 29, 30 and 31 days, never rationed, same date, future date and past date (7 tests) | Files: tests/03-distribution.test.ts | Done when: the new tests fail
- [x] 3 (R19): Write failing tests for Small and Large packages: exactly enough, one short, one above (5 tests) | Files: tests/03-distribution.test.ts | Done when: the new tests fail
- [x] 4 (R20): Write failing tests for stock reduction: Small, Large, reaching 0, and two rations in a row (4 tests) | Files: tests/03-distribution.test.ts | Done when: the new tests fail
- [x] 5 (R21): Write failing tests for the first and second slip of a date, the daily reset, the slip fields, and a refusal using no number (5 tests) | Files: tests/03-distribution.test.ts | Done when: the new tests fail
- [x] 6 (R16, R17, R18): Build the distribution list and safe loading, then the checks in order: registered CNIC → eligible status → real non-future date → 30-full-day wait; every refusal changes nothing | Files: lib/ration-desk.ts | Done when: R16, R17 and R18 tests pass
- [x] 7 (R19, R20): Build `packageFor` and the all-five stock check, then subtract the package only after every item is enough; stock never goes below 0 | Files: lib/ration-desk.ts | Done when: R19 and R20 tests pass
- [x] 8 (R21): Build the date + daily sequence slip number, save each successful distribution, and include distributions in `getData` | Files: lib/ration-desk.ts | Done when: R21 tests pass
- [x] 9 (R16–R21): Build the Distribution page: CNIC, date (today by default), Give ration button, refusal message and the visible slip with masked CNIC and amounts | Files: app/distribution/page.tsx, app/page.tsx, app/globals.css | Done when: giving ration by hand works, a refusal shows a clear message, and no full CNIC is visible
- [x] 10 (R18, R20, R21): Save the desk data after each successful ration and load it again on visit, so stock, the 30-day wait and the next slip survive a refresh | Files: app/distribution/page.tsx | Done when: a reload keeps the stock and the wait, and the next slip on the same date continues the sequence
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: all 26 new tests pass, the existing tests still pass, and the build is green
