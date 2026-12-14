# AGENTS.md: rules for AI in this project

<!-- HOW TO FILL THIS FILE
Write short, clear rules. AI reads this file before every task.
Replace every "Write here" line. Look at the assignment, Part 6, for examples.
Write rules about HOW to work. Do not write features here: features go in specs. -->

## 1. About the project
<!-- 2 or 3 lines: what is this app, and who uses it? -->
A small web app for a welfare desk in Karachi. Volunteers use it at the desk;
a supervisor checks difficult cases. Keep it simple enough for a volunteer
to use without training.

## 2. Tech and folders
<!-- Which tools? Which folder holds what? -->
- Next.js (App Router) with TypeScript. Tests with Vitest.
- `app/`: pages and screen code only. No business rules here.
- `lib/`: business rules and data (`lib/ration-desk.ts`). No React, no storage, no DB.
- `tests/`: one Vitest file per feature, e.g. `tests/01-families.test.ts`.
- `specs/`: one numbered folder per feature, each with `spec.md`, `plan.md`, `tasks.md`.

## 3. Commands
- Install: `npm install`
- Run the app: `npm run dev`, then open http://localhost:3000
- Run tests: `npm test`
- Check the build: `npm run build`

## 4. How we work
<!-- The order AI must follow. Example: read the spec first, one task at a time, stop after each task. -->
- Read `CLIENT-BRIEF.md` and the feature's `spec.md` before writing any code.
- Build one task at a time from `tasks.md`. Do not start the next task until the current one is checked off.
- Write the test first, then the code. Stop and report after each task.
- If the brief or spec is unclear, ask. Do not guess a rule.
- Keep `tasks.md` and the spec status up to date as you go.

## 5. Code rules
<!-- Example: keep business rules in lib/ only. Small functions. Simple names. -->
- Business rules live in `lib/` only; UI lives in `app/` only. Never mix them.
- Small functions, plain names, short files. Reuse `AREAS` and `ITEMS`; never retype strings.
- Rule functions return `Result` (`{ ok: true, ... }` or `{ ok: false, error }`); never throw for user mistakes.
- No `any`, no dead code, no leftover `console.log`. Match the style already in the file.
- Do not add a package without asking first.

## 6. Testing rules
<!-- Example: every rule in the spec has a test. Never delete or skip a test to make it pass. -->
- Every rule (R1–R26) has at least one test, including its failure case.
- Test the edge values, e.g. income boundaries and package size limits.
- Never delete, skip, or weaken a test to make it pass. Fix the code instead.
- Use made-up data only. Run `npm test` before calling a task done.

## 7. Git rules
<!-- Example: one branch per feature. Never push straight to main. Commit message style. -->
- One branch per feature, e.g. `feature/01-families`. Never commit to `main` directly.
- Small commits, one task each. Message style: `feat: add CNIC check`.
- Do not commit unless asked. Do not commit `.env` files or secrets.
- Pull before starting a new feature; keep history linear.

## 8. Safety and data
<!-- Example: made-up data only. Never show a full CNIC. Ask before installing a package or deleting a file. -->
- Made-up names, CNICs and phone numbers only. Never real people's details.
- Never show a full CNIC on screen; always use `maskCnic`.
- Ask before installing a package, deleting a file, or changing names in `lib/ration-desk.ts`.
- Keep secrets in `.env`, never in code or commits.

## 9. A task is done when
<!-- Your checklist. Example: tests pass, build passes, tasks.md ticked. -->
- Its tests pass and `npm test` is green.
- `npm run build` passes.
- The task is ticked in `tasks.md` and the spec status is updated.
- The rule's acceptance criteria are met and no full CNIC is visible.
- Only the expected files changed; nothing unrelated was touched.

## 10. Function names (do not change)
The lead's tests use these. They are written in `lib/ration-desk.ts`.
- Keep every name, input and output in `lib/ration-desk.ts`. Build the insides only.
- `lib/ration-desk.ts` holds the rules only. No React, no localStorage, no database code in it.
- If a change card adds a new input, add it to `lib/ration-desk.ts` and to this list.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
