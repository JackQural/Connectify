# Spec: Connectify v1 — Social Problem Discovery & Collaboration Platform

Status: ready-for-agent
Source: `docs/discovery.md` (grilling rounds 1–6, 2026-11-14)
Company: JackQural · Product working name: Connectify (not final)

## Problem Statement

People run into real problems every day — at work, in college, in their community — but
there is no place built for those problems. On LinkedIn and Instagram a problem is just a
post that scrolls away. Nobody can tell whether a problem is shared by many people or just
one, similar problems described in different words never get connected, and people who want
to solve problems have no way to find them, team up, prove their solution works, or get
credit (or paid) for it. Companies and organisations with problems worth money have no
simple way to hand that work to capable solvers.

## Solution

A social website (works on phones too) where people:

- **post Problems** in a structured way (who has it, how often, how bad, what they do today);
- click **"I face this too"** and optionally write their own experience, so a Problem becomes
  **Validated** when enough people genuinely share it;
- see **related Problems** found by AI, even when written in different words, and get warned
  about duplicates while posting;
- form **Clans**, open a **Room** per Problem inside the Clan, and work together with chat,
  files and a task board;
- propose **Solutions**. Everyone who proposes one is a **Survivor**; when people who face the
  Problem and the wider community star it enough, they become a **Starred Survivor**;
- take paid work through the **Treasure Hunt**: verified accounts post **Precious Problems**
  like freelance jobs, assign them to one person or Clan, and accept the finished work;
- build a **Treasury** — a public record of what they and their Clans have achieved.

## User Stories

### Sign-in, onboarding and profiles

1. As a visitor, I want to sign in with Google, so that I can join without creating a new password.
2. As a visitor, I want to sign in with GitHub, so that developers can join with the account they already use.
3. As a new user, I want a short onboarding step after my first sign-in to pick my skills and interests from a list, so that my feed shows Problems relevant to me.
4. As a user, I want to edit my skills and interests later from my profile, so that my feed stays relevant as I change.
5. As a user, I want a profile page showing my skills, interests, Problems posted, Contributions, Clans, badges and Treasury, so that others understand who I am and what I have done.
6. As a user, I want to follow other users, so that their Problems and Solutions show in my feed.
7. As a user, I want to follow tags, so that Problems on topics I care about show in my feed.
8. As a user, I want to see who I follow and who follows me, so that I can manage my network.
9. As a user, I want to sign out, so that my account is safe on shared devices.

### Posting Problems

10. As a user, I want to post a Problem with a title, description, tags, who experiences it, existing workaround, frequency and impact, so that others understand it fully.
11. As a user, I want to attach screenshots, documents and links to my Problem, so that I can show evidence.
12. As a user, I want to see similar existing Problems while I am typing a new one, so that I can add my experience to an existing Problem instead of creating a duplicate.
13. As a user, I want to open a suggested similar Problem and click "I face this too" from there, so that I don't have to post a duplicate.
14. As a user, I want to edit my own Problem, so that I can fix mistakes or add detail.
15. As a user, I want to delete my own Problem, so that I can remove something posted by mistake.
16. As a user, I want my name always shown on my Problems, so that others can trust and contact the real person.
17. As a user, I want every Problem I post to be public, so that the community can find and validate it.

### Feed, trending and search

18. As a user, I want a personalised feed based on my skills, interests, follows and followed tags, so that I see Problems I can relate to or help solve.
19. As a user, I want a Latest tab, so that I can see the newest Problems.
20. As a user, I want a Trending tab ranked by activity in the last 7 days, so that I see what the community is active on right now.
21. As a user, I want a Validated tab, so that I can focus on Problems proven to be shared by many people.
22. As a user, I want to see each Problem's status (Open, Being solved, Solved) in the feed, so that I know where help is needed.
23. As a user, I want a search bar across Problems, Clans and people, so that I can find things quickly.
24. As a user, I want search to match by meaning as well as exact words, so that I find Problems described in different words.

### Contributions and validation

25. As a user, I want to click "I face this too" on a Problem, so that I can show I have the same Problem with one click.
26. As a user, I want to optionally write my own experience when I click "I face this too", so that my story adds stronger evidence.
27. As a user, I want to undo "I face this too", so that I can correct a mistaken click.
28. As a user, I want to see how many people face a Problem and read their written experiences, so that I can judge how real and widespread it is.
29. As a Problem author, I want my Problem to become Validated when at least 10 different people (not counting me) face it and at least 3 of them wrote their experience, so that genuine Problems stand out.
30. As an admin, I want the Validated thresholds stored as settings, so that we can tune them after testing without a code change.
31. As a user, I want to comment on a Problem in a thread separate from Contributions and Solutions, so that I can ask questions or discuss it.

### Related Problems

32. As a user, I want each Problem page to list related Problems with a similarity score, so that I can discover connected Problems.
33. As a user, I want related Problems to update when new Problems are posted, so that connections stay current.

### Solutions, Survivors and stars

34. As a user, I want to propose a finished Solution to a Problem with text, links and attachments, so that I can share how I solved it.
35. As a Clan member, I want to propose a Solution on behalf of my Clan straight from the Clan's Room, so that the Clan gets credit.
36. As a Solution proposer, I want to become a Survivor of that Problem as soon as I propose a finished Solution, so that my effort is recognised.
37. As a user who faces a Problem, I want to be notified when a new Solution is proposed (if I enabled it), so that I can try it.
38. As a user who faces a Problem, I want my star on a Solution to count as a "faced" star, so that people who actually have the Problem confirm it works.
39. As any user, I want to star a Solution, so that I can show support; my star counts as a "normal" star if I don't face the Problem.
40. As a user, I want to remove my star, so that I can change my mind.
41. As the platform, I want to block a Solution's author and members of its Clan from starring it, so that a Clan cannot star itself into Starred Survivor.
42. As a Survivor, I want to become a Starred Survivor when my Solution has at least 3 faced stars and at least 15 normal stars, so that the community confirms my Solution.
43. As an admin, I want the Starred Survivor thresholds stored as settings, so that we can tune them.
44. As a user, I want a Solution's star to look brighter and change colour as it gets more stars, so that strong Solutions stand out at a glance.
45. As a user, I want a Problem to show Solved once at least one Solution reaches Starred Survivor, so that I know a confirmed fix exists.
46. As a user, I want a Solved Problem to stay open for more Solutions, so that people with a different situation can still find a fix that works for them.
47. As a user, I want each Problem page to list its Survivors and Starred Survivors (people or Clans), so that solvers get public credit.

### Clans

48. As a user, I want to create a Clan, so that I can gather people to solve Problems together; I become its Owner.
49. As a user, I want to request to join a Clan, so that I can work with them.
50. As a Clan Owner, I want to approve or reject join requests, so that I control who is in my Clan.
51. As a Clan Owner, I want to remove a Member, so that I can manage the Clan.
52. As a Member, I want to leave a Clan, so that I'm not stuck in it.
53. As a user, I want a public Clan page showing its members, the Problems it is working on, its Survivor wins and Treasury, so that I can decide whether to join.

### Rooms

54. As a Clan, I want a General room created automatically, so that we have a place for chat not tied to one Problem.
55. As a Clan Owner, I want to open a Room for a Problem inside my Clan, so that the Clan can work on many Problems separately.
56. As the platform, I want at most one Room per Problem per Clan, so that a Clan's work on a Problem stays in one place.
57. As a Member, I want to chat in real time inside a Room, so that we can collaborate.
58. As a Member, I want to share files inside a Room, so that we keep our work materials together.
59. As a Member, I want a task board with To Do, Doing and Done in each Room, so that we can split and track work.
60. As a Member, I want to create, assign, move and delete tasks, so that the board reflects our real progress.
61. As a non-member, I want Rooms to be private to Clan members, so that Clans can work confidentially.
62. As a user, I want a Problem to show "Being solved" when at least one Clan has opened a Room for it, so that I know people are working on it.
63. As a user, I want a Problem page to show which Clans are working on it ("Clan X is also working on this"), so that Clans and individuals can find each other.

### Treasure Hunt (Precious Problems)

64. As a verified account, I want to post a Precious Problem with a description of the work, a reward amount and attachments, so that I can hire solvers.
65. As a non-verified user, I want to be prevented from posting Precious Problems or rewards, so that the Treasure Hunt is protected from scams.
66. As a user, I want a separate Treasure Hunt tab listing Precious Problems, so that paid work is easy to find and doesn't mix with the normal feed.
67. As a user, I want Precious Problems to have no "I face this too", so that validation stays about shared pain, not paid work.
68. As a user or a Clan, I want to apply to work on a Precious Problem, so that I can be chosen.
69. As a Precious Problem poster, I want to see all applications and assign the work to exactly one person or one Clan, so that one party owns the job.
70. As a Precious Problem poster, I want to set a deadline when assigning, so that the job doesn't drag on.
71. As a Precious Problem poster, I want to reassign the work if the deadline is missed, so that the job doesn't get stuck.
72. As an assignee, I want to submit my finished work, so that the poster can review it.
73. As a Precious Problem poster, I want to accept or send back submitted work, so that I alone decide whether the paid job is complete.
74. As a user, I want community stars to show on submitted Precious Problem work as a public quality signal, so that the quality of work is visible even though the poster decides.
75. As an assignee, I want the reward shown on the Precious Problem with a note that payment happens outside the platform, so that I know what to expect.
76. As an assignee, I want to report a poster who unfairly rejects good work or does not pay, so that admins can act.
77. As an assignee, I want completed Treasure Hunt jobs added to my Treasury, so that my paid work builds my reputation.

### Treasury and badges

78. As a user, I want a Treasury section on my profile listing Problems I solved, my Starred Survivor wins and completed Treasure Hunt jobs, so that I have a record of my achievements.
79. As a Clan, I want a Treasury section on the Clan page with the same record, so that the Clan's achievements are visible.
80. As a user, I want Starred Survivor wins shown as my main badge and plain Survivor wins listed as "solutions proposed", so that my reputation reflects confirmed results.

### Notifications

81. As a user, I want in-app notifications for join requests, join approvals, new Solutions on Problems I face, stars on my Solutions, comments on my Problems, Precious Problem applications, assignments, submissions and acceptances, so that I don't miss what matters.
82. As a user, I want to turn individual notification types on or off, so that I only get what I want.
83. As a user, I want to see unread notifications and mark them read, so that I can keep up.

### Moderation and admin

84. As a user, I want to report a Problem, Solution, comment, message or user, so that harmful content is reviewed.
85. As the platform, I want AI to flag suspicious new content for review, so that admins find problems faster.
86. As an admin, I want a queue of reported and AI-flagged items, so that I can review them in one place.
87. As an admin, I want to hide content, warn users and suspend users, so that I can enforce the rules.
88. As an admin, I want to verify accounts (companies, NGOs, known people) and remove verified status, so that only trusted accounts can post Precious Problems and rewards.
89. As an admin, I want to see reports against Precious Problem posters, so that I can warn them or remove their verified status.
90. As an admin, I want to change the Validated and Starred Survivor thresholds, so that we can tune the rules.
91. As a user, I want hidden content to disappear from feeds, search and related Problems, so that I don't see removed material.

### Launch

92. As the team, I want to load 50–100 realistic sample Problems before testing, so that the feed and AI matching are useful from day one.
93. As the team, I want to run a private test with a small invited group first, so that we can fix issues before a public launch.

## Implementation Decisions

### Platform

- Responsive website built with **Next.js**; backend on **Supabase**: PostgreSQL, Auth (Google and GitHub providers), Storage (attachments and Room files), Realtime (Room chat, live notifications), **pgvector** (similarity).
- Privacy of Rooms, files and admin data is enforced in the database with **row-level security**, not only in screens.
- All business rules live in one **core domain module** that screens and server actions call. Screens hold no rules. This is the main test seam (see Testing Decisions).

### Core domain modules

1. **Identity & Profiles** — user record created on first sign-in; onboarding state; skills and interests chosen from a fixed, admin-editable list; follows of users and tags; roles: `user`, `admin`; flag `verified`.
2. **Problems** — fields: title, description, tags, who experiences it, existing workaround, frequency, impact, attachments (files and links), author, created/updated time, hidden flag. All Problems public.
3. **Contributions & Validation** — one Contribution per (user, Problem), with optional written experience. The author cannot contribute to their own Problem. **Validated** is derived: distinct contributors ≥ `validated_min_people` (default 10) **and** contributors with a written experience ≥ `validated_min_written` (default 3).
4. **Similarity** — behind an **embedding provider interface** (text in, vector out). Problems are embedded on create and edit. Related Problems = nearest neighbours above a minimum score, with the score shown. The same interface powers duplicate suggestions while typing and the meaning part of search. The real provider is chosen at build time; tests use a predictable stand-in.
5. **Search** — combines meaning-based matching with exact-word (full-text) matching across Problems, Clans and people.
6. **Feed** — tabs: Personalised (skills, interests, followed users and tags), Latest (newest first), Trending, Validated. **Trending score** = weighted sum of activity in the last 7 days (Contributions, Solutions, Rooms opened), with newer activity weighted more; weights live in settings.
7. **Comments** — a thread per Problem, separate from Contributions and Solutions.
8. **Solutions & Stars**
   - A Solution has text, links, attachments, an author and an optional Clan.
   - Proposing a Solution makes its author (or Clan) a **Survivor** of that Problem.
   - One star per (user, Solution). The star's kind is decided when it is given: **faced** if the starrer has a Contribution on that Problem, otherwise **normal**.
   - The Solution's author and members of its Clan cannot star it.
   - **Starred Survivor** is derived: faced stars ≥ `starred_min_faced` (default 3) **and** normal stars ≥ `starred_min_normal` (default 15).
   - Star intensity = a level computed from the total star count, used for brightness and colour.
9. **Problem status** (derived, never set by hand):
   - **Solved** if any Solution is a Starred Survivor;
   - else **Being solved** if any Clan has a Room for it;
   - else **Open**.
   A Solved Problem still accepts new Solutions.
10. **Clans & Rooms**
    - A Clan has one Owner and many Members. Join requests need Owner approval. The Owner can remove Members; Members can leave.
    - Creating a Clan auto-creates its **General** room.
    - Only the Owner opens a Room for a Problem. At most one Room per (Clan, Problem).
    - A Room has realtime chat messages, files and a task board. Tasks have title, assignee (a Member) and status: `todo` → `doing` → `done` (can move back).
    - Rooms and their contents are visible only to Clan members.
    - Problem pages list the Clans that have a Room for that Problem.
11. **Treasure Hunt** — **Precious Problem** is its own entity, separate from Problem (no Contributions, not in the normal feed, not counted for validation). Only `verified` accounts can create one. Fields: title, description, reward amount and currency, attachments, poster. Lifecycle:
    - `open` → (poster assigns one application, with a deadline) → `assigned`
    - `assigned` → (assignee submits) → `submitted`
    - `submitted` → (poster accepts) → `completed` · (poster sends back) → `assigned`
    - `assigned` past its deadline → poster may **reassign** to another application (stays `assigned`, new assignee and deadline) or reopen to `open`.
    - Applications come from a user or a Clan. Exactly one assignee at a time.
    - Only the poster decides completion. Community stars on the submission are shown but don't decide anything.
    - Payment happens outside the platform; the page states this. The platform stores no payment data.
12. **Treasury** — derived per user and per Clan: Problems solved, Starred Survivor wins, plain Survivor wins ("solutions proposed"), completed Treasure Hunt jobs.
13. **Notifications** — in-app only. Stored per user with a read/unread state, delivered live via Realtime, with per-type on/off preferences.
14. **Moderation** — reports on Problems, Solutions, comments, messages, Precious Problems and users; an **AI flagging interface** (content in, flag and reason out) run on new content; an admin queue combining reports and flags. Admin actions: hide content, warn, suspend user, verify / remove verification. Hidden content is excluded from feeds, search, related Problems and the Treasury.
15. **Settings** — admin-editable values: validation thresholds, Starred Survivor thresholds, Trending weights, related-Problems minimum score.
16. **Seed data** — a repeatable loader for 50–100 realistic sample Problems (with embeddings) for testing and the private launch.

## Testing Decisions

- **Good tests check what the app does, not how it does it.** A test calls the core domain module the way a screen would and checks the result (for example "Problem is Validated", "star refused") — never private helpers or table layouts.
- **Seam 1 — core domain module (main seam).** Almost every test lives here, run against a **real test PostgreSQL database** (local Supabase) reset between tests. It covers every rule above: Validated thresholds, author exclusion, Trending ordering, star kinds and self/own-Clan blocking, Starred Survivor thresholds, derived Problem status, one Room per (Clan, Problem), Owner-only Room creation, join approval, Room privacy, the Precious Problem lifecycle (assign, deadline, reassign, submit, accept, send back), verified-only posting, hidden content exclusion, notification creation and preferences.
- **Seam 2 — embedding provider and AI flagging.** Replaced in tests by **predictable stand-ins** (same text always gives the same vector or flag) so related Problems, duplicate suggestions, search and moderation flagging tests give the same result every run.
- **Seam 3 — a few browser end-to-end tests** of key journeys only: sign in → onboarding → post a Problem → another user clicks "I face this too"; a Clan opens a Room and chats in real time; a verified account posts a Precious Problem → assigns → accepts.
- **Prior art:** none — new codebase. The first tickets establish the test setup for each seam.

## Out of Scope

- 3D Problem Universe (later: Problems only first, Clans as highlights after).
- Shared Rooms between Clans; Members opening Rooms.
- Email notifications.
- Anonymous posting.
- Private or Clan-only Problems.
- Typed relationships between Problems (causes, part of, …).
- On-platform payments, escrow, refunds or dispute judgement for the Treasure Hunt.
- Community moderators (admins are the startup team only).
- Likes (the "I face this too" click replaces them).
- Native mobile apps.

## Further Notes

- Every threshold and weight is a setting because the numbers are first guesses; expect to tune them during private testing.
- Gaming risk: fake accounts could still farm stars or Contributions. v1 relies on Google/GitHub sign-in, reports and admin review; stronger checks can come later.
- The embedding provider and AI flagging provider are picked at build time. Both sit behind interfaces so they can be swapped.
- "Connectify" is a working name; keep the name in one place so it is easy to change.
- Full decision history and reasoning: `docs/discovery.md`.
