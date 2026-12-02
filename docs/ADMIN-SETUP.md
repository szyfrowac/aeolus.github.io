# Member sign-in, blog and admin: setup

The site works without any of this: it shows the content bundled in `lib/`.
Once Supabase is connected, the database becomes the source of truth and club
members can sign in at `/login` to write posts and edit the site from `/admin`.

## Roles

| | Writer | Editor | Admin |
|---|:-:|:-:|:-:|
| Write blog posts and send them for review | ✓ | ✓ | ✓ |
| Review, publish, feature, send back with a note | | ✓ | ✓ |
| Edit Projects, Team & alumni, Timeline, Events & gallery, Sponsors, FAQ | | ✓ | ✓ |
| Add or remove members and set roles | | | ✓ |
| See and manage join-form applications | | | ✓ |

The rules live in the database (row level security in
`supabase/migrations/0001_init.sql`), so they hold even if someone calls the
API directly. The club can never remove its last admin.

## 1. Create the Supabase project (about 10 minutes)

1. Sign in at https://supabase.com with the club's Google account and create a
   project (free tier is fine). Pick the Mumbai region.
2. **SQL Editor** > New query: paste all of `supabase/migrations/0001_init.sql`, run it.
3. New query: paste all of `supabase/migrations/0002_applications.sql`, run it
   (join-form applications, visible to admins at `/admin/applications`).
4. New query: paste all of `supabase/seed.sql`, run it. This copies today's
   projects, team, timeline, map pins, FAQ and the sample posts into the database.
   (Regenerate it any time with `npx tsx scripts/generate-seed.ts`.)
5. Add the first admin, with your own BITS email:

   ```sql
   insert into public.members (email, name, role)
   values ('f20xxxxxx@hyderabad.bits-pilani.ac.in', 'Your Name', 'admin');
   ```

   Everyone else can then be added from `/admin/members`.

## 2. Google sign-in

1. In Google Cloud Console (use the club account), create a project, then
   **APIs & Services > OAuth consent screen**: User type *External*, app name
   "Aeolus BPHC", support email the club email.
2. **Credentials > Create credentials > OAuth client ID**, type *Web application*.
   Authorised redirect URI: `https://<your-project-ref>.supabase.co/auth/v1/callback`
   (Supabase shows this exact URL in the next step).
3. In Supabase: **Authentication > Sign In / Providers > Google**: enable, paste
   the client ID and secret.
4. **Authentication > URL Configuration**:
   - Site URL: `https://aeolus-bphc.vercel.app` (or the live domain)
   - Redirect URLs: add `https://aeolus-bphc.vercel.app/auth/callback` and
     `http://localhost:3000/auth/callback` for local work.

Only `@hyderabad.bits-pilani.ac.in` accounts that are on the members list get
in. Anyone else is signed straight back out with a message.

## 3. Connect the site

In **Project Settings > API** copy the project URL and the anon (publishable)
key into the hosting provider's environment variables (and `.env.local` for
local work), see `.env.example`:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```

Redeploy. Public pages refresh within seconds of a save in `/admin`, and at
most every 5 minutes otherwise.

## Day to day

- **Writers**: `/login` > Write a post > Send for review. If an editor sends it
  back, their note shows at the top of the post.
- **Editors**: Overview shows the review queue. Open a post, then Publish or
  Send back with note. Club pages are in the sidebar; changes go live on save.
- **Admins**: Members & roles. Add people at the start of each year, promote the
  new board to Editor/Admin, remove people who leave (their posts stay up).
- Images upload to Supabase Storage (8 MB max, JPG/PNG/WebP/GIF/AVIF).
