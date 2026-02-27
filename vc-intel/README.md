## VC Intelligence Interface + Live Enrichment

VC-style discovery interface for companies with live enrichment from public websites.

- **Tech stack**: Next.js (App Router), TypeScript, Tailwind (v4), localStorage for client persistence.
- **Core flows**: discover companies → open profile → enrich from live web → curate into lists → save & replay searches.

---

## Case context (from the assignment)

VC teams spend a large share of their week on sourcing and triage: scanning inbound, parsing newsletters, searching databases, and trying to catch early signals before a round is obvious. The work is repetitive, fragmented across tools, and highly thesis-dependent — what’s a strong lead for one fund is pure noise for another — yet most workflows rely on generic alerts, broad keyword searches, and manual spreadsheets.

This project implements a “precision AI scout for VCs”: a modern intelligence interface for search, filters, profiles, lists, and saved searches, plus live enrichment that pulls and summarizes public web data on demand. The goal is to reliably turn a fund’s unique thesis into an always-on discovery workflow that reduces noise, surfaces high-signal companies earlier, and keeps every recommendation explainable (why it matched, what signals were used, and which sources were scraped).

If you’re reviewing this take‑home alongside the original PDF, this README section mirrors the **Case context** framing so you can see how the product maps to the problem statement.

## Running the app locally

```bash
cd vc-intel
npm install
npm run dev
```

Then open `http://localhost:3000` in your browser. The home route redirects to `/companies`.

---

## Pages & workflows

- **`/companies`**: search + filters + sortable/paginated table over a mock dataset in `src/data/companies.ts`.
  - Filter by keywords, sector, and stage.
  - Click **Open profile** to jump into a specific company.
- **`/companies/[id]`**: company profile.
  - Overview, thesis fit, tags, synthetic signals.
  - **Notes**: free-form partner notes, persisted per company in `localStorage`.
  - **Lists**: add/remove the company from lists (see `/lists`), also persisted in `localStorage`.
  - **Live enrichment**: calls the server-side API at `/api/enrich` to scrape the public website and extract:
    - Summary (1–2 sentences)
    - What they do (3–6 bullets)
    - Keywords (5–10)
    - Derived signals (2–4)
    - Sources (URLs + scraped timestamp)
- **`/lists`**: manage lists and export them.
  - Lists are created from company profiles.
  - Remove companies from lists.
  - Export any list as **CSV** or **JSON** (downloaded client-side).
- **`/saved`**: manage saved searches.
  - Define a name + filters (keywords, sector, stage).
  - Save and re-run searches; re-run pushes you to `/companies` with the saved query parameters.

All list, notes, enrichment results, and saved search state are persisted in-browser via `localStorage`, so they survive refreshes but remain per device.

---

## Live enrichment pipeline

The enrichment pipeline is implemented server-side to keep secrets off the client.

- **Route**: `src/app/api/enrich/route.ts`
- **Input (POST JSON)**:

```json
{
  "companyId": "atlas-ml-observability",
  "url": "https://example.com"
}
```

- **Steps**:
  - Fetches the public URL server-side (`fetch`) and performs a very lightweight HTML → text extraction.
  - If `OPENAI_API_KEY` is configured:
    - Calls OpenAI's Chat Completions API with `model = ENRICH_MODEL || "gpt-4.1-mini"`.
    - Prompts for a strict JSON schema containing `summary`, `whatTheyDo`, `keywords`, and `signals`.
  - If no `OPENAI_API_KEY` is configured:
    - Falls back to a heuristic extractor (truncated snippet + naive keyword extraction) so the endpoint still works in development.
  - Wraps the extracted data into an `EnrichmentResult` and returns JSON to the client.
  - Caches results in-memory per `companyId` for the lifetime of the server process.

On the profile page, the **Live enrichment** panel handles:

- Loading state while enrichment runs.
- Error state with a friendly, non-crashing message.
- Local caching of the `EnrichmentResult` in `localStorage`, so refreshing the page reuses the last result unless you click **Re-run**.

---

## Environment variables

All secrets are kept on the server and never exposed to the browser.

Create a `.env.local` file in the project root:

```bash
OPENAI_API_KEY=sk-...
# Optional: override the model used for enrichment
ENRICH_MODEL=gpt-4.1-mini
```

Notes:

- If `OPENAI_API_KEY` is **not** set, `/api/enrich` still works but uses a heuristic-only path (no LLM).
- The app only scrapes public pages; do not configure it to target non-public resources.

On **Vercel**:

1. Go to *Project → Settings → Environment Variables*.
2. Add `OPENAI_API_KEY` (and optionally `ENRICH_MODEL`).
3. Redeploy to pick up the new environment variables.

---

## Deployment

The app is ready for deployment to Vercel:

```bash
npm run build
npm start
```

Recommended:

- Connect the GitHub repo to Vercel and import the project.
- Ensure environment variables are set in the Vercel dashboard before the first production deploy.

Netlify or other Node-capable hosts will also work, as long as they support Next.js App Router and Node 18+.

