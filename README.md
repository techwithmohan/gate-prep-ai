# GATE Prep AI — Micro SaaS MVP

A small SaaS that helps students prepare for GATE by analyzing past papers.

**Core loop:** Upload a past GATE paper (PDF) → Gemini extracts the questions → take a mock test in the browser → Gemini grades subjective answers, MCQs/NAT are auto-graded → the analysis page shows repeating questions across years and your weakest topics.

## Stack

- **Next.js 15** (App Router) + TypeScript + Tailwind
- **Supabase** — Auth, Postgres, Storage, Row Level Security
- **Gemma 4 31B-IT** via Google AI Studio (`@google/genai`) — PDF question extraction + grading

## 1. Prerequisites

- Node.js 20+ (`node -v`)
- A free Supabase project — https://supabase.com
- A Gemini API key — https://aistudio.google.com/apikey

## 2. Install

```powershell
cd "d:\wrokspace\ai startup\AI predicts high-probability"
npm install
```

## 3. Configure Supabase

1. In Supabase → SQL editor → paste the contents of [`supabase/schema.sql`](supabase/schema.sql) and run it. This creates tables, RLS policies, and the `papers` storage bucket.
2. Project settings → API → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon` public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` secret → `SUPABASE_SERVICE_ROLE_KEY` (server only, never expose)
3. Authentication → Providers → Email — enable. For dev, you can also disable "Confirm email".

## 4. Configure env

Copy `.env.local.example` to `.env.local` and fill in:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
GEMINI_API_KEY=...
```

## 5. Run

```powershell
npm run dev
```

Open http://localhost:3000.

## 6. Use it

1. **Sign up** at `/login`.
2. **Upload** a past GATE PDF at `/upload` — give it a title and year. Gemini extracts the questions (takes ~30s for a typical paper).
3. **Take a mock test** from the dashboard. MCQ/NAT answers are auto-graded against the answer key. Subjective answers are graded by Gemini with feedback.
4. **See `/analysis`** for:
   - Repeating questions across years (fingerprinted by normalized prompt)
   - Most-tested topics
   - Your weakest topics ranked by accuracy

## File map

```
app/
  layout.tsx, page.tsx              -- landing
  login/page.tsx                    -- email auth
  dashboard/page.tsx                -- list your papers
  upload/page.tsx                   -- upload PDF + trigger extraction
  test/[id]/page.tsx + TestRunner   -- mock test runner
  analysis/page.tsx                 -- repeat + weak-topic dashboard
  api/
    extract/route.ts                -- Gemini PDF -> questions JSON -> Postgres
    grade/route.ts                  -- Auto-grade MCQ/NAT, Gemini grade subjective
    analyze/route.ts                -- Repeat detection + weak-topic stats
lib/
  supabase/{client,server,admin}.ts -- 3 Supabase clients
  gemini.ts                         -- Gemini SDK init + fingerprint helper
supabase/schema.sql                 -- run once in Supabase SQL editor
middleware.ts                       -- gates /dashboard, /upload, /test, /analysis
```

## Known limits (deliberate — MVP scope)

- No payments yet. Add Stripe/Razorpay later behind a paywall.
- No OCR fallback. Scanned image PDFs may extract poorly — Gemini handles many cases but not all. For a v2, route image-only PDFs through OCR first.
- Repeat detection uses a simple normalized-bag-of-words fingerprint. It catches verbatim and near-verbatim repeats, not paraphrased ones. To upgrade, store embeddings and cluster by cosine similarity.
- Single exam (GATE) hard-coded as a default — schema already has an `exam` column so adding more is a UI change, not a migration.

## Next steps to consider

1. Add embeddings-based repeat detection (use `pgvector` + Gemini text-embedding-004).
2. Add a study plan generator: feed weak topics + remaining days → daily plan.
3. Add Stripe with a free tier (1 paper, 50 questions) and a paid tier (unlimited).
4. Public shareable analysis link to drive word-of-mouth among coaching cohorts.
