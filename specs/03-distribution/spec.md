# Spec: Distribution

- Feature: 03 Distribution
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
Some families collect ration twice, and the desk cannot tell who already received it. Volunteers need to give the right package to an eligible family, reduce the stock correctly, and keep a slip number for every ration. This feature records one distribution at a time; monthly totals are Feature 4.

## 2. User stories
- As a volunteer, I want to give ration only to eligible families, so that the wrong family does not receive it.
- As a volunteer, I want a clear reason when a family is refused, so that I can explain it at the desk.
- As a volunteer, I want the package to match the family size, so that a large family gets enough.
- As a volunteer, I want the stock to go down after a ration, so that the stock count stays correct.
- As a volunteer, I want a slip number for every ration, so that every handout can be traced.

## 3. Rules
- R16: Only a family whose status is **eligible** gets ration. A **review** family is refused until a supervisor checks it (approval is not part of this feature). A **not eligible** family is refused. A refusal shows a clear message and changes nothing.
- R17: A CNIC that is not registered is refused with a clear message. Nothing changes.
- R18: A family may receive ration only after **30 full days** have passed since its last successful ration. A family that has never received ration may receive it. A refused attempt does not count and does not restart the wait. The distribution date is entered by the volunteer, with today as the default; it must be a real date, a past date is allowed for late entry, and a future date is refused.
- R19: The family gets the package for its size from R13: Small for 1 to 4 members (flour 10 kg, rice 5 kg, sugar 2 kg, oil 2 litres, daal 2 kg), and Large for 5 to 20 members (flour 20 kg, rice 10 kg, sugar 4 kg, oil 4 litres, daal 4 kg). Before anything is taken, all five items are checked. If any item is less than the package needs, the whole ration is refused with a clear message and nothing changes: no stock is taken, no slip is made and the 30-day wait does not start.
- R20: A successful ration reduces each of the five stock items by the package amount. Stock never goes below 0; R19 refuses a package that cannot be filled before any reduction happens.
- R21: Every successful ration gets a slip number in the form `YYYY-MM-DD-NNN`, where the date is the distribution date and `NNN` is a three-digit daily sequence starting at `001` and resetting on each new date. The slip shows the slip number, family name, masked CNIC, area, date, package size and the five amounts. A refused attempt gets no slip and uses no number.

## 4. Acceptance criteria
- R16-a: Given Ayesha Khan (`42101-1234567-1`, eligible, 4 members) and stock flour 25, rice 10, sugar 5, oil 5, daal 5, when ration is given on 2026-12-14, then it is accepted and a slip is made.
- R16-b: Given Sana Ali (`42101-3456789-3`, status review, 3 members), when ration is given on 2026-12-14, then it is refused with a clear review message, and stock, slips and the 30-day record do not change.
- R16-c: Given Imran Malik (`42101-4567890-4`, status not eligible, 2 members), when ration is given on 2026-12-14, then it is refused with a clear message, and stock, slips and the 30-day record do not change.
- R17-a: Given the CNIC `42101-9999999-9` is not registered, when ration is given on 2026-12-14, then it is refused with a clear "not registered" message and nothing changes.
- R17-b: Given Ayesha Khan (`42101-1234567-1`) is registered and eligible with enough stock, when ration is given on 2026-12-14, then she is not refused as unregistered and the ration is accepted.
- R18-a: Given Ayesha Khan got ration on 2026-12-01, when ration is given on 2026-12-30 (29 days later), then it is refused because 30 full days have not passed (just below).
- R18-b: Given Ayesha Khan got ration on 2026-12-01, when ration is given on 2026-12-31 (30 days later), then it is refused because day 30 is not after 30 full days (at the limit).
- R18-c: Given Ayesha Khan got ration on 2026-12-01, when ration is given on 2027-01-01 (31 days later), then it is accepted because 30 full days have passed (just above).
- R18-d: Given Ayesha Khan has never received ration, when ration is given on 2026-12-14, then it is accepted.
- R18-e: Given Ayesha Khan got ration on 2026-12-14, when ration is given to her again on 2026-12-14, then it is refused.
- R18-f: Given today is 2026-12-14, when the volunteer enters the future date 2026-12-15, then the ration is refused and nothing changes.
- R18-g: Given today is 2026-12-14 and Ayesha Khan has never received ration, when the volunteer enters the past date 2026-12-01 for late entry, then the ration is accepted.
- R19-a: Given Ayesha Khan (4 members, Small) and stock exactly flour 10, rice 5, sugar 2, oil 2, daal 2, when ration is given on 2026-12-14, then it is accepted (exactly enough).
- R19-b: Given Ayesha Khan (4 members, Small) and stock flour 9, rice 5, sugar 2, oil 2, daal 2, when ration is given on 2026-12-14, then it is refused because flour is one short (just below), and the stock stays 9, 5, 2, 2, 2.
- R19-c: Given Ayesha Khan (4 members, Small) and stock flour 11, rice 5, sugar 2, oil 2, daal 2, when ration is given on 2026-12-14, then it is accepted because flour is one above the need, and the stock becomes 1, 0, 0, 0, 0.
- R19-d: Given Bilal Khan (6 members, Large) and stock exactly flour 20, rice 10, sugar 4, oil 4, daal 4, when ration is given on 2026-12-14, then the Large package is accepted (exactly enough).
- R19-e: Given Bilal Khan (6 members, Large) and stock flour 20, rice 10, sugar 4, oil 4, daal 3, when ration is given on 2026-12-14, then it is refused because daal is one short, and nothing changes.
- R20-a: Given Ayesha Khan (Small) and stock flour 25, rice 10, sugar 5, oil 5, daal 5, when her ration is accepted on 2026-12-14, then the stock becomes flour 15, rice 5, sugar 3, oil 3, daal 3.
- R20-b: Given Bilal Khan (Large) and stock flour 30, rice 15, sugar 8, oil 8, daal 8, when his ration is accepted on 2026-12-14, then the stock becomes flour 10, rice 5, sugar 4, oil 4, daal 4.
- R20-c: Given Ayesha Khan (Small) and stock exactly flour 10, rice 5, sugar 2, oil 2, daal 2, when her ration is accepted, then all five items become 0 and none goes below 0.
- R20-d: Given Ayesha Khan and Bilal Khan are both eligible, and stock is flour 30, rice 15, sugar 8, oil 8, daal 8, when Ayesha gets ration and then Bilal gets ration on 2026-12-14, then the stock after Ayesha is 20, 10, 6, 6, 6 and after Bilal is 0, 0, 2, 2, 2.
- R21-a: Given no slip has been made on 2026-12-14, when Ayesha Khan gets ration, then her slip number is `2026-12-14-001`.
- R21-b: Given Ayesha Khan got slip `2026-12-14-001`, when Bilal Khan gets ration on the same date 2026-12-14, then his slip number is `2026-12-14-002`.
- R21-c: Given a slip was made on 2026-12-14, when Bilal Khan gets ration on 2026-12-15, then his slip number is `2026-12-15-001` because the daily sequence starts again.
- R21-d: Given Ayesha Khan gets ration on 2026-12-14, when her slip is shown, then it contains slip number `2026-12-14-001`, name `Ayesha Khan`, masked CNIC `42101-*******-1`, area `Orangi`, date `2026-12-14`, package `Small`, flour 10, rice 5, sugar 2, oil 2 and daal 2, and the full CNIC is not shown.
- R21-e: Given a ration is refused on 2026-12-14, when Ayesha Khan gets the next successful ration that day, then her slip number is still `2026-12-14-001` because the refusal used no number.

## 5. Edge cases
- A ration on the same date as the last ration is refused (0 days).
- Day 29 is refused, day 30 is refused, and day 31 is accepted; the wait is 30 full days, not 30 calendar dates.
- A refused attempt changes nothing: no stock is taken, no slip is made, and the family's 30-day wait is not restarted.
- The package must be filled exactly from stock. Exactly enough is accepted; one less of any item refuses the whole ration.
- The package boundary is 4 members (Small) and 5 members (Large); 4 never gets Large.
- A past date is allowed for late entry; a future date is refused.
- A malformed date (such as `14-12-2026`) is refused.
- The daily slip sequence is `001`, `002`, `003` and so on. After `999` it continues to `1000`; a number is never reused.
- A family with review status cannot be given ration by a volunteer; supervisor approval is not in this version.
- The slip always shows the masked CNIC, never the full CNIC.
- When several things are wrong, the first check decides the message, in this order: registered CNIC → eligible status → 30-day wait → enough stock.
- Stock and slips belong to the desk, not to one volunteer: the same saved data shows the same stock and the same next slip number.

## 6. Not included
- Printing a paper slip.
- Supervisor approval of review families.
- Undoing, cancelling or editing a distribution.
- Partial packages, substitutes or extra items.
- Giving ration to more than one family in one action.
- SMS or WhatsApp messages.
- Monthly totals and CSV download (Feature 4).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| What is the slip number format? | Date plus a daily sequence, for example `2026-12-14-001`, resetting on each new date. |
| What does a slip show? | Slip number, family name, masked CNIC, area, date, package size and the five amounts. |
| What does "once a month" mean? | A rolling 30 days, not a calendar month. |
| When is the next ration allowed? | After 30 full days. Day 30 is still refused; day 31 is accepted. |
| Who enters the date? | The volunteer; today is the default. A past date is allowed, a future date is refused. |
| Does a refused ration use a slip number? | No. No slip is made and the daily sequence does not move. |
| Does a refused ration count for the 30-day wait? | No. Only a successful ration starts the wait. |
| Are the exact error words fixed by the client? | Only the Feature 1 name message is fixed; other messages we write ourselves. |
| Can a volunteer give ration to a review family? | No. It is refused in this version. |
| What happens if one item is short? | The whole ration is refused and nothing changes. |
| Is the full CNIC shown on the slip? | No, only the masked CNIC. |

## 8. Change log
- v1 (2026-12-15): first version from CLIENT-BRIEF.md R16–R21. Client set a rolling 30-day wait (day 31 allowed), date plus daily slip numbers, and allowed past dates but not future dates.
- v2 (2026-12-15): Feature 3 built. Restored the Feature 2 Stock work from `feature/02-stock` as the prerequisite, added `distribute`, saved distributions, stock reduction, the 30-day wait, slip numbers and the Distribution page. All 26 distribution tests pass and the build is green. Status set to Done.
