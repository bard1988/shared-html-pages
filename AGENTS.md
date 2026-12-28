# AGENTS.md - shared pages

## What it is
A small Firebase app: owner-only HTML/JS pages with live-shared state, per-page access
rules, and a hosting site. The data lives in the Realtime Database (pages, policies).

## Current state
Hosting and database live. Backups: an encrypted snapshot of pages and policies
(tools/pages-backup.py) can be taken and restored whole or per page.

## Open work
- Make the automated backup run without an owner credential (a read-only service account).
- Nothing in this repo may contain private ids, credentials or personal data: it is public.

## Design system
One look for the shell and every page, in three places that must stay in step:
- `app/bridge.js` holds the base CSS every page gets inside its sandboxed frame (tokens,
  type scale, element defaults, and the expander pattern) and the bridge script.
- `public/style.css` is the shell: paper background, one accent, hairline cards, and the
  same expander pattern for the owner dashboard.
- `public/components/list.html` is the shared list page type.

Rules of the look: paper `#f6f6f3` on a very quiet vertical gradient, ink `#12161a`, one
accent `#1f5a4c` (with `--accent-ink` for hover), hairline cards with a 1px shadow, 18px
card radius, 44px+ controls, one accent icon tile per section, tabular numerals for times
and dates, and one short rise-in on load (never a loop). A `<details><summary>` is a control, not a line of text:
tinted row, hairline, round chevron button that fills with the accent when open. Pages keep
their own CSS; the base only sets defaults that page CSS overrides.

The viewer draws no chrome: the page fills the screen, the frame height follows the page
content, and the shell only speaks when the connection is not online.

## Test and deploy
Build the bundle after changing `app/*.js`:
`npx esbuild app/app.js --bundle --minify --format=esm --outfile=public/app.js`
(app/config.js holds the project config and is gitignored; public/app.js is a build artifact.)

Deploy: `firebase deploy --project <id> --only database,hosting` from the project root.
Test: load the site, open one page, check the console for errors.

## Access needed (by name, no values)
An owner Google account with access to the Firebase project. Deployment credentials are
not stored in this repo.

## Agent dependencies today
None in the app itself. The backup tool needs a credential with read access to the
database; today that is the owner's, which is what the open work above is about.

## The rule

Any agent must be able to take this project over at any time, for using it and for
changing it. Nothing here may depend on one particular assistant, its memory, or
files that live only in its own environment.

If you change anything in this project, update this file in the same change: state,
open work, access, and any new dependency.
