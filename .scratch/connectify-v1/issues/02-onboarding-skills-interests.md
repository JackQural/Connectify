# 02: Onboarding: skills and interests

**What to build:** After first sign-in, a user picks their skills and interests from a fixed list before reaching the app, and can edit them later from their profile. The profile shows them.

**Blocked by:** 01

**Status:** done

- [x] First sign-in shows the onboarding step; later sign-ins skip it once completed
- [x] Skills and interests come from a fixed list stored in the database (admin-editable later)
- [x] Selections are saved and shown on the profile
- [x] User can edit skills and interests from the profile
- [x] Domain tests cover: save, edit, onboarding-completed state

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. `skills` and `interests` tables (seeded by migration with 16 each; admin editing comes with ticket 27), `user_skills` / `user_interests` join tables, and `users.onboarded_at`.
- Picks: 1–10 of each, ids must come from the lists; saved all-or-nothing; the first save stamps `onboarded_at`.
- **Gate:** the proxy cannot query the database, so the gate lives where the user is loaded. Both sign-in routes send a first-timer to `/welcome?next=<where they were heading>`, and `requireUser` sends anyone not yet onboarded there from any protected page or action (a safety net). Public pages (feed, Problem pages) never block.
- `/welcome` and `/profile/edit` share one `PicksForm`; the profile shows the picks with an Edit link.
- Browser-test helpers finish onboarding automatically for new test accounts, so older journeys keep working unchanged.
- Tests: `src/core/profiles.test.ts` (lists, empty state, save/edit/onboarded, refusals) and `e2e/onboarding.spec.ts` (first sign-in → welcome → carried on; profile shows and edits picks; second sign-in skips).
