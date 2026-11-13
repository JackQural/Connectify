# 23: Treasure Hunt: submit, accept, reassign

**What to build:** The assignee submits finished work; the poster alone accepts it (completed) or sends it back. After a missed deadline the poster can reassign to another applicant or reopen. Community stars show on the submission as a quality signal only. Each step sends a notification.

**Blocked by:** 20, 22

**Status:** ready-for-agent

- [ ] Lifecycle: assigned to submitted to completed, or submitted back to assigned (sent back)
- [ ] After the deadline passes, poster can reassign (new assignee and deadline) or reopen to open
- [ ] Only the poster can accept or send back
- [ ] Stars on the submission are shown but do not change status
- [ ] Notifications: application received, assigned, submitted, accepted, sent back
- [ ] Domain tests cover: every transition, illegal transitions refused, deadline rule
- [ ] Browser test: verified account posts, assigns, assignee submits, poster accepts

Spec: `.scratch/connectify-v1/spec.md`
