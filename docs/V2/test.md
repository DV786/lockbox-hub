# Tests: Phase M

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`.

| # | Case | Expected |
|---|---|---|
| 1 | Contrast test, both themes | All pairs pass |
| 2 | Tab to each checkbox, radio and the slider; press Space or the arrows | Value changes, focus ring shows |
| 3 | Move the slider | The filled part and the number follow |
| 4 | Turn off the last character type | It stays on, the message shows |
| 5 | Banners, field errors, toast | Line icons, same text as before |
| 6 | Light theme: choose a login | Teal tint on the selected row, white inputs |
| 7 | Windows high contrast | Native controls show |
