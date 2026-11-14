# 06: Validated Problems

**What to build:** A Problem becomes Validated when at least 10 different people (excluding the author) face it and at least 3 of them wrote an experience. Validated Problems show a badge and appear in the Validated tab. Thresholds are stored as settings.

**Blocked by:** 05

**Status:** done

- [x] Settings store holds validated_min_people (10) and validated_min_written (3)
- [x] Validated is derived from Contributions, never set by hand; it updates when Contributions change (including undo)
- [x] Validated badge on Problem cards and pages
- [x] Validated tab lists Validated Problems
- [x] Domain tests cover: just below / at thresholds, author excluded, changing a setting changes the result

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. A `settings` table (key → JSON value) is seeded by migration with the two thresholds; code defaults only cover a missing row. `updateSetting` accepts whole numbers ≥ 1; the admin-only check comes with ticket 27.
- Validated is never stored. One SQL rule (`count(*) >= people AND count(experience) >= written`, author's rows excluded) is used both for each Problem's badge and to filter the Validated tab, so they cannot disagree. Undo and setting changes apply on the next page load.
- Validated tab: `/validated`, newest first, same cursor paging as Latest. Feed cards now show "N people face this".
- Scale note for later: the Validated filter groups all Contributions per request. Fine for v1; if it gets slow, keep per-Problem counters updated in the same transaction as contribute/withdraw, or a materialised view.
- Tests: 7 core tests (`src/core/validation.test.ts`), and a browser journey where 10 people face a Problem, it gains the badge and joins the Validated tab, then leaves it after an undo (`e2e/validated.spec.ts`).
