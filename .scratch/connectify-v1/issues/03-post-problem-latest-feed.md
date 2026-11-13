# 03: Post a Problem and the Latest feed

**What to build:** A user posts a Problem with title, description, tags, who experiences it, existing workaround, frequency and impact; anyone can view it with the author's name; the author can edit or delete it; all Problems appear newest-first in the Latest tab. Every Problem is public.

**Blocked by:** 01

**Status:** ready-for-agent

- [ ] Post form with all text fields and tags; required fields validated
- [ ] Problem page shows all fields and the author's name
- [ ] Only the author can edit or delete their Problem
- [ ] Latest tab lists Problems newest first, with paging
- [ ] Problems are readable by everyone, including signed-out visitors
- [ ] Domain tests cover: create, edit/delete by author only, Latest ordering
- [ ] Browser test: sign in, post a Problem, see it in Latest

Spec: `.scratch/connectify-v1/spec.md`
