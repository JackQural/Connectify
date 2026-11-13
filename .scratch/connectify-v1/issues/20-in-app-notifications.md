# 20: In-app notifications

**What to build:** Users get in-app notifications with an unread count for: join requests and approvals, new Solutions on Problems they face, stars on their Solutions, and comments on their Problems. They can mark them read and turn each type on or off.

**Blocked by:** 07, 12, 18

**Status:** ready-for-agent

- [ ] Bell with unread count, live updates
- [ ] Notification list; mark one / all read
- [ ] Types: join request, join approved, new Solution on a Problem I face, star on my Solution, comment on my Problem
- [ ] Per-type on/off preferences; disabled types are not created
- [ ] Notification mechanism lets later tickets add types without changes to the bell or list
- [ ] Domain tests cover: each type created for the right user, preferences respected

Spec: `.scratch/connectify-v1/spec.md`
