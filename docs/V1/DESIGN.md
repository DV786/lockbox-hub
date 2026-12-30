# Design: Lockbox Hub (v1)

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Frontend and backend | Next.js (App Router), TypeScript | One language, one project, works on Vercel |
| Styling | Tailwind CSS | Fast theming (dark and light) |
| Database | PostgreSQL on Neon (free) | Free tier, managed backups |
| ORM and migrations | Drizzle ORM | Typed queries, simple migrations |
| Password hashing (server) | Argon2id | Strong and modern |
| Client crypto | Web Crypto API (AES-256-GCM, HKDF) plus an Argon2id library (WASM) | Runs in the browser, no keys sent to server |
| Email | Gmail SMTP with an app password (`nodemailer`) | Password reset and email verification |
| Hosting | Vercel Hobby plan | Free, personal use only |

Alternative database if Neon limits are hit: Aiven PostgreSQL (free tier, 1 GB).

## 2. Folder structure

```
lockbox-hub/
  README.md
  CLAUDE.md
  docs/V1/                  # PRD, REQUIREMENTS, DESIGN, UI_DESIGN, TASKS, TODO, test, wireframes/
  .env.example
  package.json
  tsconfig.json
  drizzle.config.ts
  src/
    app/                      # Next.js routes (pages and API route handlers)
      (auth)/
        signup/page.tsx
        login/page.tsx
        reset/page.tsx
        reset/[token]/page.tsx
        verify/[token]/page.tsx
      (vault)/
        vault/page.tsx
        vault/new/page.tsx
        vault/[id]/page.tsx
        settings/page.tsx
        activity/page.tsx     # audit log view
      api/
        auth/signup/route.ts
        auth/login/route.ts
        auth/logout/route.ts
        auth/reset/route.ts
        auth/reset/confirm/route.ts
        auth/verify/route.ts
        auth/resend/route.ts      # resend verification email, same answer for any email
        vault/items/route.ts
        vault/items/[id]/route.ts
        settings/route.ts
        audit/route.ts
      layout.tsx
      globals.css
    components/              # UI pieces (buttons, inputs, item list, theme toggle)
    lib/
      crypto/                # client-only: key derivation, encrypt, decrypt
      generator/             # password generator (client-side)
      auth/                  # server: sessions, password hashing, rate limit
      db/
        schema.ts            # Drizzle table definitions
        client.ts            # database connection
      email/                 # email sending
      audit/                 # audit log writer
      validation/            # input schemas (zod)
    proxy.ts                 # route protection and security headers (Next.js 16 name for middleware)
  drizzle/                   # generated migration files
  tests/
    unit/
    e2e/
```

## 3. Database schema

All sensitive vault data is stored encrypted. Column names below describe purpose only.

**users**
- id (uuid, primary key)
- email (text, unique, lowercase)
- email_verified_at (timestamp, nullable)
- auth_hash (text): server-side hash of the auth key derived from the master password
- kdf_salt (bytes): random salt for Argon2id
- kdf_params (text): Argon2id cost settings, so they can change later
- wrapped_vault_key (bytes): vault key encrypted with the wrap key; 60 bytes: 12-byte IV, then the encrypted key and its 16-byte tag
- session_timeout (enum: `1h`, `1d`), default `1d`
- theme (enum: `dark`, `light`), default `dark`
- created_at, updated_at (timestamp)

**sessions**
- id (uuid, primary key)
- user_id (uuid, foreign key to users, on delete cascade)
- token_hash (text): hash of the session token (token itself is only in the cookie)
- ip_address (text)
- user_agent (text)
- created_at, last_seen_at, expires_at (timestamp)

**vault_items**
- id (uuid, primary key)
- user_id (uuid, foreign key to users, on delete cascade, indexed)
- encrypted_payload (bytes): encrypted JSON with name, url, username, password
- iv (bytes): AES-GCM nonce
- version (int): for future format changes
- created_at, updated_at (timestamp)

**password_reset_tokens**
- id (uuid, primary key)
- user_id (uuid, foreign key to users, on delete cascade)
- token_hash (text)
- expires_at (timestamp, 30 minutes after creation)
- used_at (timestamp, nullable)

**email_verification_tokens**
- id (uuid, primary key)
- user_id (uuid, foreign key to users, on delete cascade)
- token_hash (text)
- expires_at (timestamp, 24 hours after creation)
- used_at (timestamp, nullable)

**audit_logs**
- id (uuid, primary key)
- user_id (uuid, foreign key to users, nullable for failed logins with unknown email)
- event_type (enum: `login_success`, `login_failure`, `password_viewed`, `password_copied`)
- item_id (uuid, nullable)
- ip_address (text)
- user_agent (text)
- created_at (timestamp, indexed)

Notes:
- Vault items are hard-deleted when the user deletes them.
- Reset deletes all rows in vault_items for that user.
- Rate limit counters are kept in **rate_limits**: key (text, primary key: rule name and a hash of the email or IP),
  count (int), reset_at (timestamp).

## 4. Security design

### 4.1 Keys

```
master password  --(Argon2id + kdf_salt)-->  master key (256-bit)
master key       --(HKDF, purpose "auth")-->  auth key      --> sent to server, hashed again with Argon2id, stored as auth_hash
master key       --(HKDF, purpose "wrap")-->  wrap key
vault key (random 256-bit, made at sign up)
  wrapped with wrap key (AES-256-GCM) --> stored as wrapped_vault_key
  used to encrypt each vault item (AES-256-GCM, fresh IV per item)
```

- The master password and master key never leave the browser.
- The server receives only the auth key. It stores a hash of it, so a database leak does not expose the master key.
- The vault key is needed to read any item. The server cannot decrypt it because it does not have the wrap key.

### 4.2 Sign up flow
1. Browser asks for email and master password.
2. Browser makes a random salt and derives master key and auth key.
3. Browser makes a random vault key and wraps it with the wrap key.
4. Browser sends email, salt, KDF params, auth key, and wrapped vault key to the server.
5. Server hashes the auth key with Argon2id and stores everything.
6. Server sends a verification email.

`POST /api/auth/signup` takes JSON `{ email, kdfSalt, kdfParams, authKey, wrappedVaultKey }`, with bytes as base64. Replies:
201, 400 `invalid_input`, 409 `account_unavailable` (email taken), 500 `server_error`. The server hashes the auth key with
`SERVER_HASH_PARAMS` from `src/lib/crypto/config.ts` (19 MiB, 2 passes), using `hash-wasm`.

The email link opens `/verify/[token]`, which sends `POST /api/auth/verify` `{ token }` (200, or 400 `invalid_token`) when
the user presses "Verify email", never on load, so a mail scanner cannot use the link.
`POST /api/auth/resend` `{ email }` answers 200 for any email and sends after the reply.

Log in is two requests. `POST /api/auth/login/params` `{ email }` returns `{ kdfSalt, kdfParams }`; for an unknown email
the salt is derived from the email with `SESSION_SECRET`. `POST /api/auth/login` `{ email, authKey }` returns
`{ wrappedVaultKey }` and sets the `session` cookie, or 401 `invalid_credentials`, or 403 `email_not_verified`.

While the app is open, clicks, keys and touches send `POST /api/auth/session` (at most once a minute), which moves the
expiry to now plus the user's timeout. `GET /api/auth/session` returns the seconds left without extending. Both also return the
session id: a tab that sees it change leaves. Logging in or out tells the other tabs (BroadcastChannel), which leave at
once. At the
deadline the browser asks, and on 401 it clears the vault key and opens `/login?expired=1`.

### 4.3 Login flow
1. Browser asks for email and master password.
2. Server returns the salt and KDF params for that email (same response shape for unknown emails, to avoid user enumeration).
3. Browser derives the auth key and sends it.
4. Server checks it against auth_hash, creates a session, and sets the cookie.
5. Server returns wrapped_vault_key. Browser unwraps the vault key with the wrap key and keeps it in memory only.
6. Login success or failure is written to audit_logs, after the reply. A refusal for an unverified email counts as a
   failure; a try blocked by the rate limit is not recorded. An audit event that cannot be saved never fails the action it
   records: the server logs a fixed message and carries on.

### 4.4 Vault item flow
- Save: browser encrypts the item JSON with the vault key and a new IV, then sends encrypted_payload and iv.
- Read: browser gets encrypted items, decrypts in memory, and shows them.
- Copy: browser copies the value to the clipboard, clears it after 30 seconds, and logs `password_copied` through the API. Copying a username is not logged.
- View password: browser logs `password_viewed` through the API, on the item page and when the edit form shows the
  password.
- `POST /api/audit` takes `{ eventType, itemId }`, only the two password events, and only for the session user's own
  item (200, 400, 401 or 404). The browser does not wait for it.

`GET /api/vault/items` replies `{ items: [{ id, encryptedPayload, iv, version }] }`, oldest first, with bytes as base64,
or 401 `no_session`. Names are encrypted, so the browser does any sorting. Listing does not extend the session.

`POST /api/vault/items` takes `{ encryptedPayload, iv }` in base64 (IV 12 bytes, payload at most 32 KB) and replies
201 `{ id }`, or 400 `invalid_input`, or 401 `no_session`. A website in an item must be an http or https address.
`GET /api/vault/items/[id]` replies `{ id, encryptedPayload, iv }`, or 404 `not_found` for an unknown id and for
another user's item.
An account holds at most 1000 logins (409 `vault_full`).
`PUT /api/vault/items/[id]` takes the same body as `POST`, replaces the item, and replies 200 `{ id }` or 404. The last
save wins. The edit form is at `/vault/[id]/edit`.
`DELETE /api/vault/items/[id]` removes the item and replies 200, or 404 `not_found`.

The browser opens a login from the list reply it already has, kept as ciphertext only, so choosing one sends no item
request. It is dropped when this browser changes the vault. The edit form always asks the server for the item.

### 4.5 Session and timeout
- `PUT /api/settings` takes `{ sessionTimeout, theme }`, either or both (200, 400 or 401). Saving a timeout cuts every session of the user to the new
  timeout at once and never makes one longer; the current session and its cookie are renewed. Because of this an open
  tab also asks the server every 5 minutes how long is left.
- Session token is random (at least 256 bits). Only its hash is stored in the database.
- Cookie is HttpOnly, Secure, SameSite=Strict.
- Session expires after the user setting (1 hour or 1 day). Idle timeout is refreshed on activity.
- Signed-in pages (`/vault`, `/settings`, `/activity`): `src/proxy.ts` redirects when there is no cookie, and each page
  calls `requireSession()` to check it against the database. API routes check the session themselves.
- On timeout or logout, the browser clears the vault key from memory. The log in page also clears the key and any
  copied password when it opens, because a server redirect reaches it without a page load.
- After a reload or in a new tab the session cookie exists but the key does not. The vault page then logs out and
  opens `/login?locked=1`.

### 4.6 Password reset (vault is wiped)
1. User requests reset with email (`POST /api/auth/reset` `{ email }`, 200 for any email, sent after the reply). Server
   sends a link with a random token that expires in 30 minutes. A new request cancels earlier unused links. Unverified
   accounts can reset too.
2. Server does not reveal whether the email exists.
3. User opens the link and sees a warning: the vault will be deleted. `/reset/[token]` checks the link without using it.
4. User sets a new master password. Browser creates a new salt, new master key, new auth key, and new vault key, and
   sends `POST /api/auth/reset/confirm` `{ token, kdfSalt, kdfParams, authKey, wrappedVaultKey }`: 200, or 400
   `invalid_token`.
5. Server verifies the token, deletes all vault_items for the user, updates the user row with the new values, and marks the token used.
6. All existing sessions for that user are deleted, and the email is marked verified if it was not. A log in that is
   running at the same time gets no session: it is created only if the password hash is still the one that was checked.

### 4.7 Other controls
- Rate limit login and reset endpoints per IP and per account. Fixed windows: log in 5 per email and IP together, 100
  per email from all addresses, and 20 per IP in 15 minutes (a successful log in clears the two email counts); item
  saves 100 and audit events 300 per user in 15 minutes; sign up 5 per IP in 1 hour; resend 3 per email and 10 per IP in
  1 hour; reset request 5 per email and 20 per IP, and reset confirm 20 per IP, in 1 hour. A completed reset clears the
  log in counts for that email. Over the limit: 429 `rate_limited` with `Retry-After`.
- Argon2id parameters are set in one config file and stored per user (kdf_params), so they can be raised later.
- Security headers via the proxy file (`src/proxy.ts`): Content-Security-Policy, Strict-Transport-Security, X-Frame-Options (DENY), Referrer-Policy, X-Content-Type-Options.
- A request body over 64 KB is refused without being parsed. Routes that write read the body before they check the
  session, so a session that ends while a body is still arriving cannot write.
- Server logs never include request bodies for auth or vault routes.
- The Argon2id library is loaded only on pages that need it.

## 5. Main user flows

### 5.1 Sign up
Sign up page -> enter email and master password -> confirm screen says the master password cannot be reset without wiping the vault -> submit -> verification email -> click link -> login page.

### 5.2 Log in
Login page -> enter email and master password -> vault page (list of login names and websites).

### 5.3 Add a login
Vault page -> Add login -> enter name, URL, username -> password field with Generate button (length and character options) -> Save -> item appears in list.

### 5.4 Copy a login
Vault page -> select item -> Copy username or Copy password -> toast says copied, clipboard clears after the timeout.

### 5.5 Edit or delete a login
Item page -> Edit (same form as add) -> Save. Or Delete -> confirm dialog -> item removed.

### 5.6 Reset master password
Login page -> Forgot master password -> enter email -> open email link -> warning about vault wipe -> set new master password -> log in again.

### 5.7 Settings
Settings page -> session timeout (1 hour or 1 day) -> theme (dark or light) -> Save.

### 5.8 Activity
Activity page -> list of login success, login failure, password viewed, and password copied events with time and device.
It is a Server Component that reads the latest 100 of the session user's events; older ones stay stored.

## 6. Layout and accessibility

- Mobile first: single column on phone, list and detail side by side on desktop.
- Dark theme uses CSS variables, so light theme is a second set of values.
- Use semantic HTML, labels on every input, and ARIA only where needed.
- Keyboard: every action reachable with Tab, Enter, and Escape closes dialogs.
- Contrast target: WCAG 2.2 AA (4.5:1 for normal text).
