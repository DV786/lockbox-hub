# PRD: Lockbox Hub V2 (Phase 2)

Status: draft, waiting for approval.

## 1. Goals

1. Make the code simpler to change, and the vault faster to use.
2. Make the design look like it belongs to this product, using [unslop](https://github.com/heydamir/unslop).

No new features. Everything in [V1](../V1/PRD.md) keeps working, and zero-knowledge stays as it is.

## 2. Code optimization

Measured on 2026-12-30: build and lint pass. The three largest browser files are 72, 46 and 39 KB gzipped. zod is not in them, and Argon2 sits in a separate file used by sign up and log in. **Bundle size is not a target.**

| # | Change | Why | Care needed |
|---|---|---|---|
| C1 | One helper for API routes: read the session, answer 401, catch errors, log a fixed message | The same block is repeated in the route handlers | Saving an item reads the body before the session on purpose. Keep that order. |
| C2 | Show a selected login from the encrypted copy the list already fetched | Today each click fetches the item again | Keep only ciphertext in memory. A change made on another device shows after the list reloads. |
| C3 | Shared page container and input styles | Widths and input classes are repeated by hand | No change in looks |
| C4 | Delete expired sessions and tokens | They are never deleted ([LAUNCH.md](../V1/LAUNCH.md)) | Do it at log in; no scheduled job |

Not doing: weaker Argon2 settings, the Edge runtime, or page caching (the CSP nonce needs a render per request).

## 3. Design

### 3.1 Audit

Based on eight V1 screenshots (vault, detail, add login, settings, activity, log in) and the shared components. The other screens are checked in their step.

The app has no gradients, glows, emoji labels or hype copy, so this is unslop's **polish mode**: keep the layout, fix what the audit finds.

| # | Finding | Fix |
|---|---|---|
| D1 | Navy slate, indigo and Inter look like a default template | New neutral ramp and accent (3.3) |
| D2 | Top bar mixes underlined links with boxed buttons | Quiet text links, a clear current-page state |
| D3 | Add login with the generator open shows three filled buttons | One primary per screen, as V1 design principle 3 says |
| D4 | Detail: copy buttons do not line up with their rows; Edit is full width and Delete floats below | One row layout; Edit and Delete grouped at content width |
| D5 | Native checkboxes, radios and slider; an unchecked radio looks disabled in dark | Style them with the tokens |
| D6 | Empty right pane is one line at the top of a large blank area | Centre it in the pane |
| D7 | Settings is centred; Vault and Activity start at the left edge | One alignment rule |
| D8 | Text characters used as icons (⚠, ✕, !) | One line-icon style |

### 3.2 Direction

- **Product:** a personal password vault.
- **Character:** quiet, exact, solid.
- **World:** graphite and steel.
- **Moments:** the generated password and the log in card.
- **Signature:** in shown and generated passwords, digits and symbols get their own colour, so `0`/`O` and `1`/`l` are easy to tell apart.

### 3.3 Proposed colours (need approval)

| Token | Dark | Light |
|---|---|---|
| `--bg` | #141415 | #EEF1F3 |
| `--surface` | #19191B | #FFFFFF |
| `--surface-2` | #232325 | #E6EAED |
| `--text` | #EDEDED | #11181D |
| `--text-muted` | #A1A1A6 | #48545D |
| `--primary` (teal) | #0F766E | #0F766E |
| `--link` | #5EEAD4 | #0B655E |

In light, inputs are white and the selected login has a teal tint (#D5EDE9).

Every pair is checked for contrast before it is used. `--success` is green and close to teal, so check the two side by side.

Also proposed: **Geist and Geist Mono** in place of Inter and JetBrains Mono.

Design to review: [Lockbox Hub V2 design](https://claude.ai/artifact/JQ8tbzyKC9SyAD9Wiu4Dz6). No app code changes until it is approved.

### 3.4 Where V1 rules beat unslop

- Touch targets stay 44px, although unslop suggests 32 to 36px rows.
- Input and button edges keep 3:1 contrast, not unslop's 8% hairline.
- Visible focus ring, WCAG 2.2 AA and both themes stay.
- New copy, colours or components go into [UI_DESIGN.md](../V1/UI_DESIGN.md) first.

## 4. Success criteria

- All unit and end-to-end tests pass, including the accessibility and keyboard tests.
- Choosing a login sends no item request.
- D1 to D8 are fixed, with old and new pictures in each PR.
- The browser files are no larger than the sizes in section 2.

## 5. Out of scope

Mobile app, browser extension, and the other "later phase" items in V1 PRD section 5.

## Credit

Design rules from [unslop](https://github.com/heydamir/unslop) by Damir Sokolovsky (@heydamir), CC BY 4.0. We follow them as a checklist; the plugin is not installed.
