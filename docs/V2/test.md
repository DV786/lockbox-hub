# Tests: Phase N

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`.

| # | Case | Expected |
|---|---|---|
| 1 | Open each signed-in screen | The current page is marked in the top bar |
| 2 | Phone menu | Vault, Activity, Settings, Log out; Escape closes it |
| 3 | Choose a login | Three rows in one card; Edit and Delete side by side |
| 4 | Copy a username or password | The icon turns into a check, a message shows |
| 5 | Show a password, open the generator | Digits and symbols have their own colours |
| 6 | Light theme vault | The list sits in a white card |
| 7 | 320px wide, and text at 200% | No sideways scrolling |
