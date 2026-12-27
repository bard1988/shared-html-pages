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

## Test and deploy
Deploy: `firebase deploy --only hosting` from the project root. Test: load the site, open
one page, check the console for errors.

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
