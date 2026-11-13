# 26: AI flagging

**What to build:** New Problems, Solutions and comments are checked by an AI flagging service; suspicious items go into the admin queue with the reason. Nothing is removed automatically.

**Blocked by:** 25

**Status:** ready-for-agent

- [ ] AI flagging interface (content in, flag and reason out); real provider wired for the app
- [ ] Predictable stand-in used in tests
- [ ] Flagged items appear in the admin queue marked as AI-flagged
- [ ] Content stays visible until an admin acts
- [ ] Domain tests (with stand-in) cover: flagged vs not flagged

Spec: `.scratch/connectify-v1/spec.md`
