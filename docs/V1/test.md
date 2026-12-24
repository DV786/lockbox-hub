# Test cases: keyboard and focus

| # | Screens | Expected |
|---|---|---|
| 1 | Sign up, log in, reset request, 404, dead reset link, dead verify link | Tab reaches every control; each shows a ring |
| 2 | Reset form | Same |
| 3 | Vault list, login detail, delete dialog, edit form with generator, discard dialog | Same; an open dialog holds the focus |
| 4 | Activity, settings, settings with a message, phone menu | Same |
| 5 | Case 1 with the focus ring removed | Fails |

Run: `npx playwright test keyboard-all`
