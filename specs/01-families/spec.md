# Spec: Families

- Feature: 01 Families
- Status: Done

> A spec says WHAT and WHY. Do not write code, file names or libraries here.

## 1. Goal
The desk registers needy families on paper and WhatsApp, so the same family can be
registered twice and nobody can tell who is eligible. Volunteers need one place to
register a family, check its CNIC and phone, and see whether it is eligible, needs a
supervisor's review, or is not eligible.

## 2. User stories
- As a volunteer, I want to register a family once, so that the same family is not helped twice.
- As a volunteer, I want the form to reject a wrong CNIC or phone straight away, so that our records stay clean.
- As a supervisor, I want to see which families need review, so that I can check the difficult cases myself.
- As a volunteer, I want the CNIC partly hidden on screen, so that a family's ID is not shown to everyone at the desk.
- As a volunteer, I want the name field to reject numbers, so that a number is never saved as a person's name.

## 3. Rules
- R1: The name of the head of the family must be text (a string), not a number. It must contain at least one letter. Names made only of digits, empty names, and spaces-only names are refused. Leading and trailing spaces are trimmed before saving. Other characters are allowed when the name also contains a letter. A bad name shows: "Family head name must contain valid text."
- R2: A CNIC must be in the form 5 digits, a dash, 7 digits, a dash, 1 digit (for example `42101-1234567-1`).
- R3: A phone number must be exactly 11 digits and must start with `03` (for example `03001234567`).
- R4: The area must be one of these five: Naya Nazimabad, Orangi, Korangi, Lyari, Malir.
- R5: The number of family members must be a whole number from 1 to 20.
- R6: The monthly income of the whole family must be a whole number of rupees.
- R7: The same CNIC cannot be registered twice.
- R8: Eligibility is decided by income per person: the family's monthly income divided by the number of members, never rounded. Rs 0 to Rs 8,000 per person (including both limits) is **eligible**; more than Rs 8,000 and up to Rs 12,000 is **review** (a supervisor checks; no ration yet); more than Rs 12,000 is **not eligible**. A review or not-eligible family is still saved with that status.
- R9: A full CNIC is never shown on screen. It is shown as `42101-*******-1`.
- R10: If anything in the form is wrong, nothing is saved and a clear message is shown.

## 4. Acceptance criteria
- R1-a: Given a head name "Ayesha Khan", CNIC `42101-1234567-1`, phone `03001234567`, area Orangi, 4 members and income 20000, when the family is registered, then it is saved and its status is eligible.
- R1-b: Given the head name is empty (or only spaces), when the family is registered, then it is refused with "Family head name must contain valid text." and nothing is saved.
- R1-c: Given the head name `12345` (digits only), when the family is registered, then it is refused with "Family head name must contain valid text." and nothing is saved.
- R1-d: Given the head name `Ali Khan123` (a string with letters and digits), when the family is registered, then it is accepted because it contains at least one letter.
- R1-e: Given the head name ` Ali Khan ` (spaces around it), when the family is registered, then it is accepted and saved as `Ali Khan`.
- R1-f: Given the head name `Ali`, when the family is registered, then it is accepted.
- R1-g: Given the head name `Ali Ahmed Khan` (spaces between words), when the family is registered, then it is accepted.
- R1-h: Given the head name is the number 12345 instead of text, when the family is registered, then it is refused and nothing is saved.
- R2-a: Given the CNIC `42101-1234567-1` and all other fields valid, when the family is registered, then it is accepted.
- R2-b: Given the CNIC `4210-1234567-1` (only 4 digits at the start), when the family is registered, then it is refused with a clear message about the CNIC.
- R2-c: Given the CNIC `42101-123456-1` (only 6 digits in the middle), when the family is registered, then it is refused.
- R2-d: Given the CNIC `42101-1234567-12` (2 digits at the end), when the family is registered, then it is refused.
- R2-e: Given the CNIC `4210A-1234567-1` (a letter instead of a digit), when the family is registered, then it is refused.
- R3-a: Given the phone `03001234567`, when the family is registered, then it is accepted.
- R3-b: Given the phone `0300123456` (10 digits), when the family is registered, then it is refused with a clear message about the phone.
- R3-c: Given the phone `030012345678` (12 digits), when the family is registered, then it is refused.
- R3-d: Given the phone `04001234567` (does not start with 03), when the family is registered, then it is refused.
- R3-e: Given the phone `0300123456a` (contains a letter), when the family is registered, then it is refused.
- R4-a: Given the area Orangi, when the family is registered, then it is accepted.
- R4-b: Given the area Naya Nazimabad, when the family is registered, then it is accepted.
- R4-c: Given the area Karachi (not in the list), when the family is registered, then it is refused with a clear message about the area.
- R4-d: Given the area `orangi` in lowercase, when the family is registered, then it is refused (the area must match exactly).
- R5-a: Given 1 family member, when the family is registered, then it is accepted.
- R5-b: Given 0 family members, when the family is registered, then it is refused with a clear message about the number of members.
- R5-c: Given 20 family members, when the family is registered, then it is accepted.
- R5-d: Given 21 family members, when the family is registered, then it is refused.
- R5-e: Given 4.5 family members, when the family is registered, then it is refused because members must be a whole number.
- R6-a: Given a monthly income of 0 rupees, when the family is registered, then it is accepted (income may be zero).
- R6-b: Given a monthly income of 25000 rupees, when the family is registered, then it is accepted.
- R6-c: Given a monthly income of 25000.5 rupees, when the family is registered, then it is refused because income must be a whole number of rupees.
- R6-d: Given a monthly income of -1 rupees, when the family is registered, then it is refused.
- R7-a: Given `42101-1234567-1` is already registered, when a family with the same CNIC (and a different name) is registered, then it is refused with a clear duplicate message and the family count stays at 1.
- R7-b: Given `42101-1234567-1` is already registered, when the same CNIC is entered with spaces around it, then it is trimmed to the same CNIC, refused as a duplicate, and the family count stays at 1.
- R8-a: Given 1 member and income 8000 (Rs 8,000 per person), when the family is registered, then its status is eligible (the limit is included).
- R8-b: Given 1 member and income 7999 (just below the limit), when the family is registered, then its status is eligible.
- R8-c: Given 1 member and income 8001 (just above the limit), when the family is registered, then its status is review.
- R8-d: Given 1 member and income 12000 (the upper review limit), when the family is registered, then its status is review.
- R8-e: Given 1 member and income 12001 (just above the upper limit), when the family is registered, then its status is not eligible.
- R8-f: Given 2 members and income 16000 (Rs 8,000 each), when the family is registered, then its status is eligible.
- R8-g: Given 2 members and income 16001 (Rs 8,000.50 each), when the family is registered, then its status is review.
- R8-h: Given 3 members and income 36000 (Rs 12,000 each), when the family is registered, then its status is review.
- R8-i: Given 3 members and income 36001 (about Rs 12,000.33 each), when the family is registered, then its status is not eligible.
- R8-j: Given 4 members and income 24000 (Rs 6,000 each), when the family is registered, then its status is eligible.
- R8-k: Given 4 members and income 0 (Rs 0 each), when the family is registered, then its status is eligible.
- R8-l: Given 2 members and income 8001 (Rs 4,000.50 each), when the family is registered, then its status is eligible (the result is not rounded).
- R9-a: Given the family `42101-1234567-1` is registered, when it is shown on any screen, then the CNIC appears as `42101-*******-1` and the full CNIC is never displayed.
- R9-b: Given the full CNIC is kept for duplicate checks, when any screen shows the family, then only the masked CNIC is displayed.
- R10-a: Given all fields are valid except 0 members, when the family is registered, then nothing is saved (the family cannot be found afterwards) and a clear message about members is shown.
- R10-b: Given the CNIC is invalid and the phone is also invalid, when the family is registered, then nothing is saved and one clear message about the first bad field (the CNIC) is shown.

## 5. Edge cases
- Spaces around the name, CNIC, phone or area are removed before checking (for example `  03001234567  ` is accepted).
- The name must be text with at least one letter. Names made only of digits (such as `12345`) are refused. A name with letters and digits or symbols (such as `Ali Khan123` or `Ali-Khan`) is accepted.
- A name made only of spaces is treated as blank and refused.
- A name with spaces between words is allowed; leading and trailing spaces are removed before saving.
- Area matching is exact, so `Orangi` is accepted but `orangi` and `ORANGI` are refused.
- A CNIC with a missing dash or extra characters is refused.
- Income of 0 is accepted and gives Rs 0 per person, which is eligible; negative and decimal income are refused.
- Members of 0, 21 or a decimal (such as 4.5) are refused; only whole numbers 1 to 20 are accepted.
- Income per person is calculated exactly, without rounding. For example, Rs 8,001 for 2 members is Rs 4,000.50 per person (eligible), while Rs 16,001 for 2 members is Rs 8,000.50 per person (review).
- A duplicate CNIC is refused even if the rest of the form is different (a different name, or spaces around the CNIC).
- A family that is review or not eligible is still saved with its status, but it gets no ration.

## 6. Not included
- Editing or deleting a registered family.
- SMS or WhatsApp messages.
- Printing.
- Giving out ration and monthly reports (these are later features).

## 7. Questions and client answers
| Question | Client's answer |
|---|---|
| May the head name be blank or only spaces? | No. A blank or spaces-only name is refused. |
| Must the head name be text only? | It must be a string with at least one letter. Names made only of digits are refused. |
| Are leading and trailing spaces around the name kept? | No. They are removed before saving. |
| Are names with spaces between words allowed? | Yes, for example `Ayesha Khan`. |
| Are hyphens, apostrophes or dots allowed in a name? | Yes, as long as the name also contains a letter. |
| What message does a bad name show? | "Family head name must contain valid text." |
| Is the area match case-sensitive? | Yes. The area must match exactly (`Orangi`, not `orangi`). |
| Is a monthly income of 0 allowed? Are negative and decimal incomes refused? | Yes, 0 is allowed and is eligible. Negative and decimal incomes are refused. |
| How is income per person rounded? | Not rounded. Use exact division (Rs 8,000.50 per person counts as review). |
| Are spaces around the name, CNIC, phone and area trimmed before checking? | Yes, trim spaces before checking. |
| When several fields are wrong, how many messages are shown? | One clear message for the first bad field, in form order. |
| Are the exact error words fixed by the client? | Only for the name. Other messages we write ourselves. |
| Is the hidden part of the CNIC always 7 stars? | Yes, always `42101-*******-1`. |
| Is a review or not-eligible family still saved (with its status)? | Yes, saved with its status but given no ration. |

## 8. Change log
- v1 (2026-12-14): first version from CLIENT-BRIEF.md R1–R10. Client answers still pending.
- v2 (2026-12-14): client answers added to Section 7; status set to Checked.
- v3 (2026-12-14): reviewed against R1–R10; edge cases tidied, R9-b reworded.
- v4 (2026-12-14): Feature 1 built; tests and build pass; status set to Done.
- v5 (2026-12-14): added the client's name-text rule (R1) and income-per-person clarification (R8). CNIC masking stays R9. Status set to Checked; code and tests still to update.
- v6 (2026-12-14): resolved the name contradiction. The name must be a string with at least one letter; numbers-only names are refused; mixed text such as `Ali Khan123` is accepted.
- v7 (2026-12-14): implemented v5/v6. `registerFamily` now checks the name is a string with at least one letter and uses the exact message; added tests R1-c…R1-h and R8-k/R8-l. 49 family tests pass and the build is green. Status set to Done.
