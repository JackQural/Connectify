# 08: Related Problems (AI)

**What to build:** Each Problem page lists related Problems with a similarity score, found by meaning even when worded differently. Problems are embedded when created or edited.

**Blocked by:** 03

**Status:** ready-for-agent

- [ ] Embedding provider interface (text in, vector out); real provider wired for the app
- [ ] Predictable stand-in provider used in tests (test seam 2)
- [ ] Problems are embedded on create and edit; vectors stored with pgvector
- [ ] Problem page shows the top related Problems above a minimum score, with the score
- [ ] Minimum score is a setting
- [ ] Domain tests (with stand-in) cover: related list order, minimum score cut-off, edit re-embeds

Spec: `.scratch/connectify-v1/spec.md`
