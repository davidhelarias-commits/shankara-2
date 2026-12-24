# SHANKARA

A premium social connection site for genuine friendships through shared interests.
React + Vite, Tailwind CSS, JavaScript, Supabase (auth + Postgres with Row Level Security).

## Quick start (demo mode, no backend)

```bash
npm install
npm run dev
```

With no `.env`, SHANKARA runs in **demo mode**: any email/password works, data lives in your browser's
localStorage, and the Discover people are sample profiles. The demo account is also a moderator so you can see
the Moderation page.

## Connect Supabase (real auth + database)

1. Create a project at https://supabase.com.
2. **SQL Editor** → paste all of `supabase/schema.sql` → Run.
3. **Project Settings → API**: copy the Project URL and anon public key.
4. `cp .env.example .env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
5. **Authentication → URL Configuration**: set Site URL to `http://localhost:5173` for dev (add your production URL later).
6. **Authentication → Providers → Email**: keep "Confirm email" on for production. Set a minimum password length of 8 or more.
7. `npm run dev`, sign up, finish your profile.

> If you already ran an older `schema.sql`, use a fresh Supabase project (or drop the old tables) before running this one.
> The schema also creates two **private** storage buckets: `profile-photos` and `verification-docs`.

### Make yourself a moderator
Run this in the SQL Editor (it bypasses the column grants that stop members promoting themselves):

```sql
update public.profiles set role = 'moderator' where id = '<your-user-uuid>';
```
Find the UUID under Authentication → Users. Moderators see the **Moderation** tab.

## Deploy

**Vercel**: push to GitHub → Import project → Framework "Vite" → add `VITE_SUPABASE_URL` and
`VITE_SUPABASE_ANON_KEY` as environment variables → Deploy. `vercel.json` already handles SPA routing.

**Netlify**: build command `npm run build`, publish directory `dist`, add the same env vars.
`public/_redirects` handles SPA routing.

After deploying, add the production URL to Supabase → Authentication → URL Configuration (Site URL and Redirect URLs).

## Folder structure

```
src/
  components/  Navbar, Footer, Logo, Avatar, ProfileCard, ReportModal, AuthShell
  context/     AuthContext (session + profile)
  lib/         api.js (Supabase + demo data layer), supabase.js, constants.js, age.js, mockData.js
  pages/       Home, Safety, Login, Signup, CreateProfile, Discover, Messages, Moderation
supabase/schema.sql   tables, RLS policies, member_cards view, helper functions
```

## Phone login (SMS code) and email login

Both are built in. Email uses a password. Phone uses a 6-digit SMS code (works for sign-up and login).
Email works out of the box. **Phone needs an SMS provider**, set up in Supabase:

1. Supabase → **Authentication → Sign In / Providers → Phone** → switch it on.
2. Choose an SMS provider (for example Twilio) and paste its account details. SMS is a paid service, and sending to Indian numbers needs the provider's local sender registration (DLT).
3. For free testing, Supabase lets you add **test phone numbers with a fixed code** in the same Phone settings.
4. In demo mode (no `.env`), no SMS is sent and the code is always `123456`.

## Mobile-first design

Phone layout is the default: a bottom tab bar (Discover, Messages, Profile, Safety), large tap targets, 16px inputs (no zoom on iPhones), horizontally scrolling interest chips, a full-screen chat with the message box at the bottom, and safe-area spacing for notched phones. The tab bar is hidden on desktop, where the top menu is used.

## Photos, hometown and student verification

- Profile creation requires a **profile photo**, **3 to 6 photos with captions**, and a **hometown** (not a precise location).
- Members upload one proof of belonging to Shankara University (**student ID card, mark sheet or fee payment slip**, photo or PDF).
- The proof goes to the private `verification-docs` bucket. It is **never shown on any profile**. Only the member and moderators can read it.
- Members appear in Discover, and can connect and message, **only after a moderator approves** their proof (Moderation → Verification). Rejected members see your reason and can upload a new document.
- In demo mode the proof is auto-approved so you can explore, and a sample pending request is included in Moderation.
- Recommended: set a retention rule (for example, delete verification documents a few weeks after approval), tell members in your privacy policy, and keep the number of moderators small. These are personal documents.
- Photos can be JPG, PNG, WebP or **HEIC** (iPhone). HEIC is converted to JPEG in the browser using the `heic-to` library, loaded only when someone picks a HEIC photo.
- Photos are private storage files served via short-lived signed links. Any signed-in member could read a photo if they knew its random path, but paths are only revealed through profiles they are allowed to see.

## Safety and privacy design

- **Private by default**: `profiles.is_private` defaults to true. Private profiles are invisible in Discover.
- **No birth dates or emails exposed**: other members read the `member_cards` view, which exposes age only.
- **Hometown only**: no coordinates or addresses are collected.
- **18+ gate**: checked in the sign-up and profile forms, and enforced by a CHECK constraint on `birth_date`.
  Note it is self-declared; add ID or other verification if your risk profile requires it.
- **Mutual-connection messaging**: RLS only lets you message someone when you have both connected and neither has blocked.
- **Report, block, moderate**: blocks hide both sides from each other; moderators can dismiss, resolve or suspend. Moderators cannot read private messages.
- **No privilege escalation**: column-level grants stop members changing `role`, `suspended` or `birth_date`.
- **Friendship only**: no dating features. Add content moderation for message text before scaling.

## Extending

- **Realtime chat**: replace the 3-second polling in `Messages.jsx` with `supabase.channel(...).on('postgres_changes', ...)`.
- **Unmatching / unblocking**: the RLS policies already allow deleting your own likes and blocks.
