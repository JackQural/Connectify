# 09: Duplicate warning while posting

**What to build:** While a user types a new Problem, similar existing Problems appear with a shortcut to open them and click "I face this too" instead of posting a duplicate.

**Blocked by:** 08

**Status:** ready-for-agent

- [ ] Suggestions update as the title/description are typed (debounced)
- [ ] Each suggestion links to the Problem and offers "I face this too"
- [ ] User can ignore suggestions and post anyway
- [ ] Domain tests (with stand-in) cover: similar Problems returned for draft text

Spec: `.scratch/connectify-v1/spec.md`
