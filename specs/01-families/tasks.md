# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [x] 1 (R1, R5, R6): Write failing tests for name, members and income (17 tests) | Files: tests/01-families.test.ts | Done when: `npm test` runs and the new tests fail
- [x] 2 (R2, R3): Write failing tests for CNIC and phone (10 tests) | Files: tests/01-families.test.ts | Done when: the new tests fail
- [x] 3 (R4, R9): Write failing tests for area and CNIC masking (6 tests) | Files: tests/01-families.test.ts | Done when: the new tests fail
- [x] 4 (R7, R10): Write failing tests for duplicate CNIC and nothing-saved on error (4 tests) | Files: tests/01-families.test.ts | Done when: the new tests fail
- [x] 5 (R8): Write failing tests for the twelve status boundaries, including income 0 and no rounding (12 tests) | Files: tests/01-families.test.ts | Done when: the new tests fail
- [x] 6 (R9): Build `maskCnic` | Files: lib/ration-desk.ts | Done when: R9 tests pass
- [x] 7 (R7): Build `createRationDesk`, `getData` and `getFamily`, with data kept in a closure, safe defaults for later-feature methods, and an empty family list for a new desk | Files: lib/ration-desk.ts | Done when: the contract compiles and two new desks have separate empty data
- [x] 8 (R1–R6, R8, R10): Build `registerFamily`: check the name is a string with at least one letter, trim inputs, validate in field order, calculate the status and save only when every check passes | Files: lib/ration-desk.ts | Done when: R1–R6, R8 and R10 tests pass, and a digits-only name shows "Family head name must contain valid text."
- [x] 9 (R7): Add the duplicate CNIC check to `registerFamily` | Files: lib/ration-desk.ts | Done when: R7 tests pass
- [x] 10 (R1–R9): Build the Families page form and the masked family list | Files: app/families/page.tsx, app/page.tsx, app/globals.css | Done when: registering by hand works and no full CNIC is visible
- [x] 11: Save the desk data in the browser and load it again on visit | Files: app/families/page.tsx | Done when: families stay after a page refresh
- [x] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: all 49 tests pass and both commands are green
