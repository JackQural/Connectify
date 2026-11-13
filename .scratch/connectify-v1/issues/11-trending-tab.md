# 11: Trending tab

**What to build:** A Trending tab ranks Problems by activity in the last 7 days, with newer activity counting more. This ticket counts Contributions; later tickets (Solutions, Rooms) add their activity through the same mechanism.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Trending score = weighted sum of activity in the last 7 days, newer weighted more
- [ ] Activity types and weights stored as settings; adding a new activity type needs no change to the ranking
- [ ] Contributions count as activity
- [ ] Activity older than 7 days has no effect
- [ ] Domain tests cover: ordering by recent activity, 7-day cut-off, weight change changes ordering

Spec: `.scratch/connectify-v1/spec.md`
