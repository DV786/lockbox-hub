# Requirements: Lockbox Hub (v1)

Check a box when the feature is built and tested.

## 1. Authentication

- [x] User can sign up with email and master password
- [x] User must verify email before first login (verification link valid for 24 hours, single use)
- [x] User can log in with email and master password
- [x] User can log out from the current device
- [x] User sees a generic error on wrong email or password (no hint which one is wrong)
- [x] User can request a password reset email
- [x] User can set a new master password from the reset link
- [x] Reset link expires after 30 minutes and works only once
- [x] User sees a warning that the vault will be wiped before confirming a reset
- [x] Reset wipes all vault items for that account
- [x] User can choose session timeout: 1 hour or 1 day
- [x] Session ends automatically when the timeout is reached
- [x] Session cookie is HttpOnly, Secure, and SameSite

## 2. Encryption (zero-knowledge)

- [x] Master key is derived on the device from the master password (Argon2id)
- [x] Master password never leaves the device
- [x] A random vault key is created at sign up
- [x] Vault key is stored on the server only in encrypted form
- [x] Every vault item is encrypted on the device before upload (AES-256-GCM)
- [x] Server stores only encrypted item data, never plain text names, URLs, usernames, or passwords
- [x] Decryption happens only on the device

## 3. Password vault

- [x] User can add a login item with name, website URL, username, and password
- [x] User can view a login item
- [x] User can edit a login item
- [x] User can delete a login item (with a confirmation step)
- [x] User can copy the username with one click
- [x] User can copy the password with one click
- [x] Password is hidden by default, with a show/hide toggle
- [x] Clipboard is cleared automatically after 30 seconds
- [x] Vault list shows the login name and website only

## 4. Password generator

- [x] User can generate a random password
- [x] User can set the length
- [x] User can choose uppercase, lowercase, numbers, and symbols
- [x] At least one character type must stay selected
- [x] Generator uses a secure random source in the browser
- [x] Generator is available when adding or editing a login
- [x] Generated password can be copied with one click

## 5. Audit log

- [x] Login success is recorded (time, device info, IP)
- [x] Login failure is recorded (time, device info, IP)
- [x] Password viewed is recorded
- [x] Password copied is recorded
- [x] User can see their own audit log
- [x] Audit log has no plain-text passwords

## 6. Theme and layout

- [x] Dark theme is the default
- [x] User can switch to light theme
- [x] Theme choice is saved for the user
- [x] Layout works on phone, tablet, and desktop screen sizes
- [ ] All screens are usable with the keyboard only
- [ ] Focus is always visible
- [x] Text and controls meet WCAG 2.2 AA contrast
- [x] Buttons and inputs have clear labels for screen readers
- [ ] Error messages are announced to screen readers

## 7. Security basics

- [x] All traffic uses HTTPS
- [x] Login has rate limiting
- [x] Passwords and keys are never written to logs
- [x] Security headers are set (CSP, HSTS, X-Frame-Options)
- [x] Inputs are validated on the server

## 8. Non-functional

- [x] Page loads in under 3 seconds on a normal connection
- [ ] Runs on the free Vercel and Neon plans for about 100 users
- [x] Code has unit tests for crypto and generator helpers
- [x] End-to-end tests cover sign up, login, vault, and reset

## Verification, 2026-12-24

271 unit tests and 104 end-to-end tests (Edge) passed. Also checked directly: verification links expire and work once, the sixth wrong log in is rate limited, HTTP redirects to HTTPS, and the live log in page and its files download in under 1 second (public pages only).

Left unticked:

- **Keyboard only:** tests cover focus on some flows, not every screen.
- **Focus always visible:** a global focus outline is set in `globals.css`, but no test checks it.
- **Screen reader announcements:** alert and status roles are in place, but no screen reader has been tried.
- **100 users:** an estimate only (see `LAUNCH.md`).
