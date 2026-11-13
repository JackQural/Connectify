# 18: Stars and Starred Survivors

**What to build:** Anyone can star a Solution. Stars from people who face the Problem count as faced stars, others as normal stars. A Solution with at least 3 faced and 15 normal stars makes its Survivor a Starred Survivor, and the Problem shows Solved. The star glows brighter and changes colour as stars grow.

**Blocked by:** 06, 17

**Status:** ready-for-agent

- [ ] One star per user per Solution; can be removed
- [ ] Star kind decided when given: faced if the starrer has a Contribution on the Problem, else normal
- [ ] Solution author and members of its Clan cannot star it
- [ ] Settings hold starred_min_faced (3) and starred_min_normal (15)
- [ ] Starred Survivor derived from star counts; Problem status Solved when any Solution qualifies
- [ ] Star intensity level from total stars drives brightness and colour
- [ ] Domain tests cover: faced vs normal, self/own-Clan refused, thresholds, Solved derivation, star removal un-solves

Spec: `.scratch/connectify-v1/spec.md`
