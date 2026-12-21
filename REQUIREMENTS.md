# Requirements: Lockbox Hub (v1)

Check a box when the feature is built and tested.

## 1. Authentication

- [ ] User can sign up with email and master password
- [ ] User must verify email before first login (suggested, to confirm)
- [ ] User can log in with email and master password
- [ ] User can log out from the current device
- [ ] User sees a generic error on wrong email or password (no hint which one is wrong)
- [ ] User can request a password reset email
- [ ] User can set a new master password from the reset link
- [ ] Reset link expires after 30 minutes and works only once
- [ ] User sees a warning that the vault will be wiped before confirming a reset
- [ ] Reset wipes all vault items for that account
- [ ] User can choose session timeout: 1 hour or 1 day
- [ ] Session ends automatically when the timeout is reached
- [ ] Session cookie is HttpOnly, Secure, and SameSite

## 2. Encryption (zero-knowledge)

- [ ] Master key is derived on the device from the master password (Argon2id)
- [ ] Master password never leaves the device
- [ ] A random vault key is created at sign up
- [ ] Vault key is stored on the server only in encrypted form
- [ ] Every vault item is encrypted on the device before upload (AES-256-GCM)
- [ ] Server stores only encrypted item data, never plain text names, URLs, usernames, or passwords
- [ ] Decryption happens only on the device

## 3. Password vault

- [ ] User can add a login item with name, website URL, username, and password
- [ ] User can view a login item
- [ ] User can edit a login item
- [ ] User can delete a login item (with a confirmation step)
- [ ] User can copy the username with one click
- [ ] User can copy the password with one click
- [ ] Password is hidden by default, with a show/hide toggle
- [ ] Clipboard is cleared automatically after a set time (suggested 30 seconds, to confirm)
- [ ] Vault list shows the login name and website only

## 4. Password generator

- [ ] User can generate a random password
- [ ] User can set the length
- [ ] User can choose uppercase, lowercase, numbers, and symbols
- [ ] At least one character type must stay selected
- [ ] Generator uses a secure random source in the browser
- [ ] Generator is available when adding or editing a login
- [ ] Generated password can be copied with one click

## 5. Audit log

- [ ] Login success is recorded (time, device info, IP)
- [ ] Login failure is recorded (time, device info, IP)
- [ ] Password viewed is recorded
- [ ] Password copied is recorded
- [ ] User can see their own audit log
- [ ] Audit log has no plain-text passwords

## 6. Theme and layout

- [ ] Dark theme is the default
- [ ] User can switch to light theme
- [ ] Theme choice is saved for the user
- [ ] Layout works on phone, tablet, and desktop screen sizes
- [ ] All screens are usable with the keyboard only
- [ ] Focus is always visible
- [ ] Text and controls meet WCAG 2.2 AA contrast
- [ ] Buttons and inputs have clear labels for screen readers
- [ ] Error messages are announced to screen readers

## 7. Security basics

- [ ] All traffic uses HTTPS
- [ ] Login has rate limiting
- [ ] Passwords and keys are never written to logs
- [ ] Security headers are set (CSP, HSTS, X-Frame-Options)
- [ ] Inputs are validated on the server

## 8. Non-functional

- [ ] Page loads in under 3 seconds on a normal connection
- [ ] Runs on the free Vercel and Neon plans for about 100 users
- [ ] Code has unit tests for crypto and generator helpers
- [ ] End-to-end tests cover sign up, login, vault, and reset
