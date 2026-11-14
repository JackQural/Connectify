# 07: Comments on a Problem

**What to build:** Signed-in users can comment on a Problem in a thread that is separate from Contributions and Solutions; commenters can edit or delete their own comments.

**Blocked by:** 03

**Status:** done

- [x] Comment thread on each Problem page, oldest first
- [x] Only the commenter can edit or delete their comment
- [x] Comments are kept separate from Contributions and Solutions
- [x] Domain tests cover: add, edit/delete permissions

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. `comments` table (problem, author, body ≤ 2000, created_at, edited_at). The thread sits at the bottom of the Problem page, oldest first, first 200 shown; signed-out visitors get a "Sign in to comment" link.
- Edit and delete match on `id AND author_id`, so anyone else (including the Problem's author) gets the same `not_found` as for a missing comment. An edited comment shows "edited".
- A comment on a Problem deleted mid-typing is caught by the foreign key and sends the person home instead of crashing.
- While here, three copies of the "clean typed text" rule (comments, chat, contributions) became one helper in `src/core/text.ts`, and Postgres error-code checks moved to `src/core/pg-errors.ts`.
- Tests: `src/core/comments.test.ts` (thread order, refusals, permissions) and `e2e/comments.spec.ts` (ask, edit, author cannot touch it, delete).
