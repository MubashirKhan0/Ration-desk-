# Tasks: Stock

- Plan: specs/02-stock/plan.md

> Each task takes 30 minutes or less. Write tests before code. Tick [x] only when the check passes.

- [ ] 1 (R11, R13): Write failing tests for the five items, the all-zero start, units, the unknown item `milk`, and both package sizes (7 tests) | Files: tests/02-stock.test.ts | Done when: `npm test` runs and the new tests fail
- [ ] 2 (R12): Write failing tests for adding stock: 25 then 10, the 1/0/2 minimum boundary, and -1, 1.5 and text `five` (8 tests) | Files: tests/02-stock.test.ts | Done when: the new tests fail
- [ ] 3 (R14): Write failing tests for low-stock warnings: stock 10, 9 and 11, two low items, no low items, and all five at 0 (6 tests) | Files: tests/02-stock.test.ts | Done when: the new tests fail
- [ ] 4 (R15): Write failing tests for stock never below 0: a refused add, a new desk, an accepted add, and a refused package take (4 tests) | Files: tests/02-stock.test.ts | Done when: the new tests fail
- [ ] 5 (R11, R12, R15): Build the stock state inside `createRationDesk`: all five items start at 0, saved stock loads safely, `getStock` returns a copy, `getData` includes stock, and `addStock` validates the item and whole quantity then adds | Files: lib/ration-desk.ts | Done when: R11, R12 and R15 tests pass
- [ ] 6 (R13): Build `packageFor` for the Small (1–4 members) and Large (5–20 members) packages, built from one table keyed by `ITEMS` | Files: lib/ration-desk.ts | Done when: R13 tests pass
- [ ] 7 (R14): Build `getLowStockItems` for items with stock 10 or less, in `ITEMS` order | Files: lib/ration-desk.ts | Done when: R14 tests pass
- [ ] 8 (R11, R12, R14, R15): Build the Stock page: five items with units, low-stock warnings, add form and package guide | Files: app/stock/page.tsx, app/page.tsx, app/globals.css | Done when: adding stock by hand works, warnings show at 10 or less, and a bad item or quantity is refused with a clear message
- [ ] 9 (R11, R15): Save the desk data after each add and load it again on visit, so stock survives a refresh and matches on both pages | Files: app/stock/page.tsx | Done when: stock stays after a page refresh and a new desk built from `getData()` shows the same stock
- [ ] Last: run `npm test` and `npm run build`, set the spec status to Done | Done when: all 25 new tests pass, the existing 51 tests still pass, and the build is green
