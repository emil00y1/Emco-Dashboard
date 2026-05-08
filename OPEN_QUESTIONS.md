# Open Questions

Items deferred from the initial build — each requires clarification before implementation.

---

## 1. Google Sheets Integration

**What's needed:** The structure of the target spreadsheet hasn't been shared.
- What columns does it have? (e.g. Date, Project, Task, Hours, Cost, Notes?)
- Should the app write entries back to Google Sheets automatically, or is manual copy/export enough?
- Is this a per-week sheet, or one continuous log?

---

## 2. Export Functionality

**What's needed:** The desired export format is unclear. Options include:
- CSV download
- Copy-to-clipboard (e.g. tab-separated for pasting into spreadsheets)
- Direct write to Google Sheets (depends on question 1)

Defer until the Google Sheets question is resolved, since the export format likely depends on the sheet structure.

---

## 3. Notes Field

**What's needed:** It's unclear where task-level notes come from.
- Are notes written manually in this app before exporting?
- Or should they be pulled from Clockify entry descriptions (which are already used as task names)?
- Or is it a separate free-text field per project/task row in the report?

---

## 4. Multiple Client Rates

**What's needed:** The current rate is a flat 250 DKK/hr defined in `lib/config.ts`.
- Will different clients have different rates in the future?
- If yes: should rates be configured in a UI, or hardcoded per client in config?
- Will historical entries need to be recalculated if rates change?

---

## 5. Statistics and Diagrams

**What's needed:** A future page for analytics (hours per client over time, weekly trends, etc.) was mentioned.
- Defer entirely until the core report flow is stable and the export/notes questions are resolved.
- Will need decisions on: time range, chart types, whether to aggregate from Clockify live or cache data locally.

---

## 6. Vercel Deployment Config

**What's needed:** Defer until the app is working locally and tested with real Clockify data.
- Add `vercel.json` if any custom routing or build config is needed.
- Document required environment variables (`APP_PASSWORD`, `CLOCKIFY_API_KEY`, `SESSION_SECRET`) in Vercel project settings.
- Ensure `SESSION_SECRET` is at least 32 characters for `iron-session`.
