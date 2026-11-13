# Connectify — Product Discovery Log

Living record of product decisions. Input for `/to-spec`.
Status legend: ✅ confirmed · ⏳ open · ⚠️ gap or contradiction found during grilling.

## Core idea

A social platform for discovering, sharing, validating and solving real-world problems.
Users publish problems they experience, find similar problems from others, add their own
experience, validate problems through collective evidence, and collaborate on solutions.
Look and feel: LinkedIn / Instagram, focused on problems and collaborative problem-solving.

Vision: people share genuine problems → AI discovers relationships between problems →
communities validate and discuss → people collaborate on solutions → solutions create
opportunities. Visualised as a 3D **Problem Universe**.

## Confirmed decisions (from earlier discovery)

### Authentication ✅
- Google login
- GitHub login

### Problem publishing ✅
Structured problem posts with attachments. Fields:
- Title
- Description
- Tags
- Who experiences the problem?
- Existing workaround
- Frequency
- Impact
- Attachments (screenshots, documents, links)

### Social experience ✅
- LinkedIn/Instagram-inspired interface
- Personalised feed based on user skills and interests
- Trending problems
- Feed tabs: Latest, Validated

### Clans ✅
- Anyone can create a Clan
- Two roles: Owner, Member
- Owner approves join requests

### Clan Rooms ✅
Each problem can have a collaborative room with:
- Real-time chat
- File sharing
- Task board (To Do / Doing / Done)

## Open decisions (carried over) ⏳

1. Solution replies: text + links + optional Clan link, or also attachments?
2. Contributions: require written experience, or allow one-click?
3. Problem relationships: simple related links with AI similarity score, or typed relationships?
4. AI matching: embeddings + PostgreSQL pgvector, keyword search, or LLM-based?
5. Privacy: public, Clan-only, or private startup problems?
6. Moderation: manual admin review or AI-assisted?
7. Notifications: in-app only or in-app + email?
8. Treasury: showcase only or payment/escrow?
9. 3D Universe: problems only or problems + Clans?
10. Initial launch: seeded sample problems + private testing, or public launch?

## Gaps and contradictions found during grilling ⚠️

- **MVP scope / deadline undefined** — the feature list is large (social feed, AI, real-time
  rooms, 3D, treasury); no first-release cut or date recorded.
- **Room ownership unclear** — "each *problem* can have a room" but rooms are listed under
  *Clans*. Who owns a room, who can enter it, can several Clans work on one problem?
- **"Validated" has no rule** — the Validated tab needs a concrete threshold.
- **"Trending" has no rule** — needs a definition (e.g. activity in last N days).
- **Skills/interests not captured anywhere** — personalised feed needs them, but no
  onboarding/profile step is defined.
- **Private problems vs AI similarity** — private posts would leak through "related
  problems" and the Universe unless explicitly excluded.
- **Treasury with real money** — payments/escrow carry legal and payment-provider
  obligations; scope risk.
- **Team, platform and tech stack** not recorded.

## Decisions made during grilling

### Round 1 (2026-11-14)

| # | Topic | Decision | Why |
|---|---|---|---|
| R1.1 | MVP scope | **v1:** login, problem posts, feed (Latest/Trending/Validated), contributions, AI related problems, Clans, Clan Rooms (chat/files/tasks), onboarding, moderation, in-app notifications. **Later:** 3D Universe, Treasury, email. | Original list is several months of work; 3D needs a populated graph to be useful. |
| R1.3 | Platform & stack | Responsive website. **Next.js + Supabase (PostgreSQL)**. | Supabase covers Google/GitHub auth, file storage, realtime chat and pgvector. |
| R1.4 | Clans ↔ Rooms | A Clan works on **many problems**; inside a Clan there is **one Room per problem** so members can split work by problem. **Several Clans can work on the same problem**, each in its own Room. | User's original intent: rooms live inside the Clan, separated by problem. |
| R1.5 | Contributions (open #2) | One-click **"I face this too"** + **optional** written experience. | Low friction; written stories weigh more for validation. |
| R1.6 | Solution replies (open #1) | Text + links + optional Clan link + **attachments**. | Upload already built for problem posts. |
| R1.7 | Relationships (open #3) | Simple related links with **AI similarity score**; no typed relationships in v1. | Typed links need labelling and are error-prone; can layer on later. |
| R1.8 | AI matching (open #4) | **Embeddings + pgvector**. | Cheap, fast, catches same-problem-different-words; lives in the same DB. |
| R1.9 | Privacy (open #5) | **All problems public** in v1. Clan Rooms are private to Clan members. | Avoids leaks through related problems/Universe; validation needs visibility. |
| R1.10 | Moderation (open #6) | **Report button + admin queue; AI flags**, human decides. | Manual alone doesn't scale; AI alone over-removes. |
| R1.11 | Notifications (open #7) | **In-app only** in v1; email later. | Email needs sender, unsubscribe, spam handling. |
| R1.12 | Treasury (open #8) | ~~Out of v1 entirely.~~ **Superseded by R5.3 / R6.6** (Treasury = achievements, in v1; money side = Treasure Hunt). | Payments/escrow need provider, KYC, legal review. |
| R1.13 | Launch (open #10) | **Seed 50–100 realistic problems + private testing** first. | Empty feed kills a social app; AI needs data. |
| R1.14 | Skills/interests | **Onboarding step** after first login (pick skills + interests; editable in profile). | Personalised feed needs this data. |

### Round 2 (2026-11-14)

| # | Topic | Decision | Why |
|---|---|---|---|
| R1.2 / R2.1 | Deadline & team | Built for a **startup company** (name as given by user: "Jackqural" — spelling to confirm). **No hard deadline**; finish as soon as reasonably possible. | — |
| R2.2 | Multi-Clan work | v1: each Clan in **its own Room**; problem page shows **"Clan X is also working on this"**. Shared cross-Clan Rooms → v2. | Shared rooms raise ownership/approval/task questions. |
| R2.3 | Room creation | **Owner only** opens a Room for a new problem; Members work inside. | Keeps Clan focused. |
| R2.4 | Clan General room | Every Clan has one **General** room besides per-problem Rooms. | Prevents misuse of problem Rooms. |
| R2.5 | Validated rule | **≥10 distinct people** clicked "I face this too" **and ≥3 wrote their experience**; author excluded. Thresholds are a **setting**. | Written stories resist fake click-validation. |
| R2.6 | Trending rule | Ranked by **activity in the last 7 days** (contributions, solutions, Clans joining), recent counts more. | All-time totals freeze the list. |
| R2.7 | Social actions | **No likes** ("I face this too" is the like). **Comment thread** per problem (separate from contributions/solutions). **Follow users and tags**, feeding the feed. | Likes would dilute the validation signal. |
| R2.8 | Duplicates | While typing a new problem, **show similar existing problems** and suggest contributing instead. | Prevents split validation counts. |
| R2.9 | Problem status | **Open → Being solved** (a Clan opened a Room) **→ Solved**. The problem page publicly lists its **Survivors**: the people or Clans who solved it. ⚠️ User mentioned "money-provided" problems listing Survivors publicly — see round 3. | User wants solvers credited, individuals or Clans. |
| R2.10 | Anonymous posts | **Author name always shown** in v1. | Anonymous posts ease fake validation and abuse. |
| R2.11a | (superseded by R3.4) | Author marking Solved is **replaced** by community starring — see round 3. | |
| R2.11 | 3D Universe (open #9) | Deferred. When built: **problems only**; Clans later as highlights. v1: each post lists its **related problems**. | Readability first. |

### Round 3 (2026-11-14)

| # | Topic | Decision | Why |
|---|---|---|---|
| R3.1 | Naming | Parent company: **JackQural**. "Connectify" is the **working/project name**, not final. | — |
| R3.2 | Rewarded problems | v1 **displays** a reward only; payment happens **outside the platform**. | Holding money needs provider/KYC/legal (same reason Treasury deferred). |
| R3.3 | Who can add a reward | **Admin-verified accounts only** (companies, NGOs, known people). | Prevents reward scams. |
| R3.4 | Survivors (replaces author-decides) | **Anyone who proposes a finished solution is a Survivor.** People who face the problem and haven't solved it yet get **notified** of new solutions (if they enabled it), try it, and **star** it. A Survivor whose solution is starred becomes a **Starred Survivor**. The problem **poster is not the decider** — each affected person judges from their own point of view. | Many people share one problem; a single poster's view shouldn't decide. |
| R3.5 | Reward split | ⏳ see round 4 (author no longer decides Survivors). | |
| R3.6 | Author never responds | **Dropped** — not needed, community starring removes dependence on the author. | Answered by R3.4. |
| R3.7 | Survivor badges | Survivor wins shown as badges on **user and Clan profiles**. | Reputation loop. |
| R3.8 | Admins | **Startup team only**, via an admin role (moderation, account verification). | Community moderators later. |
| R3.9 | Search | Search bar over problems, Clans and people; **meaning-based + exact words**. | Reuses AI matching. |
| R3.10 | Profile | Skills & interests, problems posted, contributions, Clans, Survivor badges. | — |

### Round 4 (2026-11-14)

| # | Topic | Decision | Why |
|---|---|---|---|
| R4.1 | Who can star | **Anyone** can star a solution. Stars come in two kinds: from people who **face the problem** ("faced" stars) and from **everyone else** ("normal" stars). | User wants open starring; the threshold separates the two. |
| R4.2 | Starred Survivor threshold | **≥3 faced stars AND ≥15 normal stars** (both are settings). As stars grow, the solution's star shows **more brightness and colour variation**. | Faced stars prove it works; normal stars show broad support. |
| R4.3 | Solved status | Problem shows **Solved** once ≥1 solution reaches Starred Survivor; it **stays open** for more solutions. | Different people, different fixes. |
| R4.5 | Rewarded problems | Rewarded problems are a separate kind: **Precious Problems**, part of a **Treasure Hunt** concept. ⏳ mechanics → round 5. | User's naming. |
| R4.6 | Normal vs Precious work | **Normal problems:** many people and Clans can work on them at the same time and propose solutions (incl. straight from a Clan Room). **Precious Problems work differently** ⏳ → round 5. | User: "it was not like the precious problem". |

Open: R4.4 badge display (Starred vs plain Survivor) — not answered explicitly.

### Round 5 (2026-11-14)

| # | Topic | Decision | Why |
|---|---|---|---|
| R5.1 | Self-starring | A solution's **author and its Clan members cannot star** it. | Stops a large Clan reaching 15 normal stars alone. |
| R5.2 | Badges | **Starred Survivor wins = main badge**; plain Survivor wins listed as "solutions proposed". | Badge reflects community confirmation. |
| R5.3 | Treasury ≠ Treasure Hunt | **Treasury** = a record of **what a person or Clan has done** (their achievements). **Treasure Hunt** = the money side: **Precious Problems**. Two separate features. Supersedes R1.12's reading of "Treasury". | User correction. |
| R5.4 | Precious Problem model | Works like a **freelance job**: a verified account posts a Precious Problem as paid work, people/Clans **apply**, the poster **assigns** and later **accepts** the finished work. | User correction (option c). ⚠️ conflicts with R5.5 — round 6. |
| R5.5 | Reward winner | User said yes to "Starred Survivor wins the reward", but this conflicts with the freelance accept model in R5.4. ⏳ round 6. | |
| R5.6 | Precious Problems in v1 | **Yes**, reward **shown only, paid outside the platform**, verified posters only. | Main attraction early, no payments/legal work. |

### Round 6 (2026-11-14)

| # | Topic | Decision | Why |
|---|---|---|---|
| R6.1 | Precious completion (resolves R5.5) | **Precious Problems only:** the **poster / work assigner decides** whether the work is completed. Community stars still show publicly as a quality signal. **Normal problems** keep the community-star rule (R4.1–R4.2). | Paid work = the hirer accepts, like a freelance site. |
| R6.2 | Assignment | One **person or one Clan** at a time. | Distinguishes Precious from normal problems. |
| R6.3 | Deadline | Poster sets a **deadline** when assigning and can **reassign** if missed. | Prevents stuck jobs. |
| R6.4 | Disputes | Worker can **report** the poster; admins can **warn, flag or remove verified status**. No refunds/arbitration in v1. | Platform holds no money. |
| R6.5 | Placement | Own **Treasure Hunt tab**, public to read, **no "I face this too"**. | Paid work ≠ shared pain; keeps validation clean. |
| R6.6 | Treasury in v1 | **Yes** — achievements section on user and Clan profiles (solved problems, Starred Survivor wins, completed Treasure Hunt jobs). | Reuses existing data. |

## ✅ Discovery complete — v1 scope summary (2026-11-14)

**In v1**
- Google + GitHub login; onboarding (skills, interests); profiles with Treasury (achievements) and badges
- Structured problem posts with attachments; similar-problem suggestions while typing
- Feed: personalised, Latest / Trending (7-day activity) / Validated (≥10 "I face this too", ≥3 written); follow users and tags; comments
- Contributions: one-click "I face this too" + optional written experience
- AI related problems (embeddings + pgvector); meaning + keyword search
- Solutions (text, links, attachments, optional Clan). Every proposer is a **Survivor**; **Starred Survivor** at ≥3 faced + ≥15 normal stars, no self/own-Clan stars; star brightness/colour grows with stars. Problem shows Solved once one Starred Survivor exists, stays open.
- Clans (Owner/Member, join approval), General room + one Room per problem (Owner opens), chat, files, task board; "Clan X is also working on this"
- Treasure Hunt tab: Precious Problems from verified accounts, apply → assign one person/Clan with deadline → poster accepts; reward shown, paid off-platform; reporting
- Moderation: report button, AI flagging, admin queue; admins = startup team; admin-verified accounts
- In-app notifications (incl. new solutions to people who face the problem, if enabled)
- Seed 50–100 sample problems; private testing

**Later**
- 3D Problem Universe (problems only first, Clans as highlights later)
- Shared cross-Clan Rooms; Members opening Rooms
- Email notifications; anonymous posting; typed relationships; community moderators
- On-platform payments / escrow for Treasure Hunt

**Stack:** Next.js + Supabase (PostgreSQL, Auth, Storage, Realtime, pgvector). Responsive web.
**Company:** JackQural. Product working name: Connectify. No hard deadline — ASAP.
