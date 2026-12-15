# Spec: Monthly Report

- Feature: 04 Monthly Report
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
At the end of the month nobody knows how many families were helped, how much stock went out, or who was missed. The supervisor needs one monthly report that counts the families served, shows every area, totals the items used, lists the eligible families who did not get ration, and downloads the month's rows and totals as a CSV. The report reads the distributions already saved by Distribution; it never changes families, stock or slips.

## 2. User stories
- As a supervisor, I want to see how many families got ration in a month, so that I can report the desk's work.
- As a supervisor, I want the count for every area, so that I can see which areas are being missed.
- As a stock keeper, I want to know how much of each item was used, so that I can plan the next purchase.
- As a volunteer, I want the list of eligible families who did not get ration, so that I can follow up with them.
- As a volunteer, I want to download the month's rows and item totals as a CSV, so that I can keep a record and share it.

## 3. Rules
- R22: The report is for one chosen month in `YYYY-MM` form, for example `2026-12`, and shows how many families got ration in that month. A family counts once when it has at least one successful distribution dated from the first day to the last day of the month; both boundary days belong to the month. Distributions dated before or after the month do not count, and refused attempts never count because they are not saved. A month with no ration shows 0. The volunteer chooses the month, and it defaults to the current month. A malformed month (for example `2026-13`) or a future month is refused with a clear message, and no report and no CSV are shown. If a report is built for a malformed or future month, it is empty: 0 families served, every area 0, every item 0 and no names.
- R23: The report shows the number of served families for each of the five areas: Naya Nazimabad, Orangi, Korangi, Lyari and Malir. Every area is shown, even when its count is 0, in that fixed order. A family is counted in the area saved with its distribution. The five area counts add up to the R22 total.
- R24: The report shows how much of each of the five items was used in the month: flour (kg), rice (kg), sugar (kg), oil (litres) and daal (kg). The amount is the total of the packages of every successful distribution dated in the month, using the Small or Large package from R13. Every item is shown, even when its amount is 0, in the fixed order flour, rice, sugar, oil, daal. Refused rations and distributions outside the month add nothing.
- R25: The report lists the eligible families that did not get ration in that month. A family is on the list when its current status is eligible and it has no successful distribution dated in the month. Families with review or not eligible status are never on the list. The list follows the order the families were registered. Each entry shows the family name, the masked CNIC (like `42101-*******-1`) and the area; the full CNIC is never shown. When every eligible family was served, the list is empty and the screen says none.
- R26: The report can be downloaded as a CSV file named `ration-report-YYYY-MM.csv`, for example `ration-report-2026-12.csv`. The CSV holds the month's distributions: one row for every successful ration dated in that month, with the slip number, date, family name, masked CNIC, area, package size and the five item amounts. The rows are in slip order, oldest date first. After the rows, the CSV shows the month totals: families served and the total used of each of the five items. It never contains a full CNIC. The numbers in the CSV are the same as the screen. Values are whole numbers without thousands separators, item labels carry the unit, and a value with a comma is quoted. A malformed or future month downloads nothing.

  Example CSV for the December 2026 report:
  ```
  Month,2026-12
  Families served,2
  Slip,Date,Family,Masked CNIC,Area,Package,Flour (kg),Rice (kg),Sugar (kg),Oil (litres),Daal (kg)
  2026-12-01-001,2026-12-01,Ayesha Khan,42101-*******-1,Orangi,Small,10,5,2,2,2
  2026-12-31-001,2026-12-31,Bilal Khan,42101-*******-2,Korangi,Large,20,10,4,4,4
  Item,This month
  Flour (kg),30
  Rice (kg),15
  Sugar (kg),6
  Oil (litres),6
  Daal (kg),6
  ```

## 4. Acceptance criteria
- R22-a: Given Farah Bibi (`42101-5678901-5`) got ration on 2026-11-30 and Ayesha Khan (`42101-1234567-1`) got ration on 2026-12-01, when the December 2026 report is shown, then families served is 1 (Ayesha only), and the November ration is not counted (just before the month).
- R22-b: Given Ayesha Khan got ration on 2026-12-01 and Bilal Khan (`42101-2345678-2`) got ration on 2026-12-31, when the December 2026 report is shown, then families served is 2 (both boundary days count).
- R22-c: Given Bilal Khan got ration on 2026-12-31 and Usman Tariq (`42101-7890123-7`) got ration on 2027-01-01, when the December 2026 report is shown, then families served is 1 (Bilal only), and the January 2027 report shows 1 (Usman only) (just after the month).
- R22-d: Given no family got ration in 2026-11, when the November 2026 report is shown, then families served is 0 (just below 1).
- R22-e: Given Ayesha Khan is the only family with a ration dated in 2026-12, when the December 2026 report is shown, then families served is 1.
- R22-f: Given today is 2026-12-15, when the report page opens, then the chosen month is 2026-12 and the December report is shown.
- R22-g: Given the month text `2026-13`, when the report is requested, then it is refused with a clear message, no report is shown, and no CSV is offered.
- R22-h: Given today is 2026-12-15, when the volunteer asks for the future month 2027-01, then it is refused with a clear message, and no report and no CSV are shown.
- R22-i: Given the month `2026-13` is passed to the report rules directly, when the report is built, then it is the empty report: 0 families served, every area 0, every item 0 and no names.
- R23-a: Given Ayesha Khan (Orangi) got ration on 2026-12-01 and Bilal Khan (Korangi) got ration on 2026-12-10, when the December 2026 report is shown, then the area counts are Naya Nazimabad 0, Orangi 1, Korangi 1, Lyari 0 and Malir 0 (all five areas are shown).
- R23-b: Given only Farah Bibi (Naya Nazimabad) got ration in 2026-12, when the December 2026 report is shown, then Naya Nazimabad is 1 and the other four areas are 0.
- R23-c: Given no family got ration in 2026-11, when the November 2026 report is shown, then all five area counts are 0.
- R23-d: Given Ayesha Khan (Orangi) and Bilal Khan (Korangi) got ration in 2026-12, when the December 2026 report is shown, then the five area counts add up to 2, the families served total.
- R23-e: Given Bilal Khan (Korangi) got ration on 2027-01-01, when the December 2026 report is shown, then Korangi is 0 because the ration is outside December.
- R24-a: Given Ayesha Khan (Small package) got ration on 2026-12-01 and nobody else got ration in 2026-12, when the December 2026 report is shown, then items used are flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres and daal 2 kg.
- R24-b: Given Ayesha Khan (Small) got ration on 2026-12-01 and Bilal Khan (Large) got ration on 2026-12-31, when the December 2026 report is shown, then items used are flour 30 kg, rice 15 kg, sugar 6 kg, oil 6 litres and daal 6 kg.
- R24-c: Given no family got ration in 2026-11, when the November 2026 report is shown, then every item amount is 0 (just below 1).
- R24-d: Given Farah Bibi (Small) got ration on 2026-11-30, when the December 2026 report is shown, then every item amount is 0, and the November 2026 report shows flour 10, rice 5, sugar 2, oil 2 and daal 2.
- R24-e: Given Ayesha Khan was refused ration on 2026-12-01 because only flour 9 kg was in stock, when the December 2026 report is shown, then every item amount is 0 because a refusal is not saved.
- R25-a: Given Ayesha Khan (eligible, Orangi) got ration on 2026-12-01 and Farah Bibi (eligible, Naya Nazimabad) got no ration in December, when the December 2026 report is shown, then the not-served list has 1 entry: Farah Bibi, `42101-*******-5`, Naya Nazimabad, and Ayesha Khan is not on the list.
- R25-b: Given Ayesha Khan and Bilal Khan are the only eligible families and both got ration in 2026-12, when the December 2026 report is shown, then the not-served list is empty and the screen says none.
- R25-c: Given Ayesha Khan, Bilal Khan and Farah Bibi are eligible and only Ayesha Khan got ration in 2026-12, when the December 2026 report is shown, then the not-served list has 2 entries in registration order: Bilal Khan first, then Farah Bibi.
- R25-d: Given Sana Ali (`42101-3456789-3`, review, Lyari) and Imran Malik (`42101-4567890-4`, not eligible, Malir) got no ration in 2026-12, when the December 2026 report is shown, then neither Sana Ali nor Imran Malik is on the not-served list.
- R25-e: Given Farah Bibi has Rs 16,000 income for 2 members (exactly Rs 8,000 per person, eligible) and Nadia Hussain (`42101-6789012-6`) has Rs 8,001 income for 1 member (Rs 8,001 per person, review), and neither got ration in 2026-12, when the December 2026 report is shown, then Farah Bibi is on the not-served list and Nadia Hussain is not (at the eligibility limit and just above it).
- R25-f: Given Farah Bibi got ration on 2026-11-30, when the December 2026 report is shown, then Farah Bibi is on the not-served list because her November ration does not count for December.
- R25-g: Given Farah Bibi is on the not-served list, when the list is shown, then it shows `42101-*******-5` and never the full CNIC `42101-5678901-5`.
- R25-h: Given Usman Tariq (eligible, Malir) got ration on 2027-01-01, when the December 2026 report is shown, then Usman Tariq is on the not-served list because his ration is outside December.
- R26-a: Given Ayesha Khan (Small) got ration on 2026-12-01, Bilal Khan (Large) got ration on 2026-12-31, and eligible Farah Bibi got no ration in December, when the December CSV is downloaded, then the file is named `ration-report-2026-12.csv`, has two family rows (`2026-12-01-001`, Ayesha Khan, `42101-*******-1`, Orangi, Small, 10/5/2/2/2 and `2026-12-31-001`, Bilal Khan, `42101-*******-2`, Korangi, Large, 20/10/4/4/4), and ends with totals Families served 2, Flour (kg) 30, Rice (kg) 15, Sugar (kg) 6, Oil (litres) 6 and Daal (kg) 6.
- R26-b: Given no family got ration in 2026-11, when the November CSV is downloaded, then it has no family rows, Families served 0, and every item total 0.
- R26-c: Given the December 2026 CSV, when it is opened, then every family row shows the masked CNIC (for example `42101-*******-1`), and the full CNIC (for example `42101-1234567-1`) never appears.
- R26-d: Given today is 2026-12-15, when the volunteer tries to download the future month 2027-01, then it is refused with a clear message and no file is made.
- R26-e: Given the month text `2026-13`, when the volunteer tries to download it, then it is refused with a clear message and no file is made.
- R26-f: Given the December 2026 report shows 2 families served and the item totals above, when the CSV is downloaded, then the totals in the CSV equal the screen numbers and equal the sum of its family rows.

## 5. Edge cases
- Month boundaries are inclusive: 2026-12-01 and 2026-12-31 are in December 2026; 2026-11-30 and 2027-01-01 are outside.
- A real month is required. `2026-02-30`, `2026-13`, `2026-00` and `2026-1` are refused; a leap year such as 2028-02 has 29 days.
- An empty month shows 0 families served, every area 0 and every item 0, and lists every eligible family as not served.
- If saved data somehow holds two slips for one family in the same month, R22 counts that family once, but R24 still counts both packages because both went out of stock.
- A past month uses the families' current status for the not-served list; no status history is stored.
- A family registered after the chosen month still appears on the not-served list for that month, because no registration date is stored.
- Refused distributions never appear in any report number.
- The CSV lists the families who got ration in the month, with the items each one got. The not-served list stays on the screen and is not in the CSV.
- An empty month has the CSV headers and totals but no family rows.
- A family name with a comma is wrapped in double quotes.
- The CSV never contains a full CNIC; every family row shows the masked CNIC only.
- If saved data holds two slips for one family in a month, the CSV has two family rows, families served counts the family once, and the item totals include both packages.
- The CSV rows follow slip order, oldest date first.
- The not-served list follows registration order, not alphabetical order.
- The area order is fixed: Naya Nazimabad, Orangi, Korangi, Lyari, Malir. The item order is fixed: flour, rice, sugar, oil, daal.
- A month with no eligible families has an empty not-served list and the screen says none.
- Changing the chosen month changes every part of the report together, and the CSV always matches the chosen month.
- The report never changes families, stock or slips; it only reads saved distributions.

## 6. Not included
- Editing or deleting distributions.
- Status history or a report of how a family's status changed.
- Charts or graphs.
- Comparing two months side by side.
- Printing the report.
- Sending the report by email or WhatsApp.
- Showing a full CNIC in the report or the CSV.
- Filtering by volunteer, package size or item.
- Stock received during the month; the report shows items used, not stock added.

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What does the CSV contain? | The month's distributions: one row per served family with the items given, then the monthly item totals. |
| Does the CSV include the not-served list or count? | No. The not-served names stay on the screen. |
| Does the CSV include the area summary? | No. Each family row shows the area. (Our decision, not asked.) |
| Is the CNIC full or masked in the CSV? | Masked only, like `42101-*******-1`. |
| Can one family get two slips in the same month? | No. One family gets one slip, so a family is counted once. |
| Which families are on the not-served list? | Every family that is eligible now and got no ration in that month. |
| Can the volunteer choose a future month? | No. Only the current month and past months are allowed. |
| Is a family's status taken from today or from that month? | From today. No status history is stored. (Our decision, not asked.) |
| Which month is shown first? | The current month. (Our decision, not asked.) |
| Is the month text validated? | Yes. It must be a real `YYYY-MM` month; anything else is refused. (Our decision, not asked.) |

## 8. Change log
- v1 (2026-12-15): first version from CLIENT-BRIEF.md R22–R26. Client chose a totals-only CSV, one slip per family, the current eligible families for the not-served list, and no future months.
- v2 (2026-12-15): Feature 4 built. Added the real monthly report, the month and CSV helpers, the Report page with the month picker and the CSV download, and the Home link. All 33 report tests pass, the existing tests still pass and the build is green. Status set to Done.
- v3 (2026-12-15): client changed the CSV from totals-only to one row per served family with the items given, plus the monthly item totals. The not-served list and the per-area summary stay on the screen, and the CNIC stays masked.
- v4 (2026-12-15): code, tests, plan and tasks updated to the v3 CSV. Added `getMonthlyDistributions`, the family rows and monthly totals in `reportToCsv`, and the new R26 tests. All 135 tests pass, the build is green and the status is Done.
