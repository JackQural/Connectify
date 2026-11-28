# Frontend guide

How the UI is organised, how to run it, and how to add a new data-driven section.

## How the UI gets its data

There is no HTTP API between the frontend and the backend. Business rules live in `src/core/*`
(plain TypeScript functions on Postgres). Pages call them directly:

- **Reading:** async Server Components call `src/core` through `getDb()` and stream in behind
  `<Suspense>`. Call `await connection()` first in any component that reads the database (Cache
  Components is on, and the database driver reads the clock).
- **Writing:** Server Actions in `src/app/**/actions.ts` validate input with the core rules, call
  `src/core` and return typed results (`{ ok: false, errors }` for field errors).
- **Live data** (Room chat, task board) is polled by small client components through server actions.

Because everything runs in one Next.js app there is no base URL, CORS or API token to configure.

## Folders

```
src/
  core/        business rules + tests (the backend; don't import Next.js here)
  server/      adapters: database, auth, storage
  config/      typed product copy, e.g. landing.ts (all landing-page text)
  ui/          design-system primitives (Button, Badge, Dialog, Accordion…), no domain knowledge
  features/    one folder per area: landing/, feed/, problems/, shell/, universe/, motion/
  app/
    (landing)/ the public home page: floating nav, no sidebar
    (shell)/   app pages with the sidebar; (contained)/ adds the standard page width
    universe/  full-screen Problem Universe
```

## Design system

- Colours, radii and fonts are CSS variables in `src/app/globals.css`. Change the look there, not in
  components. Light = cream paper / ink, dark = warm black; `brand` (vermilion), `signal` (yellow) and
  `glow` (violet) are the accents.
- Fonts: Epilogue for headlines (the `display` utility), DM Sans for body text, Instrument Serif
  italic for accent words, IBM Plex Mono for labels.
- Motion lives in CSS: `.split-word`, `.draw-in`, `.pop-in`, `.fade-up`, scroll reveals through
  `<Reveal>`, `.hero-recede`, page transitions through `<ViewTransition>` in each group's
  `template.tsx`. Every animation is switched off for `prefers-reduced-motion`.

## Run it

```bash
npm install
npm run dev            # needs .env.local (see docs/setup.md)
```

To try it without Supabase, use a local database and the test sign-in (development only):

```bash
E2E_TEST_AUTH=1 DB_DRIVER=pglite PGLITE_DIR=.data/local-pglite npm run dev
```

Checks: `npm run typecheck`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run build`.

## Adding a new data-driven section

1. **Data first.** If `src/core` can't answer the question yet, add a core function with a test
   (`src/core/<thing>.test.ts` against `createTestDb()`). Example: `getUniverseGraph` in
   `src/core/universe.ts`.
2. **Copy in config.** Put headings and labels in `src/config/landing.ts` (or a new file in
   `src/config/`), never inline. Claims must be true of the product today.
3. **Component.** Add a presentational component under `src/features/<area>/` that takes the data as
   props. Design all four states:
   - loading: a skeleton with the final layout's size, passed as the `<Suspense>` fallback;
   - empty: say what will appear here and offer the next action (or return `null` for optional
     showcase sections);
   - error: the route's `error.tsx` shows a retry; never show raw error text;
   - success: handle 1 item and 500 items, long text, and missing optional fields.
4. **Wire it into the page.** Add a small async loader in the page (`await connection()`, call core,
   render the component), wrapped in its own `<Suspense>`, so it streams in without blocking the
   rest of the page.
5. **Motion and accessibility.** Wrap it in `<Reveal>` for the scroll-in effect, use real headings
   in order, and add `aria-label`s where the visual text is split into animated words.
6. **Test.** A core test for the data, and if it's a key journey, a Playwright check. Keep accessible
   names stable, because the browser tests find elements by role and name.
