# TODO: Current step

## F4. Reset tests

### Goal

Tests show that an expired link fails, a used link fails and the vault is empty after a reset.

### Skills used

None: the tests were written with F3; this step checks that they catch a broken reset.

### Exact actions

- [x] Disable the expiry check, the used check and the vault deletion in turn, and run the reset tests.

### Acceptance criteria

- Each disabled safeguard makes at least one test fail.

### Result report

Expiry ignored: 3 tests failed. Used links accepted: 4 failed. Vault not deleted: 1 failed. The code was restored; 188
unit and 70 end-to-end tests, lint, typecheck and build pass, no test user left. No code or test changed.

**Next:** commit when asked, then F5.
