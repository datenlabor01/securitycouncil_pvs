# Council Record · Security Council PV Explorer

A lightweight, English-only Security Council paragraph search interface. Next.js 15 + TypeScript + Supabase PostgreSQL. Vercel-ready; the ingestion pipeline and Supabase `sb_secret_...`/`service_role` key are **not** used by the application.

## Included

- A responsive, accessible search interface for the existing `meetings` and `paragraphs` tables.
- Comma-separated terms (e.g. `climate change, humanitarian access`) and quoted exact phrases (e.g. `"humanitarian access", ceasefire`). By default, matches are case-insensitive **literal substrings**; they are not stemming or semantic search. An unquoted comma-delimited multiword term is also treated as one literal phrase. Select **OR** (any term) or **AND** (all terms).
- Filters: inclusive date range, country, speaker, agenda (partial text match), and S/PV document symbol.
- Paginated results: meeting date, document, original text, page, speaker, country, agenda, keyword highlighting, and surrounding ±2 paragraphs from the same document.
- Original UN document link (standard symbols: docs.un.org; resumption symbols: UN Digital Library search to avoid linking the wrong edition).
- 10 research keyword sections you can rename and edit; saved in that browser's `localStorage`. These are examples, not an official UN taxonomy. Editing presets does not change the underlying database, and presets do not synchronize across devices.
- All search data is accessed via **three read-only PostgreSQL RPC functions** invoked with a publishable/anon key on the server. The RPCs run with narrow, explicit projections. Public table access is revoked in setup SQL.

## Step 1 — Apply SQL in Supabase

Open your Supabase project → **SQL Editor** → New query. Paste and run **`supabase/setup.sql`**.

This script expects these existing tables and columns (the ones used in the earlier ingestion setup):

- `public.meetings`: `document` (text primary key), `date` (date), `agenda_item` (text), `president`, `president_country`.
- `public.paragraphs`: `document` (text), `paragraph_id` (integer), `speaker`, `country`, `text` (text), `page` (integer).

If your paragraph content is instead stored under a `para` column, change the three occurrences of `p.text` in SQL appropriately (but preserve the output alias `text`), and point the trigram index to that column. If existing columns have different names, adapt the SQL before running it.

**What it changes:** enables RLS on both tables, revokes direct table privileges from `anon` and `authenticated`, creates indexes, creates 3 read-only SECURITY DEFINER functions, grants those functions to `anon` only. It does not delete or modify your meeting/paragraph data, and does not remove `service_role` permissions your ingestion script uses.

Security note: the service role/secret key remains only in your **local Python ingestion `.env`**, not in this project. These functions deliberately allow anonymous users to read public UN text; they do not allow editing records. The application is therefore public-read, not private/authenticated.

### Verify SQL

In Supabase SQL Editor you can run:

```sql
SELECT document, paragraph_id, left(text, 90) FROM public.pv_search(ARRAY['peace']::text[], 'OR') LIMIT 5;
SELECT * FROM public.pv_context('S/PV.9842', 1, 2);
SELECT * FROM public.pv_facets('country', '', 10);
```

## Step 2 — Configure the app

Install Node.js **22 or newer**. In the project directory:

```sh
npm install
cp .env.example .env.local
```

Edit `.env.local`:

```
SUPABASE_URL=https://YOUR_PROJECT.supabase.co
SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_OR_LEGACY_ANON_KEY
```

Find the project URL and publishable key in **Supabase → Project Settings → API Keys**. The publishable key begins `sb_publishable_...`, or your project may use the older `anon` key (`eyJ...`). **Never enter your secret/service-role key in these variables**. The API refuses keys beginning `sb_secret_` and also checks the role claim of legacy JWTs to reject `service_role`.

Then:

```sh
npm run dev
```

Open `http://localhost:3000`. To verify build and keyword tests:

```sh
npm test
npm run build
```

## Step 3 — Deploy on Vercel

1. Create a private Git repository for this project (do **not** commit `.env.local`).
2. Push it to GitHub or GitLab.
3. In [Vercel](https://vercel.com/new), choose **Add New → Project**, import the repo, and keep Framework Preset **Next.js**.
4. Under **Environment Variables**, add `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` with the same values as `.env.local` (Production and Preview as appropriate).
5. Deploy. Open the Vercel URL and search a known term from an already-ingested PV. Verify context, filters and UN links.

Changes to the Supabase database appear on the deployed app immediately; there is no need to redeploy when more PVs are ingested. Changes to source code or the 10 initial defaults require redeployment (while a user's saved custom presets remain in their browser).

## Scope and limitations

- English-only, and read-only from the browser. Search has literal case-insensitive matching, not stemming, fuzzy matching, tokenization, or semantic search. Phrase boundaries are substring-based.
- No export, account login, synchronized presets or admin editor in this version.
- A resumption record links to a UN Digital Library search for its exact symbol because the generic document-viewer link may resolve a different resumption.
- The UI will show an informative error if SQL functions are not installed or credentials are missing.
- The database schema and live credentials were not available in this environment. The files were syntax-checked and unit-tested, but an actual Supabase query and full Next.js production build must be run once the project is connected. Package installation was blocked by the sandbox npm registry with HTTP 403. See commands above.
- For a high-traffic public launch, consider edge rate limiting and database statement timeouts, and validate performance with a large PV dataset. Search is limited to 12 terms and 12 results per page via the app API.
