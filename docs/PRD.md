# PRD: Lockbox Hub

## 1. Summary

Lockbox Hub is a web app where a person can store all their logins in one encrypted vault. They can create strong passwords, copy usernames and passwords with one click, and keep their data safe even if the server is breached.

## 2. Goals

- Store login details securely in one place.
- Keep data private with zero-knowledge, end-to-end encryption.
- Make it easy to generate strong passwords.
- Work well on desktop and mobile browsers.
- Be accessible to everyone (WCAG 2.2 AA).
- Launch free, with a design that can grow to teams and enterprise later.

## 3. Target users

- **v1:** Individuals who want a personal password vault. About 100 users at launch.
- **Later:** Small teams and enterprise customers (shared vaults, admin controls).

## 4. Features for v1

### 4.1 Authentication
- Sign up with email and master password.
- Log in with email and master password.
- Log out.
- Forgot master password: email reset link. The vault is wiped on reset (no recovery key in v1).
- Session timeout: user picks 1 hour or 1 day in settings.
- Each account is personal (no teams in v1).

### 4.2 Password vault
- Save a login item: name, website URL, username, password.
- View, edit, and delete login items.
- Copy username or password to the clipboard with one click.
- Vault data is encrypted on the device before it is sent to the server.

### 4.3 Password generator
- Generate a strong random password.
- Choose length and character types (uppercase, lowercase, numbers, symbols).
- Generate in the browser, not on the server.
- Use the generator when adding or editing a login.

### 4.4 Audit log (v1 events only)
- Login success.
- Login failure.
- Password viewed or copied.

### 4.5 Theme and layout
- Dark theme by default, with a light theme option.
- Responsive layout for desktop, tablet, and phone.
- Accessible: keyboard use, screen reader labels, visible focus, good contrast.

## 5. Out of scope for v1

These are planned for later phases in this order: mobile app, then browser extension.

- Mobile app (iOS and Android). **Later phase.**
- Browser extension and autofill. **Later phase.**
- Import and export. **Later phase.**
- 2FA (TOTP, passkeys, email codes). **Later phase.**
- Breach alerts. **Later phase.**
- Sharing items or folders. **Later phase.**
- Secure notes, credit cards, identity fields. **Later phase.**
- Audit log for item add, edit, delete, and master password change. **Later phase.**
- Master password rules (length, complexity). **Later phase.** v1 has no rules.
- Recovery key. **Later phase.**
- Teams, organizations, shared vaults, enterprise admin, SSO. **Later phase.**
- Desktop app. Not planned yet.
- Compliance work (GDPR, SOC 2). Not needed for v1.
- Payments and paid plans.

## 6. Success criteria for v1

- A new user can sign up, save a login, copy it, and log out in under 3 minutes.
- No plain-text passwords are stored on the server or written to logs.
- The app passes an accessibility check with no critical issues.
- The app works on a phone-sized screen.
- The app is live on free hosting with about 100 users.

## 7. Open points

- Login item notes field: not in the agreed v1 list. Add only if asked.
- Clipboard auto-clear time: 30 seconds (confirmed 2026-12-21).
- Email verification at sign up: required. Login is blocked until the email is verified. The link is valid for 24 hours and works once (confirmed 2026-12-21).
