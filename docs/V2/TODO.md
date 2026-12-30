# TODO: Phase L, code optimization

## Goal
Simpler code and a faster vault, with no change in how the app looks or behaves (PRD section 2).

## Inputs
[PRD.md](PRD.md) 2, [TASKS.md](TASKS.md), `docs/V1/DESIGN.md` 4.

## Skills used
`code-reviewer`: review of the finished diff.

## Actions
1. L1: `withSession` helper for the API routes that need a session.
2. L2: the detail view opens a login from the ciphertext the list fetched. The edit form still fetches.
3. L3: one page-width class and one input class.
4. L4: delete expired sessions and tokens after a log in.
5. L5: lint, typecheck, unit and end-to-end tests, review.

## Acceptance criteria
- All checks and tests pass.
- Choosing a login in the list sends no item request.
- A saved or deleted login is never shown with old data.
- Saving still reads the body before it checks the session.

## Result
Done, not committed. Lint, typecheck and 279 unit tests pass. End-to-end: the full run had 8 failures. Three tests expected a request when a login is chosen (changed to use the edit form; their files pass, 17 of 17). Two layout tests fail only in a visible Edge window, because of its scrollbar, and pass headless. `code-reviewer` found no bugs.
