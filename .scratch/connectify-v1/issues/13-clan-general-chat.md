# 13: Clan General room chat

**What to build:** Every Clan gets a General room automatically. Members chat in it in real time; non-members cannot see it.

**Blocked by:** 12

**Status:** ready-for-agent

- [ ] General room created automatically with each Clan (and for existing Clans)
- [ ] Real-time messages appear for all members without refresh
- [ ] Non-members cannot read or post (enforced in the database with row-level security)
- [ ] Domain tests cover: General room auto-created, non-member refused
- [ ] Browser test: two members chat in real time

Spec: `.scratch/connectify-v1/spec.md`
