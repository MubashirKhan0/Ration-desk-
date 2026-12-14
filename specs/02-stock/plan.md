# Plan: Stock

- Spec: specs/02-stock/spec.md

> A plan says HOW. Do not add new rules here. If a rule is missing, add it to the spec first.

## 1. Approach
Build the stock rules in `lib/ration-desk.ts` and keep them inside `createRationDesk`, so each desk has its own five items. Write the 25 tests first (one per acceptance criterion), then build the stock state, `addStock`, `packageFor` and `getLowStockItems`. The page only collects the item and quantity, calls the rules, and saves `getData()` in the browser. Stock is saved with the families, so a page refresh keeps it.

## 2. Files
| File | New or changed | What it does |
|---|---|---|
| lib/ration-desk.ts | changed | stock state, `addStock`, `getStock`, `getLowStockItems`, `packageFor`; safe loading and saving of stock |
| tests/02-stock.test.ts | new | 25 tests, one for every acceptance criterion |
| app/stock/page.tsx | new | add-stock form, stock table with units, low-stock warnings and the package guide |
| app/page.tsx | changed | home link to the Stock page |
| app/globals.css | changed | small styles for the stock table and the low-stock warning |

## 3. Data
```
{
  families: [
    { name: "Ayesha Khan", cnic: "42101-1234567-1", phone: "03001234567",
      area: "Orangi", members: 4, income: 20000, status: "eligible" }
  ],
  stock: { flour: 25, rice: 0, sugar: 0, oil: 0, daal: 0 }
}
```
- `stock` is stored inside `createRationDesk` in a closure, next to `families`. Two desks never share stock.
- A new desk starts with `{ flour: 0, rice: 0, sugar: 0, oil: 0, daal: 0 }`.
- Saved stock is merged over those defaults. Only whole numbers of 0 or more are kept; a missing, negative or non-number value becomes 0, so saved data can never show stock below 0.
- `getStock()` returns a copy, so a caller cannot change the saved stock by editing the returned object.
- No stock history, batches or expiry dates are stored in this feature.

## 4. Functions
| Function | Input | Output | Rules |
|---|---|---|---|
| packageFor(members) | family size | `Record<Item, number>` for the Small or Large package | R13 |
| addStock(item, quantity) | item text, quantity number | `{ ok: true }` or `{ ok: false, error }` | R11, R12, R15 |
| getStock() | none | `Record<Item, number>` copy of all five items | R11, R15 |
| getLowStockItems() | none | items with stock 10 or less, in `ITEMS` order | R14 |
| createRationDesk(saved?) | optional saved data | a desk with its own stock, restored from the saved data | R11, R15 |
| getData() | none | `{ families, stock }` for the page to save | R11, R15 |

- `addStock` checks the item first, then the quantity. The item must be one of `ITEMS`; an unknown item such as `milk` is refused. The quantity must pass `Number.isInteger(quantity) && quantity > 0`. A refused add changes no stock.
- `packageFor` returns the five quantities from the spec: 1–4 members get flour 10, rice 5, sugar 2, oil 2, daal 2; 5–20 members get flour 20, rice 10, sugar 4, oil 4, daal 4. Build it from one table keyed by `ITEMS`, and reuse it in Feature 3 instead of retyping the numbers.
- `getLowStockItems` includes every item where `stock[item] <= 10`, in the order of `ITEMS`, and returns an empty list when all items are above 10.
- R15: Feature 2 has no way to reduce stock. `addStock` only adds, and loading saved data clamps anything invalid to 0. Distribution (Feature 3) must check the package before taking any stock.
- Trim the item text before matching. Do not trim or round the quantity; a decimal such as `1.5` is refused.

## 5. Screens
One Stock page:
- An add form with an item dropdown of the five items, a quantity field (whole number, minimum 1), and an Add button.
- After submit, show either a clear error or a short success message such as `Added 10 flour.`
- A stock table with the five items, their stock and unit (kg or litres). Show a visible low-stock warning next to every item at 10 or less.
- A small package guide showing the Small and Large quantities, so the volunteer can see what a family of a given size will receive.
- A Home link. The page saves the desk data after each add, so a refresh keeps the stock. Full CNICs are never shown here.

## 6. Test plan
All tests go in `tests/02-stock.test.ts`. Each acceptance criterion has its own test.

| Test name | Checks criterion | Test file |
|---|---|---|
| R11-a: a new desk starts with all five items at 0 | R11-a | tests/02-stock.test.ts |
| R11-b: the stock list shows the five items with their units | R11-b | tests/02-stock.test.ts |
| R11-c: adding milk is refused and saves nothing | R11-c | tests/02-stock.test.ts |
| R12-a: adding 25 kg of flour to 0 makes 25 | R12-a | tests/02-stock.test.ts |
| R12-b: adding 10 kg of flour to 25 makes 35 | R12-b | tests/02-stock.test.ts |
| R12-c: adding 1 is accepted at the minimum | R12-c | tests/02-stock.test.ts |
| R12-d: adding 0 is refused at just below the minimum | R12-d | tests/02-stock.test.ts |
| R12-e: adding 2 is accepted just above the minimum | R12-e | tests/02-stock.test.ts |
| R12-f: adding -1 is refused | R12-f | tests/02-stock.test.ts |
| R12-g: adding 1.5 is refused | R12-g | tests/02-stock.test.ts |
| R12-h: adding text `five` is refused | R12-h | tests/02-stock.test.ts |
| R13-a: 1 member gets the Small package | R13-a | tests/02-stock.test.ts |
| R13-b: 4 members get the Small package | R13-b | tests/02-stock.test.ts |
| R13-c: 5 members get the Large package | R13-c | tests/02-stock.test.ts |
| R13-d: 20 members get the Large package | R13-d | tests/02-stock.test.ts |
| R14-a: stock 10 warns at the limit | R14-a | tests/02-stock.test.ts |
| R14-b: stock 9 warns just below the limit | R14-b | tests/02-stock.test.ts |
| R14-c: stock 11 does not warn just above the limit | R14-c | tests/02-stock.test.ts |
| R14-d: flour 10 and rice 4 both warn | R14-d | tests/02-stock.test.ts |
| R14-e: all items 11 or more show no warning | R14-e | tests/02-stock.test.ts |
| R14-f: all items 0 show all five warnings | R14-f | tests/02-stock.test.ts |
| R15-a: a refused add of 0 leaves flour at 0, not negative | R15-a | tests/02-stock.test.ts |
| R15-b: a new desk never shows negative stock | R15-b | tests/02-stock.test.ts |
| R15-c: after an accepted add every item is 0 or more | R15-c | tests/02-stock.test.ts |
| R15-d: a refused package takes nothing and leaves no item below 0 | R15-d | tests/02-stock.test.ts |

## 7. Risks
- Off-by-one at the warning limit. Test stock 9, 10 and 11 so exactly 10 warns and 11 does not.
- A decimal such as `1.5` could slip through a simple `> 0` check. Check `Number.isInteger` as well.
- A refused add must change nothing. Validate the item and quantity before touching the stock object.
- Old saved data has no `stock` field. Merge over the all-zero defaults and clamp bad values to 0.
- Stock at module level would make two desks share it. Keep it inside `createRationDesk`.
- `getStock()` returning the internal object lets a caller change stock without `addStock`. Return a copy.
- The package boundary is easy to move. Test 4 members (Small) and 5 members (Large) explicitly.
- The page must save after every add, or a refresh loses the new stock. Test by reloading saved data into a new desk.
- R15-d cannot fully run until distribution exists (Feature 3). In this feature its test uses a refused take and checks that stock is unchanged and never negative; the same guard is extended with a real unfillable package in Feature 3.
- Retyping package numbers in the page or in Feature 3 can drift from the spec. Keep one `packageFor` table in `lib/ration-desk.ts`.
