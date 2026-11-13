# 14: Problem Rooms inside a Clan

**What to build:** A Clan Owner opens a Room for a Problem inside the Clan, so the Clan can work on many Problems separately. The Problem shows "Being solved" and lists the Clans working on it. Room chat works like the General room.

**Blocked by:** 03, 13

**Status:** ready-for-agent

- [ ] Only the Owner can open a Room; at most one Room per Clan per Problem
- [ ] Room has real-time chat, private to Clan members
- [ ] Problem status derived: Being solved when any Clan has a Room for it (Open otherwise)
- [ ] Problem page lists Clans working on it ("Clan X is also working on this")
- [ ] Opening a Room counts as Trending activity
- [ ] Domain tests cover: Owner-only, one-per-pair, status derivation, privacy

Spec: `.scratch/connectify-v1/spec.md`
