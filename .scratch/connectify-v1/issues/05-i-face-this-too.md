# 05: "I face this too" contributions

**What to build:** A user clicks "I face this too" on someone else's Problem, optionally writes their own experience, and can undo it. The Problem shows how many people face it and lists the written experiences.

**Blocked by:** 03

**Status:** done

- [x] One Contribution per user per Problem; clicking again undoes it
- [x] Optional written experience can be added or edited
- [x] The author cannot contribute to their own Problem
- [x] Problem page shows the contributor count and the written experiences
- [x] Domain tests cover: one per user, undo, author blocked, counts

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. "One Contribution per user per Problem" is enforced by a unique index on (problem, user); contributing again edits the written experience (an empty box clears it). Undo is its own button ("Undo 'I face this too'") because the same form also edits the experience, so a second click on one button would be ambiguous.
- Counts are computed with `count(*)` on each view (indexed), not stored, so they can never drift. Ticket 06 reuses the same table for the Validated rule.
- Written experiences: newest first (by last edit), up to 50 shown. Saving the same text again does not move it up. Line breaks count as one character, as in the text box. Max 2000 characters.
- Tests: 9 core tests (`src/core/contributions.test.ts`) and one browser journey on desktop and phone (`e2e/contributions.spec.ts`).
