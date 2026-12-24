# AI Meeting Preparation CRM

Automated pre-meeting intelligence system built with **React 19 + TypeScript + Vite + Tailwind CSS v4** and an **n8n** research pipeline (Google Calendar, Gmail, Apify LinkedIn scraper, Groq / Gemini).

---

## Current Project Phase

- **Phase 1 (Complete — Testing & Stabilization):**
  - n8n workflow fetches upcoming Google Calendar meetings, extracts external attendees, summarizes prior Gmail correspondence (filtering promotions/updates/RSVPs into a single aggregated LLM call), runs up to 1 Apify LinkedIn lookup per meeting, and produces a concise meeting brief.
  - CRM portal (`Overview`, `Meetings`, `Briefs`, `Settings`) with single-portal login (`VITE_CLIENT_PORTAL_ID` / `VITE_CLIENT_PORTAL_PASSWORD`), live webhook sync for testing (`src/services/webhookService.ts`), clickable Meet links, and `Clear` meetings action.
  - Interactive Notion-style test tracker in `TEST_CASES.html`.
- **Phase 2 (Next — Supabase Persistence & Post-Call Memory):**
  - Create `meeting_preps` table in Supabase and enable `src/services/meetingService.ts` (`VITE_SUPABASE_URL` + `VITE_SUPABASE_ANON_KEY`) so background runs load in `< 1s`.
  - Store post-call summaries/memory per attendee email for repeat calls.

---

## Architecture

```text
[n8n Background Workflow]
  Google Calendar -> Extract Attendees
    -> Sub-workflow: Gmail Recap (filtered & aggregated) + LinkedIn (Apify)
    -> AI Research Agent (concise brief + talking points)
    -> Phase 1: Respond to Webhook (CRM testing) / WhatsApp
    -> Phase 2: Upsert into Supabase `meeting_preps`

[React CRM Frontend]
  LoginGateView -> Overview / Meetings / Briefs / Settings
    -> Phase 1: Sync triggers webhook (`/webhook/automated_call_report`)
    -> Phase 2: Reads directly from Supabase REST (`meetingService.ts`)
```

---

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` and fill in your local values (never commit `.env`):
   - `VITE_CLIENT_PORTAL_ID` / `VITE_CLIENT_PORTAL_PASSWORD`
   - `VITE_N8N_WEBHOOK_URL` (use `/webhook/automated_call_report` locally via Vite proxy)
   - `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (for Phase 2)
3. Start the CRM:
   ```bash
   npm run dev
   ```
4. Build & lint check:
   ```bash
   npm run build
   npm run lint
   ```

---

## Security Notes

- `.env` and all `*.env` / `.env.*` files are excluded via `.gitignore`.
- Raw third-party API keys are **not** persisted in browser `localStorage` (`meetprep_credentials` is cleared on load).
- Production third-party API keys (Google OAuth, Groq/Gemini, Apify, Supabase `service_role`) belong strictly inside n8n.
