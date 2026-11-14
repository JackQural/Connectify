# 11: Trending tab

**What to build:** A Trending tab ranks Problems by activity in the last 7 days, with newer activity counting more. This ticket counts Contributions; later tickets (Solutions, Rooms) add their activity through the same mechanism.

**Blocked by:** 05

**Status:** done

- [x] Trending score = weighted sum of activity in the last 7 days, newer weighted more
- [x] Activity types and weights stored as settings; adding a new activity type needs no change to the ranking
- [x] Contributions count as activity
- [x] Activity older than 7 days has no effect
- [x] Domain tests cover: ordering by recent activity, 7-day cut-off, weight change changes ordering

Spec: `.scratch/connectify-v1/spec.md`

## Comments

- Done. The mechanism is an `activities` log (problem, kind, actor, time). Any feature joins Trending by calling `recordActivity(db, { problemId, kind })` with its own kind, and `removeActivity` when the action is undone. Nothing in the ranking lists kinds.
- Score = Σ weight[kind] × (1 − age / 7 days), with a linear decay: today's activity counts fully, 3.5-day-old activity half, 7-day-old nothing. One grouped SQL query, measured with the database clock.
- Weights are settings `trending_weight_<kind>` (seeded: `trending_weight_contribution = 1`). A kind without a setting weighs 1; a weight of 0 switches a kind off. Weight keys must be snake_case kinds.
- Contributions log activity only when a new "I face this too" is created (editing the text is not activity), and undo removes it, so toggling cannot game the ranking. Existing Contributions were backfilled by the migration.
- Trending shows the top 50 with no paging: scores change by the minute, so a second page would repeat items.
- For ticket 14: call `recordActivity(db, { problemId, kind: "room_opened" })` when a Room opens and add `trending_weight_room_opened` to SETTING_DEFAULTS plus a seed row.
- Tests: 4 core tests (`src/core/trending.test.ts`) with a frozen clock, and one browser test (`e2e/trending.spec.ts`).
