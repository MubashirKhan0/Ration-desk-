# Spec: Stock

- Feature: 02 Stock
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Volunteers cannot see how much ration is left, so stock runs out without warning. They need to add stock when it arrives and see a clear warning before an item finishes. This feature only tracks stock; giving ration is Feature 3.

## 2. User stories
- As a volunteer, I want to add the stock that arrives, so that the desk knows how much ration we have.
- As a volunteer, I want to see a warning when an item is running low, so that we can buy more before it finishes.
- As a volunteer, I want to see the package for a family's size, so that I know what a family will receive on distribution day.

## 3. Rules
- R11: The desk keeps exactly five items: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). Every item starts at 0. No other item can be stocked.
- R12: A volunteer adds stock when it arrives. The quantity must be a whole number greater than 0. An add is for one item at a time. A refused add changes no stock.
- R13: Each family gets a package based on its size. A family of 1 to 4 members gets the Small package: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg. A family of 5 to 20 members gets the Large package: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R14: An item is running low when its stock is 10 units or less. The desk shows a warning for every low item, so the volunteer can restock before it finishes. An item above 10 does not warn.
- R15: Stock can never go below 0. Feature 2 only adds stock, so an accepted add never reduces an item. This rule also guards later features that take stock: any action that would make an item negative must be refused and change nothing.

## 4. Acceptance criteria
- R11-a: Given a new desk, when the volunteer opens the stock screen, then flour, rice, sugar, oil and daal each show 0.
- R11-b: Given the stock screen, when the item list is shown, then the items and units are exactly flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg).
- R11-c: Given the volunteer tries to add stock for `milk`, when the add is submitted, then it is refused and no stock is saved.
- R12-a: Given flour is 0, when the volunteer adds 25 kg, then flour becomes 25 kg.
- R12-b: Given flour is 25 kg, when the volunteer adds 10 kg, then flour becomes 35 kg.
- R12-c: Given rice is 0, when the volunteer adds 1 (at the minimum), then rice becomes 1 kg.
- R12-d: Given rice is 1 kg, when the volunteer adds 0 (just below the minimum), then it is refused and rice stays 1 kg.
- R12-e: Given rice is 1 kg, when the volunteer adds 2 (just above the minimum), then rice becomes 3 kg.
- R12-f: Given sugar is 5 kg, when the volunteer adds -1, then it is refused and sugar stays 5 kg.
- R12-g: Given sugar is 5 kg, when the volunteer adds 1.5, then it is refused and sugar stays 5 kg.
- R12-h: Given oil is 0 litres, when the volunteer adds `five` instead of a number, then it is refused and oil stays 0 litres.
- R13-a: Given a family of 1 member, when its package is chosen, then it is Small: flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R13-b: Given a family of 4 members (at the Small limit), when its package is chosen, then it is Small with the same quantities.
- R13-c: Given a family of 5 members (just above the Small limit), when its package is chosen, then it is Large: flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres and daal 4 kg.
- R13-d: Given a family of 20 members (the family limit), when its package is chosen, then it is Large with the same quantities.
- R14-a: Given flour is 10 kg (at the warning limit), when the volunteer checks stock, then flour shows a low-stock warning.
- R14-b: Given flour is 9 kg (just below the warning limit), when the volunteer checks stock, then flour shows a low-stock warning.
- R14-c: Given flour is 11 kg (just above the warning limit), when the volunteer checks stock, then flour does not show a warning.
- R14-d: Given flour is 10 kg and rice is 4 kg, when the volunteer checks stock, then both flour and rice show a warning.
- R14-e: Given all five items are 11 or more, when the volunteer checks stock, then no item shows a warning.
- R14-f: Given all five items are 0, when the volunteer checks stock, then all five items show a warning.
- R15-a: Given flour is 0 kg, when the volunteer adds 0 and it is refused, then flour stays 0 kg and never becomes negative.
- R15-b: Given every item is 0, when the volunteer checks stock, then every item is 0 or more.
- R15-c: Given an add is accepted, when the volunteer checks stock, then every item is 0 or more.
- R15-d: Given a later feature needs to take stock, when a package cannot be filled, then nothing is taken and no item goes below 0.

## 5. Edge cases
- Stock of 0 is a normal value and warns for every item; it is never shown as a negative number.
- Adding 0, a negative number, a decimal such as 1.5, or text such as `five` is refused and changes no stock.
- There is no maximum for one add in this version; any whole number above 0 is accepted.
- Two adds for the same item add up: 25 kg then 10 kg gives 35 kg.
- Oil is measured in litres; flour, rice, sugar and daal are measured in kg.
- The package boundary is 4 members (Small) and 5 members (Large); a family of 4 never gets Large.
- An item at exactly 10 warns, because the warning is at 10 or less.
- Adding stock does not register a family, give ration or create a slip; those belong to other features.
- Stock belongs to the desk, not to one volunteer: two volunteers using the same saved data see the same stock.
- An unknown item such as `milk` cannot be added, because the desk keeps only the five listed items.

## 6. Not included
- Giving out ration and reducing stock (Feature 3).
- Editing or deleting a stock entry, or keeping a history of adds.
- Expiry dates, batches, suppliers or prices.
- More than one store room or more than one desk.
- Automatic reordering when an item is low.
- A custom low-stock limit per item; this version uses 10 units for every item.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What is the low-stock limit? | 10 units of each item. |
| Does an item at exactly 10 warn? | Yes. 10 or less warns; 11 does not. |
| Can a volunteer reduce or adjust stock in Feature 2? | No. Feature 2 only adds stock; R15 guards later features. |
| Is there a maximum quantity for one add? | Not specified. Any whole number above 0 is accepted. |
| Are the package quantities per family or per person? | Per family, based on the number of members. |
| Which units are used? | Flour, rice, sugar and daal in kg; oil in litres. |
| Can other items be added? | No, only the five listed items. |
| Is stock shared between volunteers? | Yes, through the same saved desk data. |

## 8. Change log
- v1 (2026-12-14): first version. Client set the low-stock limit at 10 units per item (warn at 10 or less) and confirmed Feature 2 only adds stock.
- v2 (2026-12-15): Feature 2 built. Added stock state, `addStock`, `getStock`, `getLowStockItems`, `packageFor` and the Stock page with persistence. All 25 stock tests pass and the build is green. Status set to Done.
