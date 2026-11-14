# 16: Room task board

**What to build:** Each Room has a task board with To Do, Doing and Done. Members create tasks, assign them to a Member, move them between columns, and delete them.

**Blocked by:** 14

**Status:** done

- [x] Create, edit, assign (to a Member), move and delete tasks
- [x] Tasks can move forward and back between To Do, Doing, Done
- [x] Board updates live for other members
- [x] Only members can see or change tasks
- [x] Domain tests cover: lifecycle moves, assignee must be a Member, non-member refused

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. Rooms now have **Chat / Tasks / Files** tabs (shared `RoomHeader`). The board is at `/clans/<clan>/rooms/<room>/tasks`.
- `tasks` table: room, title (≤ 200), status `todo|doing|done`, optional assignee, created_by, timestamps. Within a column tasks are ordered by creation time; drag-ordering is out of scope.
- Privacy is the Room rule again: every read/write joins task → Room → the caller's active membership (`memberTask`), so non-members get `not_found`. The assignee must be an active member of the same Clan (`allowedAssignee`).
- The core accepts any move between the three columns; the UI offers ← → one column at a time. Edit, assign and delete are inline on each card.
- Live updates: the board polls a full snapshot every 3 s and replaces its state only when something changed. Local changes use functional React updaters so a poll landing mid-action is never overwritten.
- Tests: `src/core/tasks.test.ts` (lifecycle, assignee rule, refusals, cross-Room isolation) and the two-session journey in `e2e/room-tools.spec.ts`.
