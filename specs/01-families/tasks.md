# Tasks: Families

- Plan: specs/01-families/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R2, R3, R4, R9): Write failing tests for CNIC, phone, area and CNIC masking | Files: tests/01-families.test.ts | Done when: `npm test` runs and the new tests fail
- [ ] 2 (R1, R5, R6, R7): Write failing tests for name, members, income and duplicate CNIC | Files: tests/01-families.test.ts | Done when: the new tests fail for the right reason
- [ ] 3 (R8, R10): Write failing tests for the three statuses, the boundaries and nothing-saved on error | Files: tests/01-families.test.ts | Done when: the new tests fail
- [ ] 4 (R9): Build `maskCnic` | Files: lib/ration-desk.ts | Done when: the mask tests pass with exactly `42101-*******-1`
- [ ] 5 (R7): Build `createRationDesk`, `getData` and `getFamily`, with data kept in a closure and safe defaults for later-feature methods | Files: lib/ration-desk.ts | Done when: `getFamily` tests pass, two desks do not share data, and the contract compiles
- [ ] 6 (R1–R8, R10): Build `registerFamily`: trim inputs, validate in field order, check duplicates, calculate status, and save only when every check passes | Files: lib/ration-desk.ts | Done when: validation, duplicate and boundary tests all pass and invalid input saves nothing
- [ ] 7 (R1–R9): Build the Families page form and the masked family list | Files: app/families/page.tsx, app/page.tsx, app/globals.css | Done when: registering by hand works and no full CNIC is visible
- [ ] 8: Save the desk data in the browser and load it again on visit | Files: app/families/page.tsx | Done when: families stay after a page refresh
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: both are green
