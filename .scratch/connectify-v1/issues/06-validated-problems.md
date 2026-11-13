# 06: Validated Problems

**What to build:** A Problem becomes Validated when at least 10 different people (excluding the author) face it and at least 3 of them wrote an experience. Validated Problems show a badge and appear in the Validated tab. Thresholds are stored as settings.

**Blocked by:** 05

**Status:** ready-for-agent

- [ ] Settings store holds validated_min_people (10) and validated_min_written (3)
- [ ] Validated is derived from Contributions, never set by hand; it updates when Contributions change (including undo)
- [ ] Validated badge on Problem cards and pages
- [ ] Validated tab lists Validated Problems
- [ ] Domain tests cover: just below / at thresholds, author excluded, changing a setting changes the result

Spec: `.scratch/connectify-v1/spec.md`
