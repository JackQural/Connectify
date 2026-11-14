# Setup: real Google and GitHub sign-in

Everything runs and tests without these steps (browser tests use a local test database and a
test-only sign-in). Do this once to make **real** sign-in work.

## 1. Create a Supabase project

1. Go to <https://supabase.com>, sign in, **New project**. Pick a region near your users and save the database password.
2. **Project Settings → API**: copy the **Project URL** and the **publishable key**.
3. **Connect → ORMs** (or *Transaction pooler*): copy the connection string, put your database password in it.

## 2. Fill in `.env.local`

Copy `.env.example` to `.env.local` and paste the three values from step 1.
Keep `NEXT_PUBLIC_SITE_URL=http://localhost:3000` while developing.

## 3. Create the database tables

```bash
npm run db:migrate
```

## 4. Turn on Google sign-in

1. Google Cloud Console → **APIs & Services → Credentials → Create credentials → OAuth client ID** (type: Web application).
2. **Authorised redirect URI**: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
3. Copy the client ID and secret into Supabase → **Authentication → Sign In / Providers → Google**, and enable it.

## 5. Turn on GitHub sign-in

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**.
2. **Authorization callback URL**: `https://YOUR-PROJECT.supabase.co/auth/v1/callback`
3. Copy the client ID and a new client secret into Supabase → **Authentication → Sign In / Providers → GitHub**, and enable it.

## 6. Allow our return address

Supabase → **Authentication → URL Configuration**:
- **Site URL**: `http://localhost:3000` (later: your real domain)
- **Redirect URLs**: add `http://localhost:3000/auth/callback` (later also `https://YOUR-DOMAIN/auth/callback`)

## 7. Run it

```bash
npm run dev
```

Open <http://localhost:3000>, click **Get started**, and sign in with Google or GitHub.

## 8. Room files (Supabase Storage)

In local mode files are saved under `.data/uploads`. On Supabase they go to a **private** bucket that only the server reads:

1. In the Supabase dashboard open **Storage → New bucket**, name it `room-files`, and leave **Public bucket** off.
2. Open **Project Settings → API keys** and copy the **secret** (service role) key into `.env.local` as `SUPABASE_SERVICE_ROLE_KEY`. Never put this key in anything the browser can see.
3. Optional: set `SUPABASE_STORAGE_BUCKET` if you named the bucket differently.

Members download through the app (`/clans/<clan>/rooms/<room>/files/<file>`), which checks membership before streaming the bytes, so the bucket needs no public access or storage policies.
